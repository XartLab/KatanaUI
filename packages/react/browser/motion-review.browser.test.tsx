// SPDX-License-Identifier: MIT
// 文档站审核时间轴（#413）在真浏览器里：点 GSDevTools 的时间条跳到某一刻，演示区里 anime、GSAP、dotLottie 画出来的值等于轨迹模型在那一刻的值；
// 往回点（时钟不能倒走）时演示区重建、再前进到目标，值照样对得上；倍率选 0.5× 后一真实帧时钟走 8ms。
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { MotionDriverDemo, TRACK_PX } from '../gallery/motion-driver-demo.tsx'
import { openReview, REVIEW_S, type OpenedReview } from '../gallery/MotionReview.tsx'
import { FRAME_MS, motionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines } from '../src/lib/motion-driver/control.ts'
import { lottieFrameAt } from '../src/lib/motion-driver/lottie.ts'
import { MOTION_TOKENS } from '../src/lib/motion-driver/tokens.ts'
import {
  compareTrajectory,
  readFrame,
  traceTrajectory,
  type FrameSample,
  type FrameValues,
} from '../src/lib/motion-driver/trajectory.ts'
import { ransomScraps } from '../src/motion/text/ransom-note.tsx'
import { mount } from './render.tsx'

let review: OpenedReview | undefined
afterEach(() => {
  review?.close()
  review = undefined
})

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const nextFrame = () => new Promise((r) => requestAnimationFrame(r))

/** 不推时间、只让会话处理代理上的变化；重建中就等真实帧（React 提交、dotLottie 加载）直到重建完。 */
async function apply(r: OpenedReview) {
  r.session.frame(0)
  for (let i = 0; i < 300 && r.session.settling(); i++) {
    await nextFrame()
    r.session.frame(0)
  }
  expect(r.session.settling()).toBe(false)
}

/** 在 GSDevTools 的时间条上点到 fraction 处（真鼠标）。 */
async function clickTimeline(fraction: number) {
  const bar = document.querySelector<HTMLElement>('.gs-dev-tools .seek-bar')!
  const box = bar.getBoundingClientRect()
  await userEvent.click(bar, { position: { x: box.width * fraction, y: box.height / 2 } })
}

const centroid = (canvas: HTMLCanvasElement) => {
  const { width, height } = canvas
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height)
  let sum = 0
  let weight = 0
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3]! / 255
      sum += a * (x + 0.5)
      weight += a
    }
  return weight > 0 ? (sum / weight) * (100 / width) : Number.NaN
}

/** 演示区在时间轴 t 毫秒处：画出来的值与模型逐项比（容差同轨迹测试：位置 ±0.5px、时间 ±1 帧）。 */
function checkAt(frame: HTMLElement, t: number) {
  const bad: string[] = []
  const scraps = ransomScraps('No signal', 7, 0.6, 8, [], [])
  const spans = [...frame.querySelectorAll<HTMLElement>('[data-slot="ransom-note"] [aria-hidden] > span')]
  const snappy = MOTION_TOKENS.snappy
  spans.forEach((el, i) => {
    const scrap = scraps[i]!
    const model = (at: number): Partial<FrameValues> => {
      const e = snappy.ease(clamp01((at - i * 30) / snappy.ms))
      return {
        x: scrap.entranceOffsetX * (1 - e),
        y: scrap.entranceOffsetY * (1 - e),
        rotate: scrap.rotation + scrap.entranceRotation * (1 - e),
        opacity: Math.min(1, e),
      }
    }
    for (const m of compareTrajectory([{ t, ...readFrame(el) }], model))
      bad.push(`anime 纸片 ${i}：${JSON.stringify(m)}`)
  })
  const settle = MOTION_TOKENS.settle
  const track = (at: number) => ({ x: TRACK_PX * settle.ease(clamp01(at / settle.ms)) })
  for (const name of ['anime', 'GSAP', 'motion']) {
    const dot = frame.querySelector<HTMLElement>(`[data-track-dot="${name}"]`)!
    for (const m of compareTrajectory([{ t, ...readFrame(dot) }], track)) bad.push(`${name} 点：${JSON.stringify(m)}`)
  }
  const canvas = frame.querySelector<HTMLCanvasElement>('canvas[data-slot="lottie-animation"]')!
  const lottie = (at: number) => ({ x: 10 + (80 * lottieFrameAt(at, 30, 1, true)) / 30 })
  for (const m of compareTrajectory([{ t, ...readFrame(canvas), x: centroid(canvas) }], lottie))
    bad.push(`dotLottie：${JSON.stringify(m)}`)
  return bad
}

