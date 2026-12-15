export interface AppScreenshot {
  src: string
  alt: string
  caption?: string
}

export interface AppItem {
  slug: string
  name: string
  url: string
  text: string
  overview: string[]
  highlights: string[]
  stack: string[]
  icon: string
  platform: string
  category: 'hq' | 'mac' | 'web' | 'dev'
  github?: string
  repoSlug?: string
  host?: string
  featured?: boolean
  comingSoon?: boolean
  screenshots: AppScreenshot[]
  hqActivityId?: string
}

export interface PlatformItem {
  name: string
  url: string
  appSlug?: string
  text: string
  icon: string
  github?: string
  comingSoon?: boolean
}

export interface LibraryItem {
  name: string
  url: string
  text: string
  github?: string
}

export const APP_CATEGORIES: Record<AppItem['category'], string> = {
  hq: 'HQ Suite',
  mac: 'Desktop apps',
  web: 'Web and mobile apps',
  dev: 'Developer tools',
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
    slug: 'hq-suite',
    name: 'HQ Suite',
    url: 'https://hqorgs.com',
    github: 'https://github.com/hqorgs/hqorgs.com',
    icon: '/images/apps/hqorgs.svg',
    platform: 'Web · Self-hosted',
    category: 'hq',
    text: 'The open-source suite of production tools we build under HQ Orgs: errors, logs, uptime, analytics, audience, support, and maps, each self-hostable on a server you own.',
    overview: [
      'HQ Orgs brings together the operational tools every production web app ends up paying for separately: error tracking, log management, status pages, cookieless analytics, audience communications, customer support, and geocoding.',
      'Each product stands alone with its own accounts, keys, and database, and every single one deploys cleanly to a server you own or runs natively alongside a Stacks application.',
    ],
    highlights: [
      'Seven independent open-source production services under one consistent architecture',
      'Self-hostable on your own infrastructure with full ownership of your database',
      'First-class Stacks integration via single environment variables in every scaffolded app',
      'MIT licensed across the core suite so teams can inspect, extend, and contribute fixes',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Postgres'],
    screenshots: [
      {
        src: '/images/apps/screens/hq-suite-1.webp',
        alt: 'HQ Orgs overview showcasing the open-source HQ Suite products',
        caption: 'HQ Orgs: open-source tools for running software in production.',
      },
    ],
  }),
  app({
    slug: 'commshq',
    name: 'CommsHQ',
    url: 'https://commshq.org',
    github: 'https://github.com/hqorgs/commshq',
    icon: '/images/apps/commshq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source, creator-first communications: email and SMS campaigns, audiences, automation journeys, publishing, and commerce marketing in one workspace.',
    overview: [
      'CommsHQ is an open-source communications and marketing platform built for creators and product teams who want newsletters, transactional messaging, SMS, and audience automations without per-contact lock-in.',
      'It pairs campaign authoring and visual journeys with real commerce signals so your broadcasts, onboarding flows, and subscriber segments live in one clean workspace.',
    ],
    highlights: [
      'Email and SMS campaigns with audience segmentation and subscriber preferences',
      'Visual automation journeys triggered by signups, tags, or commerce events',
      'Built-in domain verification, DKIM/SPF checks, and delivery analytics',
      'Self-hostable on your own server or wired directly into Stacks apps',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'SES / SMTP'],
    screenshots: [
      {
        src: '/images/apps/screens/commshq-1.webp',
        alt: 'CommsHQ homepage and creator communications workspace',
        caption: 'CommsHQ home page and campaign workspace.',
      },
    ],
  }),
  app({
    slug: 'hq-support',
    name: 'HQ.support',
    url: 'https://hq.support',
    github: 'https://github.com/hqorgs/hq.support',
    icon: '/images/apps/hq-support.svg',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Customer support you can run yourself: a shared inbox, embeddable messenger, ticketing, and grounded knowledge with an MIT core.',
    overview: [
      'HQ.support gives product teams a fast shared inbox, embeddable live messenger, structured ticketing, and a grounded help center without per-seat SaaS creep.',
      'Its open-source MIT core runs on Bun, TypeScript, and Stacks so you can host customer conversations on your own infrastructure and wire them directly into your user database.',
    ],
    highlights: [
      'Shared team inbox with assignments, internal notes, and SLA tracking',
      'Embeddable customer messenger widget for web and desktop apps',
      'Knowledge base articles grounded in your real product documentation',
      'AI-assisted triage and reply drafting without locking away your history',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'ts-css'],
    screenshots: [
      {
        src: '/images/apps/screens/hq-support-1.webp',
        alt: 'HQ.support customer support platform landing view',
        caption: 'HQ.support: customer support you can run yourself.',
      },
      {
        src: '/images/apps/screens/hq-support-2.webp',
        alt: 'HQ.support inbox and messaging workspace preview',
        caption: 'Shared inbox, tickets, and embeddable messenger.',
      },
    ],
  }),
  app({
    slug: 'statushq',
    name: 'StatusHQ',
    url: 'https://statushq.org',
    github: 'https://github.com/hqorgs/statushq',
    icon: '/images/apps/statushq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source status pages and uptime monitoring for HTTP, TLS certificates, DNS records, domain expiry, heartbeats, and ports.',
    overview: [
      'StatusHQ monitors your endpoints, TLS certificates, DNS records, domain expiration dates, cron heartbeats, and TCP ports from one lightweight service.',
      'When something degrades, it notifies your team and publishes clear incident timelines on a fast, customizable public status page.',
    ],
    highlights: [
      'Monitors HTTP endpoints, TLS certs, DNS records, domain expiry, ports, and cron heartbeats',
      'Public and private status pages with incident updates and historical uptime bars',
      'Multi-channel alerting via email, Discord, Slack, and webhooks',
      'MIT licensed and simple to self-host on a small VPS',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'SQLite / Postgres'],
    screenshots: [
      {
        src: '/images/apps/screens/statushq-1.webp',
        alt: 'StatusHQ uptime monitoring and public status page',
        caption: 'StatusHQ uptime monitor and public status page.',
      },
    ],
  }),
  app({
    slug: 'loghq',
    name: 'LogHQ',
    url: 'https://loghq.org',
    github: 'https://github.com/hqorgs/loghq',
    icon: '/images/apps/loghq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source structured log management: ingest logs over HTTP, then search, filter, and correlate them by trace and request.',
    overview: [
      'LogHQ ingests structured JSON logs from anything that can send an HTTP request, then gives engineers instant full-text search, field filtering, and trace correlation.',
      'Built to replace bloated, expensive log pipelines with a focused interface that stays fast during production incidents.',
    ],
    highlights: [
      'HTTP log ingestion compatible with servers, workers, CLIs, and edge functions',
      'Structured field filtering, live tailing, and saved incident queries',
      'Trace and request ID correlation across distributed services',
      'Predictable self-hosted storage with configurable retention windows',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Postgres'],
    screenshots: [
      {
        src: '/images/apps/screens/loghq-1.webp',
        alt: 'LogHQ structured log management interface',
        caption: 'LogHQ: structured log search and request correlation.',
      },
    ],
  }),
  app({
    slug: 'bughq',
    name: 'BugHQ',
    url: 'https://bughq.org',
    github: 'https://github.com/hqorgs/bughq',
    icon: '/images/apps/bughq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Open-source error tracking and AI-assisted triage: capture production errors across web, server, mobile, and desktop, fold duplicates into issues, and trace impact.',
    overview: [
      'BugHQ captures uncaught exceptions, stack traces, breadcrumbs, and release metadata from browsers, Node/Bun servers, mobile apps, and desktop apps.',
      'It folds noisy duplicate events into clean issues, highlights affected users and releases, and helps teams triage root causes quickly.',
    ],
    highlights: [
      'Lightweight SDKs for browsers, Bun/Node servers, mobile, and desktop apps',
      'Automatic issue fingerprinting, stack-trace symbolication, and release tracking',
      'AI-assisted root-cause summaries and fix suggestions',
      'Open-source and self-hostable with full control over sensitive stack data',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Postgres'],
    screenshots: [
      {
        src: '/images/apps/screens/bughq-1.webp',
        alt: 'BugHQ error tracking landing page and SDK setup',
        caption: 'BugHQ: error tracking and issue triage for teams shipping software.',
      },
    ],
  }),
  app({
    slug: 'analyticshq',
    name: 'AnalyticsHQ',
    url: 'https://analyticshq.org',
    github: 'https://github.com/hqorgs/analyticshq',
    icon: '/images/apps/analyticshq.webp',
    platform: 'Web · Desktop',
    category: 'hq',
    text: 'Privacy-first, cookieless web analytics: real-time visitors, pages, sources, and custom events stored in Postgres you control.',
    overview: [
      'AnalyticsHQ tracks pageviews, referrers, UTM campaigns, devices, and custom conversion events from a tiny script with zero cookies and no consent banners required.',
      'This very site runs on AnalyticsHQ. Everything lives cleanly in Postgres on infrastructure you own.',
    ],
    highlights: [
      'Cookieless, GDPR-friendly tracking with a lightweight script',
      'Real-time visitor feed, top pages, referrers, and custom goals',
      'SPA navigation support out of the box via History API hooks',
      'Open-source, self-hostable, and stored in your own Postgres database',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Postgres'],
    screenshots: [
      {
        src: '/images/apps/screens/analyticshq-1.webp',
        alt: 'AnalyticsHQ cookieless web analytics dashboard',
        caption: 'AnalyticsHQ: privacy-first web analytics without consent banners.',
      },
    ],
  }),
  app({
    slug: 'reportshq',
    name: 'ReportsHQ',
    url: 'https://reportshq.org',
    github: 'https://github.com/stacksjs/reportshq',
    icon: '/images/apps/reportshq.svg',
    platform: 'Web · Self-hosted',
    category: 'hq',
    text: 'Reports that run inside your own application against your own database. Describe queryable models and columns and render reports without data leaving your servers.',
    overview: [
      'ReportsHQ embeds directly inside your application so teams can build, filter, schedule, and export reports straight against their live models and tables.',
      'Because queries run inside your own backend, sensitive business records never have to be copied into third-party BI clouds.',
    ],
    highlights: [
      'Visual report builder backed directly by your declared application models and columns',
      'Scheduled recurring reports delivered automatically to stakeholders',
      'Safe sharing links, CSV/spreadsheet exports, and role-scoped visibility',
      'Offline license verification with zero external data exfiltration',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'ts-spreadsheets'],
    screenshots: [
      {
        src: '/images/apps/screens/reportshq-1.webp',
        alt: 'ReportsHQ visual report builder interface',
        caption: 'Visual report builder wired directly to your application models.',
      },
      {
        src: '/images/apps/screens/reportshq-2.webp',
        alt: 'ReportsHQ automated scheduled reports configuration',
        caption: 'Automated recurring reports delivered on your schedule.',
      },
      {
        src: '/images/apps/screens/reportshq-3.webp',
        alt: 'ReportsHQ report sharing and export controls',
        caption: 'Scoped sharing and clean exports straight from your own database.',
      },
    ],
  }),
  app({
    slug: 'mapshq',
    name: 'MapsHQ',
    url: 'https://mapshq.org',
    github: 'https://github.com/hqorgs/mapshq',
    icon: '/images/apps/mapshq.svg',
    platform: 'API · Web',
    category: 'hq',
    text: 'Address typeahead, geocoding, and maps APIs for North America and Europe, built on open address data.',
    overview: [
      'MapsHQ delivers low-latency address autocomplete, forward and reverse geocoding, and clean map APIs across North America and Europe on top of open geospatial datasets.',
      'Built as an affordable, self-hostable alternative to proprietary places APIs with transparent pricing and MIT-licensed code.',
    ],
    highlights: [
      'Sub-50ms address typeahead and autocomplete for checkout and onboarding forms',
      'Forward and reverse geocoding across North America and Europe',
      'Built on open address data with zero vendor lock-in',
      'Drop-in API keys for Stacks and standard web frontends',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'Open Geospatial Data'],
    screenshots: [
      {
        src: '/images/apps/screens/mapshq-1.webp',
        alt: 'MapsHQ address autocomplete and geocoding API preview',
        caption: 'MapsHQ: fast address search and geocoding built on open data.',
      },
    ],
  }),
]

export const macApps: AppItem[] = [
  app({
    slug: 'system-cleaner',
    name: 'SystemCleaner',
    url: 'https://system-cleaner.app',
    github: 'https://github.com/stacksjs/system-cleaner',
    icon: '/images/apps/system-cleaner.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Native macOS system cleaner and performance manager. Find what is filling your Mac, inspect system health, and review everything before removal, all locally.',
    overview: [
      'SystemCleaner is a fast, native macOS utility for reclaiming disk space, inspecting background processes, uninstalling leftover app bundles cleanly, and monitoring Mac health.',
      'Every scan runs 100% locally on your Mac with zero telemetry and a clear review step before anything is deleted.',
    ],
    highlights: [
      'Smart storage scan that surfaces Xcode caches, build artifacts, logs, and large forgotten files',
      'Real-time CPU, memory, thermal, and startup item visibility',
      'Complete app uninstaller that cleans up orphaned preferences and support files',
      'Local-first privacy with explicit review before removing a single byte',
    ],
    stack: ['macOS', 'Stacks', 'Craft', 'stx', 'TypeScript'],
    screenshots: [
      {
        src: '/images/apps/screens/system-cleaner-1.webp',
        alt: 'SystemCleaner macOS overview screen showing system health and quick actions',
        caption: 'System health overview and quick scan summary.',
      },
      {
        src: '/images/apps/screens/system-cleaner-2.webp',
        alt: 'SystemCleaner storage breakdown view',
        caption: 'Storage explorer showing what is taking up disk space.',
      },
      {
        src: '/images/apps/screens/system-cleaner-3.webp',
        alt: 'SystemCleaner safe cleanup review list',
        caption: 'Categorized cleanup review before removing anything.',
      },
      {
        src: '/images/apps/screens/system-cleaner-4.webp',
        alt: 'SystemCleaner performance and resource monitor',
        caption: 'Live performance, memory, and background item controls.',
      },
    ],
  }),
  app({
    slug: 'scout',
    name: 'Scout',
    url: 'https://scout.stacksjs.com',
    github: 'https://github.com/stacksjs/launchpad',
    icon: '/images/apps/scout.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'Free native launcher for Apple Silicon Macs: open apps, search clipboard history and GitHub, and install tools with Pantry straight from your keyboard.',
    overview: [
      'Scout is a keyboard-first native launcher built for Apple Silicon Macs. It launches applications instantaneously, searches your clipboard history, runs quick calculations, queries GitHub repos and PRs, and manages developer packages via Pantry.',
      'Designed to stay light, fast, and free without requiring a cloud account.',
    ],
    highlights: [
      'Instant app launching and file search tuned for Apple Silicon',
      'Searchable clipboard history with quick paste and pinning',
      'Built-in GitHub repository, issue, and PR navigation',
      'Integrated Pantry package search and one-keystroke tool installation',
    ],
    stack: ['macOS', 'Apple Silicon', 'Stacks', 'Craft', 'Pantry'],
    screenshots: [
      {
        src: '/images/apps/screens/scout-1.webp',
        alt: 'Scout native Mac launcher searching applications',
        caption: 'Instant application launcher with keyboard-first results.',
      },
      {
        src: '/images/apps/screens/scout-2.webp',
        alt: 'Scout clipboard history search view',
        caption: 'Searchable clipboard history right from the launcher.',
      },
      {
        src: '/images/apps/screens/scout-3.webp',
        alt: 'Scout GitHub integration view',
        caption: 'Jump straight into GitHub repositories, issues, and pull requests.',
      },
      {
        src: '/images/apps/screens/scout-4.webp',
        alt: 'Scout Pantry package manager search',
        caption: 'Install developer tools through Pantry without leaving the keyboard.',
      },
    ],
  }),
  app({
    slug: 'hush',
    name: 'Hush',
    url: 'https://github.com/stacksjs/hush',
    github: 'https://github.com/stacksjs/hush',
    icon: '/images/apps/hush.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    text: 'A menu bar app that silences notifications automatically while you share your screen. Built on Stacks and Craft.',
    overview: [
      'Hush sits quietly in your macOS menu bar and detects when you start sharing your screen in Zoom, Google Meet, Slack, Discord, or Microsoft Teams.',
      'The moment a share starts, Hush enables Do Not Disturb automatically and restores your normal notifications as soon as you stop presenting.',
    ],
    highlights: [
      'Automatic screen-share detection across Zoom, Meet, Slack, Discord, and Teams',
      'Zero manual toggling before demos, client calls, or recordings',
      'Native menu bar UI with light and dark macOS appearance support',
      'Open-source and built cleanly on Stacks and Craft',
    ],
    stack: ['macOS', 'Stacks', 'Craft', 'stx', 'TypeScript'],
    screenshots: [
      {
        src: '/images/apps/screens/hush-1.webp',
        alt: 'Hush macOS menu bar popover in dark mode',
        caption: 'Hush menu bar popover in dark mode.',
      },
      {
        src: '/images/apps/screens/hush-2.webp',
        alt: 'Hush macOS menu bar popover in light mode',
        caption: 'Hush menu bar popover in light mode.',
      },
    ],
  }),
  app({
    slug: 'uplink',
    name: 'Uplink',
    url: 'https://uplink.stacksjs.com',
    github: 'https://github.com/stacksjs/uplink',
    icon: '/images/apps/uplink.webp',
    platform: 'macOS · iOS',
    category: 'mac',
    featured: true,
    text: 'Text Claude Code or Codex running on your Mac from Messages, even over satellite with no data on supported iPhones.',
    overview: [
      'Uplink bridges Apple Messages to AI coding agents running locally on your Mac so you can kick off tasks, check build status, or steer Claude Code and Codex while away from your desk.',
      'Because it works over standard Messages, it even keeps working over iPhone satellite messaging when you are out on a trail with zero cell service.',
    ],
    highlights: [
      'Send prompts and receive concise progress replies right in Apple Messages',
      'Works with Claude Code and Codex sessions running on your own Mac',
      'Supports off-grid satellite messaging on compatible iPhones',
      'Simple macOS menu bar pairing with strict sender allowlisting',
    ],
    stack: ['macOS', 'Messages', 'Stacks', 'Craft', 'Bun'],
    screenshots: [
      {
        src: '/images/apps/screens/uplink-1.webp',
        alt: 'Uplink overview showing Messages control of coding agents over satellite',
        caption: 'Control local Mac coding agents straight from Messages.',
      },
      {
        src: '/images/apps/screens/uplink-2.webp',
        alt: 'Uplink macOS menu bar setup interface',
        caption: 'Menu bar pairing and agent bridge configuration.',
      },
    ],
  }),
  app({
    slug: 'texts',
    name: 'Texts',
    url: 'https://texts.stacksjs.com',
    github: 'https://github.com/stacksjs/texts',
    icon: '/images/apps/texts.webp',
    platform: 'macOS',
    category: 'mac',
    featured: true,
    comingSoon: true,
    text: 'Brings Messages, WhatsApp, Slack, and Discord together into one Mac inbox with a searchable local archive.',
    overview: [
      'Texts unifies Messages, WhatsApp, Slack, and Discord into one calm native Mac inbox while keeping a fast, locally indexed archive of your conversations.',
      'Currently in active development and coming soon for macOS.',
    ],
    highlights: [
      'Single unified Mac inbox across Messages, WhatsApp, Slack, and Discord',
      'Fast local full-text search across every archived conversation',
      'Keyboard-first triage with snooze, unread filtering, and quick reply',
      'Local-first storage so your message history stays on your machine',
    ],
    stack: ['macOS', 'Stacks', 'Craft', 'SQLite', 'TypeScript'],
    screenshots: [
      {
        src: '/images/apps/screens/texts-1.webp',
        alt: 'Texts unified Mac inbox in dark mode',
        caption: 'Unified inbox in dark mode.',
      },
      {
        src: '/images/apps/screens/texts-2.webp',
        alt: 'Texts instant archive search interface',
        caption: 'Instant search across archived conversations.',
      },
      {
        src: '/images/apps/screens/texts-3.webp',
        alt: 'Texts unified Mac inbox in light mode',
        caption: 'Unified inbox in light mode.',
      },
    ],
  }),
  app({
    slug: 'barista',
    name: 'Barista',
    url: 'https://barista.stacksjs.com',
    github: 'https://github.com/stacksjs/barista',
    icon: '/images/apps/barista.webp',
    platform: 'macOS',
    category: 'mac',
    text: 'Tiny native menu bar app that keeps your Mac awake (a free replacement for Caffeine and Amphetamine) and keeps your menu bar tidy.',
    overview: [
      'Barista is a focused native menu bar utility that prevents your Mac from sleeping during long builds, uploads, or presentations, with simple duration presets and menu bar tidying.',
      'Built as a clean, open-source replacement for Caffeine and Amphetamine.',
    ],
    highlights: [
      'One-click keep-awake toggle right from the macOS menu bar',
      'Quick timed presets (15 minutes, 1 hour, 2 hours, indefinitely)',
      'Lightweight footprint with zero background bloat',
      'Free and open source on GitHub',
    ],
    stack: ['macOS', 'Stacks', 'Craft', 'TypeScript'],
    screenshots: [
      {
        src: '/images/apps/screens/barista-1.webp',
        alt: 'Barista active keep-awake state in the macOS menu bar',
        caption: 'Keep-awake active from the menu bar.',
      },
      {
        src: '/images/apps/screens/barista-2.webp',
        alt: 'Barista timed session countdown popover',
        caption: 'Timed keep-awake countdown presets.',
      },
    ],
  }),
  app({
    slug: 'near',
    name: 'Near',
    url: 'https://github.com/stacksjs/remote-desk',
    github: 'https://github.com/stacksjs/remote-desk',
    icon: '/images/apps/near.webp',
    platform: 'macOS · iOS · Android · Web',
    category: 'mac',
    comingSoon: true,
    text: 'Calm, Apple-native screen sharing, pair collaboration, and personal Mac control built with Stacks, stx, and Craft.',
    overview: [
      'Near is our upcoming screen-sharing and personal remote-desktop app designed for low-latency pair programming and accessing your own Mac from another device without enterprise VDI clutter.',
      'Built on ts-remote-desk, Stacks, stx, and Craft across macOS, iOS, Android, and the web.',
    ],
    highlights: [
      'Low-latency peer-to-peer screen sharing for pair programming and debugging',
      'Personal Mac remote access from iOS, Android, or any browser',
      'Apple-native feel with clean permissions and end-to-end encrypted sessions',
      'Open-source architecture powered by ts-remote-desk and Craft',
    ],
    stack: ['macOS', 'iOS', 'Stacks', 'Craft', 'ts-remote-desk'],
    screenshots: [],
  }),
  app({
    slug: 'vpn',
    name: 'VPN',
    url: 'https://github.com/stacksjs/vpn',
    github: 'https://github.com/stacksjs/vpn',
    icon: '/images/apps/vpn.webp',
    platform: 'macOS · iOS · Android · Web',
    category: 'mac',
    comingSoon: true,
    text: 'Self-hosted private VPN app across macOS, mobile, and the web, built on Stacks, stx, Craft, and ts-vpn.',
    overview: [
      'VPN makes spinning up and connecting to your own private WireGuard-based VPN effortless across your Mac, phone, and team servers.',
      'Currently in development on top of ts-vpn, Stacks, and Craft, giving you private networking without trusting third-party consumer VPN logs.',
    ],
    highlights: [
      'Self-hosted private VPN nodes deployed to your own cloud or home hardware',
      'Unified native client experience across macOS, iOS, Android, and web',
      'Simple device provisioning, peer management, and split-tunnel routing',
      'Open source and powered by ts-vpn',
    ],
    stack: ['macOS', 'iOS', 'Stacks', 'Craft', 'ts-vpn'],
    screenshots: [],
  }),
  app({
    slug: 'pomodoro',
    name: 'Pomodoro',
    url: 'https://github.com/stacksjs/pomodoro',
    github: 'https://github.com/stacksjs/pomodoro',
    icon: '/images/apps/pomodoro.webp',
    platform: 'macOS',
    category: 'mac',
    text: 'A minimal native macOS menu bar focus timer built with stx and Craft.',
    overview: [
      'Pomodoro is a distraction-free macOS menu bar timer built for deep work blocks and intentional breaks.',
      'No accounts, no gamified streaks, just a crisp countdown in the menu bar with configurable focus and break intervals.',
    ],
    highlights: [
      'Minimal menu bar countdown always one click away',
      'Customizable focus sessions, short breaks, and long breaks',
      'Subtle native notifications when an interval finishes',
      'Built with stx and Craft as a compact open-source Mac app',
    ],
    stack: ['macOS', 'stx', 'Craft', 'TypeScript'],
    screenshots: [],
  }),
]

export const webApps: AppItem[] = [
  app({
    slug: 'hq-training',
    name: 'HQ.training',
    url: 'https://hq.training',
    icon: '/images/apps/hq-training.svg',
    platform: 'Web · iOS · Android',
    category: 'web',
    text: 'Operating system for modern gyms, coaches, and athletes: memberships, billing, scheduling, and check-in alongside training analysis from Garmin, Oura, WHOOP, and Apple Health.',
    overview: [
      'HQ.training combines two worlds that usually live in separate tools: complete gym and coaching operations (memberships, billing, class scheduling, check-in, and CRM) alongside deep endurance and recovery analytics.',
      'Powered by our open-source ts-health drivers, it syncs activities and biometrics from Garmin, Oura, WHOOP, Apple Health, TrainingPeaks, Fitbit, and Withings, and generates embeddable route map cards and shareable social graphics automatically.',
    ],
    highlights: [
      'Memberships, recurring billing, class schedules, check-in, and coach CRM',
      'Automatic sync with Garmin, Oura, WHOOP, Apple Health, and TrainingPeaks via ts-health',
      'Interactive route analysis, elevation profiles, moving-time accuracy, and recovery trends',
      'Embeddable web components (`<hq-activity-card>`) and auto-generated share cards',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'ts-health', 'Postgres', 'Craft'],
    hqActivityId: 'o2t9ip0j1q4909qohwan',
    screenshots: [
      {
        src: '/images/blog/santa-barbara/hq-santa-barbara-lg.webp',
        alt: 'HQ.training auto-generated share card for the Santa Monica to Santa Barbara 62 mile coastal run',
        caption: 'Auto-generated HQ.training social share card from real Garmin GPX telemetry.',
      },
    ],
  }),
  app({
    slug: 'wildloop',
    name: 'Wildloop',
    url: 'https://wildloop.org',
    github: 'https://github.com/stacksjs/wildloop',
    icon: '/images/apps/wildloop.webp',
    platform: 'Web · iOS',
    category: 'web',
    text: 'Trail discovery and live GPS recording with segments, clubs, challenges, and route records. Underneath is a territory game: close a loop and claim the ground inside it.',
    overview: [
      'Wildloop is a trail running and outdoor GPS platform built around discovery, local clubs, segments, and route records.',
      'Underneath the classic trail tracker sits a real-world territory layer: run or ride a closed loop and claim the ground inside it, turning everyday training routes into friendly local competition.',
    ],
    highlights: [
      'Trail discovery with elevation profiles, surface notes, and GPX exports',
      'Live GPS recording, segments, route records, clubs, and seasonal challenges',
      'Territory loop game that rewards closing loops on the map',
      'Open source and built on Stacks and Craft',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'Craft', 'Maps'],
    screenshots: [
      {
        src: '/images/apps/screens/wildloop-1.webp',
        alt: 'Wildloop trail discovery and route mapping card',
        caption: 'Trail discovery and route profiles.',
      },
      {
        src: '/images/apps/screens/wildloop-2.webp',
        alt: 'Wildloop territory loop capture feature',
        caption: 'Close a loop on the trail to claim territory on the map.',
      },
      {
        src: '/images/apps/screens/wildloop-3.webp',
        alt: 'Wildloop clubs and group challenges view',
        caption: 'Local trail clubs, segments, and seasonal challenges.',
      },
    ],
  }),
  app({
    slug: 'openfarm',
    name: 'OpenFarm.ing',
    url: 'https://openfarm.ing',
    github: 'https://github.com/theopenfarm/openfarm.ing',
    icon: '/images/apps/openfarm.svg',
    platform: 'Hardware · Web',
    category: 'web',
    text: 'Autonomous drone scouting and precision treatment prescriptions for farms: detect weeds, disease, and dry ground so sprayers only treat the hectares that need it.',
    overview: [
      'OpenFarm.ing combines autonomous drone scouting with computer-vision field models to pinpoint weeds by species, early plant disease, and dry canopy stress before problems spread.',
      'Those detections compile into prescription maps that existing farm machinery can load directly. On our demonstration field, targeted prescriptions reduced boom spray coverage from 24.6 hectares down to just 4.34 hectares.',
    ],
    highlights: [
      'Autonomous fixed-route field scouting with repeatable aerial baselines',
      'Species-level weed detection, disease divergence alerts, and canopy thermal stress mapping',
      'Generates standard prescription files compatible with existing farm sprayers',
      'Open documentation covering hardware, suppliers, software stack, and field economics',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'Computer Vision', 'Drone Telemetry'],
    screenshots: [
      {
        src: '/images/apps/screens/openfarm-1.webp',
        alt: 'OpenFarm.ing aerial field mapping and crop health analysis',
        caption: 'High-resolution field mapping and baseline divergence tracking.',
      },
      {
        src: '/images/apps/screens/openfarm-2.webp',
        alt: 'OpenFarm.ing targeted weed control prescription map',
        caption: 'Targeted weed control prescriptions that spray only affected zones.',
      },
      {
        src: '/images/apps/screens/openfarm-3.webp',
        alt: 'OpenFarm.ing autonomous agricultural drone scouting service',
        caption: 'Autonomous drone scouting across full agricultural fields.',
      },
    ],
  }),
  app({
    slug: 'very-good-adblock',
    name: 'Very Good Adblock',
    url: 'https://very-good-adblock.org',
    github: 'https://github.com/chrisbbreuer/very-good-adblock',
    icon: '/images/apps/very-good-adblock.svg',
    platform: 'Chrome · Firefox · Safari',
    category: 'web',
    text: 'Fast, open-source Manifest V3 ad blocker that removes ads, pop-ups, and YouTube and Twitch interruptions at the source, with no telemetry.',
    overview: [
      'Very Good Adblock is a modern Manifest V3 browser extension built for speed and transparency. It blocks intrusive ads, trackers, pop-ups, and video interruptions across Chrome, Firefox, and Safari.',
      'Zero analytics, zero "acceptable ads" deals, and a clean dashboard to inspect blocked requests or whitelist sites you want to support.',
    ],
    highlights: [
      'Native Manifest V3 declarative filtering with minimal memory overhead',
      'Blocks display ads, pop-ups, trackers, and YouTube and Twitch interruptions',
      'Cross-browser support for Chrome, Firefox, and Safari',
      '100% open source with zero telemetry or sponsored allowlists',
    ],
    stack: ['Manifest V3', 'TypeScript', 'Chrome', 'Firefox', 'Safari'],
    screenshots: [
      {
        src: '/images/apps/screens/very-good-adblock-1.webp',
        alt: 'Very Good Adblock extension dashboard showing blocked requests and filter lists',
        caption: 'Clean extension dashboard with filter controls and per-site toggles.',
      },
    ],
  }),
  app({
    slug: 'dakine',
    name: 'Dakine',
    url: 'https://github.com/stacksjs/library',
    github: 'https://github.com/stacksjs/library',
    icon: '/images/apps/dakine.webp',
    platform: 'Web · macOS',
    category: 'web',
    featured: true,
    text: 'Notes, todos, and shareable prompt libraries in a calm web app and native Mac app with subtle Hawaiian flair.',
    overview: [
      'Dakine (formerly Library) brings personal todos, fast markdown notes, and reusable AI prompt libraries together in one clean workspace across the web and macOS.',
      'Built to feel relaxed and uncluttered: capture a task, jot down a note, or share a tested prompt collection with your team without fighting heavy project-management bloat.',
    ],
    highlights: [
      'Fast daily todos, lists, and keyboard-driven capture',
      'Clean markdown notes with instant search and organization',
      'Shareable prompt libraries for individuals and engineering teams',
      'Runs both as a web app and a native macOS desktop app via Craft',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Craft'],
    screenshots: [],
  }),
  app({
    slug: 'postline',
    name: 'Postline',
    url: 'https://github.com/stacksjs/postline',
    github: 'https://github.com/stacksjs/postline',
    icon: '/images/apps/postline.svg',
    platform: 'Web · Desktop',
    category: 'web',
    text: 'Compose once and publish across every social network, with queues, campaigns, analytics, listening, and a unified inbox.',
    overview: [
      'Postline lets creators and teams write once, preview per-platform formatting, and schedule posts across X, Bluesky, LinkedIn, Mastodon, and more from one calm publishing queue.',
      'Alongside scheduling, it includes campaign grouping, engagement analytics, keyword listening, and a unified reply inbox.',
    ],
    highlights: [
      'Multi-network composer with thread support and live platform previews',
      'Visual publishing queue and scheduled campaign calendars',
      'Unified inbox for replies and mentions across connected accounts',
      'Self-hostable open-source social publishing stack',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx', 'Craft'],
    screenshots: [
      {
        src: '/images/apps/screens/postline-1.webp',
        alt: 'Postline multi-network post composer in dark mode',
        caption: 'Multi-network composer with live preview in dark mode.',
      },
      {
        src: '/images/apps/screens/postline-2.webp',
        alt: 'Postline scheduled publishing queue in dark mode',
        caption: 'Visual publishing queue and campaign schedule.',
      },
      {
        src: '/images/apps/screens/postline-3.webp',
        alt: 'Postline multi-network composer in light mode',
        caption: 'Composer workspace in light mode.',
      },
    ],
  }),
  app({
    slug: 'cursio',
    name: 'Cursio',
    url: 'https://github.com/stacksjs/cursio',
    github: 'https://github.com/stacksjs/cursio',
    icon: '/images/apps/cursio.svg',
    platform: 'Web',
    category: 'web',
    comingSoon: true,
    text: 'A learning management system for building and running an online school.',
    overview: [
      'Cursio is an open-source learning management system for instructors and teams who want to publish courses, video lessons, quizzes, and student communities on their own domain.',
      'Currently in active development and coming soon.',
    ],
    highlights: [
      'Structured course curriculum builder with chapters, lessons, and downloads',
      'Student progress tracking, quizzes, and completion certificates',
      'Built-in payments and memberships powered by Stacks commerce',
      'Self-hostable on your own domain with zero platform revenue share',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'stx'],
    screenshots: [],
  }),
  app({
    slug: 'votescape',
    name: 'Votescape',
    url: 'https://votescape.org',
    github: 'https://github.com/chrisbbreuer/votescape',
    icon: '/images/apps/votescape.svg',
    platform: 'Web',
    category: 'web',
    text: 'Interactive 3D map of how every county in every US state voted in each election from 2016 to 2026.',
    overview: [
      'Votescape renders every US county as a 3D prism extruded by total votes cast and colored by vote margin, making population density and election swings immediately legible rather than distorted by land area.',
      'Scrub smoothly across election cycles from 2016 to 2026, inspect county-level shifts, and compare state breakdowns directly in the browser.',
    ],
    highlights: [
      'County-by-county 3D prism map scaled by actual vote totals',
      'Election timeline comparing cycles from 2016 through 2026',
      'Interactive pan, tilt, zoom, and instant county tooltip breakdowns',
      'Fast client-side rendering with open-source data pipeline',
    ],
    stack: ['Stacks', 'TypeScript', 'WebGL', 'Open Election Data'],
    screenshots: [
      {
        src: '/images/apps/screens/votescape-1.webp',
        alt: 'Votescape 3D US county election map visualization',
        caption: 'Every US county rendered as a 3D prism scaled by total votes.',
      },
    ],
  }),
  app({
    slug: 'buddy-wheels',
    name: 'Buddy Wheels',
    url: 'https://buddywheels.org',
    github: 'https://github.com/stacksjs/buddy-wheels',
    icon: '/images/apps/buddy-wheels.svg',
    platform: 'Hardware · Web',
    category: 'web',
    comingSoon: true,
    text: 'Repairable dog wheelchairs and Buddy Rover adventure carriers for days outside, inspired by Buddy.',
    overview: [
      'Buddy Wheels started from wanting our dog Buddy to keep getting outside comfortably as his mobility changed. The project brings together open, repairable dog wheelchair designs and the Buddy Rover all-terrain carrier.',
      'We are refining the hardware designs, sizing guides, and build documentation ahead of launch.',
    ],
    highlights: [
      'Repairable, modular wheelchair frames designed around accessible parts and 3D-printable fittings',
      'Sized across XS through XL with open print and assembly guides',
      'Buddy Rover adventure carrier designed for longer trails and uneven ground',
      'Open hardware designs and documentation published on GitHub',
    ],
    stack: ['Open Hardware', 'CAD / 3D Printing', 'Stacks', 'stx'],
    screenshots: [
      {
        src: '/images/apps/screens/buddy-wheels-1.webp',
        alt: 'Buddy Wheels repairable dog wheelchair design concept',
        caption: 'Modular, repairable dog wheelchair concept.',
      },
      {
        src: '/images/apps/screens/buddy-wheels-2.webp',
        alt: 'Buddy Rover outdoor adventure carrier concept',
        caption: 'Buddy Rover carrier designed for days outside on the trail.',
      },
    ],
  }),
]

export const devApps: AppItem[] = [
  app({
    slug: 'stacks-dashboard',
    name: 'Stacks Dashboard',
    url: 'https://stacksjs.com/dashboard',
    github: 'https://github.com/stacksjs/stacks',
    icon: '/images/apps/stacks.webp',
    platform: 'Web · Desktop',
    category: 'dev',
    text: 'Full-featured admin and operations dashboard built into Stacks: manage models, commerce, content, queues, logs, mailboxes, servers, DNS, and deployments from one interface.',
    overview: [
      'Stacks Dashboard ships out of the box with every Stacks application, giving teams more than a hundred ready-to-use views across data models, commerce, CMS publishing, background queues, logs, mail, analytics, and cloud infrastructure.',
      'It adapts automatically to your models and config, supports multiple light and dark themes, and runs both in the browser and as a native desktop app via Craft.',
    ],
    highlights: [
      'Auto-wired CRUD and management views for every model in your application',
      'Built-in views for queues, jobs, logs, mailboxes, commerce, CMS, and deployments',
      'Multiple curated light and dark themes with responsive keyboard-friendly layouts',
      'Included directly in Stacks and extensible with your own stx components',
    ],
    stack: ['Stacks', 'Bun', 'stx', 'ts-css', 'Craft'],
    screenshots: [
      {
        src: '/images/apps/screens/stacks-dashboard-1.webp',
        alt: 'Stacks Dashboard dark theme overview',
        caption: 'Stacks Dashboard default dark theme.',
      },
      {
        src: '/images/apps/screens/stacks-dashboard-2.webp',
        alt: 'Stacks Dashboard light theme overview',
        caption: 'Stacks Dashboard light theme.',
      },
      {
        src: '/images/apps/screens/stacks-dashboard-3.webp',
        alt: 'Stacks Dashboard Citrine theme preview',
        caption: 'Built-in theme system including Citrine dark.',
      },
    ],
  }),
  app({
    slug: 'tinkerbelle',
    name: 'TinkerBelle',
    url: 'https://tinkerbelle.app',
    github: 'https://github.com/stacksjs/tinkerbelle',
    icon: '/images/apps/tinkerbelle.webp',
    platform: 'macOS · Web',
    category: 'dev',
    text: 'Run TypeScript against your app locally or on a remote server, built for the TypeScript and Bun ecosystem.',
    overview: [
      'TinkerBelle is an interactive TypeScript and Bun code runner built for inspecting models, testing queries, and running one-off diagnostics directly inside your application context.',
      'Connect to a local project or SSH into a remote production box safely without writing throwaway scripts.',
    ],
    highlights: [
      'Interactive TypeScript execution inside your project with full model and helper access',
      'Run locally on your Mac or against remote servers over SSH',
      'Clean result inspection, history, and reusable snippet tabs',
      'Built specifically for Bun and TypeScript ecosystems like Stacks',
    ],
    stack: ['macOS', 'Bun', 'TypeScript', 'Stacks', 'Craft'],
    screenshots: [
      {
        src: '/images/apps/screens/tinkerbelle-1.webp',
        alt: 'TinkerBelle interactive TypeScript runner preview',
        caption: 'TinkerBelle: interactive TypeScript execution for local and remote apps.',
      },
    ],
  }),
  app({
    slug: 'reviewos',
    name: 'ReviewOS',
    url: 'https://reviewos.org',
    github: 'https://github.com/ReviewOS/reviewos.org',
    icon: '/images/apps/reviewos.webp',
    platform: 'Web · Self-hosted',
    category: 'dev',
    text: 'An open-source, self-hostable git forge built around fast, calm code review.',
    overview: [
      'ReviewOS is a self-hostable git forge designed from first principles around readable diffs, stacked pull requests, calm review threads, and modern AI-assisted review workflows.',
      'Fast page loads, clean repository browsing, and flexible merge strategies without noisy feeds.',
    ],
    highlights: [
      'Fast, readable diff viewer and structured review conversation threads',
      'Native support for stacked pull requests, checks, and flexible merge strategies',
      'Built for both human reviewers and agentic review workflows',
      'Open-source and self-hostable on your own infrastructure',
    ],
    stack: ['Stacks', 'Bun', 'TypeScript', 'Git', 'stx'],
    screenshots: [
      {
        src: '/images/apps/screens/reviewos-1.webp',
        alt: 'ReviewOS pull request diff viewer',
        caption: 'Clean, fast diff viewer built for focused code review.',
      },
      {
        src: '/images/apps/screens/reviewos-2.webp',
        alt: 'ReviewOS code review conversation threads',
        caption: 'Calm review threads and merge checks.',
      },
      {
        src: '/images/apps/screens/reviewos-3.webp',
        alt: 'ReviewOS repository browser',
        caption: 'Minimal repository browsing and file history.',
      },
    ],
  }),
  app({
    slug: 'mail',
    name: 'Mail',
    url: 'https://github.com/mail-os/mail-app',
    github: 'https://github.com/mail-os/mail-app',
    icon: '/images/apps/mail.webp',
    platform: 'Web · Self-hosted',
    category: 'dev',
    text: 'Open-source, self-hostable email app and webmail built on Mail OS and Stacks.',
    overview: [
      'Mail is the standalone webmail and calendar client built on top of Mail OS, pairing standard SMTP/IMAP mail protocols with a fast, modern inbox interface.',
      'Self-host your own domain email cleanly without stitching together decades-old webmail UIs.',
    ],
    highlights: [
      'Clean webmail inbox, search, threads, and compose workflow',
      'Integrated calendar view alongside your mailbox',
      'Responsive mobile layout for reading and replying on the go',
      'Powered by open-source Mail OS and standard email protocols',
    ],
    stack: ['Stacks', 'Mail OS', 'SMTP / IMAP', 'stx', 'TypeScript'],
    screenshots: [
      {
        src: '/images/apps/screens/mail-1.webp',
        alt: 'Mail webmail inbox view',
        caption: 'Fast, calm webmail inbox.',
      },
      {
        src: '/images/apps/screens/mail-2.webp',
        alt: 'Mail integrated calendar view',
        caption: 'Built-in calendar alongside your email.',
      },
      {
        src: '/images/apps/screens/mail-3.webp',
        alt: 'Mail responsive mobile inbox view',
        caption: 'Responsive mobile webmail experience.',
      },
    ],
  }),
]

export const allApps: AppItem[] = [...hqApps, ...macApps, ...webApps, ...devApps]

export function findAppBySlug(slug: string): AppItem | null {
  const normalized = String(slug || '').trim().toLowerCase()
  if (!normalized)
    return null
  return allApps.find(item => item.slug === normalized) ?? null
}

export function adjacentApps(slug: string): { previous: AppItem | null, next: AppItem | null } {
  const index = allApps.findIndex(item => item.slug === slug)
  if (index === -1)
    return { previous: null, next: null }
  return {
    previous: allApps[index - 1] ?? null,
    next: allApps[index + 1] ?? null,
  }
}

export const featuredApps: AppItem[] = allApps.filter(item => item.featured)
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
    url: '/apps/hq-suite',
    appSlug: 'hq-suite',
    github: 'https://github.com/hqorgs',
    icon: '/images/apps/hqorgs.svg',
    text: 'Open-source production tools we build together: CommsHQ, HQ.support, StatusHQ, LogHQ, BugHQ, AnalyticsHQ, ReportsHQ, and MapsHQ.',
  },
  {
    name: 'HQ.training',
    url: '/apps/hq-training',
    appSlug: 'hq-training',
    icon: '/images/apps/hq-training.svg',
    text: 'Memberships, scheduling, and billing for gyms and coaches, alongside athletes\' training data.',
  },
  {
    name: 'Wildloop',
    url: '/apps/wildloop',
    appSlug: 'wildloop',
    github: 'https://github.com/stacksjs/wildloop',
    icon: '/images/apps/wildloop.webp',
    text: 'Discover trails, record runs, and claim territory by closing a loop.',
  },
  {
    name: 'OpenFarm.ing',
    url: '/apps/openfarm',
    appSlug: 'openfarm',
    github: 'https://github.com/theopenfarm/openfarm.ing',
    icon: '/images/apps/openfarm.svg',
    text: 'Autonomous drone scouting and targeted treatment prescriptions for farms.',
  },
  {
    name: 'TinkerBelle',
    url: '/apps/tinkerbelle',
    appSlug: 'tinkerbelle',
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
