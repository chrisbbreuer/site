// Generates text-first Open Graph cards (1200x630) for each page, matching the
// site brand: Lilex monospace, strict grayscale, a terminal `~/path` motif, and
// the avatar used minimally (small, top-left) so the focus stays on the words.
//
// This writes self-contained HTML into public/_og/, which is rendered through
// headless Chrome at 2x (1200x630) and downscaled to public/images/og/<slug>.jpg.
// Pass `--render` to render the JPGs directly and clean up `public/_og/`.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

interface Card {
  slug: string
  path: string // terminal-style path shown top-right
  title: string // large display title
  desc: string // one/two line supporting copy
}

const cards: Card[] = [
  {
    slug: 'home',
    path: '~',
    title: 'Chris Breuer',
    desc: 'Software engineer, founder of Stacks, trail runner. Building Mac apps, open-source TypeScript tools, and running long days in the mountains.',
  },
  {
    slug: 'about',
    path: '~/about',
    title: 'About',
    desc: 'Obsessed with developer and agentic tooling, and steep trails. Los Angeles based, usually on a trail with Mo.',
  },
  {
    slug: 'apps',
    path: '~/apps',
    title: 'Apps',
    desc: 'Mac apps including SystemCleaner, Scout, Hush, and Uplink, plus HQ.training, Wildloop, and the HQ suite.',
  },
  {
    slug: 'goals',
    path: '~/goals',
    title: 'Goals',
    desc: 'A billion npm downloads a month, Stacks v1.0, the Pacific Crest Trail, and every US national park.',
  },
  {
    slug: 'projects',
    path: '~/projects',
    title: 'Projects',
    desc: 'Every public repo I authored or maintain, across stacksjs, zig-utils, meemalabs, and more.',
  },
  {
    slug: 'uses',
    path: '~/uses',
    title: 'Uses',
    desc: 'The software I use, the gadgets I love, and other things I recommend.',
  },
  {
    slug: 'blog',
    path: '~/blog',
    title: 'Blog',
    desc: 'Both halves: developer and agentic tooling, and long days in the mountains. Mostly where those turn out to be the same problem.',
  },
  {
    slug: 'wip',
    path: '~/wip',
    title: 'WIP',
    desc: 'Both halves tracked one square a day: work from GitHub and fitness from HQ.training.',
  },
  {
    slug: 'stacks',
    path: '~/stacks',
    title: 'Stacks',
    desc: 'A full-stack TypeScript framework on Bun: stx templates, ORM, auth, queues, commerce, CMS, and cloud deploys.',
  },
  {
    slug: 'home-lang',
    path: '~/home',
    title: 'Home',
    desc: 'A language for JavaScript and TypeScript: a drop-in tsc, a Bun and Node runtime, and a native language in one Zig toolchain.',
  },
]

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Longer titles get a smaller size so they never wrap past one line.
function titleSize(t: string): number {
  if (t.length <= 6)
    return 132
  if (t.length <= 9)
    return 120
  if (t.length <= 16)
    return 96
  // Lilex is about 0.6em a character, and the title has ~1040px: past 16
  // characters 96px wraps ("South Mount Hawkins" is 19).
  return Math.max(56, Math.floor(1040 / (t.length * 0.62)))
}

