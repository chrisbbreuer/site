export interface AppItem {
  name: string
  url: string
  text: string
  icon: string
  platform: string
  category: 'mac' | 'web' | 'dev'
  host?: string
  featured?: boolean
}

export interface PlatformItem {
  name: string
  url: string
  text: string
  icon: string
}

export interface LibraryItem {
  name: string
  url: string
  text: string
}

function displayHost(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./, '')
  }
  catch {
    return ''
  }
}

function app(item: Omit<AppItem, 'host'>): AppItem {
  return { ...item, host: displayHost(item.url) }
}

export const macApps: AppItem[] = [
  app({
    name: 'SystemCleaner',
    url: 'https://system-cleaner.app',
    icon: '/images/apps/system-cleaner.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Native macOS system cleaner and performance manager. Find what is filling your Mac, inspect system health, and review everything before removal, all locally.',
  }),
  app({
    name: 'Scout',
    url: 'https://scout.stacksjs.com',
    icon: '/images/apps/scout.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Free native launcher for Apple Silicon Macs: open apps, search clipboard history and GitHub, and install tools with Pantry straight from your keyboard.',
  }),
  app({
    name: 'Hush',
    url: 'https://github.com/stacksjs/hush',
    icon: '/images/apps/hush.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'A menu bar app that silences notifications automatically while you share your screen. Built on Stacks and Craft.',
  }),
  app({
    name: 'Uplink',
    url: 'https://uplink.stacksjs.com',
    icon: '/images/apps/uplink.webp',
    platform: 'macOS · iOS',
    category: 'mac',
    featured: true,
    text: 'Text Claude Code or Codex running on your Mac from Messages, even over satellite with no data on supported iPhones.',
  }),
  app({
    name: 'Texts',
    url: 'https://texts.stacksjs.com',
    icon: '/images/apps/texts.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Brings Messages, WhatsApp, Slack, and Discord together into one Mac inbox with a searchable local archive.',
  }),
  app({
    name: 'Barista',
    url: 'https://github.com/stacksjs/barista',
    icon: '/images/apps/barista.webp',
    platform: 'macOS',
    category: 'mac',
    text: 'Tiny native menu bar app that keeps your Mac awake (a free replacement for Caffeine and Amphetamine) and keeps your menu bar tidy.',
  }),
  app({
    name: 'Pomodoro',
    url: 'https://github.com/stacksjs/pomodoro',
    icon: '/images/apps/pomodoro.webp',
    platform: 'macOS',
    category: 'mac',
    text: 'A minimal native macOS menu bar focus timer built with stx and Craft.',
  }),
]

export const webApps: AppItem[] = [
  app({
    name: 'HQ.training',
    url: 'https://hq.training',
    icon: '/images/apps/hq-training.svg',
    platform: 'Web · iOS · Android',
    category: 'web',
    text: 'Operating system for modern gyms, coaches, and athletes: memberships, billing, scheduling, and check-in alongside training analysis from Garmin, Oura, WHOOP, and Apple Health.',
  }),
  app({
    name: 'Wildloop',
    url: 'https://wildloop.org',
    icon: '/images/apps/wildloop.webp',
    platform: 'Web · iOS',
    category: 'web',
    text: 'Trail discovery and live GPS recording with segments, clubs, challenges, and route records. Underneath is a territory game: close a loop and claim the ground inside it.',
  }),
  app({
    name: 'CommsHQ',
    url: 'https://commshq.org',
    icon: '/images/apps/commshq.webp',
    platform: 'Web · Desktop',
    category: 'web',
    text: 'Open-source, creator-first communications: email, SMS, audiences, campaigns, automations, and commerce marketing in one place.',
  }),
  app({
    name: 'Very Good Adblock',
    url: 'https://very-good-adblock.org',
    icon: '/images/apps/very-good-adblock.svg',
    platform: 'Chrome · Firefox · Safari',
    category: 'web',
    text: 'Fast, open-source Manifest V3 ad blocker that removes ads, pop-ups, and YouTube and Twitch interruptions at the source, with no telemetry.',
  }),
  app({
    name: 'Kept',
    url: 'https://github.com/stacksjs/library',
    icon: '/images/apps/kept.webp',
    platform: 'Web · macOS',
    category: 'web',
    text: 'Tasks, notes, and shareable prompt libraries in a web app and a native Mac app.',
  }),
  app({
    name: 'Postline',
    url: 'https://github.com/stacksjs/postline',
    icon: '/images/apps/postline.svg',
    platform: 'Web · Desktop',
    category: 'web',
    text: 'Compose once and publish across every social network, with queues, campaigns, analytics, listening, and a unified inbox.',
  }),
  app({
    name: 'Cursio',
    url: 'https://github.com/stacksjs/cursio',
    icon: '/images/apps/cursio.svg',
    platform: 'Web',
    category: 'web',
    text: 'A learning management system for building and running an online school.',
  }),
  app({
    name: 'Buddy Wheels',
    url: 'https://buddywheels.org',
    icon: '/images/apps/buddy-wheels.svg',
    platform: 'Hardware · Web',
    category: 'web',
    text: 'Repairable dog wheelchairs and Buddy Rover adventure carriers for days outside, inspired by Buddy.',
  }),
]

