// SPDX-License-Identifier: MIT
// MarginalPlot 的纯逻辑（XartLab/KatanaUI#460 M2）：二维格按 bin 降采样、两条边缘投影、排版、十字准线几何、键盘走格。不带 React 与 DOM。
// 格存 sum / count / max 三份，投影从这三份聚合：sum 与 max 降采样前后相等，mean 按有效格数加权，也与原格相等。
// 缺值：NaN 与 ±Infinity 都算缺；一列（行）全缺，投影是 NaN。
import { SCRUB_BIG_STEP, scrubIndexAt } from '../lib/use-scrubber.ts'

export type MarginalReduce = 'sum' | 'mean' | 'max'
export type MarginalView = 'raster' | 'contour'
export type MarginalSize = 'default' | 'small' | 'large'

export type MarginalData = {
  /** 行主序：z[行][列]；行是 y，列是 x。行长不齐时短的补缺值。 */
  z: readonly (readonly number[])[]
  x?: readonly number[]
  y?: readonly number[]
}

export type MarginalGrid = {
  cols: number
  rows: number
  /** 每个 bin 含多少个原格（横、纵）。 */
  fx: number
  fy: number
  sum: Float64Array
  count: Uint32Array
  max: Float64Array
  /** 每个 bin 的坐标：所含原格刻度的均值。 */
  xs: number[]
  ys: number[]
}

export function gridShape(z: MarginalData['z']): { nx: number; ny: number } {
  let nx = 0
  for (const row of z) if (row.length > nx) nx = row.length
  return { nx, ny: nx === 0 ? 0 : z.length }
}

const binCoords = (n: number, f: number, ticks: readonly number[] | undefined) => {
  const out: number[] = []
  for (let b = 0; b * f < n; b += 1) {
    let s = 0
    const end = Math.min(n, (b + 1) * f)
    for (let i = b * f; i < end; i += 1) s += ticks?.[i] ?? i
    out.push(s / (end - b * f))
  }
  return out
}

/** 按 bin 聚合：每个 bin 至多 maxCols × maxRows 个，fx = ⌈nx / maxCols⌉。 */
export function binGrid(data: MarginalData, maxCols = Infinity, maxRows = Infinity): MarginalGrid {
  const { nx, ny } = gridShape(data.z)
  const fx = Math.max(1, Math.ceil(nx / Math.max(1, Math.floor(maxCols))))
  const fy = Math.max(1, Math.ceil(ny / Math.max(1, Math.floor(maxRows))))
  const cols = Math.ceil(nx / fx)
  const rows = Math.ceil(ny / fy)
  const sum = new Float64Array(cols * rows)
  const count = new Uint32Array(cols * rows)
  const max = new Float64Array(cols * rows).fill(Number.NEGATIVE_INFINITY)
  const colBin = Uint32Array.from({ length: nx }, (_, i) => Math.floor(i / fx))
  for (let j = 0; j < ny; j += 1) {
    const row = data.z[j]!
    const base = Math.floor(j / fy) * cols
    for (let i = 0; i < row.length; i += 1) {
      const v = row[i]!
      if (v - v !== 0) continue // NaN 与 ±Infinity
      const k = base + colBin[i]!
      sum[k]! += v
      count[k]! += 1
      if (v > max[k]!) max[k] = v
    }
  }
  return { cols, rows, fx, fy, sum, count, max, xs: binCoords(nx, fx, data.x), ys: binCoords(ny, fy, data.y) }
}

const reduceOf = (sum: number, count: number, max: number, reduce: MarginalReduce) =>
  count === 0 ? Number.NaN : reduce === 'sum' ? sum : reduce === 'mean' ? sum / count : max

/** 一个 bin 的值；全缺是 NaN。 */
export const cellValue = (g: MarginalGrid, col: number, row: number, reduce: MarginalReduce): number => {
  const k = row * g.cols + col
  return reduceOf(g.sum[k]!, g.count[k]!, g.max[k]!, reduce)
}

/** 每个 bin 的值（行主序）。 */
export function cellValues(g: MarginalGrid, reduce: MarginalReduce): Float64Array {
  const out = new Float64Array(g.cols * g.rows)
  for (let k = 0; k < out.length; k += 1) out[k] = reduceOf(g.sum[k]!, g.count[k]!, g.max[k]!, reduce)
  return out
}

