// SPDX-License-Identifier: MIT
// HudTitle：三行的结构、括号对读屏隐藏、`//` 是装饰、没给的槽不留空元素。右对齐的几何在 browser/state-geometry.browser.test.tsx 量。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { HudTitle } from './hud-title.tsx'

describe('HudTitle', () => {
  it('页名带 `//`（装饰 svg）、标题用 [ ] 包且括号 aria-hidden、meta 在最后', () => {
    const html = renderToStaticMarkup(<HudTitle page="Automation" title="Run center" meta={<span>SIM</span>} />)
    expect(html).toMatch(/data-slot="hud-title-page"[^>]*><svg[^>]*aria-hidden="true"/)
    expect(html).toMatch(
      /<h1[^>]*><span aria-hidden="true"[^>]*>\[<\/span>Run center<span aria-hidden="true"[^>]*>\]<\/span><\/h1>/,
    )
    expect(html.indexOf('hud-title-meta')).toBeGreaterThan(html.indexOf('</h1>'))
  })

  it('as 换标题层级；没给 page / meta 就不出那两行', () => {
    const html = renderToStaticMarkup(<HudTitle as="h2" title="Positions" />)
    expect(html).toContain('<h2')
    expect(html).not.toContain('hud-title-page')
    expect(html).not.toContain('hud-title-meta')
  })

  it('title 是空串：不出标题行（没有空 h1 与空括号）', () => {
    const html = renderToStaticMarkup(<HudTitle page="p" title="" />)
    expect(html).not.toContain('<h1')
    expect(html).not.toContain('>[<')
  })

  it('字色只用 characteristics 的类：标题 ink、页名与括号 ink-3，不用 ink-4', () => {
    const html = renderToStaticMarkup(<HudTitle page="p" title="t" meta="m" />)
    expect(html).not.toContain('ink-4')
    expect(html).toContain('text-ink-3')
  })
})
