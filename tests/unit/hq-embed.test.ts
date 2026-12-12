import { describe, expect, it } from 'bun:test'
import { normalizeEmbedQuery } from '../../app/Actions/Hq/HqEmbedAction'

describe('HQ embed query normalization', () => {
  it('strips all query parameters from code assets to prevent cache busting', () => {
    expect(normalizeEmbedQuery('?v=123&bust=abc', true)).toBe('')
    expect(normalizeEmbedQuery('', true)).toBe('')
  })

  it('keeps allowlisted SVG parameters in canonical sorted order', () => {
    expect(normalizeEmbedQuery('?year=2026&width=757&theme=dark', false)).toBe('?theme=dark&width=757&year=2026')
    expect(normalizeEmbedQuery('?theme=dark&year=2026&width=757', false)).toBe('?theme=dark&width=757&year=2026')
  })

  it('drops unknown or oversized query parameters from SVG embeds', () => {
    const huge = 'x'.repeat(100)
    expect(normalizeEmbedQuery(`?year=2026&evil=1&width=${huge}`, false)).toBe('?year=2026')
    expect(normalizeEmbedQuery('?unknown=1', false)).toBe('')
  })
})
