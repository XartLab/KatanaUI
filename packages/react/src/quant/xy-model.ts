// SPDX-License-Identifier: MIT
// 折线图、柱状图的纯逻辑（#543）。fitAxisLabels（横轴字放不下时每隔几个写一个，从最新一个往回数）改自 Arc bar-chart 的 fittingLabels
// （github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，main @ f2e04c3，见 NOTICE 第 12 条）；其余自己写。
import { extent, PLOT_W, type Domain, type Plot } from '../lib/chart/series-geometry.ts'
import { clamp } from '../lib/num.ts'
import type { Tone } from '../lib/tone.ts'
import type { KpiSeries } from './kpi-chart-model.ts'

/** One line of LineChart. */
export type LineSeries = KpiSeries & {
  /** solid (default), dashed (a target or a previous period) or area (dot texture down to zero, or to the bottom when zero is off the axis). */
  variant?: 'solid' | 'dashed' | 'area'
}

/** One set of bars in BarChart; several sets stand side by side in each category. */
export type BarSeries = Omit<KpiSeries, 'unit'> & {
  /** Diverging colours: 'sign' colours each bar by its own sign; a list gives the tone of each bar. Without it bars take the series colour. */
  tones?: 'sign' | readonly Tone[]
}

/** 画图区认的序列：mark 由 LineChart / BarChart 填。 */
export type XySeries = KpiSeries & { mark?: 'line' | 'dashed' | 'area' | 'bar'; tones?: BarSeries['tones'] }

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** Mean of the finite values; null when there is none. */
export function meanOf(values: readonly (number | null)[]): number | null {
  const nums = values.filter(finite)
  return nums.length === 0 ? null : nums.reduce((sum, value) => sum + value, 0) / nums.length
}

/** 一根轴上的值换成另一根轴上同一高度的值（右轴序列的均值线跟左轴的阈值一起排版）。 */
export function sameHeight(value: number, from: Domain, to: Domain): number {
  const span = from[1] - from[0] || 1
  return clamp(to[0] + ((value - from[0]) / span) * (to[1] - to[0]), to[0], to[1])
}

/** 柱的纵轴区间：总从 0 起（柱长就是数，截断的轴会骗人）。 */
export const barRange = (series: readonly KpiSeries[]): Domain =>
  extent(
    series.flatMap((bar) => bar.values.filter(finite)),
    true,
  )

/** 一格里柱占的比例与单根柱最宽（px），取自 Arc bar-chart 的 FILL、MAX_BAR；并排几组时占到 0.8。 */
const FILL = 0.58
const FILL_GROUP = 0.8
const MAX_BAR = 28

/** 第 slot 组（共 slots 组）在一格里的横向位置（viewBox 单位，相对格中心）；width 是绘图区的 px 宽，没量到（0）就不限最宽。 */
export function barSlot(step: number, slot: number, slots: number, width: number): { offset: number; size: number } {
  const cap = width > 0 ? (MAX_BAR / width) * PLOT_W : Infinity
  const size = Math.min((step * (slots > 1 ? FILL_GROUP : FILL)) / slots, cap)
  return { offset: (slot - slots / 2) * size, size: slots > 1 ? size * 0.9 : size }
}

const toneAt = (tones: BarSeries['tones'], value: number, index: number): Tone | null =>
  tones === undefined ? null : tones === 'sign' ? (value > 0 ? 'up' : 'down') : (tones[index] ?? 'flat')

const n2 = (value: number) => value.toFixed(2)

/** 一组柱的路径，按色调分开（没给 tones 时只有 null 一条）。0 与缺数不画；非 0 的至少 1px 高。一万根也只是一条 path。 */
export function barPaths(
  series: Pick<XySeries, 'values' | 'tones'>,
  plot: Plot,
  slot: { offset: number; size: number },
  only?: number,
): Map<Tone | null, string> {
  const out = new Map<Tone | null, string>()
  const zero = plot.yAt(0)
  series.values.forEach((value, index) => {
    if (!finite(value) || value === 0 || (only !== undefined && index !== only)) return
    const tone = toneAt(series.tones, value, index)
    const y = plot.yAt(value)
    const top = Math.abs(y - zero) >= 1 ? y : zero - Math.sign(value)
    const x = plot.xAt(index) + slot.offset
    out.set(tone, `${out.get(tone) ?? ''}M${n2(x)},${n2(zero)}V${n2(top)}h${n2(slot.size)}V${n2(zero)}Z`)
  })
  return out
}

/** 相邻两个横轴字之间至少空这么多（px），取自 Arc。 */
const LABEL_GAP = 10
/** 一个字块最少也有这么宽（px）：用它先跳过肯定放不下的密度，一万格也只量几十个字。 */
const LABEL_MIN = 16

export type AxisLabel = { index: number; left: number }

/** 横轴写哪几个字：全放得下就全写，否则每隔 2、3、4……个写一个，从最新一个往回数；头尾的字收进绘图区。width 为 0（没量到）返回空。 */
export function fitAxisLabels(
  labels: readonly string[],
  at: (index: number) => number,
  width: number,
  measure: (text: string) => number,
): AxisLabel[] {
  if (!(width > 0)) return []
  const named = labels.flatMap((text, index) => (text === '' ? [] : [index])).toReversed()
  const place = (index: number) => {
    const size = measure(labels[index]!)
    return { index, size, left: clamp(at(index) - size / 2, 0, Math.max(0, width - size)) }
  }
  const from = Math.max(1, Math.floor((named.length * (LABEL_MIN + LABEL_GAP)) / width))
  for (let stride = from; stride <= named.length; stride++) {
    const picked = named.filter((_, rank) => rank % stride === 0).map(place)
    if (picked.every((label, i) => i === 0 || label.left + label.size + LABEL_GAP <= picked[i - 1]!.left))
      return picked.map(({ index, left }) => ({ index, left })).toReversed()
  }
  return []
}
