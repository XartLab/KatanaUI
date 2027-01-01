// SPDX-License-Identifier: MIT
import type { DataPoint } from '../lib/data-link.ts'
import { chartTierOf, chartTierParts } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { timeTickCount } from '../lib/chart/chart-kit/use-element-width.ts'
import { linearScale, niceTicks } from '../lib/chart/chart-scale.ts'
import { clamp } from '../lib/num.ts'

export type BeeswarmDatum = {
  /** Shared identifiers for the observation. */
  link?: DataPoint
  /** Stable across metric, group and data changes. */
  id: string
  label: string
  category: string
  values: Readonly<Record<string, number>>
  groups?: Readonly<Record<string, string>>
}

export type BeeswarmMetric = {
  key: string
  label: string
  scale?: 'linear' | 'log'
  format?: (value: number) => string
  formatTick?: (value: number) => string
}

export type BeeswarmCategory = { key: string; label: string; color?: string }
export type SwarmGrouping = { by?: string | null; order?: Readonly<Record<string, readonly string[]>> }
export type SwarmRange = readonly [number, number]

export type SwarmDot = {
  item: BeeswarmDatum
  row: string
  rowIndex: number
  value: number
  x: number
  y: number
  r: number
  baseline: number
}

export function normalizedRange(range: SwarmRange | null): [number, number] | null {
  if (!range || !range.every(Number.isFinite)) return null
  return range[0] <= range[1] ? [range[0], range[1]] : [range[1], range[0]]
}

export function inSwarmRange(value: number, range: SwarmRange | null) {
  return !range || (value >= range[0] && value <= range[1])
}

export function selectedItems(dots: readonly SwarmDot[], range: SwarmRange | null) {
  return dots.filter((dot) => inSwarmRange(dot.value, range)).map((dot) => dot.item)
}

function makeScale(min: number, max: number, left: number, right: number, metric: BeeswarmMetric | undefined) {
  const log = metric?.scale === 'log'
  const start = log ? Math.log10(min) : min
  const end = log ? Math.log10(max) : max
  const forward = linearScale([start, end], [left, right])
  const reverse = linearScale([left, right], [start, end])
  const position = (value: number) => forward(log ? Math.log10(clamp(value, min, max)) : clamp(value, min, max))
  const valueAt = (x: number) => {
    // 边缘直接返回原值，避免对数还原产生尾差，漏掉第一或最后一笔。
    if (x <= left || min === max) return min
    if (x >= right) return max
    return log ? 10 ** reverse(x) : reverse(x)
  }
  const count = timeTickCount(right - left)
  const span = end - start
  let ticks: number[]
  if (min === max) ticks = [min]
  else if (log && span >= 1) {
    const step = Math.max(1, Math.ceil(span / count))
    ticks = []
    for (let power = Math.ceil(start); power <= end; power += step) ticks.push(10 ** power)
  } else if (max - min <= Math.max(Math.abs(max), Math.abs(min)) * Number.EPSILON * 16 || max - min < 1e-96) {
    ticks = [min, max]
  } else {
    ticks = niceTicks(min, max, count)
  }
  const format = metric?.formatTick ?? metric?.format ?? String
  return { position, valueAt, ticks: ticks.map((v) => ({ x: position(v), label: format(v), value: v })) }
}

// 同一横坐标只算一次邻点排斥区。优先占中线，沿两侧找最近可用位置，保留每一笔的横坐标。
function packRow(row: SwarmDot[], radius: number, halfHeight: number) {
  const gap = radius * 2.5
  let start = 0
  for (let i = 0; i < row.length;) {
    const dot = row[i]!
    let end = i + 1
    while (end < row.length && row[end]!.x === dot.x) end++
    while (start < i && dot.x - row[start]!.x >= gap) start++
    const intervals: Array<[number, number]> = []
    for (let j = start; j < i; j++) {
      const other = row[j]!
      const dy = Math.sqrt(Math.max(0, gap ** 2 - (dot.x - other.x) ** 2))
      const center = other.y - dot.baseline
      intervals.push([center - dy, center + dy])
    }
    intervals.sort((a, b) => a[0] - b[0])
    const merged: Array<[number, number]> = []
    for (const pair of intervals) {
      const last = merged.at(-1)
      if (last && pair[0] < last[1]) last[1] = Math.max(last[1], pair[1])
      else merged.push(pair)
    }
    let up = 0
    let down = 0
    for (let j = i; j < end; j++) {
      for (const [low, high] of merged) {
        if (low < up && up < high) up = low
        if (low < down && down < high) down = high
      }
      const offset = -up <= down ? up : down
      if (Math.abs(offset) + radius > halfHeight) return false
      row[j]!.y = dot.baseline + offset
      row[j]!.r = radius
      up = Math.min(up, offset - gap)
      down = Math.max(down, offset + gap)
    }
    i = end
  }
  return true
}

