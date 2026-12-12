// SPDX-License-Identifier: MIT
// SegmentCounter：亮段与段表一致、读屏文字与 aria-live、sequential 只给差异段排步、减少动态效果时不排步。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { MotionPreference } from '../../lib/motion-preference.tsx'
import { SEVEN } from '../../lib/segment-glyphs.ts'
import { SegmentCounter } from './segment-counter.tsx'

const litOf = (html: string) =>
  [...html.matchAll(/<path class="k-seg"( data-lit="")? data-segment="(\w+)"/g)].map(
    (m) => [m[2], Boolean(m[1])] as const,
  )

describe('SegmentCounter', () => {
  it('每个数字亮的段与七段表一致', () => {
    for (const digit of '0123456789') {
      const lit = litOf(renderToStaticMarkup(<SegmentCounter value={digit} />))
      expect(lit).toHaveLength(7)
      expect(
        lit
          .filter(([, on]) => on)
          .map(([id]) => id)
          .toSorted()
          .join(''),
      ).toBe(SEVEN[digit]!.split('').toSorted().join(''))
    }
  })

  it('读屏读真实文字，svg 是 aria-hidden；live 默认不播报，设了才有 aria-live', () => {
    const quiet = renderToStaticMarkup(<SegmentCounter value={42} />)
    expect(quiet).toContain('<span aria-atomic="true" class="sr-only">42</span>')
    expect(quiet).toContain('aria-hidden="true"')
    expect(renderToStaticMarkup(<SegmentCounter live="polite" value={42} />)).toContain('aria-live="polite"')
  })

  it('十四段：K 亮 e f g1 j m', () => {
    const lit = litOf(renderToStaticMarkup(<SegmentCounter segments={14} value="K" />))
    expect(lit).toHaveLength(14)
    expect(
      lit
        .filter(([, on]) => on)
        .map(([id]) => id)
        .toSorted(),
    ).toEqual(['e', 'f', 'g1', 'j', 'm'])
  })

  it('首次渲染没有要切的段：不排步；cut 也从不排步', () => {
    expect(renderToStaticMarkup(<SegmentCounter transition="sequential" value={88} />)).not.toContain('data-step')
    expect(renderToStaticMarkup(<SegmentCounter value={88} />)).not.toContain('data-step')
  })

  it('减少动态效果不影响段的亮灭', () => {
    const html = renderToStaticMarkup(
      <MotionPreference value="reduce">
        <SegmentCounter transition="sequential" value={7} />
      </MotionPreference>,
    )
    expect(litOf(html).filter(([, on]) => on)).toHaveLength(3)
  })
})
