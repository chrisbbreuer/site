import type { RequestInstance } from '@stacksjs/types'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { Action } from '@stacksjs/actions'

/**
 * `GET /api/hq/...` - HQ.training's embeddable web components and media,
 * proxied and cached through this site.
 *
 * Pages point each component's `api` at `/api/hq`, so component loaders
 * (`/assets/scripts/*.js`), compiled element modules (`/assets/elements/*.js`,
 * `/assets/elements/chunks/*.js`), chart SVGs (`/api/embed/{activity|weight}/{token}.svg`),
 * and activity route map cards (`/api/a/{id}/{variant}.{svg|png}`) all come
 * through here.
 *
 * Only this site's own chart tokens and allowlisted activity IDs (from
 * `content/events.json`) get through, so this never becomes an open proxy.
 */
const DAY = 24 * 60 * 60
const HOUR = 60 * 60
const MAX_ENTRIES = 200
const UPSTREAM_TIMEOUT_MS = 8000

const origin = String(process.env.HQ_ACTIVITY_API || 'https://hq.training').replace(/\/$/, '')
const tokens: Record<string, string> = {
  activity: String(process.env.HQ_ACTIVITY_TOKEN || ''),
  weight: String(process.env.HQ_WEIGHT_TOKEN || ''),
}
const codeFolders = new Set(['scripts', 'elements'])
const allowedSvgParams = new Set([
  'align',
  'bg',
  'color',
  'days',
  'format',
  'height',
  'hide-empty',
  'profile',
  'range',
  'ranges',
  'render',
  'source',
  'theme',
  'unit',
  'units',
  'width',
  'year',
])
const activityCardFile = /^(card|og|story|compact|map)\.(svg|png)$/

interface Entry { body: ArrayBuffer, type: string, fetchedAt: number }
interface Target { path: string, ttl: number, isCode: boolean, fallbackPath?: string, fallbackType?: string }

const cache = new Map<string, Entry>()
const inFlight = new Map<string, Promise<Entry>>()

function allowedActivityIds(): Set<string> {
  const ids = new Set<string>()
  try {
    const events = JSON.parse(readFileSync(join(process.cwd(), 'content/events.json'), 'utf-8')) as Array<{ hqActivityId?: string }>
    for (const event of events) {
      if (typeof event?.hqActivityId === 'string' && /^[a-z0-9-]+$/.test(event.hqActivityId))
        ids.add(event.hqActivityId)
    }
  }
  catch {}
  return ids
}

/**
 * Normalise the query string passed to HQ.training and used as the cache key.
 * Code assets take no parameters (dropping arbitrary `?bust=...` strings that
 * could evict the cache); SVG/PNG embeds keep only known parameters in sorted
 * order so equivalent requests share one cached entry.
 */
export function normalizeEmbedQuery(search: string, isCode: boolean): string {
  if (isCode || !search)
    return ''
  const incoming = new URLSearchParams(search)
  const kept = [...incoming.entries()]
    .filter(([key, value]) => allowedSvgParams.has(key) && value.length <= 64)
    .sort(([a], [b]) => a.localeCompare(b))
  if (!kept.length)
    return ''
  return `?${new URLSearchParams(kept).toString()}`
}

