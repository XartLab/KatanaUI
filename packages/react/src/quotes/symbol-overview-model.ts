// SPDX-License-Identifier: MIT
// 多品种走势卡（SymbolOverview）的纯函数：换算成相对区间起点的涨跌幅、要画哪几条线、区间的涨跌方向、横轴刻度落在哪几格、按断点分段。
// 不带 React 与 DOM；比例尺与路径用 lib/chart/series-geometry，序列配色用 chart-kit 的 assignSeries（按完整品种列表的次序取 series-1..7）。
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import type { Tone } from '../lib/tone.ts'

/** One value of a series: null, undefined or a non-finite number breaks the line. */
export type OverviewValue = number | null | undefined

const isValue = (value: OverviewValue): value is number => typeof value === 'number' && Number.isFinite(value)

/** 第一个有效值（有限数）；一个都没有返回 null。 */
export function firstValue(values: readonly OverviewValue[]): number | null {
  for (const value of values) if (isValue(value)) return value
  return null
}

/** 最后一个有效值；一个都没有返回 null。 */
export function lastValue(values: readonly OverviewValue[]): number | null {
  for (let index = values.length - 1; index >= 0; index--) {
    const value = values[index]
    if (isValue(value)) return value
  }
  return null
}

/**
 * 换成相对区间起点的涨跌幅（百分数，起点是 0，+5 就是涨了 5%）：起点取第一个有效值。
 * 起点不是正数（0 或负价）时没法比，整列都是 null；断点照旧是 null。
 */
export function rebase(values: readonly OverviewValue[]): (number | null)[] {
  const base = firstValue(values)
  if (base === null || !(base > 0)) return values.map(() => null)
  return values.map((value) => (isValue(value) ? (value / base - 1) * 100 : null))
}

/** 区间的涨跌方向：最后一个有效值比第一个；不到两个有效值算持平。 */
export function rangeTone(values: readonly OverviewValue[]): Tone {
  const first = firstValue(values)
  const last = lastValue(values)
  if (first === null || last === null || last === first) return 'flat'
  return last > first ? 'up' : 'down'
}

/** 有效值的个数。 */
export const validCount = (values: readonly OverviewValue[]): number => values.filter(isValue).length

export type OverviewLine = {
  id: string
  /** 画在图上的值：价格模式是原价，百分比模式是相对起点的涨跌幅；断点是 null。 */
  values: readonly (number | null)[]
  /** 是不是选中的那只品种。 */
  active: boolean
  /** 百分比模式下的序列色（series-1..7，按完整品种列表的次序）；价格模式不给，线色跟区间的涨跌走。 */
  color?: string
}

/**
 * 要画的线。价格模式只画选中那只（原价）；百分比模式每只都换成涨跌幅叠在一张图上，选中那只排在最后（画在最上面）。
 * 有效值不到两个的线不画（百分比模式下起点不是正数的也不画）。activeId 不在列表里时当第一只选中。
 */
export function overviewLines(
  items: readonly { id: string; values: readonly OverviewValue[] }[],
  activeId: string | undefined,
  percent: boolean,
): OverviewLine[] {
  const active = items.some((item) => item.id === activeId) ? activeId : items[0]?.id
  if (!percent) {
    const item = items.find((entry) => entry.id === active)
    if (!item || validCount(item.values) < 2) return []
    return [{ id: item.id, values: item.values.map((value) => (isValue(value) ? value : null)), active: true }]
  }
  const colors = assignSeries(items.map((item) => item.id))
  const lines = items
    .map((item) => ({ id: item.id, values: rebase(item.values), active: item.id === active, color: colors[item.id] }))
    .filter((line) => validCount(line.values) >= 2)
  return [...lines.filter((line) => !line.active), ...lines.filter((line) => line.active)]
}

/** 一共几格：给了 times 用它的长度，不然取各条线里最长的。 */
export function overviewCount(lines: readonly OverviewLine[], times?: readonly number[]): number {
  if (times) return times.length
  return lines.reduce((most, line) => Math.max(most, line.values.length), 0)
}

/** 所有线的有效值（求纵轴区间用）。 */
export const overviewValues = (lines: readonly OverviewLine[]): number[] =>
  lines.flatMap((line) => line.values.filter(isValue))

/** 横轴刻度落在哪几格：头尾两格加中间均分，一共 n 个；格数不到 n 时每格一个。 */
export function tickIndices(count: number, n = 5): number[] {
  if (count <= 0) return []
  if (count <= n) return Array.from({ length: count }, (_, index) => index)
  if (n <= 1) return [count - 1]
  return Array.from({ length: n }, (_, index) => Math.round((index / (n - 1)) * (count - 1)))
}

/** 按断点把一列值切成连续的几段，返回每段的 [起格, 止格]（含两端）；只有一个值的段也算一段。 */
export function runsOf(values: readonly OverviewValue[]): [number, number][] {
  const runs: [number, number][] = []
  let start = -1
  values.forEach((value, index) => {
    if (isValue(value)) {
      if (start < 0) start = index
    } else if (start >= 0) {
      runs.push([start, index - 1])
      start = -1
    }
  })
  if (start >= 0) runs.push([start, values.length - 1])
  return runs
}
