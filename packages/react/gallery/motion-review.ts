// SPDX-License-Identifier: MIT
// 文档站的动效审核时间轴（#413）：GSDevTools 只做界面，它控制一条空的 GSAP 时间线（代理），每一真实帧把代理的状态翻成统一时钟的动作，
// anime、GSAP、motion、dotLottie 四家一起跟。时钟只往前走：往回拖时重建演示区（remount），新动画从此刻的时钟起算，再往前 seek 到目标。
// 慢放：读 GSDevTools 设在代理上的倍率，播放时每真实帧 clock.step(真实毫秒 × 倍率)；代理自己的走动不算数，每次钉回 cursor。只给文档站与测试用，不进包。
import type { MotionClock } from '../src/lib/motion-driver/clock.ts'

/** 代理时间线要的那几样（GSAP 的 Timeline 满足）。时间单位是秒，与 GSAP 一致。 */
export type ReviewTimeline = {
  time(): number
  time(value: number, suppressEvents?: boolean): unknown
  paused(): boolean
  pause(): unknown
  timeScale(): number
  timeScale(value: number): unknown
  duration(): number
}

export type ReadyInfo = { frames: number; elapsedMs: number }

export type ReviewSessionOptions = {
  clock: MotionClock
  timeline: ReviewTimeline
  /** 重建演示区（换 key）。 */
  remount: () => void
  /** 重建后能不能开始往前 seek：新动画都建好了（dotLottie 的素材是异步加载的）。 */
  ready: (info: ReadyInfo) => boolean
}

export type ReviewSession = {
  /** 推一真实帧（毫秒）。 */
  frame: (realMs: number) => void
  /** 暂停并往前 / 往后挪 ms（逐帧看）。 */
  stepBy: (ms: number) => void
  /** 审核时间轴上的当前时刻（毫秒，0 是演示区这一次挂上的时刻）。 */
  cursor: () => number
  rate: () => number
  settling: () => boolean
  /** 演示区这一次挂上时的时钟时间。 */
  origin: () => number
  dispose: () => void
}

/** 代理与时钟之间的容差（毫秒）：GSAP 的秒换算有浮点误差，小于它当作同一时刻。 */
const EPS = 0.5

export function createReviewSession({ clock, timeline, remount, ready }: ReviewSessionOptions): ReviewSession {
  let rate = 1
  let cursor = 0
  let origin = 0
  let pending: number | undefined
  let settle: ReadyInfo = { frames: 0, elapsedMs: 0 }

  const rebuild = (target: number) => {
    origin = clock.now()
    cursor = 0
    pending = target
    settle = { frames: 0, elapsedMs: 0 }
    remount()
  }

  // 时钟一动，GSAP 的根时间线就把代理按它自己的倍率推一截；每次都把代理钉回 cursor，代理只当界面的读数。
  const pin = () => void timeline.time(cursor / 1000, true)

  const goto = (target: number) => {
    if (target < cursor) return rebuild(target)
    if (target > cursor) clock.seek(origin + target)
    cursor = target
    pin()
  }

  const takeRate = () => {
    const ts = timeline.timeScale()
    if (ts > 0) rate = ts
  }

  const frame = (realMs: number) => {
    takeRate()
    if (pending !== undefined) {
      settle = { frames: settle.frames + 1, elapsedMs: settle.elapsedMs + realMs }
      if (!ready(settle)) return
      const target = pending
      pending = undefined
      goto(target)
      return
    }
    const durationMs = timeline.duration() * 1000
    const want = Math.min(timeline.time() * 1000, durationMs)
    if (Math.abs(want - cursor) > EPS) return goto(want)
    if (timeline.paused() || cursor >= durationMs) return
    const d = Math.min(realMs * rate, durationMs - cursor)
    if (!(d > 0)) return
    clock.step(d)
    cursor += d
    pin()
  }

  clock.manual()
  rebuild(0)

  return {
    frame,
    stepBy(ms) {
      timeline.pause()
      const durationMs = timeline.duration() * 1000
      const target = Math.min(Math.max(0, (pending ?? cursor) + ms), durationMs)
      timeline.time(target / 1000, true)
      if (pending !== undefined) pending = target
      else goto(target)
    },
    cursor: () => pending ?? cursor,
    rate: () => rate,
    settling: () => pending !== undefined,
    origin: () => origin,
    dispose() {
      pending = undefined
      clock.auto()
    },
  }
}