export type Projections = {
  /** 顶部：沿 y 聚合，每列一个。 */
  x: Float64Array
  /** 左侧：沿 x 聚合，每行一个。 */
  y: Float64Array
}

export function projections(g: MarginalGrid, reduce: MarginalReduce): Projections {
  const xs = new Float64Array(g.cols)
  const xc = new Uint32Array(g.cols)
  const xm = new Float64Array(g.cols).fill(Number.NEGATIVE_INFINITY)
  const ys = new Float64Array(g.rows)
  const yc = new Uint32Array(g.rows)
  const ym = new Float64Array(g.rows).fill(Number.NEGATIVE_INFINITY)
  for (let r = 0; r < g.rows; r += 1)
    for (let c = 0; c < g.cols; c += 1) {
      const k = r * g.cols + c
      const n = g.count[k]!
      if (n === 0) continue
      const s = g.sum[k]!
      const m = g.max[k]!
      xs[c]! += s
      xc[c]! += n
      if (m > xm[c]!) xm[c] = m
      ys[r]! += s
      yc[r]! += n
      if (m > ym[r]!) ym[r] = m
    }
  return {
    x: Float64Array.from(xs, (s, c) => reduceOf(s, xc[c]!, xm[c]!, reduce)),
    y: Float64Array.from(ys, (s, r) => reduceOf(s, yc[r]!, ym[r]!, reduce)),
  }
}

/** 有限值的最小与最大；一个都没有是 null。 */
export function finiteRange(values: ArrayLike<number>): { min: number; max: number } | null {
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (let k = 0; k < values.length; k += 1) {
    const v = values[k]!
    if (!Number.isFinite(v)) continue
    if (v < min) min = v
    if (v > max) max = v
  }
  return min > max ? null : { min, max }
}

/** 值在色阶上的位置 0..1；全相同时是 0.5。 */
export const rampShare = (v: number, range: { min: number; max: number }) =>
  range.max === range.min ? 0.5 : (v - range.min) / (range.max - range.min)

/** 等高线的等级：给数就是条数（均匀落在 lo..hi 之间，同 contour-math 的 levelAt），给数组就用它（只留落在值域里的）。 */
export const DEFAULT_LEVELS = 8

// —— 排版 ——

export type Rect = { left: number; top: number; width: number; height: number }

export type MarginalLayout = {
  width: number
  height: number
  corner: Rect
  top: Rect
  side: Rect
  plot: Rect
  xAxis: Rect
  yAxis: Rect
}

/** 三档尺寸：主图高与两条投影的厚（px）。 */
export const MARGINAL_SIZES: Readonly<Record<MarginalSize, { plot: number; strip: number }>> = {
  small: { plot: 160, strip: 40 },
  default: { plot: 240, strip: 56 },
  large: { plot: 360, strip: 72 },
}
/** 纵轴刻度字的宽、横轴刻度字的高、投影与主图之间的缝（px）。 */
export const Y_GUTTER = 44
export const X_GUTTER = 18
export const STRIP_GAP = 4

/** 外框宽 width 下各块的位置（px，从外框左上起）。顶部投影与主图同左同宽，左侧投影与主图同上同高：准线一致靠这条。 */
export function marginalLayout(width: number, size: MarginalSize = 'default'): MarginalLayout {
  const { plot: plotHeight, strip } = MARGINAL_SIZES[size]
  const left = strip + STRIP_GAP + Y_GUTTER
  const top = strip + STRIP_GAP
  const plotWidth = Math.max(1, Math.floor(width) - left)
  return {
    width: left + plotWidth,
    height: top + plotHeight + X_GUTTER,
    corner: { left: 0, top: 0, width: left, height: strip },
    top: { left, top: 0, width: plotWidth, height: strip },
    side: { left: 0, top, width: strip, height: plotHeight },
    yAxis: { left: strip + STRIP_GAP, top, width: Y_GUTTER, height: plotHeight },
    plot: { left, top, width: plotWidth, height: plotHeight },
    xAxis: { left, top: top + plotHeight, width: plotWidth, height: X_GUTTER },
  }
}

export type Cell = { col: number; row: number }

