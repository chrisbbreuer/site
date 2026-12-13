import { renderPostHtml } from '@stacksjs/cms/article'
import { parseMarkdownWithFrontmatter } from '@stacksjs/ts-md'

export interface RenderedBlogPost {
  data: Record<string, unknown>
  html: string
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** Split leading YAML frontmatter from the markdown body without modifying it. */
function splitFrontmatter(raw: string): { frontmatter: string, body: string } {
  const match = raw.match(/^(---\r?\n[\s\S]*?\r?\n---\r?\n?)/)
  const frontmatter = match?.[1]
  if (!frontmatter) return { frontmatter: '', body: raw }
  return { frontmatter, body: raw.slice(frontmatter.length) }
}

/**
 * Render a markdown blog post to article HTML.
 *
 * Works around two limitations in @stacksjs/ts-md 0.1.1 without losing
 * @stacksjs/cms/article's automatic image sizing, figures, and zoom:
 *   1. Markdown images with parentheses inside their quoted title
 *      (`![alt](url "caption (credit)")`) break ts-md's `[^)]+` matcher.
 *   2. Raw `<figure class="post-video">...</figure>` blocks are escaped by
 *      ts-md instead of passed through as HTML.
 */
export function renderBlogMarkdown(raw: string, options: { publicDir?: string } = {}): RenderedBlogPost {
  const { frontmatter, body } = splitFrontmatter(raw)
  const imagePlaceholders: string[] = []
  const videoPlaceholders: string[] = []

  // Process body line-by-line so fenced code blocks are never touched.
  const lines = body.split(/\r?\n/)
  const out: string[] = []
  let inFence = false
  let fenceChar = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
    if (fenceMatch) {
      const marker = fenceMatch[1]![0]!
      if (!inFence) {
        inFence = true
        fenceChar = marker
      }
      else if (marker === fenceChar) {
        inFence = false
        fenceChar = ''
      }
      out.push(line)
      continue
    }

    if (inFence) {
      out.push(line)
      continue
    }

    // Extract safe `<figure class="post-video">...</figure>` blocks verbatim.
    if (/^\s*<figure\s+class="post-video">\s*$/.test(line)) {
      const block = [line]
      let closed = false
      while (i + 1 < lines.length) {
        i++
        const next = lines[i] ?? ''
        block.push(next)
        if (/<\/figure>\s*$/.test(next)) {
          closed = true
          break
        }
      }
      if (closed) {
        const token = `POSTVIDEOPLACEHOLDER${videoPlaceholders.length}END`
        videoPlaceholders.push(block.join('\n'))
        out.push(token)
        continue
      }
      out.push(...block)
      continue
    }

    // Extract standalone markdown images whose quoted title contains `(` or `)`.
    const imgMatch = line.match(/^!\[([^\]]*)\]\((\S+)\s+"([^"]*)"\)\s*$/)
    if (imgMatch && /[()]/.test(imgMatch[3] ?? '')) {
      const [, alt, src, title] = imgMatch
      const token = `POSTIMGPLACEHOLDER${imagePlaceholders.length}END`
      imagePlaceholders.push(
        `<p><img src="${escapeAttr(src!)}" alt="${escapeAttr(alt!)}" title="${escapeAttr(title!)}"></p>`,
      )
      out.push(token)
      continue
    }

    out.push(line)
  }

  const prepared = `${frontmatter}${out.join('\n')}`
  const { data, html: rawHtml } = parseMarkdownWithFrontmatter(prepared)

  // Restore images BEFORE renderPostHtml so @stacksjs/cms/article wraps them
  // in <figure class="me-figure"> with dimensions, captions, and click-to-zoom.
  let html = rawHtml
  imagePlaceholders.forEach((imgHtml, index) => {
    const token = `POSTIMGPLACEHOLDER${index}END`
    html = html.replace(new RegExp(`<p>${token}</p>|${token}`, 'g'), imgHtml)
  })

  html = renderPostHtml(html, options)

  // Restore video figures AFTER renderPostHtml so they stay intact.
  videoPlaceholders.forEach((videoHtml, index) => {
    const token = `POSTVIDEOPLACEHOLDER${index}END`
    html = html.replace(new RegExp(`<p>${token}</p>|${token}`, 'g'), videoHtml)
  })

  return { data: (data ?? {}) as Record<string, unknown>, html }
}
