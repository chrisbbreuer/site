import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { parseMarkdownWithFrontmatter } from '@stacksjs/ts-md'
import { longPostDate } from './post-date'
import { readingStats } from './reading-stats'

export interface BlogSummary {
  slug: string
  title: string
  date: string
  longDate: string
  excerpt: string
  stats: string
  tags: string[]
}

export interface BlogTagSummary {
  name: string
  count: number
}

/** Normalize frontmatter or query tags into clean, lowercase, deduplicated slugs. */
export function normalizeTags(raw: unknown): string[] {
  const values = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',')
      : []

  const seen = new Set<string>()
  const result: string[] = []
  for (const item of values) {
    if (typeof item !== 'string') continue
    const tag = item
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
    if (!tag || seen.has(tag)) continue
    seen.add(tag)
    result.push(tag)
  }
  return result
}

/** Normalize a single tag query value. */
export function normalizeTag(raw: unknown): string {
  return normalizeTags(typeof raw === 'string' ? [raw] : [])[0] ?? ''
}

/** Only published files belong in previews and article navigation. */
export function blogPosts(root = process.cwd()): BlogSummary[] {
  const directory = join(root, 'content/blog')
  if (!existsSync(directory)) return []

  return readdirSync(directory)
    .filter(file => /^[a-z0-9-]+\.md$/.test(file))
    .flatMap((file) => {
      const markdown = readFileSync(join(directory, file), 'utf8')
      const { data } = parseMarkdownWithFrontmatter(markdown)
      if (typeof data.title !== 'string' || typeof data.date !== 'string'
        || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return []

      return [{
        slug: file.slice(0, -3),
        title: data.title,
        date: data.date,
        longDate: longPostDate(data.date),
        excerpt: typeof data.excerpt === 'string' ? data.excerpt : typeof data.description === 'string' ? data.description : '',
        stats: readingStats(markdown).label,
        tags: normalizeTags(data.tags),
      }]
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

/** Unique tags across posts, ordered by post count descending then alphabetically. */
export function blogTags(posts: BlogSummary[]): BlogTagSummary[] {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Filter posts to those carrying `tag` (or return all posts when `tag` is empty). */
export function filterPostsByTag(posts: BlogSummary[], tag: string): BlogSummary[] {
  const clean = normalizeTag(tag)
  if (!clean) return posts
  return posts.filter(post => post.tags.includes(clean))
}

export function adjacentPosts(posts: BlogSummary[], slug: string): { newer: BlogSummary | null, older: BlogSummary | null } {
  const index = posts.findIndex(post => post.slug === slug)
  return {
    newer: index > 0 ? posts[index - 1] ?? null : null,
    older: index >= 0 ? posts[index + 1] ?? null : null,
  }
}
