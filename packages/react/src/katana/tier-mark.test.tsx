// SPDX-License-Identifier: MIT
// #537 分档信号条：服务端渲染查亮格数、不分档的虚线标记、读屏名，纯函数查格高与 level 取整（单测环境是 node，没有 DOM；样子在组件截图里看）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { TierMark, tierBarHeight, tierLevel } from './tier-mark.tsx'

const lit = (html: string) => html.match(/data-on=""/g)?.length ?? 0
const bars = (html: string) => html.match(/<span [^>]*style="height:/g)?.length ?? 0

describe('TierMark', () => {
  it('亮格数等于 level，总格数默认 4', () => {
    for (const level of [0, 1, 2, 3, 4]) {
      const html = renderToStaticMarkup(<TierMark level={level} />)
      expect(lit(html)).toBe(level)
      expect(bars(html)).toBe(4)
      expect(html).toContain(`data-level="${level}"`)
    }
  })

  it('null 是不分档：没有亮格，根上带 data-level="none"（CSS 按它画虚线）', () => {
    const html = renderToStaticMarkup(<TierMark level={null} />)
    expect(lit(html)).toBe(0)
    expect(html).toContain('data-level="none"')
    expect(renderToStaticMarkup(<TierMark level={Number.NaN} />)).toContain('data-level="none"')
  })

  it('超出范围的 level 按边界取，小数四舍五入', () => {
    expect(lit(renderToStaticMarkup(<TierMark level={9} />))).toBe(4)
    expect(lit(renderToStaticMarkup(<TierMark level={-2} />))).toBe(0)
    expect(tierLevel(2.6, 4)).toBe(3)
    expect(tierLevel(null, 4)).toBeNull()
  })

  it('格高从 4px 升到 10px：4 格是 4 / 6 / 8 / 10，格多了取整、最高一格仍是 10', () => {
    expect([0, 1, 2, 3].map((index) => tierBarHeight(index, 4))).toEqual([4, 6, 8, 10])
    expect(tierBarHeight(0, 1)).toBe(10)
    const many = Array.from({ length: 12 }, (_, index) => tierBarHeight(index, 12))
    expect(many[0]).toBe(4)
    expect(many.at(-1)).toBe(10)
    expect(many.every((height, index) => index === 0 || height >= many[index - 1]!)).toBe(true)
    expect(bars(renderToStaticMarkup(<TierMark level={7} steps={12} />))).toBe(12)
  })

  it('默认是装饰（aria-hidden）；给了 label 改成 role=img 带读屏名', () => {
    const plain = renderToStaticMarkup(<TierMark level={3} />)
    expect(plain).toContain('aria-hidden="true"')
    expect(plain).not.toContain('role="img"')
    const named = renderToStaticMarkup(<TierMark level={3} label="Tier 2 of 4" />)
    expect(named).toContain('role="img"')
    expect(named).toContain('aria-label="Tier 2 of 4"')
    expect(named).not.toContain('aria-hidden')
  })

  it('color 写进 --k-tier-mark-on，不给就不写（CSS 回落到 currentColor）', () => {
    expect(renderToStaticMarkup(<TierMark level={2} color="var(--tier)" />)).toContain('--k-tier-mark-on:var(--tier)')
    expect(renderToStaticMarkup(<TierMark level={2} />)).not.toContain('--k-tier-mark-on')
  })
})
