// SPDX-License-Identifier: MIT
// MarginalPlot 的绘制：格子画进一张 cols × rows 的 ImageData 再放大到画布（不为每格一个节点），等高线用 lib/contour-math 的行进方块与 RDP，每条等级合成一条 path。
import { levelAt, simplify, simplifyTolerance, trace } from '../lib/contour-math.ts'
import { DEFAULT_LEVELS, rampShare, stripScale } from './marginal-plot-model.ts'

export type Rgba = readonly [number, number, number, number]
export type Palette = { stops: readonly Rgba[]; hatch: string }

export const HEAT_STOPS = ['var(--k-surface-base-background)', 'var(--series-2)', 'var(--k-heat-5)'] as const

/** 把一个 CSS 颜色（可含 var()）解析成 RGBA 0–255：探针元素取计算色，再在 1×1 画布上读像素。 */
function toRgba(css: string, probe: HTMLElement, pixel: CanvasRenderingContext2D): Rgba {
  probe.style.color = css
  const computed = getComputedStyle(probe).color
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = computed
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
  return [r!, g!, b!, a!]
}

export function resolvePalette(host: HTMLElement): Palette | null {
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!pixel) return null
  const probe = document.createElement('span')
  probe.hidden = true
  host.append(probe)
  const stops = HEAT_STOPS.map((css) => toRgba(css, probe, pixel))
  probe.style.color = 'var(--k-chart-grid-borderColor)'
  const hatch = getComputedStyle(probe).color
  probe.remove()
  return { stops, hatch }
}

const LUT_SIZE = 256

/** 色阶查表：256 档，每档一个 RGBA，按平台字节序装成 32 位整数（一次写一个像素）。 */
function rampLut(stops: readonly Rgba[]): Uint32Array {
  const lut = new Uint32Array(LUT_SIZE)
  const bytes = new Uint8ClampedArray(lut.buffer)
  const last = stops.length - 1
  for (let k = 0; k < LUT_SIZE; k += 1) {
    // 反双曲正弦在零附近近似线性，只在建表时算，低端从面板底色起，十分之一高度的次峰仍到达中间蓝。
    const p = (Math.asinh((50 * k) / (LUT_SIZE - 1)) / Math.asinh(50)) * last
    const i = Math.min(last - 1, Math.floor(p))
    const t = p - i
    for (let ch = 0; ch < 4; ch += 1) bytes[k * 4 + ch] = stops[i]![ch]! + (stops[i + 1]![ch]! - stops[i]![ch]!) * t
  }
  return lut
}

/** 每格一个像素的 RGBA（缺值透明）。纯函数，量耗时也量它。 */
export function rasterPixels(
  values: Float64Array,
  range: { min: number; max: number } | null,
  stops: readonly Rgba[],
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint32Array(values.length)
  if (range !== null) {
    const lut = rampLut(stops)
    const span = range.max - range.min
    const scale = span === 0 ? 0 : (LUT_SIZE - 1) / span
    const flat = span === 0 ? lut[range.min === 0 ? 0 : LUT_SIZE >> 1]! : 0
    for (let k = 0; k < values.length; k += 1) {
      const v = values[k]!
      if (v - v !== 0) continue // NaN 与 ±Infinity
      out[k] = span === 0 ? flat : lut[Math.min(LUT_SIZE - 1, Math.max(0, Math.round((v - range.min) * scale)))]!
    }
  }
  return new Uint8ClampedArray(out.buffer)
}

let scratch: HTMLCanvasElement | null = null

