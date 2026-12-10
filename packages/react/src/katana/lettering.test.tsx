// SPDX-License-Identifier: MIT
// Lettering：svg 的角色与读屏名、宽度等于纯函数算出的步进宽、画不出的字符回退成文字并只警告一次。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vite-plus/test'
import { setText } from '../lib/lettering-engine.ts'
import { Lettering } from './lettering.tsx'

describe('Lettering', () => {
  it('role=img、aria-label 是原文、填色 currentColor，宽等于 setText 的 width', () => {
    const html = renderToStaticMarkup(<Lettering text="K-03" height={12} />)
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="K-03"')
    expect(html).toContain('fill="currentColor"')
    expect(html).toContain(`width="${setText('K-03', 12).width.toFixed(2)}"`)
    expect(html).toContain('height="12"')
    expect(html.match(/<path /g)).toHaveLength(setText('K-03', 12).paths.length)
  })

  it('参数照传给引擎：glyphWidth 是引擎的 width，chamferMode 是 chamfer_mode', () => {
    const html = renderToStaticMarkup(
      <Lettering text="SIM" height={20} glyphWidth={0.44} chamferMode="all" stencil={0.07} />,
    )
    const set = setText('SIM', 20, { width: 0.44, chamfer_mode: 'all', stencil: 0.07 })
    for (const path of set.paths) expect(html).toContain(`d="${path.d}"`)
  })

  it('decorative：对读屏隐藏，没有 role 与 label', () => {
    const html = renderToStaticMarkup(<Lettering text="//" decorative />)
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('role=')
    expect(html).not.toContain('aria-label')
  })

  it('空串不渲染', () => {
    expect(renderToStaticMarkup(<Lettering text="" />)).toBe('')
  })

  it('有画不出的字符：整串回退成文字，同一组字符只警告一次', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const html = renderToStaticMarkup(<Lettering text="鳯鸞 K-03" height={12} />)
    renderToStaticMarkup(<Lettering text="鳯鸞麒麟" height={12} />)
    expect(html).toContain('data-fallback=""')
    expect(html).toContain('鳯鸞 K-03')
    expect(html).not.toContain('<svg')
    expect(warn).toHaveBeenCalledTimes(2) // 两组缺的字符不同，各一次（用别的测试不会碰到的字：单测不隔离，警告记录跨文件共用）
    renderToStaticMarkup(<Lettering text="鳯鸞 K-04" height={12} />)
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })
})
