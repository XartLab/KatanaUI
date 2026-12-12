// SPDX-License-Identifier: MIT
// 阈值的排布（#283，图表契约「阈值」，纯函数）：点阈值（一条线）与区间阈值（一条带）落在纵轴的哪里；
// 在可见范围之外的不画线与带，只在上沿或下沿留一个带数值的记号（不为了它们撑大纵轴：一个很远的阈值会把数据压成一条线）。
import type { Severity } from '../../severity.ts'
import type { Plot } from '../series-geometry.ts'

export type ChartThresholdSpec =
  | {
      kind: 'point'
      key: string
      value: number
      /** 右端标的数值文字（调用方按币种位数写）；不给就只有线。 */
      label?: string
      /** 颜色：走 lib/severity 的状态色；默认 neutral。 */
      tone?: Severity
    }
  | {
      kind: 'range'
      key: string
      from: number
      to: number
      label?: string
      tone?: Severity
    }

export type ThresholdPlacement = 'inside' | 'above' | 'below'

export type ThresholdItem = {
  key: string
  kind: 'point' | 'range'
  tone: Severity
  label?: string
  /** inside 才有意义：线或带在图里的位置（viewBox 的 y，向下为大）。point 时 top === bottom。 */
  top: number
  bottom: number
  /** inside：整个都在可见范围里；above / below：整个在上沿之上 / 下沿之下，不画线与带。 */
  placement: ThresholdPlacement
  /** 区间只有一部分在可见范围里：带被裁到绘图区边缘。 */
  clipped: boolean
  /** inside 且带 label 的：数值文字的上沿（px，从图顶起），已避开别的数值文字与边缘记号。 */
  labelTop: number
  /** above / below 的记号：这一边的第几个（从 0 起），往里排。 */
  slot: number
}

/** 一行数值文字占的高度（px）：10px 数字字号加上下各 1px。 */
export const THRESHOLD_LABEL_H = 14

/**
 * 把阈值排到纵轴上。非有限数的阈值丢掉；区间的 from / to 次序随意。
 * 可见范围取 plot.domain（线性与对数轴都一样：yAt 负责换算，这里只比较数值）。
 */
export function layoutThresholds(
  specs: readonly ChartThresholdSpec[],
  plot: Plot,
  /** 绘图区的高（px）；给了才能避开下沿的记号、也不把文字排到图外。 */
  height?: number,
): ThresholdItem[] {
  const [lo, hi] = plot.domain
  const items: ThresholdItem[] = []
  for (const spec of specs) {
    const tone = spec.tone ?? 'neutral'
    const label = spec.label
    if (spec.kind === 'point') {
      if (!Number.isFinite(spec.value)) continue
      const placement: ThresholdPlacement = spec.value > hi ? 'above' : spec.value < lo ? 'below' : 'inside'
      const y = placement === 'inside' ? plot.yAt(spec.value) : 0
      items.push({
        key: spec.key,
        kind: 'point',
        tone,
        label,
        top: y,
        bottom: y,
        placement,
        clipped: false,
        labelTop: 0,
        slot: 0,
      })
      continue
    }
    if (!Number.isFinite(spec.from) || !Number.isFinite(spec.to)) continue
    const low = Math.min(spec.from, spec.to)
    const high = Math.max(spec.from, spec.to)
    if (low > hi || high < lo) {
      items.push({
        key: spec.key,
        kind: 'range',
        tone,
        label,
        top: 0,
        bottom: 0,
        placement: low > hi ? 'above' : 'below',
        clipped: false,
        labelTop: 0,
        slot: 0,
      })
      continue
    }
    const clipped = low < lo || high > hi
    items.push({
      key: spec.key,
      kind: 'range',
      tone,
      label,
      top: plot.yAt(Math.min(hi, high)),
      bottom: plot.yAt(Math.max(lo, low)),
      placement: 'inside',
      clipped,
      labelTop: 0,
      slot: 0,
    })
  }
  placeLabels(items, height)
  return items
}

/**
 * 数值文字不叠在一起：边缘记号先占住上下沿，再按从上到下的次序给每个文字找位置——点阈值先试线的上面，再试线的下面，再往下一行一行挪；
 * 区间的文字从带的上沿往下试。都没有空位就留在第一个候选位置（叠着，也不丢文字）。
 */
function placeLabels(items: ThresholdItem[], height: number | undefined) {
  const H = THRESHOLD_LABEL_H
  const taken: [number, number][] = []
  const count = { above: 0, below: 0 }
  for (const item of items) if (item.placement !== 'inside') item.slot = count[item.placement]++
  if (count.above > 0) taken.push([0, count.above * H])
  if (count.below > 0 && height !== undefined) taken.push([height - count.below * H, height])
  const free = (start: number) =>
    (height === undefined || (start >= 0 && start + H <= height)) &&
    taken.every(([a, b]) => start + H <= a || start >= b)
  const inside = items.filter((item) => item.placement === 'inside' && item.label !== undefined)
  for (const item of inside.toSorted((a, b) => a.top - b.top)) {
    const first = item.kind === 'point' ? item.top - H : item.top + 1
    const candidates =
      item.kind === 'point'
        ? [first, item.top, ...Array.from({ length: 6 }, (_, k) => item.top + (k + 1) * H)]
        : Array.from({ length: 7 }, (_, k) => first + k * H)
    const start = candidates.find(free) ?? first
    item.labelTop = Math.round(start)
    taken.push([start, start + H])
  }
}

/** 要不要把整个阈值列表里的数值并进纵轴范围（调用方想让阈值一定可见时用；默认不并）。 */
export const thresholdValues = (specs: readonly ChartThresholdSpec[]): number[] =>
  specs.flatMap((spec) => (spec.kind === 'point' ? [spec.value] : [spec.from, spec.to])).filter(Number.isFinite)
