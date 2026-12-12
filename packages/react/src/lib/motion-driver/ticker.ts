// SPDX-License-Identifier: MIT
// 按帧推的效果（canvas、逐帧算模型的 SVG）订时钟用的（#417）：不再各开 requestAnimationFrame，定格、单步、审核时间轴一起生效。
// 每个订阅者自己记起点：elapsed 从订上那一刻算，dt 是离自己上一帧的时间（不受别的订阅者影响）。
// raf 模式下 dt 钳到 maxStepMs（切后台回来不跳一大截）；manual 模式不钳：step / seek 走多少就是多少，审核时间轴 seek 才准。
import { motionClock, type MotionClock } from './clock.ts'

export type FrameCallback = (elapsedMs: number, dtMs: number, nowMs: number) => void

export type FrameOptions = { maxStepMs?: number; clock?: MotionClock }

/** raf 模式下一帧最多算多少毫秒。 */
export const MAX_STEP_MS = 100

/** 订时钟的每一帧；返回退订。 */
export function subscribeFrames(onFrame: FrameCallback, { maxStepMs = MAX_STEP_MS, clock }: FrameOptions = {}) {
  const c = clock ?? motionClock()
  let last = c.now()
  let elapsed = 0
  return c.onTick((t) => {
    const raw = Math.max(0, t - last)
    last = t
    const dt = c.mode() === 'raf' ? Math.min(raw, maxStepMs) : raw
    elapsed += dt
    onFrame(elapsed, dt, t)
  })
}