/** 把格子画到画布上（画布像素已按 dpr 设好）；缺值的格加斜线。 */
export function paintRaster(
  canvas: HTMLCanvasElement,
  values: Float64Array,
  cols: number,
  rows: number,
  range: { min: number; max: number } | null,
  palette: Palette,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx || cols === 0 || rows === 0) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  scratch ??= document.createElement('canvas')
  scratch.width = cols
  scratch.height = rows
  const sctx = scratch.getContext('2d')!
  sctx.putImageData(new ImageData(rasterPixels(values, range, palette.stops), cols, rows), 0, 0)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(scratch, 0, 0, canvas.width, canvas.height)
  // 缺值：同一行里连着的缺格并成一段，一次 fill。
  const bw = canvas.width / cols
  const bh = canvas.height / rows
  const path = new Path2D()
  let any = false
  for (let r = 0; r < rows; r += 1) {
    let start = -1
    for (let c = 0; c <= cols; c += 1) {
      const missing = c < cols && !Number.isFinite(values[r * cols + c]!)
      if (missing && start < 0) start = c
      if (!missing && start >= 0) {
        path.rect(
          Math.round(start * bw),
          Math.round(r * bh),
          Math.round(c * bw) - Math.round(start * bw),
          Math.round((r + 1) * bh) - Math.round(r * bh),
        )
        start = -1
        any = true
      }
    }
  }
  if (!any) return
  const dpr = canvas.width / Math.max(1, canvas.clientWidth || canvas.width)
  const tile = document.createElement('canvas')
  const size = Math.max(4, Math.round(6 * dpr))
  tile.width = size
  tile.height = size
  const tctx = tile.getContext('2d')!
  tctx.strokeStyle = palette.hatch
  tctx.lineWidth = Math.max(1, dpr)
  tctx.beginPath()
  tctx.moveTo(0, size)
  tctx.lineTo(size, 0)
  tctx.stroke()
  const pattern = ctx.createPattern(tile, 'repeat')
  if (!pattern) return
  ctx.fillStyle = pattern
  ctx.fill(path)
}

export type ContourPath = { level: number; value: number; share: number; d: string }

/**
 * 等高线：每条等级一条 path（主图坐标，px）。格中心是采样点；缺值按最低值算（不在洞里画出假的峰）。
 * levels 给数是条数（levelAt），给数组用落在值域内的那些。全相同或只有一行一列时没有线。
 */
export function contourPaths(
  values: Float64Array,
  cols: number,
  rows: number,
  width: number,
  height: number,
  levels: number | readonly number[] = DEFAULT_LEVELS,
): ContourPath[] {
  if (cols < 2 || rows < 2) return []
  let lo = Number.POSITIVE_INFINITY
  let hi = Number.NEGATIVE_INFINITY
  for (const v of values)
    if (Number.isFinite(v)) {
      if (v < lo) lo = v
      if (v > hi) hi = v
    }
  if (!(hi > lo)) return []
  const grid = Float64Array.from(values, (v) => (Number.isFinite(v) ? v : lo))
  const list =
    typeof levels === 'number'
      ? Array.from({ length: Math.max(1, Math.floor(levels)) }, (_, k) =>
          levelAt(lo, hi, k, Math.max(1, Math.floor(levels))),
        )
      : levels.filter((v) => Number.isFinite(v) && v > lo && v < hi).toSorted((a, b) => a - b)
  const sx = width / cols
  const sy = height / rows
  const px = (n: number, s: number) => Math.round((n + 0.5) * s * 10) / 10
  return list.map((value, level) => {
    let d = ''
    for (const { line, closed } of trace(grid, cols, rows, 1, 0, 0, value)) {
      const pts = simplify(line, simplifyTolerance(1))
      if (pts.length < 2) continue
      d += `M${pts.map(([x, y]) => `${px(x, sx)} ${px(y, sy)}`).join('L')}${closed ? 'Z' : ''}`
    }
    return { level, value, share: rampShare(value, { min: lo, max: hi }), d }
  })
}

const r1 = (n: number) => Math.round(n * 10) / 10

/**
 * 一条投影的全部条合成一条 path。length 是沿轴的长（与主图同宽或同高），depth 是条的厚度方向。
 * top：条从底边往上长；side：条从右边（贴着主图）往左长。基线是 0（值域并上 0）。
 */
export function barsPath(values: Float64Array, length: number, depth: number, side: 'top' | 'side'): string {
  const scale = stripScale(values)
  const band = length / Math.max(1, values.length)
  const base = r1(depth * (1 - scale.at(0)))
  let d = ''
  values.forEach((v, i) => {
    if (!Number.isFinite(v)) return
    const tip = r1(depth * (1 - scale.at(v)))
    const a = r1(i * band)
    const b = r1((i + 1) * band)
    d += side === 'top' ? `M${a} ${base}V${tip}H${b}V${base}Z` : `M${base} ${a}H${tip}V${b}H${base}Z`
  })
  return d
}
