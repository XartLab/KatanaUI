// SPDX-License-Identifier: MIT
// 序列几何的缺数据画法（#283，图表契约「缺数据」）。硬约束：不带 null 的旧调用输出的路径字符串逐字不变，
// 所以这里留一份改动前的实现（LEGACY_*，从 e247d16 原样抄来，不许改）当对拍的尺子，再用性质测试比一遍。
import fc from 'fast-check'
import { describe, expect, it, vi } from 'vite-plus/test'
import {
  areaPath,
  gapLimit,
  isolatedPoints,
  linePath,
  lonePath,
  makePlot,
  unitAxes,
  warnDroppedUnits,
  type Plot,
} from './series-geometry.ts'

const fix = (n: number) => n.toFixed(2)

/** e247d16 的 linePath，逐字。 */
function legacyLinePath(values: readonly number[], plot: Plot): string {
  let d = ''
  let pen = false
  values.forEach((value, index) => {
    if (!Number.isFinite(value)) {
      pen = false
      return
    }
    d += `${pen ? 'L' : 'M'}${fix(plot.xAt(index))},${fix(plot.yAt(value))}`
    pen = true
  })
  return d
}

/** e247d16 的 areaPath，逐字。 */
function legacyAreaPath(values: readonly number[], plot: Plot, baseline: number): string {
  const clean = values.map((value, index) => [index, value] as const).filter(([, value]) => Number.isFinite(value))
  if (clean.length < 2) return ''
  const y0 = fix(plot.yAt(baseline))
  const line = clean.map(([index, value], i) => `${i === 0 ? 'M' : 'L'}${fix(plot.xAt(index))},${fix(plot.yAt(value))}`)
  const first = fix(plot.xAt(clean[0]![0]))
  const last = fix(plot.xAt(clean[clean.length - 1]![0]))
  return `${line.join('')}L${last},${y0}L${first},${y0}Z`
}

const plotOf = (count: number) => makePlot(count, [0, 10], { height: 108, exact: true, padTop: 8, padBottom: 8 })

describe('缺数据：null 的三种画法', () => {
  // 0 1 2 3 4 5 6  ← 下标；N 是 null：第 2、3 两格缺（长 2），第 5 格缺（长 1）
  const values = [1, 2, null, null, 5, null, 7]
  const plot = plotOf(values.length)
  const at = (i: number, v: number) => `${fix(plot.xAt(i))},${fix(plot.yAt(v))}`

  it('break（默认）：每个缺口都断开', () => {
    expect(linePath(values, plot)).toBe(`M${at(0, 1)}L${at(1, 2)}M${at(4, 5)}M${at(6, 7)}`)
    expect(linePath(values, plot, 'break')).toBe(linePath(values, plot))
  })

  it('connect：连过去，缺口不留痕', () => {
    expect(linePath(values, plot, 'connect')).toBe(`M${at(0, 1)}L${at(1, 2)}L${at(4, 5)}L${at(6, 7)}`)
  })

  it('{ maxGap: 2 }：缺 1、2 个点的连，更长的断开', () => {
    expect(linePath(values, plot, { maxGap: 2 })).toBe(`M${at(0, 1)}L${at(1, 2)}L${at(4, 5)}L${at(6, 7)}`)
    // maxGap 1：长 2 的缺口断开，长 1 的连上
    expect(linePath(values, plot, { maxGap: 1 })).toBe(`M${at(0, 1)}L${at(1, 2)}M${at(4, 5)}L${at(6, 7)}`)
    // maxGap 0 等于 break
    expect(linePath(values, plot, { maxGap: 0 })).toBe(linePath(values, plot, 'break'))
  })

  it('maxGap 的边界：恰好等于 n 连，n+1 断；小数向下取整，负数与 NaN 当 0', () => {
    const v = [1, null, null, null, 2]
    const p = plotOf(v.length)
    expect(linePath(v, p, { maxGap: 3 })).toContain('L')
    expect(linePath(v, p, { maxGap: 2 })).not.toContain('L')
    expect(gapLimit({ maxGap: 2.9 })).toBe(2)
    expect(gapLimit({ maxGap: -1 })).toBe(0)
    expect(gapLimit({ maxGap: Number.NaN })).toBe(0)
    expect(gapLimit('connect')).toBe(Infinity)
    expect(gapLimit('break')).toBe(0)
  })

  it('开头与结尾的 null 不画，三种画法都一样', () => {
    const v = [null, null, 3, 4, null]
    const p = plotOf(v.length)
    const want = `M${fix(p.xAt(2))},${fix(p.yAt(3))}L${fix(p.xAt(3))},${fix(p.yAt(4))}`
    for (const gaps of ['break', 'connect', { maxGap: 5 }] as const) expect(linePath(v, p, gaps)).toBe(want)
  })

  it('整段 null、空序列：什么都不画', () => {
    const p = plotOf(4)
    for (const gaps of ['break', 'connect', { maxGap: 9 }] as const) {
      expect(linePath([null, null, null, null], p, gaps)).toBe('')
      expect(areaPath([null, null, null, null], p, 0, gaps)).toBe('')
      expect(linePath([], p, gaps)).toBe('')
    }
  })

  it('只有一个点：折线是一个 M（不可见），面积不画', () => {
    const p = plotOf(5)
    expect(linePath([null, null, 5, null, null], p, 'connect')).toBe(`M${fix(p.xAt(2))},${fix(p.yAt(5))}`)
    expect(areaPath([null, null, 5, null, null], p, 0, 'connect')).toBe('')
  })

  it('面积：break 每段各自闭合到基线，connect 连成一块，maxGap 按缺口长短', () => {
    const v = [1, 2, null, 4, 5, null, null, 8, 9]
    const p = plotOf(v.length)
    const block = (idx: number[]) => {
      const y0 = fix(p.yAt(0))
      const pts = idx.map((i, k) => `${k === 0 ? 'M' : 'L'}${fix(p.xAt(i))},${fix(p.yAt(v[i]!))}`).join('')
      return `${pts}L${fix(p.xAt(idx[idx.length - 1]!))},${y0}L${fix(p.xAt(idx[0]!))},${y0}Z`
    }
    expect(areaPath(v, p, 0)).toBe(block([0, 1]) + block([3, 4]) + block([7, 8]))
    expect(areaPath(v, p, 0, 'connect')).toBe(block([0, 1, 3, 4, 7, 8]))
    expect(areaPath(v, p, 0, { maxGap: 1 })).toBe(block([0, 1, 3, 4]) + block([7, 8]))
    expect(areaPath(v, p, 0, { maxGap: 2 })).toBe(block([0, 1, 3, 4, 7, 8]))
  })

  it('面积：被缺口隔出的单点不画', () => {
    const v = [1, 2, null, 4, null, 6, 7]
    const p = plotOf(v.length)
    const d = areaPath(v, p, 0)
    expect(d.match(/M/g)).toHaveLength(2) // [0,1] 与 [5,6]；第 3 格的孤点不成面
  })

  it('线与面对同一个缺口的判断一致：break 时线的段数等于面的块数（孤点除外）', () => {
    const v = [1, 2, 3, null, 5, 6, null, 8, 9, 10]
    const p = plotOf(v.length)
    expect(linePath(v, p).match(/M/g)).toHaveLength(3)
    expect(areaPath(v, p, 0).match(/M/g)).toHaveLength(3)
  })
})

