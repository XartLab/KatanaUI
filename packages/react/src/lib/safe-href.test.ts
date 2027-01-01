// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { safeHref } from './safe-href.ts'

describe('safeHref', () => {
  it('allows safe external protocols and relative links', () => {
    expect(safeHref('https://example.com/news?a=1')).toBe('https://example.com/news?a=1')
    expect(safeHref('http://example.com')).toBe('http://example.com')
    expect(safeHref('mailto:desk@example.com')).toBe('mailto:desk@example.com')
    expect(safeHref('tel:+8613800138000')).toBe('tel:+8613800138000')
    expect(safeHref('/docs/intro')).toBe('/docs/intro')
    expect(safeHref('./detail')).toBe('./detail')
    expect(safeHref('../parent')).toBe('../parent')
    expect(safeHref('#section-1')).toBe('#section-1')
    expect(safeHref('?tab=orders')).toBe('?tab=orders')
  })

  it('rejects javascript:, data:, vbscript:, protocol-relative, and obfuscated schemes', () => {
    expect(safeHref('javascript:alert(1)')).toBeUndefined()
    expect(safeHref('  JaVaScRiPt:alert(1)  ')).toBeUndefined()
    expect(safeHref('\u0001javascript:alert(1)')).toBeUndefined()
    expect(safeHref('java\tscript:alert(1)')).toBeUndefined()
    expect(safeHref('java\nscript:alert(1)')).toBeUndefined()
    expect(safeHref('data:text/html,<script>alert(1)</script>')).toBeUndefined()
    expect(safeHref('vbscript:msgbox(1)')).toBeUndefined()
    expect(safeHref('//evil.example/phish')).toBeUndefined()
    expect(safeHref('file:///etc/passwd')).toBeUndefined()
    expect(safeHref('')).toBeUndefined()
    expect(safeHref('   ')).toBeUndefined()
    expect(safeHref(null)).toBeUndefined()
    expect(safeHref(undefined)).toBeUndefined()
  })
})
