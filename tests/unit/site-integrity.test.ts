import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { blogPosts } from '../../resources/utils/blog-posts'

const root = join(import.meta.dir, '../..')

describe('site content and asset integrity', () => {
  it('has valid published posts with matching OG cards, local images, sitemap entries, and no em/en dashes', () => {
    const posts = blogPosts(root)
    const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
    expect(posts.length).toBeGreaterThan(0)

    for (const post of posts) {
      expect(post.title.length).toBeGreaterThan(0)
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(sitemap).toContain(`https://chrisbreuer.me/blog/${post.slug}`)
      expect(existsSync(join(root, 'public/images/og', `blog-${post.slug}.jpg`))).toBe(true)

      const markdown = readFileSync(join(root, 'content/blog', `${post.slug}.md`), 'utf8')
      expect(markdown).not.toMatch(/[\u2013\u2014]/)

      const imagePaths = [...markdown.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)].map(m => m[1])
      for (const imgPath of imagePaths) {
        expect(existsSync(join(root, 'public', imgPath))).toBe(true)
      }
    }
  })

  it('has an OG card and sitemap entry for every top-level view', () => {
    const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8')
    const views = readdirSync(join(root, 'resources/views'))
      .filter(f => f.endsWith('.stx') && !f.includes('['))
      .map(f => f.replace(/\.stx$/, ''))

    for (const view of views) {
      const url = view === 'index' ? 'https://chrisbreuer.me/' : `https://chrisbreuer.me/${view}`
      expect(sitemap).toContain(`<loc>${url}</loc>`)

      const ogName = view === 'index' ? 'home' : view === 'home' ? 'home-lang' : view
      expect(existsSync(join(root, 'public/images/og', `${ogName}.jpg`))).toBe(true)
    }
  })

  it('keeps every gallery manifest entry backed by files on disk', () => {
    const gallery = JSON.parse(readFileSync(join(root, 'content/gallery.json'), 'utf8'))
    expect(gallery.length).toBeGreaterThan(0)

    for (const photo of gallery) {
      expect(photo.width).toBeGreaterThan(0)
      expect(photo.height).toBeGreaterThan(0)
      expect(existsSync(join(root, 'public', photo.sm))).toBe(true)
      expect(existsSync(join(root, 'public', photo.lg))).toBe(true)
      if (photo.xl)
        expect(existsSync(join(root, 'public', photo.xl))).toBe(true)
    }
  })
})
