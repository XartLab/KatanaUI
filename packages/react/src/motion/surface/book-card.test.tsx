// SPDX-License-Identifier: MIT
// BookCard：封面是带 aria-expanded 的按钮；合上时内页 inert、翻开时不 inert。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { BookCard } from './book-card.tsx'

describe('BookCard', () => {
  it('合上：aria-expanded=false，内页 inert', () => {
    const html = renderToStaticMarkup(
      <BookCard cover="Cover" label="Open">
        Inside
      </BookCard>,
    )
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-label="Open"')
    expect(html).toMatch(/class="k-book-card-page" inert=""/)
  })

  it('翻开：aria-expanded=true，内页可交互', () => {
    const html = renderToStaticMarkup(
      <BookCard cover="Cover" defaultOpen label="Open">
        Inside
      </BookCard>,
    )
    expect(html).toContain('aria-expanded="true"')
    expect(html).not.toMatch(/k-book-card-page" inert/)
    expect(html).toContain('data-open=""')
  })
})
