// SPDX-License-Identifier: MIT
// 环形图的纯逻辑（#543）。foldSlices、ringLayout、sectorPath 改自 Arc donut-chart 的 sliceData、layout、sector
// （github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，main @ f2e04c3，见 NOTICE 第 12 条）；去掉了圆角，数与占比的写法由调用方给。

/** One part of the whole. */
export type DonutItem = {
  /** Stable key. */
  key: string
  /** Name in the legend, centre and table. */
  label: string
  /** Size of the part; only positive finite values are drawn. */
  value: number
  /** CSS color; defaults to the series palette in order. */
  color?: string
}

export type DonutSlice = DonutItem & { members?: readonly DonutItem[] }
export type Arc = { start: number; end: number }

export const DONUT_OTHER = '__other'

/** 小份折进「其他」：占比不到 groupBelow，或排在 maxSegments 之外。只有一份会被折时不折；没给 otherLabel 也不折（包里不带语言）。 */
export function foldSlices(
  items: readonly DonutItem[],
  { groupBelow, maxSegments, otherLabel }: { groupBelow: number; maxSegments: number; otherLabel?: string },
): DonutSlice[] {
  const parts = items.filter((item) => Number.isFinite(item.value) && item.value > 0)
  if (otherLabel === undefined) return parts
  const total = parts.reduce((sum, item) => sum + item.value, 0)
  const ranked = parts.toSorted((a, b) => b.value - a.value)
  const keep = new Set(
    ranked.filter((item, rank) => item.value / total >= groupBelow && rank < maxSegments - 1).map((item) => item.key),
  )
  const rest = parts.filter((item) => !keep.has(item.key))
  if (rest.length < 2) return parts
  return [
    ...parts.filter((item) => keep.has(item.key)),
    { key: DONUT_OTHER, label: otherLabel, value: rest.reduce((sum, item) => sum + item.value, 0), members: rest },
  ]
}

/** 每份占环的哪一段（0..1，正上方起顺时针）；隐去的收成一个点，留在原位。 */
export function ringLayout(slices: readonly DonutSlice[], hidden: readonly string[]): Map<string, Arc> {
  const shown = (slice: DonutSlice) => (hidden.includes(slice.key) ? 0 : slice.value)
  const total = slices.reduce((sum, slice) => sum + shown(slice), 0) || 1
  let at = 0
  return new Map(
    slices.map((slice) => {
      const arc = { start: at, end: at + shown(slice) / total }
      at = arc.end
      return [slice.key, arc]
    }),
  )
}

const TAU = Math.PI * 2
const n2 = (value: number) => (Math.round(value * 100) / 100).toString()

/** 一段圆环：两条侧边与半径平行，段与段之间的缝从内到外一样宽（px）；窄到放不下缝时收成尖、再窄就不画。 */
export function sectorPath(c: number, outer: number, inner: number, { start, end }: Arc, gap: number): string {
  const turns = end - start
  if (turns <= 1e-6) return ''
  const at = (radius: number, angle: number) =>
    `${n2(c + radius * Math.cos(angle))} ${n2(c + radius * Math.sin(angle))}`
  const top = -Math.PI / 2
  if (turns >= 1 - 1e-6) {
    const loop = (r: number, sweep: 0 | 1) =>
      `M${at(r, top)}A${n2(r)} ${n2(r)} 0 1 ${sweep} ${at(r, -top)}A${n2(r)} ${n2(r)} 0 1 ${sweep} ${at(r, top)}Z`
    return loop(outer, 1) + loop(inner, 0)
  }
  const half = Math.min(gap / 2, ((1 - turns) * TAU * outer) / 2)
  const from = start * TAU + top
  const to = end * TAU + top
  const s = Math.sin(Math.min((to - from) / 2, Math.PI / 2))
  if (s * outer <= half + 1e-6) return ''
  const cut = Math.asin(half / outer)
  const big = (angle: number) => (angle > Math.PI ? 1 : 0)
  const head = `M${at(outer, from + cut)}A${n2(outer)} ${n2(outer)} 0 ${big(to - from - 2 * cut)} 1 ${at(outer, to - cut)}`
  if (s * inner <= half + 1e-6) return `${head}L${at(half / s, (from + to) / 2)}Z`
  const cutIn = Math.asin(half / inner)
  return `${head}L${at(inner, to - cutIn)}A${n2(inner)} ${n2(inner)} 0 ${big(to - from - 2 * cutIn)} 0 ${at(inner, from + cutIn)}Z`
}

/** 指针落在哪一份：按角度找，跨过缝不丢；离环远了返回 null。x、y 相对圆心。 */
export function arcAt(arcs: ReadonlyMap<string, Arc>, x: number, y: number, outer: number, inner: number) {
  const radius = Math.hypot(x, y)
  if (radius < inner - 6 || radius > outer + 6) return null
  const turn = (Math.atan2(y, x) / TAU + 1.25) % 1
  for (const [key, arc] of arcs) if (turn >= arc.start && turn < arc.end) return key
  return null
}

/** 默认的占比写法：一位小数；不到 0.1% 写「<0.1%」，差一点到整个写「>99.9%」。 */
export const shareText = (share: number): string =>
  share > 0 && share < 0.001 ? '<0.1%' : share < 1 && share >= 0.9995 ? '>99.9%' : `${(share * 100).toFixed(1)}%`