describe('单个有数的点（折线上看不见，要补圆点）', () => {
  it('被缺口隔开的单点：break 与 maxGap 不够长时有；connect 时没有（除非整条只剩一个）', () => {
    const v = [1, null, 2, null, null, 3, 4, null, 5]
    expect(isolatedPoints(v)).toEqual([0, 2, 8])
    expect(isolatedPoints(v, { maxGap: 1 })).toEqual([]) // 0 与 2 连上；5、6、8 连成一段（缺 1 个的连）；中间缺 2 个的断开，但两边都不是单点
    expect(isolatedPoints(v, 'connect')).toEqual([])
    expect(isolatedPoints([null, null, 7, null], 'connect')).toEqual([2])
    expect(isolatedPoints([null, null])).toEqual([])
    expect(isolatedPoints([])).toEqual([])
  })

  it('lonePath：长度为 0 的一段，按同一个比例尺', () => {
    const p = plotOf(3)
    expect(lonePath([1, null, 2], p)).toBe(`M${fix(p.xAt(0))},${fix(p.yAt(1))}h0M${fix(p.xAt(2))},${fix(p.yAt(2))}h0`)
    expect(lonePath([1, 2, 3], p)).toBe('')
  })
})

describe('向后兼容：不带 null 的旧调用，输出逐字不变（对拍 e247d16 的实现）', () => {
  it('手写的几个旧用例', () => {
    const plot = plotOf(3)
    expect(linePath([0, 10, 0], plot)).toBe('M0.00,100.00L500.00,8.00L1000.00,100.00')
    expect(linePath([0, Number.NaN, 10], plot)).toBe('M0.00,100.00M1000.00,8.00')
    expect(linePath([Number.POSITIVE_INFINITY, 1, Number.NEGATIVE_INFINITY], plot)).toBe(
      legacyLinePath([Number.POSITIVE_INFINITY, 1, Number.NEGATIVE_INFINITY], plot),
    )
    expect(areaPath([0, 10], plot, 0)).toBe('M0.00,100.00L500.00,8.00L500.00,100.00L0.00,100.00Z')
    expect(areaPath([1], plot, 0)).toBe('')
    expect(areaPath([0, Number.NaN, 10], plot, 0)).toBe(legacyAreaPath([0, Number.NaN, 10], plot, 0))
  })

  const value = fc.oneof(
    { weight: 8, arbitrary: fc.double({ min: -1e6, max: 1e6, noNaN: true }) },
    { weight: 1, arbitrary: fc.constant(Number.NaN) },
    { weight: 1, arbitrary: fc.constantFrom(Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY) },
  )

  it('性质：任意不带 null 的序列，linePath 与旧实现一致（含 NaN、Infinity）', () => {
    fc.assert(
      fc.property(fc.array(value, { maxLength: 40 }), (values) => {
        const plot = makePlot(values.length, [-1e6, 1e6], { height: 120, exact: true })
        expect(linePath(values, plot)).toBe(legacyLinePath(values, plot))
        expect(linePath(values, plot, 'break')).toBe(legacyLinePath(values, plot))
      }),
      { numRuns: 400 },
    )
  })

  it('性质：任意不带 null 的序列，areaPath 与旧实现一致，不管给什么缺数据画法', () => {
    fc.assert(
      fc.property(
        fc.array(value, { maxLength: 40 }),
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        (values, base) => {
          const plot = makePlot(values.length, [-1e6, 1e6], { height: 120, exact: true })
          const want = legacyAreaPath(values, plot, base)
          expect(areaPath(values, plot, base)).toBe(want)
          expect(areaPath(values, plot, base, 'connect')).toBe(want)
          expect(areaPath(values, plot, base, { maxGap: 3 })).toBe(want)
        },
      ),
      { numRuns: 400 },
    )
  })

  it('性质：connect 与旧实现的 areaPath 一致（有 null 时把 null 换成 NaN 给旧实现）', () => {
    fc.assert(
      fc.property(
        fc.array(fc.option(fc.double({ min: -1e3, max: 1e3, noNaN: true }), { nil: null }), { maxLength: 30 }),
        (values) => {
          const plot = makePlot(values.length, [-1e3, 1e3], { height: 120, exact: true })
          const asNaN = values.map((v) => v ?? Number.NaN)
          expect(areaPath(values, plot, 0, 'connect')).toBe(legacyAreaPath(asNaN, plot, 0))
        },
      ),
      { numRuns: 300 },
    )
  })

  it('性质：break 时 null 当 NaN 给旧 linePath，结果相同', () => {
    fc.assert(
      fc.property(
        fc.array(fc.option(fc.double({ min: -1e3, max: 1e3, noNaN: true }), { nil: null }), { maxLength: 30 }),
        (values) => {
          const plot = makePlot(values.length, [-1e3, 1e3], { height: 120, exact: true })
          expect(linePath(values, plot)).toBe(
            legacyLinePath(
              values.map((v) => v ?? Number.NaN),
              plot,
            ),
          )
        },
      ),
      { numRuns: 300 },
    )
  })

  it('性质：connect 的折线等于把 null 删掉再连（路径里点的坐标仍按原下标摆）', () => {
    fc.assert(
      fc.property(
        fc.array(fc.option(fc.double({ min: -1e3, max: 1e3, noNaN: true }), { nil: null }), { maxLength: 30 }),
        (values) => {
          const plot = makePlot(values.length, [-1e3, 1e3], { height: 120, exact: true })
          const want = values
            .flatMap((v, i) => (v === null ? [] : [`${fix(plot.xAt(i))},${fix(plot.yAt(v))}`]))
            .map((xy, k) => `${k === 0 ? 'M' : 'L'}${xy}`)
            .join('')
          expect(linePath(values, plot, 'connect')).toBe(want)
        },
      ),
      { numRuns: 300 },
    )
  })
})

