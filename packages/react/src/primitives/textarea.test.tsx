// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { Textarea } from './textarea.tsx'

describe('Textarea', () => {
  it('renders boxed surface with md size and 3 rows by default', () => {
    const html = renderToStaticMarkup(<Textarea aria-label="Order note" placeholder="Why" />)
    expect(html).toContain('data-slot="textarea"')
    expect(html).toContain('data-size="md"')
    expect(html).toContain('rows="3"')
    expect(html).toContain('k-text-body')
    expect(html).toContain('resize-y')
    expect(html).not.toContain('data-variant=')
  })

  it('supports size="sm" and custom rows', () => {
    const html = renderToStaticMarkup(<Textarea aria-label="Note" size="sm" rows={5} aria-invalid />)
    expect(html).toContain('data-size="sm"')
    expect(html).toContain('rows="5"')
    expect(html).toContain('aria-invalid="true"')
  })

  it('omits box skin and default rows when variant="bare"', () => {
    const html = renderToStaticMarkup(<Textarea aria-label="Cell edit" variant="bare" className="kc-cell-edit" />)
    expect(html).toContain('data-slot="textarea"')
    expect(html).toContain('data-variant="bare"')
    expect(html).toContain('class="kc-cell-edit"')
    expect(html).not.toContain('k-text-body')
    expect(html).not.toContain('resize-y')
    expect(html).not.toContain('rows=')
  })

  it('preserves explicit rows and passthrough attributes when variant="bare"', () => {
    const html = renderToStaticMarkup(
      <Textarea aria-label="Inline text" variant="bare" rows={2} spellCheck={false} className="kc-inline" />,
    )
    expect(html).toContain('data-variant="bare"')
    expect(html).toContain('rows="2"')
    expect(html).toContain('spellCheck="false"')
  })
})
