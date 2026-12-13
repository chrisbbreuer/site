export interface AppItem {
  name: string
  url: string
  text: string
  icon: string
  platform: string
  category: 'hq' | 'mac' | 'web' | 'dev'
  github?: string
  repoSlug?: string
  host?: string
  featured?: boolean
}

export interface PlatformItem {
  name: string
  url: string
  text: string
  icon: string
  github?: string
}

export interface LibraryItem {
  name: string
  url: string
  text: string
  github?: string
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

function displayRepoSlug(github?: string): string {
  if (!github)
    return ''
  try {
    const parsed = new URL(github)
    if (parsed.hostname !== 'github.com')
      return ''
    return parsed.pathname.replace(/^\/+|\/+$/g, '')
  }
  catch {
    return ''
  }
}

function app(item: Omit<AppItem, 'host' | 'repoSlug'>): AppItem {
  return {
    ...item,
    host: displayHost(item.url),
    repoSlug: displayRepoSlug(item.github),
  }
}

export const hqApps: AppItem[] = [
  app({
    name: 'HQ Suite',
    url: 'https://hqorgs.com',
    github: 'https://github.com/hqorgs/hqorgs.com',
    icon: '/images/apps/hqorgs.svg',
    platform: 'Web · Self-hosted',
    category: 'hq',
    text: 'The open-source suite of production tools we build under HQ Orgs: errors, logs, uptime, analytics, audience, support, and maps, each self-hostable on a server you own.',
  }),
  app({
    name: 'CommsHQ',
    url: 'https://commshq.org',
    github: 'https://github.com/hqorgs/commshq',
    icon: '/images/apps/commshq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source, creator-first communications: email and SMS campaigns, audiences, automation journeys, publishing, and commerce marketing in one workspace.',
  }),
  app({
    name: 'HQ.support',
    url: 'https://hq.support',
    github: 'https://github.com/hqorgs/hq.support',
    icon: '/images/apps/hq-support.svg',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Customer support you can run yourself: a shared inbox, embeddable messenger, ticketing, and grounded knowledge with an MIT core.',
  }),
  app({
    name: 'StatusHQ',
    url: 'https://statushq.org',
    github: 'https://github.com/hqorgs/statushq',
    icon: '/images/apps/statushq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source status pages and uptime monitoring for HTTP, TLS certificates, DNS records, domain expiry, heartbeats, and ports.',
  }),
  app({
    name: 'LogHQ',
    url: 'https://loghq.org',
    github: 'https://github.com/hqorgs/loghq',
    icon: '/images/apps/loghq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source structured log management: ingest logs over HTTP, then search, filter, and correlate them by trace and request.',
  }),
  app({
    name: 'BugHQ',
    url: 'https://bughq.org',
    github: 'https://github.com/hqorgs/bughq',
    icon: '/images/apps/bughq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source error tracking and AI-assisted triage: capture production errors across web, server, mobile, and desktop, fold duplicates into issues, and trace impact.',
  }),
  app({
    name: 'AnalyticsHQ',
    url: 'https://analyticshq.org',
    github: 'https://github.com/hqorgs/analyticshq',
    icon: '/images/apps/analyticshq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Privacy-first, cookieless web analytics: real-time visitors, pages, sources, and custom events stored in Postgres you control.',
  }),
  app({
    name: 'ReportsHQ',
    url: 'https://reportshq.org',
    github: 'https://github.com/stacksjs/reportshq',
    icon: '/images/apps/reportshq.svg',
    platform: 'Web · Self-hosted',
    category: 'hq',
    text: 'Reports that run inside your own application against your own database. Describe queryable models and columns and render reports without data leaving your servers.',
  }),
  app({
    name: 'MapsHQ',
    url: 'https://mapshq.org',
    github: 'https://github.com/hqorgs/mapshq',
    icon: '/images/apps/mapshq.svg',
    platform: 'API · Web',
    category: 'hq',
    text: 'Address typeahead, geocoding, and maps APIs for North America and Europe, built on open address data.',
  }),
]

export const macApps: AppItem[] = [
  app({
    name: 'SystemCleaner',
    url: 'https://system-cleaner.app',
    github: 'https://github.com/stacksjs/system-cleaner',
    icon: '/images/apps/system-cleaner.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Native macOS system cleaner and performance manager. Find what is filling your Mac, inspect system health, and review everything before removal, all locally.',
  }),
  app({
    name: 'Scout',
    url: 'https://scout.stacksjs.com',
    github: 'https://github.com/stacksjs/launchpad',
    icon: '/images/apps/scout.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Free native launcher for Apple Silicon Macs: open apps, search clipboard history and GitHub, and install tools with Pantry straight from your keyboard.',
  }),
  app({
    name: 'Hush',
    url: 'https://github.com/stacksjs/hush',
    github: 'https://github.com/stacksjs/hush',
    icon: '/images/apps/hush.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'A menu bar app that silences notifications automatically while you share your screen. Built on Stacks and Craft.',
  }),
  app({
    name: 'Uplink',
    url: 'https://uplink.stacksjs.com',
    github: 'https://github.com/stacksjs/uplink',
    icon: '/images/apps/uplink.webp',
    platform: 'macOS · iOS',
    category: 'mac',
    featured: true,
    text: 'Text Claude Code or Codex running on your Mac from Messages, even over satellite with no data on supported iPhones.',
  }),
  app({
    name: 'Texts',
    url: 'https://texts.stacksjs.com',
    github: 'https://github.com/stacksjs/texts',
    icon: '/images/apps/texts.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Brings Messages, WhatsApp, Slack, and Discord together into one Mac inbox with a searchable local archive.',
  }),
  app({
    name: 'Barista',
    url: 'https://barista.stacksjs.com',
    github: 'https://github.com/stacksjs/barista',
    icon: '/images/apps/barista.webp',
    platform: 'macOS',
    category: 'mac',
    text: 'Tiny native menu bar app that keeps your Mac awake (a free replacement for Caffeine and Amphetamine) and keeps your menu bar tidy.',
  }),
  app({
    name: 'Near',
    url: 'https://github.com/stacksjs/remote-desk',
    github: 'https://github.com/stacksjs/remote-desk',
    icon: '/images/apps/near.webp',
    platform: 'macOS · iOS · Android · Web',
    category: 'mac',
    text: 'Calm, Apple-native screen sharing, pair collaboration, and personal Mac control built with Stacks, stx, and Craft.',
  }),
  app({
    name: 'VPN',
    url: 'https://github.com/stacksjs/vpn',
    github: 'https://github.com/stacksjs/vpn',
    icon: '/images/apps/vpn.webp',
    platform: 'macOS · iOS · Android · Web',
    category: 'mac',
    text: 'Self-hosted private VPN app across macOS, mobile, and the web, built on Stacks, stx, Craft, and ts-vpn.',
  }),
  app({
    name: 'Pomodoro',
    url: 'https://github.com/stacksjs/pomodoro',
    github: 'https://github.com/stacksjs/pomodoro',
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
    github: 'https://github.com/stacksjs/wildloop',
    icon: '/images/apps/wildloop.webp',
    platform: 'Web · iOS',
    category: 'web',
    text: 'Trail discovery and live GPS recording with segments, clubs, challenges, and route records. Underneath is a territory game: close a loop and claim the ground inside it.',
  }),
  app({
    name: 'Very Good Adblock',
    url: 'https://very-good-adblock.org',
    github: 'https://github.com/chrisbbreuer/very-good-adblock',
    icon: '/images/apps/very-good-adblock.svg',
    platform: 'Chrome · Firefox · Safari',
    category: 'web',
    text: 'Fast, open-source Manifest V3 ad blocker that removes ads, pop-ups, and YouTube and Twitch interruptions at the source, with no telemetry.',
  }),
  app({
    name: 'Library',
    url: 'https://github.com/stacksjs/library',
    github: 'https://github.com/stacksjs/library',
    icon: '/images/apps/library.webp',
    platform: 'Web · macOS',
    category: 'web',
    text: 'Tasks, notes, and shareable prompt libraries in a web app and a native Mac app.',
  }),
  app({
    name: 'Postline',
    url: 'https://github.com/stacksjs/postline',
    github: 'https://github.com/stacksjs/postline',
    icon: '/images/apps/postline.svg',
    platform: 'Web · Desktop',
    category: 'web',
    text: 'Compose once and publish across every social network, with queues, campaigns, analytics, listening, and a unified inbox.',
  }),
  app({
    name: 'Cursio',
    url: 'https://github.com/stacksjs/cursio',
    github: 'https://github.com/stacksjs/cursio',
    icon: '/images/apps/cursio.svg',
    platform: 'Web',
    category: 'web',
    text: 'A learning management system for building and running an online school.',
  }),
  app({
    name: 'Votescape',
    url: 'https://votescape.org',
    github: 'https://github.com/chrisbbreuer/votescape',
    icon: '/images/apps/votescape.svg',
    platform: 'Web',
    category: 'web',
    text: 'Interactive 3D map of how every county in every US state voted in each election from 2016 to 2026.',
  }),
  app({
    name: 'Buddy Wheels',
    url: 'https://buddywheels.org',
    github: 'https://github.com/stacksjs/buddy-wheels',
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
    github: 'https://github.com/stacksjs/tinkerbelle',
    icon: '/images/apps/tinkerbelle.webp',
    platform: 'macOS · Web',
    category: 'dev',
    text: 'Run TypeScript against your app locally or on a remote server, built for the TypeScript and Bun ecosystem.',
  }),
  app({
    name: 'ReviewOS',
    url: 'https://reviewos.org',
    github: 'https://github.com/ReviewOS/reviewos.org',
    icon: '/images/apps/reviewos.webp',
    platform: 'Web · Self-hosted',
    category: 'dev',
    text: 'An open-source, self-hostable git forge built around fast, calm code review.',
  }),
  app({
    name: 'Mail',
    url: 'https://github.com/mail-os/mail-app',
    github: 'https://github.com/mail-os/mail-app',
    icon: '/images/apps/mail.webp',
    platform: 'Web · Self-hosted',
    category: 'dev',
    text: 'Open-source, self-hostable email app and webmail built on Mail OS and Stacks.',
  }),
]

export const allApps: AppItem[] = [...hqApps, ...macApps, ...webApps, ...devApps]

export const featuredMacApps: AppItem[] = macApps.filter(item => item.featured)

export const featuredPlatforms: PlatformItem[] = [
  {
    name: 'Stacks',
    url: '/stacks',
    github: 'https://github.com/stacksjs/stacks',
    icon: '/images/apps/stacks.webp',
    text: 'A full-stack TypeScript framework on Bun, and the open-source tools behind it.',
  },
  {
    name: 'Home',
    url: '/home',
    github: 'https://github.com/home-lang/home',
    icon: '/images/apps/home.svg',
    text: 'A language for JavaScript and TypeScript, with the runtime of Node and Bun built in and a drop-in tsc that type-checks your project many times faster.',
  },
  {
    name: 'HQ Suite',
    url: 'https://hqorgs.com',
    github: 'https://github.com/hqorgs',
    icon: '/images/apps/hqorgs.svg',
    text: 'Open-source production tools we build together: CommsHQ, HQ.support, StatusHQ, LogHQ, BugHQ, AnalyticsHQ, ReportsHQ, and MapsHQ.',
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
    github: 'https://github.com/stacksjs/wildloop',
    icon: '/images/apps/wildloop.webp',
    text: 'Discover trails, record runs, and claim territory by closing a loop.',
  },
  {
    name: 'TinkerBelle',
    url: 'https://tinkerbelle.app',
    github: 'https://github.com/stacksjs/tinkerbelle',
    icon: '/images/apps/tinkerbelle.webp',
    text: 'Run TypeScript against your app locally or on a remote server.',
  },
]

export const featuredLibraries: LibraryItem[] = [
  { name: 'dtsx', url: 'https://dtsx.org', github: 'https://github.com/stacksjs/dtsx', text: 'Fast TypeScript declaration generation, with reproducible benchmarks.' },
  { name: 'ts-cloud', url: 'https://github.com/stacksjs/ts-cloud', github: 'https://github.com/stacksjs/ts-cloud', text: 'TypeScript infrastructure and deployments for AWS, Hetzner, and SSH hosts.' },
  { name: 'ts-images', url: 'https://github.com/stacksjs/ts-images', github: 'https://github.com/stacksjs/ts-images', text: 'Image conversion and optimization, backed by TypeScript codecs.' },
  { name: 'ts-spreadsheets', url: 'https://github.com/stacksjs/ts-spreadsheets', github: 'https://github.com/stacksjs/ts-spreadsheets', text: 'Read and write Excel and CSV files from TypeScript.' },
  { name: 'ts-charts', url: 'https://github.com/stacksjs/ts-charts', github: 'https://github.com/stacksjs/ts-charts', text: 'A typed, zero-dependency reimplementation of D3.' },
]