function pack(rows: SwarmDot[][], rowHeight: number, maxRadius: number) {
  // 所有行用同一个点径；同值密集时也不抖动原始数值或删点。
  const limit = rowHeight * 0.47
  const fits = (radius: number) => rows.every((row) => packRow(row, radius, limit))
  if (fits(maxRadius)) return
  let low = 0
  let high = maxRadius
  for (let step = 0; step < 10 || low === 0; step++) {
    const next = (low + high) / 2
    if (fits(next)) low = next
    else high = next
  }
  fits(low)
}

export function swarmLayout(
  data: readonly BeeswarmDatum[],
  metric: BeeswarmMetric | undefined,
  grouping: SwarmGrouping | undefined,
  hidden: readonly string[],
  width: number,
  height: number,
) {
  const by = grouping?.by
  const seen = new Set<string>()
  const suppressed = new Set(hidden)
  const counts = new Map<string, number>()
  const names = new Set<string>()
  const all: SwarmDot[] = []
  if (metric) {
    for (const item of data) {
      const value = item.values[metric.key]
      if (!Number.isFinite(value) || (metric.scale === 'log' && value! <= 0) || seen.has(item.id)) continue
      seen.add(item.id)
      const row = by ? (item.groups?.[by] ?? '—') : ''
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
      if (!suppressed.has(item.category)) names.add(row)
      all.push({ item, row, rowIndex: -1, value: value!, x: 0, y: 0, r: 0, baseline: 0 })
    }
  }
  all.sort((a, b) => a.value - b.value || (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0))
  const ordered = (by && grouping?.order?.[by]) || []
  const labels = [...new Set([...ordered.filter((key) => names.has(key)), ...names])]
  const rowIndex = new Map(labels.map((label, index) => [label, index]))
  const axes = chartTierParts(chartTierOf(height)).axes
  const plotHeight = axes ? height - Math.min(28, Math.floor(height / 4)) : height
  const rowHeight = plotHeight / Math.max(1, labels.length)
  const rows = labels.map((label, index) => ({ label, y: rowHeight * (index + 0.5), dots: [] as SwarmDot[] }))
  const gutter =
    by && axes && rowHeight >= 14
      ? Math.min(
          width * 0.28,
          labels.reduce((w, key) => Math.max(w, key.length * 9 + 10), 0),
        )
      : 0
  const inset = Math.min((width - gutter) / 4, Math.max(6, (width - gutter) * 0.04))
  const scale = makeScale(all[0]?.value ?? 1, all.at(-1)?.value ?? 1, gutter + inset, width - inset, metric)
  const dots: SwarmDot[] = []
  for (const dot of all) {
    dot.x = scale.position(dot.value)
    dot.rowIndex = rowIndex.get(dot.row) ?? -1
    const row = rows[dot.rowIndex]
    dot.baseline = dot.y = row?.y ?? plotHeight / 2
    if (!row || suppressed.has(dot.item.category)) continue
    row.dots.push(dot)
    dots.push(dot)
  }
  pack(
    rows.map((row) => row.dots),
    rowHeight,
    Math.min(4, Math.max(2, width / 150), inset),
  )
  // 刻度文字只在尺寸和轴数据变化时排一次，悬停或键盘移动不重新测算。
  const ticks = []
  let edge = gutter
  for (const tick of scale.ticks) {
    const half = Math.min((width - gutter) / 2, tick.label.length * 3.5)
    const center = clamp(tick.x, gutter + half, width - half)
    if (center - half < edge - 0.5) continue
    ticks.push({ ...tick, center })
    edge = center + half + 8
  }
  return { ...scale, ticks, all, dots, rows, counts, width, height, axes, plotHeight, gutter, rowHeight }
}

export type SwarmLayout = ReturnType<typeof swarmLayout>

export function nearestSwarmDot(
  dots: readonly SwarmDot[],
  x: number,
  y: number,
  poses?: ReadonlyMap<string, { x: number; y: number }>,
): SwarmDot | undefined {
  let best = 24 ** 2
  let nearest: SwarmDot | undefined
  for (const dot of dots) {
    const point = poses?.get(dot.item.id) ?? dot
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2
    if (distance <= best) {
      best = distance
      nearest = dot
    }
  }
  return nearest
}

export function nextSwarmDot(layout: SwarmLayout, id: string | null, key: string) {
  const { dots, rows } = layout
  const index = dots.findIndex((d) => d.item.id === id)
  const current = dots[index]
  if (key === 'Home') return dots[0]
  if (key === 'End') return dots.at(-1)
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    if (!current) return key === 'ArrowLeft' ? dots.at(-1) : dots[0]
    return dots[clamp(index + (key === 'ArrowLeft' ? -1 : 1), 0, dots.length - 1)]
  }
  if (key !== 'ArrowUp' && key !== 'ArrowDown') return
  if (!current) return dots[0]
  const adjacent = rows[current.rowIndex + (key === 'ArrowUp' ? -1 : 1)]
  return (
    adjacent?.dots.reduce((best, dot) => (Math.abs(dot.x - current.x) < Math.abs(best.x - current.x) ? dot : best)) ??
    current
  )
}