function html(c: Card): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Lilex';
    src: url('/fonts/lilex/Lilex-var.woff2') format('woff2');
    font-weight: 300 700;
    font-display: block;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; }
  body {
    font-family: 'Lilex', ui-monospace, monospace;
    background: #0a0a0a;
    color: #ededed;
    /* faint dotted grid + a soft top-left glow for depth */
    background-image:
      radial-gradient(circle at 18% 22%, rgba(255,255,255,0.05), transparent 46%),
      radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 100% 100%, 28px 28px;
    -webkit-font-smoothing: antialiased;
  }
  .card {
    width: 1200px; height: 630px;
    padding: 72px 80px;
    display: flex; flex-direction: column;
    position: relative;
  }
  /* inset hairline frame */
  .card::before {
    content: '';
    position: absolute; inset: 40px;
    border: 1px solid #242424;
    border-radius: 14px;
    pointer-events: none;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 16px; }
  .brand img {
    width: 46px; height: 46px; border-radius: 50%;
    border: 1px solid #2c2c2c;
    object-fit: cover;
  }
  .brand span { font-size: 23px; color: #a8a8a8; letter-spacing: 0.02em; }
  .path { font-size: 21px; color: #5f5f5f; letter-spacing: 0.04em; }
  .body { margin-top: auto; margin-bottom: auto; }
  .title {
    font-size: ${titleSize(c.title)}px;
    font-weight: 600;
    line-height: 1.02;
    letter-spacing: -0.02em;
    display: flex; align-items: baseline;
  }
  .cursor {
    display: inline-block;
    width: 0.5em; height: 0.9em;
    margin-left: 0.14em;
    background: #ededed;
    transform: translateY(0.06em);
  }
  .desc {
    margin-top: 34px;
    font-size: 30px;
    line-height: 1.5;
    color: #9a9a9a;
    max-width: 900px;
    font-weight: 300;
  }
  .foot {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 21px; color: #5f5f5f; letter-spacing: 0.02em;
  }
  /* The hairline between the two footer labels is an elevation profile, the
     same ridge motif the site uses above its footer, at card scale. */
  .foot .rule {
    flex: 1; margin: 0 24px; height: 22px;
    fill: none; stroke: #242424; stroke-width: 1;
    stroke-linecap: square; stroke-linejoin: miter;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div class="brand">
        <img src="/images/avatar.png" alt="">
        <span>chris breuer</span>
      </div>
      <div class="path">${esc(c.path)}</div>
    </div>
    <div class="body">
      <div class="title">${esc(c.title)}<i class="cursor"></i></div>
      <div class="desc">${esc(c.desc)}</div>
    </div>
    <div class="foot">
      <span>chrisbreuer.me</span>
      <svg class="rule" viewBox="0 0 600 22" preserveAspectRatio="none" aria-hidden="true"><path d="${ridgePath}" vector-effect="non-scaling-stroke" /></svg>
      <span>@chrisbbreuer</span>
    </div>
  </div>
</body>
</html>`
}

// A card per post, read out of the markdown, so writing one is all it takes
// to get a share image with its own title on it. Without this every post
// shared as the generic "Blog" card, which tells a reader nothing about what
// they are being handed.
const blogDir = join(import.meta.dir, '..', 'content', 'blog')
if (existsSync(blogDir)) {
  for (const file of readdirSync(blogDir).filter(name => name.endsWith('.md')).sort()) {
    const slug = file.replace(/\.md$/, '')
    const raw = readFileSync(join(blogDir, file), 'utf-8')
    const front = raw.match(/^---\n([\s\S]*?)\n---/)
    if (!front) continue
    const field = (name: string): string => {
      const line = front[1].split('\n').find(entry => entry.trim().startsWith(`${name}:`))
      if (!line) return ''
      return line.slice(line.indexOf(':') + 1).trim().replace(/^['"]|['"]$/g, '')
    }
    const title = field('title')
    if (!title) continue
    cards.push({
      slug: `blog-${slug}`,
      path: `~/blog/${slug}`,
      title,
      desc: field('description') || field('excerpt') || 'Writing by Chris Breuer.',
    })
  }
}

// The rule along the bottom of every card is the same San Gabriel crest the
// site's footer draws, rescaled from its 1200x32 viewBox into the card's
// 600x22 one. Read from the partial so the two can never drift into being
// two different mountain ranges.
function cardRidgePath(): string {
  const partial = join(import.meta.dir, '..', 'resources', 'views', 'partials', 'footer.stx')
  const match = readFileSync(partial, 'utf-8').match(/<path d="([^"]+)"/)
  if (!match) return ''
  return match[1]
    .split(/(?=[ML])/)
    .map((step) => {
      const command = step[0]
      const [x, y] = step.slice(1).trim().split(/\s+/).map(Number)
      if (!Number.isFinite(x) || !Number.isFinite(y)) return ''
      return `${command}${((x / 1200) * 600).toFixed(1)} ${((y / 32) * 22).toFixed(1)}`
    })
    .filter(Boolean)
    .join(' ')
}

const ridgePath = cardRidgePath()

const rootDir = join(import.meta.dir, '..')
const publicDir = join(rootDir, 'public')
const outDir = join(publicDir, '_og')
const ogDir = join(publicDir, 'images', 'og')
mkdirSync(outDir, { recursive: true })
for (const c of cards) {
  writeFileSync(join(outDir, `${c.slug}.html`), html(c))
  // eslint-disable-next-line no-console
  console.log(`wrote _og/${c.slug}.html`)
}

function findChrome(): string | null {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean) as string[]

  const pwCache = join(homedir(), 'Library/Caches/ms-playwright')
  if (existsSync(pwCache)) {
    for (const entry of readdirSync(pwCache).filter(name => name.startsWith('chromium-')).sort().reverse()) {
      candidates.push(
        join(pwCache, entry, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        join(pwCache, entry, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'),
      )
    }
  }
  return candidates.find(p => existsSync(p)) ?? null
}

if (process.argv.includes('--render')) {
  const chrome = findChrome()
  if (!chrome) {
    process.stderr.write('No Chrome/Chromium binary found. Set CHROME_PATH or render public/_og/*.html manually.\n')
    process.exit(1)
  }

  const onlySlugs = new Set(
    process.argv.slice(2).filter(arg => !arg.startsWith('--')),
  )
  const toRender = onlySlugs.size > 0 ? cards.filter(c => onlySlugs.has(c.slug)) : cards
  const workDir = join(tmpdir(), `og-render-${process.pid}`)
  mkdirSync(workDir, { recursive: true })
  mkdirSync(ogDir, { recursive: true })

  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch(req) {
      const pathname = decodeURIComponent(new URL(req.url).pathname)
      const filePath = join(publicDir, pathname)
      if (existsSync(filePath))
        return new Response(Bun.file(filePath))
      return new Response('Not found', { status: 404 })
    },
  })

  try {
    for (const c of toRender) {
      const png = join(workDir, `${c.slug}.png`)
      const jpg = join(ogDir, `${c.slug}.jpg`)
      const url = `http://127.0.0.1:${server.port}/_og/${c.slug}.html`
      const proc = Bun.spawn([
        chrome,
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=2',
        '--window-size=1200,630',
        `--screenshot=${png}`,
        url,
      ], { stdout: 'ignore', stderr: 'pipe' })
      const timer = setTimeout(() => { proc.kill('SIGKILL') }, 20000)
      const code = await proc.exited
      clearTimeout(timer)
      if (code !== 0 || !existsSync(png)) {
        const stderr = await new Response(proc.stderr).text()
        throw new Error(`Chrome exited ${code} rendering ${c.slug}: ${stderr.slice(0, 400)}`)
      }
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', '-z', '630', '1200', png, '--out', jpg], {
        stdio: 'pipe',
        timeout: 10000,
      })
      // eslint-disable-next-line no-console
      console.log(`rendered images/og/${c.slug}.jpg`)
    }
  }
  finally {
    server.stop(true)
    rmSync(workDir, { recursive: true, force: true })
    rmSync(outDir, { recursive: true, force: true })
  }
}
else {
  // eslint-disable-next-line no-console
  console.log(`\n${cards.length} cards -> render with \`bun scripts/build-og.ts --render\` or at http://localhost:3000/_og/<slug>.html`)
}
