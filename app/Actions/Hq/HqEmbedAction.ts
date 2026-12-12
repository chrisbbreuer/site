import type { RequestInstance } from '@stacksjs/types'
import { Action } from '@stacksjs/actions'

/**
 * `GET /api/hq/...` - HQ.training's chart embeds on /wip, through this site.
 *
 * The page points each chart's `api` at /api/hq, so the components' code
 * (`/assets/scripts/*.js`, and the `/assets/elements/*.js` modules a script
 * imports relative to itself) and their SVGs
 * (`/api/embed/{activity|weight}/{token}.svg`) all come through here.
 *
 * A chart is kept for a day: HQ.training sends no-store, and a day-old chart
 * is fresh enough for a page that draws one square a day. Code is kept for
 * an hour, as HQ.training itself says: a loader, its element and the runtime
 * they share are cached separately, and a day apart they could disagree.
 *
 * Only this site's own tokens get through, so it never proxies anyone else's
 * chart, and only plain script names from those two folders. When
 * HQ.training is down, the last good answer is served past its time rather
 * than an error.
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
  'range',
  'ranges',
  'source',
  'theme',
  'unit',
  'units',
  'width',
  'year',
])

interface Entry { body: ArrayBuffer, type: string, fetchedAt: number }
const cache = new Map<string, Entry>()
const inFlight = new Map<string, Promise<Entry>>()

/**
 * Normalise the query string passed to HQ.training and used as the cache key.
 * Code assets take no parameters (dropping arbitrary `?bust=...` strings that
 * could evict the cache); SVG embeds keep only known parameters in sorted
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

// Never kept anywhere: Cloudflare gives an answer with no Cache-Control four
// hours in the browser, and a 404 kept that long outlives the reason for it.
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

/** The HQ.training path a request maps to and how long to keep it, or null when it is not ours to proxy. */
function upstream(request: RequestInstance): { path: string, ttl: number, isCode: boolean } | null {
  const file = String(request.getParam('file') || '')
  const folder = request.getParam('folder')
  if (folder)
    return codeFolders.has(String(folder)) && /^[a-z0-9-]+\.js$/.test(file) ? { path: `/assets/${folder}/${file}`, ttl: HOUR, isCode: true } : null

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
    // The weight chart asks for its own width, so every viewport is a new
    // URL: keep the newest few hundred, dropping the oldest first.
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
  description: 'Proxy and cache the HQ.training charts on /wip',
  method: 'GET',

  async handle(request: RequestInstance) {
    const target = upstream(request)
    if (!target)
      return fail('Not found', 404)

    const { path, ttl, isCode } = target
    const query = normalizeEmbedQuery(new URL(request.url).search, isCode)
    const url = `${origin}${path}${query}`
    const cached = cache.get(url)
    if (cached && Date.now() - cached.fetchedAt < ttl * 1000)
      return reply(cached, ttl)

    try {
      const entry = await fetchUpstream(url)
      return reply(entry, ttl)
    }
    catch {
      return cached ? reply(cached, ttl) : fail('HQ.training is unavailable', 502)
    }
  },
})
