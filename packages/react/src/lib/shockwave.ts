// SPDX-License-Identifier: MIT
// ShockwaveRing 的数学：半径 r(t) 走令牌曲线（lib/motion 的 hover，先快后缓），厚度与强度按能量守恒随半径衰减。
// 圆环（中线半径 r、宽 w，r ≥ w/2）的面积恰为 2πrw；取 w = w0·(r0/r)^β、I = (r0/r)^(1−β)，则 面积×强度 = 2π·r0·w0 恒定。
// 起点 r0 = w0/2：环从一个半径 w0 的实心点长出来，能量 E = π·w0²。末尾 SHOCK_TAIL 段整体淡出（能量耗散），守恒只在这之前成立。
import { hover } from './motion.ts'

/** 厚度指数 β：w ∝ r^−β，强度 ∝ r^−(1−β)。0.5 让厚度与强度按同样的速度衰减。 */
export const SHOCK_THICKNESS_EXPONENT = 0.5
/** 最后这一段（占单环进度的比例）整体淡出到 0，免得环在终点突然消失。 */
export const SHOCK_TAIL = 0.15
/** 多重环时相邻两环起步错开单环时长的比例。 */
export const SHOCK_RING_LAG = 0.22

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** CSS cubic-bezier(x1, y1, x2, y2) 的 y(x)：牛顿迭代，失败退二分。 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t
  const sy = (t: number) => ((ay * t + by) * t + cy) * t
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i += 1) {
      const err = sx(t) - x
      if (Math.abs(err) < 1e-7) return sy(t)
      const d = dx(t)
      if (Math.abs(d) < 1e-6) break
      t -= err / d
    }
    let lo = 0
    let hi = 1
    t = x
    for (let i = 0; i < 40; i += 1) {
      if (sx(t) < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}

const [E1, E2, E3, E4] = hover.ease
/** 半径的令牌曲线：hover（cubic-bezier(0, 0, 0.58, 1)）。 */
export const ringEase = cubicBezier(E1, E2, E3, E4)

/** 单环进度 t（0–1）时的中线半径：r0 → maxRadius。 */
export const ringRadius = (t: number, maxRadius: number, r0: number) => r0 + (maxRadius - r0) * ringEase(clamp01(t))

/** 半径 r 处的厚度与强度（未计尾段淡出）。 */
export function ringProfile(r: number, w0: number, beta = SHOCK_THICKNESS_EXPONENT) {
  const r0 = w0 / 2
  const k = r0 / Math.max(r, r0)
  return { thickness: w0 * k ** beta, intensity: k ** (1 - beta) }
}

/** 圆环面积×强度：2π·r·w·I（r ≥ w/2 时是精确面积）。 */
export const ringEnergy = (r: number, thickness: number, intensity: number) => 2 * Math.PI * r * thickness * intensity

/** 尾段淡出系数：前 1 − SHOCK_TAIL 为 1，之后线性到 0。 */
export const tailFade = (t: number) => (t <= 1 - SHOCK_TAIL ? 1 : clamp01((1 - t) / SHOCK_TAIL))

export type ShockRing = { index: number; radius: number; thickness: number; opacity: number; t: number }

/** 总进度 progress（0–1）时各环的样子；还没起步或已经走完的环不返回。 */
export function shockFrame(
  progress: number,
  { rings = 1, maxRadius, thickness }: { rings?: number; maxRadius: number; thickness: number },
): ShockRing[] {
  const count = Math.max(1, Math.round(rings))
  const span = 1 + (count - 1) * SHOCK_RING_LAG
  const out: ShockRing[] = []
  for (let i = 0; i < count; i += 1) {
    const t = clamp01(progress) * span - i * SHOCK_RING_LAG
    if (t < 0 || t >= 1) continue
    // 后面的环弱一些、窄一些：每环能量按 1/(i+1) 递减。
    const w0 = thickness / Math.sqrt(i + 1)
    const radius = ringRadius(t, maxRadius, w0 / 2)
    const profile = ringProfile(radius, w0)
    out.push({ index: i, radius, thickness: profile.thickness, opacity: profile.intensity * tailFade(t), t })
  }
  return out
}

/** 多重环一次完整播放的总时长倍数（相对单环时长）。 */
export const shockSpan = (rings: number) => 1 + (Math.max(1, Math.round(rings)) - 1) * SHOCK_RING_LAG
