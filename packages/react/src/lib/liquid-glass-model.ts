// SPDX-License-Identifier: MIT
// 液态玻璃的折射与可读性（#391，vibedesign.tips 010）。
// 折射：玻璃边缘是一圈凸面，高度场 h(x) = (1 − (1 − x)^4)^(1/4)（x = 离边距离 / 边宽，0 到 1，到 1 变平）。
// 法线与竖直方向的夹角 α = atan(h'(x))；光从正上方射入，斯涅尔定律 sin α = ior · sin β，偏折 α − β。
// 位移 = maxShift · tan(α − β) / tan(α₀ − β₀)，α₀ = 90° 是最外沿：最外沿正好是 maxShift，往里单调减到平面处为 0。
// 方向沿轮廓法线朝里（取样点往里挪）。轮廓的角用超椭圆距离（n = 2 就是圆角矩形的真实距离），跟 CSS 的 corner-shape 同一条曲线。
// 可读性：文字下的着色层不透明度取「背后是纯黑或纯白都能达到目标对比度」的最小值（WCAG 2 相对亮度）。

import { clampRadius } from './continuous-corners-model.ts'

export const DEFAULT_IOR = 1.5
/** tip 010：边宽 = min(44, 短边 / 3.5)，不小于 4。 */
export const BEZEL_MAX = 44
export const BEZEL_MIN = 4
export const BEZEL_RATIO = 3.5
/** 短边小于它不做折射（tip 010）。 */
export const LENS_MIN = 32

export function defaultBezel(w: number, h: number): number {
  return Math.max(BEZEL_MIN, Math.min(BEZEL_MAX, Math.min(w, h) / BEZEL_RATIO))
}

export function lensEnabled(w: number, h: number): boolean {
  return Math.min(w, h) >= LENS_MIN
}

/** 凸面高度（0 到 1）。 */
export function surfaceHeight(x: number): number {
  const t = Math.min(1, Math.max(0, x))
  return (1 - (1 - t) ** 4) ** 0.25
}

/** 高度场的斜率 h'(x)；x ≤ 0 是无穷大（竖直的边），x ≥ 1 是 0（平面）。 */
export function surfaceSlope(x: number): number {
  if (x <= 0) return Number.POSITIVE_INFINITY
  if (x >= 1) return 0
  return (1 - x) ** 3 / (1 - (1 - x) ** 4) ** 0.75
}

/** 光从正上方射入斜率为 s 的面后的偏折角 α − β。 */
export function deviation(slope: number, ior = DEFAULT_IOR): number {
  const a = Math.atan(slope)
  return a - Math.asin(Math.sin(a) / ior)
}

/** 离边 d 处的位移大小（px）。 */
export function refractionShift(d: number, bezel: number, maxShift: number, ior = DEFAULT_IOR): number {
  if (bezel <= 0 || maxShift <= 0 || d >= bezel) return 0
  const edge = Math.tan(deviation(Number.POSITIVE_INFINITY, ior))
  return (maxShift * Math.tan(deviation(surfaceSlope(Math.max(0, d) / bezel), ior))) / edge
}

export type EdgeSample = { d: number; nx: number; ny: number }

/**
 * 面板里一点（相对中心）离边的距离与朝外的法线。
 * 角上用超椭圆的 n 范数：d = r − ‖q‖ₙ，法线 ∝ (qx^(n−1), qy^(n−1))；直边就是到那条边的距离。
 */
export function edgeSample(px: number, py: number, w: number, h: number, radius: number, n: number): EdgeSample {
  const r = clampRadius(w, h, radius)
  const ax = Math.abs(px)
  const ay = Math.abs(py)
  const qx = ax - (w / 2 - r)
  const qy = ay - (h / 2 - r)
  const sx = Math.sign(px)
  const sy = Math.sign(py)
  if (qx > 0 && qy > 0) {
    const norm = (qx ** n + qy ** n) ** (1 / n)
    const gx = qx ** (n - 1)
    const gy = qy ** (n - 1)
    const len = Math.hypot(gx, gy)
    return { d: r - norm, nx: (sx * gx) / len, ny: (sy * gy) / len }
  }
  const dx = w / 2 - ax
  const dy = h / 2 - ay
  return dx <= dy ? { d: dx, nx: sx, ny: 0 } : { d: dy, nx: 0, ny: sy }
}