describe('纵轴单位（#288）', () => {
  it('第一种单位在左轴、第二种在右轴、第三种起不画；没写单位算同一种', () => {
    const axes = unitAxes([
      { key: 'eq', unit: '元' },
      { key: 'dd', unit: '%' },
      { key: 'bm', unit: '元' },
      { key: 'sr' },
      { key: 'x', unit: '%' },
    ])
    expect(axes.left).toBe('元')
    expect(axes.right).toBe('%')
    expect([...axes.side]).toEqual([
      ['eq', 'left'],
      ['dd', 'right'],
      ['bm', 'left'],
      ['x', 'right'],
    ])
    expect(axes.dropped).toEqual(['sr'])
  })

  it('都不写单位：只有左轴（老调用不变）；空列表两边都是 null', () => {
    expect(unitAxes([{ key: 'a' }, { key: 'b' }])).toMatchObject({ left: '', right: null, dropped: [] })
    expect(unitAxes([])).toMatchObject({ left: null, right: null, dropped: [] })
  })

  it('开发时对被丢的序列报一次警告，同一组只报一次', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    warnDroppedUnits('Test', [])
    expect(warn).not.toHaveBeenCalled()
    warnDroppedUnits('Test', ['sr'])
    warnDroppedUnits('Test', ['sr'])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]![0])).toContain('sr')
    warn.mockRestore()
  })
})
