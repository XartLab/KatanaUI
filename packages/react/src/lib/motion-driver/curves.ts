// SPDX-License-Identifier: MIT
// 动效驱动层的曲线（#409）：把令牌里的两种曲线算成「进度 → 位置」的函数，各引擎（含 motion，#415）拿同一个函数用，不各用各的近似。
// 弹簧的积分与 @katana-ui/tokens 的 scripts/sync-tokens.mjs 一模一样（步长 1/600 秒、到位判据 |x-1|<0.001 且 |v|<0.01），
// 所以时长与 tokens.css 的 --dur-* 逐毫秒相同，采样与 --ease-* 的 linear() 相同（curves.test.ts 盯着）。

export type EaseFn = (progress: number) => number

export type SpringParams = { stiffness: number; damping: number; mass: number }

export type SpringCurve = { ease: EaseFn; seconds: number; ms: number }

const STEP_S = 1 / 600
const MAX_S = 2

/** 弹簧从 0 到 1 的位移曲线，时长到它停下为止；ease(1) 记为 1（停下时离 1 不到千分之一）。纯函数。 */
export function springCurve({ stiffness, damping, mass }: SpringParams): SpringCurve {
  const xs: number[] = [0]
  let x = 0
  let v = 0
  let t = 0
  while (t < MAX_S) {
    const a = (-stiffness * (x - 1) - damping * v) / mass
    v += a * STEP_S
    x += v * STEP_S
    t += STEP_S
    xs.push(x)
    if (t > 0.1 && Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) break
  }
  const last = xs.length - 1
  const ease: EaseFn = (p) => {
    if (!(p > 0)) return 0
    if (p >= 1) return 1
    const at = p * last
    const i = Math.floor(at)
    return xs[i]! + (xs[i + 1]! - xs[i]!) * (at - i)
  }
  return { ease, seconds: t, ms: Math.round(t * 1000) }
}

export type Bezier = readonly [number, number, number, number]

/** CSS cubic-bezier(x1, y1, x2, y2) 的进度函数：先按 x 解出曲线参数（牛顿法，端点切线竖直时二分），再取 y。纯函数。 */
export function cubicBezierEase([x1, y1, x2, y2]: Bezier): EaseFn {
  if (x1 === y1 && x2 === y2) return (p) => Math.min(1, Math.max(0, p))
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (s: number) => ((ax * s + bx) * s + cx) * s
  const sampleY = (s: number) => ((ay * s + by) * s + cy) * s
  const slopeX = (s: number) => (3 * ax * s + 2 * bx) * s + cx
  // x(s) 在 x1、x2 ∈ [0, 1] 时单调：牛顿法只在步长收敛时收下结果，曲线端点切线竖直（导数近 0）时退到二分。
  const solve = (x: number) => {
    let s = x
    for (let i = 0; i < 8; i++) {
      const d = slopeX(s)
      if (Math.abs(d) < 1e-6) break
      const next = s - (sampleX(s) - x) / d
      if (next < 0 || next > 1) break
      if (Math.abs(next - s) < 1e-12) return next
      s = next
    }
    let lo = 0
    let hi = 1
    while (hi - lo > 1e-14) {
      const mid = (lo + hi) / 2
      if (sampleX(mid) < x) lo = mid
      else hi = mid
    }
    return (lo + hi) / 2
  }
  return (p) => (p <= 0 ? 0 : p >= 1 ? 1 : sampleY(solve(p)))
}

/**
 * 接速度的令牌曲线（#415）：从 from 走 seconds 秒到 to，位置 = from + (to−from)·ease(u) + v0·seconds·h(u)，u = t/seconds，
 * h(u) = u·(1−u)^k：h(0)=0、h'(0)=1、h(1)=0、h'(1)=0，起点处速度项的减速度是 2k·v0/seconds。
 * k 取令牌弹簧的阻尼（k = 阻尼/质量 × 时长/2），所以每帧换目标时整体就是那条弹簧的刚度与阻尼，不会越追越晃。
 * v0（单位/秒）是起点已有的速度：v0 = 0 时就是令牌曲线本身。返回「已过秒数 → 位置」。纯函数。
 */
export function carryCurve(ease: EaseFn, seconds: number, from: number, to: number, v0 = 0, k = 2) {
  const delta = to - from
  const order = Math.max(2, k)
  return (elapsed: number) => {
    if (!(elapsed > 0)) return from
    if (elapsed >= seconds) return to
    const u = elapsed / seconds
    return from + delta * ease(u) + v0 * seconds * u * (1 - u) ** order
  }
}

/** 速度项的阶数：弹簧令牌的阻尼 / 质量 × 时长 / 2。 */
export const carryOrder = ({ damping, mass }: SpringParams, seconds: number) => (damping / mass) * (seconds / 2)

/** cubic-bezier 的 CSS 写法，与 tokens.json 里的写法同格式。 */
export const bezierCss = ([x1, y1, x2, y2]: Bezier) => `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`