export const devApps: AppItem[] = [
  app({
    name: 'TinkerBelle',
    url: 'https://tinkerbelle.app',
    icon: '/images/apps/tinkerbelle.webp',
    platform: 'macOS · Web',
    category: 'dev',
    text: 'Run TypeScript against your app locally or on a remote server, built for the TypeScript and Bun ecosystem.',
  }),
  app({
    name: 'ReviewOS',
    url: 'https://reviewos.org',
    icon: '/images/apps/reviewos.webp',
    platform: 'Web · Self-hosted',
    category: 'dev',
    text: 'An open-source, self-hostable git forge built around fast, calm code review.',
  }),
  app({
    name: 'StatusHQ',
    url: 'https://statushq.org',
    icon: '/images/apps/statushq.webp',
    platform: 'Web · Desktop',
    category: 'dev',
    text: 'Open-source, self-hostable status pages and uptime monitoring.',
  }),
  app({
    name: 'BugHQ',
    url: 'https://bughq.org',
    icon: '/images/apps/bughq.webp',
    platform: 'Web · Desktop',
    category: 'dev',
    text: 'Open-source error tracking and AI-assisted triage: capture production errors, group duplicates into issues, and understand their impact.',
  }),
  app({
    name: 'LogHQ',
    url: 'https://loghq.org',
    icon: '/images/apps/loghq.webp',
    platform: 'Web · Desktop',
    category: 'dev',
    text: 'Open-source structured log management: ingest logs over HTTP, then search, filter, and correlate them from one dashboard.',
  }),
  app({
    name: 'AnalyticsHQ',
    url: 'https://analyticshq.org',
    icon: '/images/apps/analyticshq.webp',
    platform: 'Web · Desktop',
    category: 'dev',
    text: 'Privacy-first, cookieless web analytics: real-time visitors, sources, and conversions with no consent banner required.',
  }),
]

export const allApps: AppItem[] = [...macApps, ...webApps, ...devApps]

export const featuredMacApps: AppItem[] = macApps.filter(item => item.featured)

export const featuredPlatforms: PlatformItem[] = [
  {
    name: 'Stacks',
    url: '/stacks',
    icon: '/images/apps/stacks.webp',
    text: 'A full-stack TypeScript framework on Bun, and the open-source tools behind it.',
  },
  {
    name: 'Home',
    url: '/home',
    icon: '/images/apps/home.svg',
    text: 'A language for JavaScript and TypeScript, with the runtime of Node and Bun built in and a drop-in tsc that type-checks your project many times faster.',
  },
  {
    name: 'HQ.training',
    url: 'https://hq.training',
    icon: '/images/apps/hq-training.svg',
    text: 'Memberships, scheduling, and billing for gyms and coaches, alongside athletes\' training data.',
  },
  {
    name: 'Wildloop',
    url: 'https://wildloop.org',
    icon: '/images/apps/wildloop.webp',
    text: 'Discover trails, record runs, and claim territory by closing a loop.',
  },
  {
    name: 'TinkerBelle',
    url: 'https://tinkerbelle.app',
    icon: '/images/apps/tinkerbelle.webp',
    text: 'Run TypeScript against your app locally or on a remote server.',
  },
]

export const featuredLibraries: LibraryItem[] = [
  { name: 'dtsx', url: 'https://dtsx.org', text: 'Fast TypeScript declaration generation, with reproducible benchmarks.' },
  { name: 'ts-cloud', url: 'https://github.com/stacksjs/ts-cloud', text: 'TypeScript infrastructure and deployments for AWS, Hetzner, and SSH hosts.' },
  { name: 'ts-images', url: 'https://github.com/stacksjs/ts-images', text: 'Image conversion and optimization, backed by TypeScript codecs.' },
  { name: 'ts-spreadsheets', url: 'https://github.com/stacksjs/ts-spreadsheets', text: 'Read and write Excel and CSV files from TypeScript.' },
  { name: 'ts-charts', url: 'https://github.com/stacksjs/ts-charts', text: 'A typed, zero-dependency reimplementation of D3.' },
]