export type CrosshairGeometry = {
  /** 外框坐标里的准线位置，取到 .5（1px 线落在整像素上）。 */
  x: number
  y: number
  /** 各块自己的坐标：主图的 x、y，顶部投影的 x，左侧投影的 y。 */
  plot: { x: number; y: number }
  top: { x: number }
  side: { y: number }
  /** 一格多宽、多高。 */
  band: { x: number; y: number }
}

/** 一格的中心落在哪：三块都从这一份算。投影条与准线都按主图的格坐标画，顶部、左侧投影只要与主图同左同宽、同上同高，三块的线就落在同一个像素上。 */
export function crosshairGeometry(layout: MarginalLayout, cols: number, rows: number, cell: Cell): CrosshairGeometry {
  const bx = layout.plot.width / Math.max(1, cols)
  const by = layout.plot.height / Math.max(1, rows)
  const x = Math.floor(layout.plot.left + (cell.col + 0.5) * bx) + 0.5
  const y = Math.floor(layout.plot.top + (cell.row + 0.5) * by) + 0.5
  return {
    x,
    y,
    plot: { x: x - layout.plot.left, y: y - layout.plot.top },
    top: { x: x - layout.plot.left },
    side: { y: y - layout.plot.top },
    band: { x: bx, y: by },
  }
}

/** 主图里的指针位置（主图坐标）落在哪一格。 */
export function cellAt(layout: MarginalLayout, cols: number, rows: number, px: number, py: number): Cell | null {
  const col = scrubIndexAt(px, layout.plot.width, cols, 'band')
  const row = scrubIndexAt(py, layout.plot.height, rows, 'band')
  return col === null || row === null ? null : { col, row }
}

/** Shift 一步走多少格：至少 SCRUB_BIG_STEP（全库的大步），轴长时取十分之一。 */
export const bigStep = (n: number) => Math.max(SCRUB_BIG_STEP, Math.ceil(n / 10))

/** 方向键走格，到头不绕回；Home / End 到这一行的头尾。不归它管的键返回 undefined。 */
export function moveCell(cell: Cell, key: string, shift: boolean, cols: number, rows: number): Cell | undefined {
  const clamp = (v: number, n: number) => Math.min(n - 1, Math.max(0, v))
  const sx = shift ? bigStep(cols) : 1
  const sy = shift ? bigStep(rows) : 1
  switch (key) {
    case 'ArrowLeft':
      return { col: clamp(cell.col - sx, cols), row: cell.row }
    case 'ArrowRight':
      return { col: clamp(cell.col + sx, cols), row: cell.row }
    case 'ArrowUp':
      return { col: cell.col, row: clamp(cell.row - sy, rows) }
    case 'ArrowDown':
      return { col: cell.col, row: clamp(cell.row + sy, rows) }
    case 'Home':
      return { col: 0, row: cell.row }
    case 'End':
      return { col: cols - 1, row: cell.row }
    default:
      return undefined
  }
}

/** 值最大的格（同值取先行后列）；没有有效格是 null。键盘进图时准线先落在这里。 */
export function peakCell(values: Float64Array, cols: number): Cell | null {
  let best = -1
  for (let k = 0; k < values.length; k += 1)
    if (Number.isFinite(values[k]!) && (best < 0 || values[k]! > values[best]!)) best = k
  return best < 0 ? null : { col: best % cols, row: Math.floor(best / cols) }
}

/** 一条轴上写刻度字的格：相邻两个至少隔 minGap px，头一格一定写。 */
export function tickCells(n: number, length: number, minGap: number): number[] {
  if (n <= 0) return []
  const band = length / n
  const stride = Math.max(1, Math.ceil(minGap / Math.max(band, 1e-9)))
  const out: number[] = []
  for (let i = 0; i < n; i += stride) out.push(i)
  return out
}

/** 投影条的比例：值域并上 0，全零时给 [0, 1]。返回值到「从基线起的高度占比」与基线位置。 */
export function stripScale(values: ArrayLike<number>): { lo: number; hi: number; at: (v: number) => number } {
  const range = finiteRange(values)
  const lo = Math.min(0, range?.min ?? 0)
  let hi = Math.max(0, range?.max ?? 0)
  if (hi === lo) hi = lo + 1
  return { lo, hi, at: (v: number) => (v - lo) / (hi - lo) }
}