describe('四家同轨（#415）：motion 也走令牌曲线后，演示里三个点全程重合', () => {
  test('anime、GSAP、motion 三个点逐帧等于 settle 令牌模型（±0.5px、±1 帧），且每一帧两两相差不超过 0.5px', async () => {
    const clock = connectAllEngines()
    clock.manual()
    try {
      const frame = await mount(<MotionDriverDemo />, 'graphite')
      const names = ['anime', 'GSAP', 'motion'] as const
      const dots = names.map((n) => frame.querySelector<HTMLElement>(`[data-track-dot="${n}"]`)!)
      const traces = names.map(() => [] as FrameSample[])
      const settle = MOTION_TOKENS.settle
      traceTrajectory(
        clock,
        () => {
          const at = traces[0]!.length * FRAME_MS
          dots.forEach((dot, i) => traces[i]!.push({ t: at, ...readFrame(dot) }))
          return readFrame(dots[0]!)
        },
        settle.ms + 3 * FRAME_MS,
      )
      const model = (t: number) => ({ x: TRACK_PX * settle.ease(clamp01(t / settle.ms)) })
      names.forEach((name, i) => {
        const bad = compareTrajectory(traces[i]!, model)
        expect(bad, `${name}：${JSON.stringify(bad.slice(0, 3))}`).toEqual([])
        expect(traces[i]!.at(-1)!.x).toBe(TRACK_PX)
      })
      const apart = traces[0]!.flatMap((sample, k) => {
        const xs = traces.map((tr) => tr[k]!.x)
        const spread = Math.max(...xs) - Math.min(...xs)
        return spread > 0.5 ? [`t=${sample.t}：${xs.map((x) => x.toFixed(2)).join(' / ')}`] : []
      })
      expect(apart, '三个点同一帧相差超过 0.5px').toEqual([])
      expect(
        traces[0]!.some((s) => s.x > 1 && s.x < TRACK_PX - 1),
        '途中确实在动',
      ).toBe(true)
    } finally {
      motionClock().auto()
    }
  })
})

describe('审核时间轴：GSDevTools 的时间条驱动统一时钟', () => {
  test('点到某一刻：anime、GSAP、dotLottie 的画面等于模型在那一刻的值；往回点时重建再前进，照样对得上', async () => {
    const frame = await mount(<MotionDriverDemo />, 'graphite')
    review = await openReview({ autoPump: false })
    await apply(review)
    expect(review.session.cursor()).toBe(0)

    await clickTimeline(0.4)
    await apply(review)
    const later = review.session.cursor()
    expect(Math.abs(later - 0.4 * REVIEW_S * 1000)).toBeLessThan(60)
    expect(checkAt(frame, later)).toEqual([])

    const before = frame.querySelector('[data-slot="ransom-note"]')
    await clickTimeline(0.06)
    expect(review.session.settling()).toBe(false)
    review.session.frame(0)
    expect(review.session.settling(), '往回点要重建演示区').toBe(true)
    await apply(review)
    const earlier = review.session.cursor()
    expect(earlier).toBeLessThan(later)
    expect(earlier).toBeGreaterThan(0)
    expect(frame.querySelector('[data-slot="ransom-note"]')).not.toBe(before)
    expect(checkAt(frame, earlier)).toEqual([])
  })

  test('倍率选 0.5×：播放时一真实帧（16ms）时钟走 8ms；1× 时走 16ms', async () => {
    await mount(<MotionDriverDemo />, 'graphite')
    review = await openReview({ autoPump: false })
    await apply(review)
    const { session, proxy } = review
    const clock = (await import('../src/lib/motion-driver/clock.ts')).motionClock()

    const t0 = clock.now()
    session.frame(FRAME_MS)
    expect(clock.now() - t0).toBeCloseTo(FRAME_MS, 6)

    const select = document.querySelector<HTMLSelectElement>('.gs-dev-tools .time-scale select')!
    await userEvent.selectOptions(select, '0.5')
    await expect.poll(() => proxy.paused(), { timeout: 2000 }).toBe(false)
    session.frame(0)
    expect(session.rate()).toBe(0.5)
    const t1 = clock.now()
    session.frame(FRAME_MS)
    expect(clock.now() - t1).toBeCloseTo(FRAME_MS / 2, 6)
    expect(session.cursor()).toBeCloseTo(FRAME_MS + FRAME_MS / 2, 6)
  })
})
