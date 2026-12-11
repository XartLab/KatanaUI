// SPDX-License-Identifier: MIT
// GeometricTitle：逐字分组与 setText 同输出、按笔画 / 逐字排步、减少动态效果与 reveal="none" 不排步、画不出的字符回退。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vite-plus/test'
import { setText } from '../../lib/lettering-engine.ts'
import { MotionPreference } from '../../lib/motion-preference.tsx'
import { GeometricTitle, titleGlyphs } from './geometric-title.tsx'

// 步号 = 单位在文档里的顺序（动效描述按序错峰，#417）。
const steps = (html: string) => [...html.matchAll(/data-role="geometric-title-unit"/g)].map((_, i) => i)

describe('GeometricTitle', () => {
  it('titleGlyphs 摊平后与 setText 的 path、宽度逐字一致', () => {
    for (const [text, options] of [
      ['NEW REGION', { stroke: 0.2, tracking: 0 }],
      ['SECTOR 07 // ONLINE', { stencil: 0.06, slant: 0.18 }],
      ['LT TA F. [ ]', {}],
    ] as const) {
      const ours = titleGlyphs(text, 40, options)
      const theirs = setText(text, 40, options)
      expect(ours.glyphs.flatMap((g) => g.paths)).toEqual(theirs.paths)
      expect(ours.width).toBe(theirs.width)
    }
  })

  it('reveal=stroke：每个笔画一步，步号 0..n−1 连续', () => {
    const html = renderToStaticMarkup(<GeometricTitle text="NEW" />)
    const n = titleGlyphs('NEW', 32, { stroke: 0.2, tracking: 0 }).glyphs.flatMap((g) => g.paths).length
    expect(steps(html)).toEqual(Array.from({ length: n }, (_, i) => i))
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="NEW"')
  })

  it('reveal=char：每个有墨的字一步，空格不占步', () => {
    expect(steps(renderToStaticMarkup(<GeometricTitle reveal="char" text="A B" />))).toEqual([0, 1])
  })

  it('reveal=none 与减少动态效果：没有进场', () => {
    expect(renderToStaticMarkup(<GeometricTitle reveal="none" text="NEW" />)).not.toContain('geometric-title-unit')
    const reduced = renderToStaticMarkup(
      <MotionPreference value="reduce">
        <GeometricTitle text="NEW" />
      </MotionPreference>,
    )
    expect(reduced).not.toContain('geometric-title-unit')
    expect(reduced).toContain('data-reveal="none"')
  })

  it('画不出的字符：整串回退成文字', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const html = renderToStaticMarkup(<GeometricTitle text="区域 07" />)
    expect(html).toContain('data-fallback=""')
    expect(html).not.toContain('geometric-title-unit')
    warn.mockRestore()
  })
})
