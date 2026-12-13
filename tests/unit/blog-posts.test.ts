import { describe, expect, it } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { adjacentPosts, blogPosts, blogTags, filterPostsByTag, normalizeTag, normalizeTags } from '../../resources/utils/blog-posts'
import { renderBlogMarkdown } from '../../resources/utils/blog-render'

describe('published blog navigation', () => {
  it('shares parsed frontmatter, excludes drafts, and orders article neighbours', () => {
    const root = mkdtempSync(join(tmpdir(), 'site-blog-'))
    try {
      const directory = join(root, 'content/blog')
      mkdirSync(directory, { recursive: true })
      mkdirSync(join(root, 'content/drafts'))
      writeFileSync(join(directory, 'older.md'), '---\ntitle: "An earlier post: with a colon"\ndate: 2026-09-22\ndescription: Earlier summary\ntags: [Running, California]\n---\n\nA short post.\n')
      writeFileSync(join(directory, 'newer.md'), '---\ntitle: A newer post\ndate: 2026-10-05\nexcerpt: A reader preview\ntags: [running, Open Source]\n---\n\nAnother post.\n')
      writeFileSync(join(root, 'content/drafts/draft.md'), '---\ntitle: A draft\ndate: 2026-10-06\n---\n')
      writeFileSync(join(directory, 'incomplete.md'), 'A file without frontmatter')
      const posts = blogPosts(root)
      expect(posts.map(post => post.slug)).toEqual(['newer', 'older'])
      expect(posts[1]?.title).toBe('An earlier post: with a colon')
      expect(posts[0]?.excerpt).toBe('A reader preview')
      expect(posts[0]?.tags).toEqual(['running', 'open-source'])
      expect(posts[1]?.tags).toEqual(['running', 'california'])
      expect(blogTags(posts)).toEqual([
        { name: 'running', count: 2 },
        { name: 'california', count: 1 },
        { name: 'open-source', count: 1 },
      ])
      expect(filterPostsByTag(posts, 'California').map(p => p.slug)).toEqual(['older'])
      expect(filterPostsByTag(posts, '').map(p => p.slug)).toEqual(['newer', 'older'])
      expect(adjacentPosts(posts, 'newer').older?.slug).toBe('older')
      expect(adjacentPosts(posts, 'older').newer?.slug).toBe('newer')
      expect(adjacentPosts(posts, 'missing')).toEqual({ newer: null, older: null })
    }
    finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('normalizes tags from arrays and strings without duplicates', () => {
    expect(normalizeTags([' Running ', 'HQ_Training', 'running', 'Open  Source', '!!'])).toEqual([
      'running',
      'hq-training',
      'open-source',
    ])
    expect(normalizeTags('trail, California, trail')).toEqual(['trail', 'california'])
    expect(normalizeTag(' Open Source ')).toBe('open-source')
    expect(normalizeTag(null)).toBe('')
  })

  it('assigns at least one tag to every published site blog post', () => {
    const posts = blogPosts(process.cwd())
    expect(posts.length).toBeGreaterThan(0)
    for (const post of posts) {
      expect(post.tags.length).toBeGreaterThan(0)
    }
  })
})

describe('blog markdown rendering', () => {
  it('renders image titles with parentheses and unescaped video figures while keeping fenced code escaped', () => {
    const sample = [
      '---',
      'title: Sample',
      'date: 2026-12-12',
      'tags: [running]',
      '---',
      '',
      '![Rocket plume](/images/blog/santa-barbara/falcon-launch-lg.webp "A Falcon 9 plume (photo: Kevin Gill, CC BY 2.0)")',
      '',
      '<figure class="post-video">',
      '  <video controls playsinline preload="metadata" poster="/images/blog/santa-barbara/falcon-launch-poster-lg.webp">',
      '    <source src="/videos/blog/santa-barbara/falcon-launch.mp4" type="video/mp4">',
      '  </video>',
      '  <figcaption>Phone clip</figcaption>',
      '</figure>',
      '',
      '```html',
      '<figure class="post-video"><video></video></figure>',
      '```',
    ].join('\n')

    const { html } = renderBlogMarkdown(sample)
    expect(html).toContain('src="/images/blog/santa-barbara/falcon-launch-lg.webp"')
    expect(html).toContain('<figcaption>A Falcon 9 plume (photo: Kevin Gill, CC BY 2.0)</figcaption>')
    expect(html).not.toContain('&quot;)')
    expect(html).toContain('<figure class="post-video">')
    expect(html).toContain('<video controls playsinline preload="metadata"')
    expect(html).toContain('&lt;figure class=&quot;post-video&quot;&gt;&lt;video&gt;')
  })

  it('renders Santa Barbara post with working Falcon image, video player, and CARE link', () => {
    const raw = readFileSync(join(process.cwd(), 'content/blog/santa-barbara.md'), 'utf8')
    const { html } = renderBlogMarkdown(raw)
    expect(html).toContain('src="/images/blog/santa-barbara/falcon-launch-lg.webp"')
    expect(html).not.toContain('&quot;)')
    expect(html).not.toContain('&lt;figure')
    expect(html).toContain('<video controls playsinline preload="metadata"')
    expect(html).toContain('https://calanimalrehab.com/')
  })
})