export type LensOptions = { radius: number; n: number; bezel: number; maxShift: number; ior?: number }

/** 一点的位移向量（px，取样点往里挪：与朝外法线反向）。 */
export function displacementAt(px: number, py: number, w: number, h: number, o: LensOptions): { x: number; y: number } {
  const e = edgeSample(px, py, w, h, o.radius, o.n)
  const m = refractionShift(e.d, o.bezel, o.maxShift, o.ior)
  return { x: m === 0 ? 0 : -m * e.nx, y: m === 0 ? 0 : -m * e.ny }
}

/** 位移 → 字节：128 是不动，±127 是 ±maxShift。 */
export function encodeShift(v: number, maxShift: number): number {
  if (maxShift <= 0) return 128
  const k = (127 * Math.max(-maxShift, Math.min(maxShift, v))) / maxShift
  return 128 + Math.sign(k) * Math.round(Math.abs(k))
}

/** feDisplacementMap 的 scale：字节 128 + k 移动 scale · (k + 0.5) / 255 ≈ k / 127 · maxShift。 */
export function displacementScale(maxShift: number): number {
  return (maxShift * 255) / 127
}

/** 整张位移图（RGBA，红 = 横向、绿 = 纵向，按像素中心取样）。 */
export function displacementMap(width: number, height: number, o: LensOptions): Uint8ClampedArray<ArrayBuffer> {
  const w = Math.max(0, Math.round(width))
  const h = Math.max(0, Math.round(height))
  const data = new Uint8ClampedArray(w * h * 4)
  for (let j = 0; j < h; j += 1) {
    for (let i = 0; i < w; i += 1) {
      const v = displacementAt(i + 0.5 - w / 2, j + 0.5 - h / 2, w, h, o)
      const k = (j * w + i) * 4
      data[k] = encodeShift(v.x, o.maxShift)
      data[k + 1] = encodeShift(v.y, o.maxShift)
      data[k + 2] = 128
      data[k + 3] = 255
    }
  }
  return data
}

// —— 可读性 ——

export type Rgb = readonly [number, number, number]

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

/** WCAG 2 相对亮度，通道 0 到 1。 */
export function luminance([r, g, b]: Rgb): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

export function contrastRatio(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** 着色层以不透明度 alpha 盖在背景上（sRGB 里按通道混合，同浏览器默认合成）。 */
export function composite(tint: Rgb, alpha: number, back: Rgb): Rgb {
  return [0, 1, 2].map((i) => alpha * tint[i]! + (1 - alpha) * back[i]!) as unknown as Rgb
}

const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [1, 1, 1]

/**
 * 着色层在 alpha 下，任何背景上的文字对比度都 ≥ target 吗？
 * 合成后的亮度随每个背景通道单调，所以背景取遍色立方时亮度落在 [盖黑, 盖白] 这段里；文字亮度在段外、且到两端都够才算。
 */
export function legibleAt(text: Rgb, tint: Rgb, alpha: number, target: number): boolean {
  const lo = luminance(composite(tint, alpha, BLACK))
  const hi = luminance(composite(tint, alpha, WHITE))
  const lt = luminance(text)
  if (lt > lo && lt < hi) return false
  return contrastRatio(lt, lo) >= target && contrastRatio(lt, hi) >= target
}

/** 最小的着色不透明度（0 到 1）；alpha = 1 也不够时 reachable 为 false，alpha 给 1。 */
export function minTintAlpha(text: Rgb, tint: Rgb, target = 4.5): { alpha: number; reachable: boolean } {
  if (legibleAt(text, tint, 0, target)) return { alpha: 0, reachable: true }
  if (!legibleAt(text, tint, 1, target)) return { alpha: 1, reachable: false }
  let lo = 0
  let hi = 1
  for (let i = 0; i < 32; i += 1) {
    const mid = (lo + hi) / 2
    if (legibleAt(text, tint, mid, target)) hi = mid
    else lo = mid
  }
  return { alpha: hi, reachable: true }
}
