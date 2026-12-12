// SPDX-License-Identifier: MIT
// 点阵场的帧来源、减少动态效果的判断与换场的时长缓动，都可以由宿主接管（configureDots）。
// 在 @katana-ui/react 里用时，组件库把它们接到动效驱动层：帧由统一时钟推（freezeMotion / stepMotion 一起定格、步进），
// 减少动态效果跟 MotionPreference / data-motion，换场的时长与缓动取动效令牌。单独用这个包时退回下面的默认值：
// 全页共用一个 requestAnimationFrame（一屏几十个也只有一个循环，没人订阅时停掉）、读 prefers-reduced-motion。

/** 一帧：dtMs 是离这个订阅者上一帧的毫秒数（来源负责钳住切后台回来的大跳）。 */
export type FrameFn = (dtMs: number) => void
/** 帧来源：订上后每帧调 fn，返回退订。 */
export type FrameSource = (fn: FrameFn) => () => void

/** 换场的时长与缓动。 */
export type DotsMotion = {
  /** 整场换完的毫秒数（各格错开开始）。 */
  morphMs: number
  /** 一格自己变完的毫秒数。 */
  cellMs: number
  /** 一格的缓动：0..1 → 0..1。 */
  ease: (k: number) => number
}

export type DotsConfig = {
  frames?: FrameSource
  /** 这块画布这里要不要减少动态效果。 */
  reduced?: (canvas: Element) => boolean
  motion?: DotsMotion
}

/** 默认来源一帧最多算多少毫秒（切后台回来不跳一大截）。 */
const MAX_STEP_MS = 50

const rafSubscribers = new Map<FrameFn, number>()
let raf = 0
const loop = (now: number) => {
  for (const [fn, last] of rafSubscribers) {
    rafSubscribers.set(fn, now)
    fn(Math.min(Math.max(0, now - last), MAX_STEP_MS))
  }
  raf = rafSubscribers.size > 0 ? requestAnimationFrame(loop) : 0
}
const rafFrames: FrameSource = (fn) => {
  rafSubscribers.set(fn, performance.now())
  if (!raf) raf = requestAnimationFrame(loop)
  return () => {
    rafSubscribers.delete(fn)
    if (rafSubscribers.size === 0 && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

const REDUCED = '(prefers-reduced-motion: reduce)'
const systemReduced = () => globalThis.matchMedia?.(REDUCED).matches ?? false

/** 默认换场：整场 497ms、一格 120ms、平滑插值（497 与 120 是动效令牌 gentle、hover 的时长；在组件库里由令牌直接给）。 */
export const DEFAULT_DOTS_MOTION: DotsMotion = { morphMs: 497, cellMs: 120, ease: (k) => k * k * (3 - 2 * k) }

let config: Required<DotsConfig> = { frames: rafFrames, reduced: systemReduced, motion: DEFAULT_DOTS_MOTION }

/** 宿主接管帧来源、减少动态效果的判断、换场时长缓动；没给的项保持原样。返回还原的函数。已在跑的点阵场下次订帧时换来源。 */
export function configureDots(next: DotsConfig): () => void {
  const previous = config
  config = { ...config, ...next }
  return () => {
    config = previous
  }
}

export const dotsReduced = (canvas: Element): boolean => config.reduced(canvas)
export const dotsMotion = (): DotsMotion => config.motion

const active = new Set<FrameFn>()

export function subscribeFrame(fn: FrameFn): () => void {
  active.add(fn)
  const off = config.frames(fn)
  return () => {
    active.delete(fn)
    off()
  }
}

/** 当前挂在时钟上的点阵场个数（文档站「性能」页显示用）。 */
export const activeFieldCount = (): number => active.size
