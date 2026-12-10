// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { BreadthStrip, type BreadthStripProps } from './breadth-strip.tsx'

const labels = { advanceDecline: '涨 / 跌', limits: '涨停 / 跌停', haltedTurnover: '停牌 · 成交', summary: '整句' }
const base: BreadthStripProps = {
  up: 3127,
  down: 1904,
  flat: 211,
  limitUp: 48,
  limitDown: 6,
  halted: 12,
  turnover: 1.12e12,
  labels,
}
const render = (over: Partial<BreadthStripProps> = {}) => renderToStaticMarkup(<BreadthStrip {...base} {...over} />)

describe('BreadthStrip', () => {
  it('三组标签全由 labels 给，读屏名是 summary', () => {
    const html = render()
    for (const text of ['涨 / 跌', '涨停 / 跌停', '停牌 · 成交']) expect(html).toContain(text)
    expect(html).toContain('role="img" aria-label="整句"')
  })
  it('涨数上涨色、跌数上跌色，成交额按万 / 亿 / 万亿', () => {
    const html = render()
    expect(html).toMatch(/data-tone="up"[^>]*>3,127</)
    expect(html).toMatch(/data-tone="down"[^>]*>1,904</)
    expect(html).toContain('>1.12万亿<')
    expect(render({ turnover: 8.5e11 })).toContain('>8,500.00亿<')
  })
  it('取不到写 —，不写 0；零照写 0', () => {
    const html = render({ up: null, down: 0, turnover: null })
    expect(html).toMatch(/data-tone="flat"[^>]*>—</)
    expect(html).toMatch(/data-tone="down"[^>]*>0</)
    expect(html.match(/>—</g)).toHaveLength(2)
  })
  it('bar 画比例条，全空时不画段', () => {
    expect(render({ bar: true })).toContain('flex-grow:3127')
    expect(render({ bar: true, up: null, down: null, flat: null })).not.toContain('flex-grow')
  })
})
