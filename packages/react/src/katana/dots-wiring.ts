// SPDX-License-Identifier: MIT
// 把 @katana-ui/dots 接到组件库的动效驱动层（#417 的 fx 同一种接法）：帧由统一时钟推（freezeMotion / stepMotion 对点阵一起生效），
// 减少动态效果跟 MotionPreference / data-motion（reducedAt），换场时长取令牌 gentle、每格 hover、缓动取 gentle 的曲线。
// 第一次渲染组件库转出的点阵件、或经组件库调 createDotField 时接上，只接一次。
import { configureDots, type DotsMotion } from '@katana-ui/dots'
import { reducedAt } from '../lib/motion-driver/reduced.ts'
import { subscribeFrames } from '../lib/motion-driver/ticker.ts'
import { MOTION_TOKENS } from '../lib/motion-driver/tokens.ts'

/** 点阵一帧最多算多少毫秒（raf 模式下切后台回来不跳一大截，同点阵包自己的默认）。 */
const DOTS_MAX_STEP_MS = 50

export const DOTS_TOKEN_MOTION: DotsMotion = {
  morphMs: MOTION_TOKENS.gentle.ms,
  cellMs: MOTION_TOKENS.hover.ms,
  ease: MOTION_TOKENS.gentle.ease,
}

let wired = false

export function wireDots() {
  if (wired) return
  wired = true
  configureDots({
    frames: (fn) => subscribeFrames((_elapsed, dt) => fn(dt), { maxStepMs: DOTS_MAX_STEP_MS }),
    reduced: reducedAt,
    motion: DOTS_TOKEN_MOTION,
  })
}
