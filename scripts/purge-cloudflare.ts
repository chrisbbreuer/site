/**
 * Purge Cloudflare's edge cache for chrisbreuer.me after a deploy so updated
 * HTML pages and fingerprinted asset links go live immediately rather than
 * waiting on stale edge cache entries.
 *
 * Uses @stacksjs/env to read CLOUDFLARE_API_TOKEN from .env.production (via
 * DOTENV_PRIVATE_KEY_PRODUCTION in CI or .env.keys locally).
 */
import process from 'node:process'
import { autoLoadEnv } from '@stacksjs/env'

const domain = process.env.APP_DOMAIN || 'chrisbreuer.me'

autoLoadEnv({ env: 'production' })

const token = String(process.env.CLOUDFLARE_API_TOKEN || '').trim()
if (!token) {
  process.stderr.write('purge-cloudflare: CLOUDFLARE_API_TOKEN is not set; skipping cache purge\n')
  process.exit(0)
}

const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
}

const zoneRes = await fetch(`https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(domain)}`, {
  headers,
  signal: AbortSignal.timeout(15000),
})
const zoneData = await zoneRes.json() as { success?: boolean, result?: Array<{ id?: string }>, errors?: unknown[] }
const zoneId = zoneData.result?.[0]?.id
if (!zoneRes.ok || !zoneData.success || !zoneId) {
  process.stderr.write(`purge-cloudflare: failed to resolve zone for ${domain}: ${JSON.stringify(zoneData.errors ?? zoneRes.status)}\n`)
  process.exit(1)
}

const purgeRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ purge_everything: true }),
  signal: AbortSignal.timeout(15000),
})
const purgeData = await purgeRes.json() as { success?: boolean, errors?: unknown[] }
if (!purgeRes.ok || !purgeData.success) {
  process.stderr.write(`purge-cloudflare: purge failed for ${domain}: ${JSON.stringify(purgeData.errors ?? purgeRes.status)}\n`)
  process.exit(1)
}

process.stdout.write(`purged Cloudflare cache for ${domain} (zone ${zoneId})\n`)
