import { describe, expect, it } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { cleanSlug, commentProblem } from '../../resources/utils/blog-comments'
import { eventDateLabel, homeEvents } from '../../resources/utils/events'
import { allApps, featuredLibraries, featuredMacApps, featuredPlatforms } from '../../resources/utils/portfolio'
import { longPostDate } from '../../resources/utils/post-date'
import { readingStats } from '../../resources/utils/reading-stats'

describe('post-date formatting', () => {
  it('formats YYYY-MM-DD dates in UTC without day drift', () => {
    expect(longPostDate('2026-09-22')).toBe('September 22, 2026')
    expect(longPostDate('2026-01-01')).toBe('January 1, 2026')
    expect(longPostDate('2026-12-31')).toBe('December 31, 2026')
  })

  it('returns non-ISO strings unchanged', () => {
    expect(longPostDate('soon')).toBe('soon')
    expect(longPostDate('')).toBe('')
  })
})

describe('reading stats', () => {
  it('excludes frontmatter, code blocks, URLs, and HTML tags from word counts', () => {
    const markdown = [
      '---',
      'title: Ignored Frontmatter Words',
      'date: 2026-10-10',
      '---',
      '',
      'One two [three four](https://example.com/path/with/many/words).',
      '![five six](/images/example.jpg)',
      '<div class="ignored">seven</div>',
      '```ts',
      'const ignored = "code words do not count"',
      '```',
      'Inline `ignored_code` eight.',
    ].join('\n')

    const stats = readingStats(markdown)
    expect(stats.words).toBe(9)
    expect(stats.minutes).toBe(1)
    expect(stats.label).toBe('9 words · 1 min read')
  })

  it('rounds reading minutes at 230 words per minute', () => {
    const body = Array.from({ length: 460 }, () => 'word').join(' ')
    const stats = readingStats(body)
    expect(stats.words).toBe(460)
    expect(stats.minutes).toBe(2)
    expect(stats.label).toBe('460 words · 2 min read')
  })
})

describe('events formatting and splitting', () => {
  it('formats single-day, multi-day, cross-month, cross-year, and bare-year ranges', () => {
    expect(eventDateLabel({ title: 'A', start: '2026-09-15' })).toBe('September 15, 2026')
    expect(eventDateLabel({ title: 'B', start: '2026-09-26', end: '2026-09-27' })).toBe('September 26 to 27, 2026')
    expect(eventDateLabel({ title: 'C', start: '2026-09-30', end: '2026-10-02' })).toBe('September 30 to October 2, 2026')
    expect(eventDateLabel({ title: 'D', start: '2026-12-30', end: '2027-01-02' })).toBe('December 30, 2026 to January 2, 2027')
    expect(eventDateLabel({ title: 'E', year: 2027 })).toBe('2027')
    expect(eventDateLabel({ title: 'F', start: '2026-09-26', when: 'Weekend of September 26, 2026' })).toBe('Weekend of September 26, 2026')
  })

  it('loads and splits content/events.json without throwing', () => {
    const { upcoming, recent } = homeEvents(3)
    expect(Array.isArray(upcoming)).toBe(true)
    expect(Array.isArray(recent)).toBe(true)
    expect(recent.length).toBeLessThanOrEqual(3)
  })
})

describe('blog comment validation', () => {
  it('sanitises slugs to URL-safe alphanumeric hyphens', () => {
    expect(cleanSlug('open-source-isnt-dead-yet')).toBe('open-source-isnt-dead-yet')
    expect(cleanSlug('../etc/passwd?x=1')).toBe('etcpasswdx1')
    expect(cleanSlug(null)).toBe('')
  })

  it('validates name, body, optional email, whitespace, and link caps', () => {
    expect(commentProblem({ name: 'Chris', email: '', body: 'Great write-up!' })).toBeNull()
    expect(commentProblem({ name: 'Chris', email: 'hi@chrisbreuer.me', body: 'Check https://a.com and https://b.com' })).toBeNull()
    expect(commentProblem({ name: '   ', email: '', body: 'Valid body' })).toBe('name')
    expect(commentProblem({ name: 'A', email: '', body: 'Valid body' })).toBe('name')
    expect(commentProblem({ name: 'Chris', email: '', body: '  ' })).toBe('body')
    expect(commentProblem({ name: 'Chris', email: 'not-an-email', body: 'Valid body' })).toBe('email')
    expect(commentProblem({ name: 'Chris', email: '', body: 'https://a.com https://b.com https://c.com' })).toBe('links')
  })
})

describe('portfolio featured items', () => {
  it('uses valid URLs, existing local app icons, and no em or en dashes in copy', () => {
    for (const item of [...allApps, ...featuredLibraries]) {
      expect(item.name.length).toBeGreaterThan(0)
      expect(item.url.startsWith('https://')).toBe(true)
      expect(item.text).not.toMatch(/[\u2013\u2014]/)
    }
    const slugs = new Set<string>()
    for (const item of allApps) {
      expect(item.slug).toMatch(/^[a-z0-9-]+$/)
      expect(slugs.has(item.slug)).toBe(false)
      slugs.add(item.slug)
      expect(item.overview.length).toBeGreaterThan(0)
      expect(item.highlights.length).toBeGreaterThan(0)
      for (const shot of item.screenshots) {
        expect(existsSync(join(process.cwd(), 'public', shot.src))).toBe(true)
        expect(shot.alt).not.toMatch(/[\u2013\u2014]/)
        if (shot.caption)
          expect(shot.caption).not.toMatch(/[\u2013\u2014]/)
      }
      for (const para of [...item.overview, ...item.highlights])
        expect(para).not.toMatch(/[\u2013\u2014]/)
    }
    for (const item of [...allApps, ...featuredPlatforms]) {
      expect(item.icon.startsWith('/images/apps/')).toBe(true)
      expect(existsSync(join(process.cwd(), 'public', item.icon))).toBe(true)
      expect(item.text).not.toMatch(/[\u2013\u2014]/)
      if (item.github)
        expect(item.github.startsWith('https://github.com/')).toBe(true)
    }
    const appNames = new Set(allApps.map(item => item.name))
    for (const required of ['HQ Suite', 'CommsHQ', 'HQ.support', 'StatusHQ', 'LogHQ', 'BugHQ', 'AnalyticsHQ', 'ReportsHQ', 'MapsHQ', 'Dakine', 'OpenFarm.ing', 'Stacks Dashboard'])
      expect(appNames.has(required)).toBe(true)
    expect(appNames.has('Kept')).toBe(false)
    expect(appNames.has('Library')).toBe(false)
    const comingSoonNames = new Set(allApps.filter(item => item.comingSoon).map(item => item.name))
    for (const soon of ['Cursio', 'Buddy Wheels', 'Texts', 'Near', 'VPN'])
      expect(comingSoonNames.has(soon)).toBe(true)
    expect(featuredMacApps.length).toBeGreaterThanOrEqual(5)
  })
})
