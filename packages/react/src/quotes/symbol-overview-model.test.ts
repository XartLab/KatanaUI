// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import {
  firstValue,
  lastValue,
  overviewCount,
  overviewLines,
  overviewValues,
  rangeTone,
  rebase,
  runsOf,
  tickIndices,
} from './symbol-overview-model.ts'

describe('SymbolOverview 的纯函数', () => {
  it('firstValue / lastValue 跳过 null、NaN 与无穷', () => {
    expect(firstValue([null, Number.NaN, 3, 4])).toBe(3)
    expect(lastValue([1, 2, null, Number.POSITIVE_INFINITY])).toBe(2)
    expect(firstValue([])).toBeNull()
    expect(lastValue([undefined, null])).toBeNull()
  })

  it('rebase：相对第一个有效值的涨跌幅，起点 0，断点照旧是 null', () => {
    const out = rebase([null, 100, 110, null, 90])
    expect(out[0]).toBeNull()
    expect(out[1]).toBe(0)
    expect(out[2]).toBeCloseTo(10, 9)
    expect(out[3]).toBeNull()
    expect(out[4]).toBeCloseTo(-10, 9)
    expect(rebase([50, 75])[1]).toBeCloseTo(50, 9)
  })

  it('rebase：起点不是正数时没法比，整列 null', () => {
    expect(rebase([0, 1, 2])).toEqual([null, null, null])
    expect(rebase([-5, -4])).toEqual([null, null])
    expect(rebase([])).toEqual([])
  })

  it('rangeTone：最后一个有效值比第一个；不到两个有效值算持平', () => {
    expect(rangeTone([10, 9, 12])).toBe('up')
    expect(rangeTone([10, 11, null, 9])).toBe('down')
    expect(rangeTone([10, 12, 10])).toBe('flat')
    expect(rangeTone([null, 3])).toBe('flat')
  })

  const items = [
    { id: 'a', values: [10, 11, 12] },
    { id: 'b', values: [20, 18, null, 22] },
    { id: 'c', values: [5] },
  ]

  it('overviewLines 价格模式：只画选中那只的原价；选中的不存在时当第一只', () => {
    expect(overviewLines(items, 'b', false)).toEqual([{ id: 'b', values: [20, 18, null, 22], active: true }])
    expect(overviewLines(items, 'zzz', false).map((line) => line.id)).toEqual(['a'])
    expect(overviewLines(items, 'c', false)).toEqual([])
  })

  it('overviewLines 百分比模式：都换成涨跌幅，选中那只排最后，有效值不到两个的不画；颜色按完整列表的次序', () => {
    const lines = overviewLines(items, 'a', true)
    expect(lines.map((line) => line.id)).toEqual(['b', 'a'])
    expect(lines.map((line) => line.active)).toEqual([false, true])
    expect(lines.find((line) => line.id === 'a')!.color).toBe('var(--series-1)')
    expect(lines.find((line) => line.id === 'b')!.color).toBe('var(--series-2)')
    expect(lines[0]!.values[0]).toBe(0)
    expect(lines[0]!.values[2]).toBeNull()
  })

  it('overviewCount：给了 times 用它的长度，不然取最长的线', () => {
    const lines = overviewLines(items, 'a', true)
    expect(overviewCount(lines)).toBe(4)
    expect(overviewCount(lines, [1, 2, 3, 4, 5])).toBe(5)
    expect(overviewCount([])).toBe(0)
    expect(overviewValues(lines)).toHaveLength(6)
  })

  it('tickIndices：头尾加中间均分；格数少时每格一个', () => {
    expect(tickIndices(79)).toEqual([0, 20, 39, 59, 78])
    expect(tickIndices(3)).toEqual([0, 1, 2])
    expect(tickIndices(0)).toEqual([])
    expect(tickIndices(10, 1)).toEqual([9])
  })

  it('runsOf：按断点切段，含单点段', () => {
    expect(runsOf([1, 2, null, 4, null, null, 7, 8])).toEqual([
      [0, 1],
      [3, 3],
      [6, 7],
    ])
    expect(runsOf([null, null])).toEqual([])
  })
})
