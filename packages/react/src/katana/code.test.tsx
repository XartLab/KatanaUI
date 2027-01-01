// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { Code } from './code.tsx'

describe('Code', () => {
  it('renders native inline code with the original spacing and no additional tab stop', () => {
    const html = renderToStaticMarkup(
      <p>
        Run <Code text="git switch  main" /> now.
      </p>,
    )
    expect(html).toMatch(/^<p>Run <code .*data-variant="muted".*>git switch  main<\/code> now\.<\/p>$/)
    expect(html).not.toContain('tabindex')
  })

  it('preserves full identifiers and treats markup as literal text', () => {
    const id = '组合-🙂-' + 'x'.repeat(96)
    const html = renderToStaticMarkup(<Code text={id + '<em>&'} variant="plain" className="order-id" />)
    expect(html).toContain('data-variant="plain"')
    expect(html).toContain('class="k-inline-code order-id"')
    expect(html).toContain('>' + id + '&lt;em&gt;&amp;</code>')
    expect(html).not.toContain('<em>')
  })

  it('does not invent a placeholder for an empty identifier', () => {
    expect(renderToStaticMarkup(<Code text="" />)).toMatch(/><\/code>$/)
  })
})
