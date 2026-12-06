// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { HEAT_LEVELS, HeatStrip, heatLevel, heatMax } from './heat-strip.tsx'

// 行内热力条（A 股分析格子模式页补的件）：分档、上限、缺的一期、今天的标记。示例数字，不是行情。
describe('heatLevel', () => {
  it('顺序：≤ 0 是 0 档，(0, max] 等分五档，越界封顶', () => {
    expect([0, -3, 1, 2.9, 3, 7, 14, 30].map((v) => heatLevel(v, 14))).toEqual([0, 0, 1, 2, 2, 3, 5, 5])
    expect(HEAT_LEVELS).toBe(5)
  })
  it('缺（null、NaN、Infinity）是 null，不是 0；max 不是正数时都是 0 档', () => {
    expect(heatLevel(null, 10)).toBeNull()
    expect(heatLevel(Number.NaN, 10)).toBeNull()
    expect(heatLevel(Number.POSITIVE_INFINITY, 10)).toBeNull()
    expect(heatLevel(5, 0)).toBe(0)
  })
  it('对数刻度把低值拉开', () => {
    expect(heatLevel(3, 1500)).toBe(1)
    expect(heatLevel(3, 1500, 'sequential', true)).toBe(1)
    expect(heatLevel(50, 1500, 'sequential', true)).toBeGreaterThan(heatLevel(50, 1500)!)
  })
  it('发散：正负各三档，零是 0', () => {
    expect([-5, -2, -0.1, 0, 0.1, 2.5, 5].map((v) => heatLevel(v, 5, 'diverging'))).toEqual([-3, -2, -1, 0, 1, 2, 3])
  })
  it('heatMax：给了用给的，没给取 |值| 的最大，全缺是 0', () => {
    expect(heatMax([1, -9, null, 4])).toBe(9)
    expect(heatMax([1, 2], 14)).toBe(14)
    expect(heatMax([null, Number.NaN])).toBe(0)
  })
})

describe('HeatStrip', () => {
  it('一格一期，读屏名在整条上，最后一格是今天，缺的格标 missing', () => {
    const html = renderToStaticMarkup(<HeatStrip values={[0, 7, null, 14]} label="近 4 日，今天 14" />)
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="近 4 日，今天 14"')
    expect(html.match(/class="k-hstrip-cell"/g)).toHaveLength(4)
    expect(html).toContain('data-level="0"')
    expect(html).toContain('data-missing="true"')
    expect(html.match(/data-last="true"/g)).toHaveLength(1)
    expect(html).toMatch(/data-level="5"[^>]*data-last="true"/)
  })
  it('悬停提示：缺的一期传 null（NaN 也当缺）', () => {
    const html = renderToStaticMarkup(
      <HeatStrip
        values={[Number.NaN, 2]}
        label="x"
        cellTitle={(v, i) => `${i}:${v === null ? '无' : v}`}
        markLast={false}
      />,
    )
    expect(html).toContain('title="0:无"')
    expect(html).toContain('title="1:2"')
    expect(html).not.toContain('data-last')
  })
})