function fail(message: string, status: number): Response {
  return new Response(message, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

function reply(entry: Entry, ttl: number): Response {
  const age = Math.floor((Date.now() - entry.fetchedAt) / 1000)
  return new Response(entry.body, {
    headers: {
      'Content-Type': entry.type,
      'Cache-Control': `public, max-age=${Math.max(0, ttl - age)}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

function fallbackResponse(target: Target): Response | null {
  if (!target.fallbackPath || !existsSync(target.fallbackPath))
    return null
  const bytes = readFileSync(target.fallbackPath)
  return new Response(bytes, {
    headers: {
      'Content-Type': target.fallbackType || 'application/octet-stream',
      'Cache-Control': `public, max-age=${HOUR}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

/** The HQ.training path a request maps to and how long to keep it, or null when it is not ours to proxy. */
function upstream(request: RequestInstance, search: URLSearchParams): Target | null {
  const pathname = new URL(request.url, 'http://localhost').pathname
  const file = String(request.getParam('file') || '')

  if (pathname.includes('/hq/assets/elements/chunks/')) {
    if (!/^[a-z0-9-]+\.js$/.test(file))
      return null
    return {
      path: `/assets/elements/chunks/${file}`,
      ttl: HOUR,
      isCode: true,
      fallbackPath: join(process.cwd(), 'public/assets/hq/elements/chunks', file),
      fallbackType: 'application/javascript; charset=utf-8',
    }
  }

  const folder = request.getParam('folder')
  if (folder) {
    if (!codeFolders.has(String(folder)) || !/^[a-z0-9-]+\.js$/.test(file))
      return null
    return {
      path: `/assets/${folder}/${file}`,
      ttl: HOUR,
      isCode: true,
      fallbackPath: join(process.cwd(), 'public/assets/hq', String(folder), file),
      fallbackType: 'application/javascript; charset=utf-8',
    }
  }

  const activityId = String(request.getParam('id') || '')
  if (activityId) {
    if (!allowedActivityIds().has(activityId) || !activityCardFile.test(file))
      return null
    const theme = search.get('theme') === 'light' ? 'light' : 'dark'
    const fallbackPath = file === 'map.png'
      ? join(process.cwd(), 'public/images/maps', `${activityId}-${theme}.png`)
      : undefined
    return {
      path: `/api/a/${activityId}/${file}`,
      ttl: DAY,
      isCode: false,
      fallbackPath,
      fallbackType: file.endsWith('.svg') ? 'image/svg+xml; charset=utf-8' : 'image/png',
    }
  }

  const kind = String(request.getParam('kind') || '')
  const token = tokens[kind]
  return token && file === `${token}.svg` ? { path: `/api/embed/${kind}/${file}`, ttl: DAY, isCode: false } : null
}

function fetchUpstream(url: string): Promise<Entry> {
  const pending = inFlight.get(url)
  if (pending)
    return pending

  const promise = (async () => {
    const res = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) })
    if (!res.ok)
      throw new Error(`HQ.training answered ${res.status}`)

    const entry: Entry = {
      body: await res.arrayBuffer(),
      type: res.headers.get('content-type') || 'application/octet-stream',
      fetchedAt: Date.now(),
    }
    cache.delete(url)
    cache.set(url, entry)
    if (cache.size > MAX_ENTRIES)
      cache.delete(cache.keys().next().value!)
    return entry
  })().finally(() => {
    inFlight.delete(url)
  })

  inFlight.set(url, promise)
  return promise
}

export default new Action({
  name: 'HQ.training Embed',
  description: 'Proxy and cache HQ.training charts and activity map cards',
  method: 'GET',

  async handle(request: RequestInstance) {
    const parsed = new URL(request.url, 'http://localhost')
    const target = upstream(request, parsed.searchParams)
    if (!target)
      return fail('Not found', 404)

    const { path, ttl, isCode } = target
    const query = normalizeEmbedQuery(parsed.search, isCode)
    const url = `${origin}${path}${query}`
    const cached = cache.get(url)
    if (cached && Date.now() - cached.fetchedAt < ttl * 1000)
      return reply(cached, ttl)

    try {
      const entry = await fetchUpstream(url)
      // Until HQ.training deploys the upgraded <hq-activity-card> element with
      // theme="class" and format="map", prefer the local copy if upstream still
      // serves the older pre-map build.
      if (path === '/assets/elements/hq-activity-card.js' && target.fallbackPath && existsSync(target.fallbackPath)) {
        const text = new TextDecoder().decode(entry.body)
        if (!text.includes('data-resolved-theme')) {
          cache.delete(url)
          const fallback = fallbackResponse(target)
          if (fallback)
            return fallback
        }
      }
      return reply(entry, ttl)
    }
    catch {
      if (cached)
        return reply(cached, ttl)
      const fallback = fallbackResponse(target)
      if (fallback)
        return fallback
      return fail('HQ.training is unavailable', 502)
    }
  },
})
