// SPDX-License-Identifier: MIT
// 审核时间轴会话（#413）的性质测试：任意一串「拖动 / 播放 / 暂停 / 改倍率 / 逐帧 / 真实帧」之后，时钟从不倒走（时钟的规则没改，
// 回拖靠重建演示区），往回拖必重建、往前不重建，重建完 cursor 等于代理的时刻，时钟 = 本次起点 + cursor，播放时一真实帧走 真实毫秒 × 倍率。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { createClock, FRAME_MS, type FrameSource } from '../src/lib/motion-driver/clock.ts'
import { createReviewSession, type ReviewTimeline } from './motion-review.ts'

const RUNS = Number(process.env.FC_RUNS ?? 200)

const source: FrameSource = { now: () => 1000, request: () => 1, cancel: () => {} }

/** 只记状态的假代理：GSDevTools 对它做的事（time / pause / resume / timeScale）在测试里直接调。 */
function fakeTimeline(durationS: number) {
  let t = 0
  let paused = false
  let ts = 1
  const timeline = {
    time: (value?: number) => {
      if (value === undefined) return t
      t = Math.min(Math.max(0, value), durationS)
      return timeline
    },
    paused: () => paused,
    pause: () => void (paused = true),
    resume: () => void (paused = false),
    timeScale: (value?: number) => {
      if (value === undefined) return ts
      ts = value
      return timeline
    },
    duration: () => durationS,
  }
  return timeline as unknown as ReviewTimeline & { resume: () => void }
}

const action = fc.oneof(
  fc.record({ kind: fc.constant('drag' as const), to: fc.double({ min: 0, max: 3, noNaN: true }) }),
  fc.record({ kind: fc.constant('frame' as const), ms: fc.double({ min: 0, max: 50, noNaN: true }) }),
  fc.record({ kind: fc.constant('rate' as const), to: fc.constantFrom(0.1, 0.25, 0.5, 1, 2) }),
  fc.record({ kind: fc.constant('toggle' as const) }),
  fc.record({ kind: fc.constant('step' as const), dir: fc.constantFrom(-1, 1) }),
)

describe('审核时间轴会话', () => {
  it('时钟单调、回拖必重建、cursor 跟代理、倍率按真实帧折算', () => {
    fc.assert(
      fc.property(fc.array(action, { maxLength: 60 }), (actions) => {
        const clock = createClock(source)
        const timeline = fakeTimeline(3)
        let remounts = 0
        let settleFrames = 0
        const session = createReviewSession({
          clock,
          timeline,
          remount: () => void (remounts += 1),
          ready: ({ frames }) => frames >= settleFrames,
        })
        let last = clock.now()
        const tick = (ms: number) => {
          session.frame(ms)
          expect(clock.now()).toBeGreaterThanOrEqual(last)
          last = clock.now()
        }
        const flush = () => {
          for (let i = 0; i < 5 && session.settling(); i++) tick(0)
        }
        settleFrames = 2
        flush()
        for (const a of actions) {
          const before = { remounts, cursor: session.cursor() }
          if (a.kind === 'drag') {
            timeline.pause()
            timeline.time(a.to)
            tick(0)
            flush()
            const target = Math.min(a.to * 1000, 3000)
            if (target < before.cursor - 0.5) expect(remounts).toBe(before.remounts + 1)
            else expect(remounts).toBe(before.remounts)
            expect(Math.abs(session.cursor() - target)).toBeLessThanOrEqual(0.5)
          } else if (a.kind === 'rate') {
            timeline.timeScale(a.to)
            tick(0)
            expect(session.rate()).toBe(a.to)
          } else if (a.kind === 'toggle') {
            if (timeline.paused()) timeline.resume()
            else timeline.pause()
          } else if (a.kind === 'step') {
            session.stepBy(a.dir * FRAME_MS)
            flush()
            expect(timeline.paused()).toBe(true)
          } else {
            const playing = !timeline.paused()
            tick(a.ms)
            const want = playing ? Math.min(before.cursor + a.ms * session.rate(), 3000) : before.cursor
            expect(session.cursor()).toBeCloseTo(want, 6)
          }
          if (!session.settling()) {
            expect(Math.abs(timeline.time() * 1000 - session.cursor())).toBeLessThanOrEqual(0.5)
            expect(clock.now()).toBeCloseTo(session.origin() + session.cursor(), 6)
          }
        }
        session.dispose()
        expect(clock.mode()).toBe('raf')
      }),
      { numRuns: RUNS },
    )
  })
})
