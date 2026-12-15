// SPDX-License-Identifier: MIT
// 拓展 fx 接驱动层（#417）：每件在 manual 时钟下按帧推，证明三件事——定格（时钟不走）时画面不动、单步时按模型走、减少动态效果时直接到终态。
// 按帧画的件（canvas、逐帧算的 SVG）订时钟；motion 的件走令牌曲线；编排类写成动效描述经 anime / GSAP 解释执行；纯 CSS 的件时钟管不到，
// 只证明减少动态效果直接到终态、定格单步不影响它们（文档站审核面板照规则提示）。
import { PenTool } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { shockFrame, shockSpan } from '../src/lib/shockwave.ts'
import { frameAt, LOCK_BEAM_STEPS, LOCK_BRACKET_STEPS, LOCK_FRAME_MS, lockPhase } from '../src/lib/target-lock-model.ts'
import { FRAME_MS, type MotionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines } from '../src/lib/motion-driver/control.ts'
import { sampleTrack, trackDurationMs, type MotionTrack } from '../src/lib/motion-driver/description.ts'
import { MOTION_TOKENS } from '../src/lib/motion-driver/tokens.ts'
import { compareTrajectory, readFrame, type FrameValues } from '../src/lib/motion-driver/trajectory.ts'
import { MotionPreference } from '../src/lib/motion-preference.tsx'
import { slashBands, bandPolygon } from '../src/lib/slash-bands.ts'
import { ContourField } from '../src/motion/background/contour-field.tsx'
import { ChartGround } from '../src/motion/background/chart-ground.tsx'
import { WindField } from '../src/motion/background/wind-field.tsx'
import { bendOf, layoutStrands, STRAND_FACING, STRAND_SPREAD, windAt, type WindScene } from '../src/lib/wind-model.ts'
import { FluidGradient, FLUID_DRIFT_PER_SECOND } from '../src/motion/background/fluid-gradient.tsx'
import { ShockwaveRing } from '../src/motion/effect/shockwave-ring.tsx'
import { TargetLock } from '../src/motion/effect/target-lock.tsx'
import { DotReveal, REVEAL_ENTERS } from '../src/motion/effect/dot-reveal.tsx'
import { ImageLoading, REFERENCE_ENTER_MS } from '../src/motion/effect/image-loading.tsx'
import { PATTERN_SETTINGS } from '../src/lib/image-loading-model.ts'
import { PixelGrow, pixelGrowMotion } from '../src/motion/effect/pixel-grow.tsx'
import { ScrollCards } from '../src/motion/effect/scroll-cards.tsx'
import { GeometricTitle, GEOMETRIC_TITLE_MOTION } from '../src/motion/text/geometric-title.tsx'
import { SegmentCounter } from '../src/motion/text/segment-counter.tsx'
import { IconMotionCard, ICON_DRAW_MOTION } from '../src/motion/surface/icon-motion-card.tsx'
import { MessageBubble, bubbleMotion } from '../src/motion/surface/message-bubble.tsx'
import { DepthRing } from '../src/motion/surface/depth-ring.tsx'
import { BookCard } from '../src/motion/surface/book-card.tsx'
import { TactilePress } from '../src/motion/surface/tactile-press.tsx'
import { ContinuousCorners } from '../src/motion/surface/continuous-corners.tsx'
import { LiquidGlass } from '../src/motion/surface/liquid-glass.tsx'
import { SlashWipe } from '../src/motion/transition/slash-wipe.tsx'
import { CardExit } from '../src/motion/transition/card-exit.tsx'
import { DragRipple } from '../src/motion/transition/drag-ripple.tsx'
import { mount } from './render.tsx'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 40"><rect width="64" height="40" fill="#1b2033"/><circle cx="40" cy="20" r="10" fill="#ffe6b0"/></svg>',
  )

let clock: MotionClock
beforeAll(() => {
  document.documentElement.dataset.motion = 'full'
})
afterAll(() => {
  document.documentElement.dataset.motion = 'system'
})
beforeEach(() => {
  clock = connectAllEngines()
  clock.manual()
})
afterEach(() => clock.auto())

const realFrames = async (n = 4) => {
  for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r))
}
/** 让 React 把时钟回调里排的更新提交掉。 */
const flush = async () => {
  await new Promise((r) => setTimeout(r, 0))
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
}
const steps = async (n: number) => {
  for (let i = 0; i < n; i++) clock.step(FRAME_MS)
  await flush()
}
const reduce = (node: ReactNode) => <MotionPreference value="reduce">{node}</MotionPreference>
const box = (w: number, h: number, node: ReactNode) => <div style={{ width: w, height: h }}>{node}</div>
const fill = <div style={{ width: 200, height: 120 }} />

const pixels = (canvas: HTMLCanvasElement) => {
  const own = canvas.getContext('2d')
  if (own) return own.getImageData(0, 0, canvas.width, canvas.height).data.slice()
  // WebGL 画布（preserveDrawingBuffer）：拷到 2D 画布再读。
  const copy = document.createElement('canvas')
  copy.width = canvas.width
  copy.height = canvas.height
  const ctx = copy.getContext('2d')!
  ctx.drawImage(canvas, 0, 0)
  return ctx.getImageData(0, 0, copy.width, copy.height).data.slice()
}
const maxDiff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
  if (a.length !== b.length) return Number.POSITIVE_INFINITY
  let m = 0
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]! - b[i]!))
  return m
}
const canvasOf = (frame: HTMLElement, slot: string) =>
  frame.querySelector<HTMLCanvasElement>(`[data-slot="${slot}"] canvas`)!

/** 描述里的一轨，逐帧读 n 个目标的值与采样比（时间 ±1 帧、数值按轨迹容差）。 */
async function traceTrack(
  els: Element[],
  track: MotionTrack,
  read: (el: Element) => Partial<FrameValues>,
  key: keyof FrameValues,
  totalMs: number,
) {
  const bad: string[] = []
  for (let t = 0; t <= totalMs + 2 * FRAME_MS; t += FRAME_MS) {
    els.forEach((el, i) => {
      const actual = read(el)[key]!
      for (const m of compareTrajectory([{ t, ...readFrame(el), [key]: actual }], (at) => ({
        [key]: sampleTrack(track, i, els.length, at),
      })))
        bad.push(`#${i} ${JSON.stringify(m)}`)
    })
    clock.step(FRAME_MS)
  }
  expect(bad.slice(0, 5)).toEqual([])
}

/** 周期 = 1 / (漂移速度 × speed) 秒，两件都取成 1600ms = 100 帧：半个周期画面变，满一个周期回到起点。 */
async function periodic(slot: string, make: (speed: number) => ReactNode, periodSpeed: number) {
  const frame = await mount(box(200, 120, make(periodSpeed)))
  await realFrames()
  const canvas = canvasOf(frame, slot)
  const p0 = pixels(canvas)
  await realFrames(6)
  expect(maxDiff(pixels(canvas), p0)).toBe(0)
  await steps(50)
  expect(maxDiff(pixels(canvas), p0)).toBeGreaterThan(8)
  await steps(50)
  expect(maxDiff(pixels(canvas), p0)).toBeLessThanOrEqual(2)

  const still = await mount(reduce(box(200, 120, make(periodSpeed))))
  await realFrames()
  const r = canvasOf(still, slot)
  const r0 = pixels(r)
  expect(maxDiff(r0, p0)).toBeLessThanOrEqual(2)
  await steps(50)
  expect(maxDiff(pixels(r), r0)).toBe(0)
}

describe('按帧画的件：订时钟的 tick', () => {
  test('contour-field：定格不动；走半个周期画面变、走满一个周期回到起点（相位按 dt 累加）；减少动态效果不动', () =>
    periodic(
      'contour-field',
      (speed) => (
        <ContourField seed={3} speed={speed}>
          {fill}
        </ContourField>
      ),
      25,
    ))

  test('wind-field：定格不动；走半个周期画面变、走满一个周期回到起点（16 秒 ÷ speed 10）；减少动态效果画 t = 0', () =>
    periodic(
      'wind-field',
      (speed) => (
        <WindField seed={3} speed={speed}>
          {fill}
        </WindField>
      ),
      10,
    ))

  test('wind-field：speed 0 时时钟走了画面也不动', async () => {
    const frame = await mount(
      box(
        200,
        120,
        <WindField seed={3} speed={0}>
          {fill}
        </WindField>,
      ),
    )
    await realFrames()
    const canvas = canvasOf(frame, 'wind-field')
    const p0 = pixels(canvas)
    await steps(50)
    expect(maxDiff(pixels(canvas), p0)).toBe(0)
  })

  test('wind-field：上下文丢了以后再用（换种子重跑 effect），换一块新画布接着画，不当成不支持', async () => {
    let reseed: (seed: number) => void = () => {}
    function Host() {
      const [seed, setSeed] = useState(1)
      reseed = setSeed
      return (
        <WindField seed={seed} still={{ time: 2 }}>
          {fill}
        </WindField>
      )
    }
    const frame = await mount(box(200, 120, <Host />))
    await realFrames()
    const first = canvasOf(frame, 'wind-field')
    first.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext()
    flushSync(() => reseed(2))
    await realFrames()
    const next = canvasOf(frame, 'wind-field')
    expect(next).not.toBe(first)
    expect(pixels(next).some((v, i) => i % 4 === 3 && v > 0)).toBe(true)
  })

  // 弯折在着色器里算（式子照抄 bendOf）：只有底风时，在画面中间一段窗口里量草丝像素的水平重心，
  // 跟按 bendOf + strandPoint 在同一窗口里撒点算出的重心比（宽度按 1 − 0.75s 收当权重）。改坏着色器的 MAX_BEND（0.9 → 0.7）、tanh（→ 线性）都验过会红。
  test('wind-field：着色器里草的弯折与 bendOf 一致（底风 ±90px/s，窗口内重心位移对上模型）', async () => {
    const W = 400
    const H = 200
    const t = 3
    const lo = 100
    const hi = 300
    const options = { seed: 9, density: 0.4, length: 20, facing: STRAND_FACING, spread: STRAND_SPREAD }
    const strands = layoutStrands(W, H, null, options)
    const modelCentroid = (wind: number) => {
      const scene: WindScene = { width: W, height: H, base: [wind, 0], vortices: [], stream: null }
      let mass = 0
      let x = 0
      for (const strand of strands) {
        const bend = bendOf(
          windAt(scene, [strand.root[0] + strand.rest[0], strand.root[1] + strand.rest[1]], t),
          strand.length,
        )
        for (let k = 0; k <= 40; k += 1) {
          const sv = k / 40
          const px = strand.root[0] + strand.rest[0] * sv + bend[0] * sv * sv
          if (px < lo || px >= hi) continue
          // 像素量 ∝ 宽度 × 弧长速度 |dP/ds|。
          const w = (1 - 0.75 * sv) * Math.hypot(strand.rest[0] + 2 * bend[0] * sv, strand.rest[1] + 2 * bend[1] * sv)
          mass += w
          x += w * px
        }
      }
      return x / mass
    }
    const centroid = async (wind: number) => {
      const frame = await mount(
        box(
          W,
          H,
          <WindField
            colors={['#ffffff', '#ffffff', '#000000']}
            density={options.density}
            length={options.length}
            rotors={false}
            seed={options.seed}
            still={{ time: t }}
            stream={false}
            wind={wind}
          >
            <div style={{ width: W, height: H }} />
          </WindField>,
        ),
      )
      await realFrames()
      const canvas = canvasOf(frame, 'wind-field')
      const data = pixels(canvas)
      const dpr = canvas.width / W
      let mass = 0
      let x = 0
      for (let i = 3; i < data.length; i += 4) {
        const a = data[i]!
        const px = (((i - 3) / 4) % canvas.width) / dpr
        if (!a || px < lo || px >= hi) continue
        mass += a
        x += a * px
      }
      return x / mass
    }
    const c0 = await centroid(0)
    const m0 = modelCentroid(0)
    const winds = [90, -90, 240, -240]
    const measured: number[] = []
    const model: number[] = []
    for (const wind of winds) {
      measured.push((await centroid(wind)) - c0)
      model.push(modelCentroid(wind) - m0)
    }
    // 每档：误差不超过 30% 或 0.5px（窗口边上进出的像素让小位移不稳）。
    measured.forEach((shift, i) =>
      expect(Math.abs(shift - model[i]!)).toBeLessThanOrEqual(Math.max(0.5, Math.abs(model[i]!) * 0.3)),
    )
    // 顺风减逆风：方向与大小都对（15%，MAX_BEND 从 0.9 改到 0.7 会红）。
    const spread = measured[0]! - measured[1]!
    const want = model[0]! - model[1]!
    expect(want).toBeGreaterThan(2)
    expect(Math.abs(spread - want)).toBeLessThanOrEqual(want * 0.15)
    // 大风与中风的「顺风减逆风」之比：tanh 饱和，这个比值远小于风速比 240 / 90；换成线性会偏出 15%。
    const ratio = (measured[2]! - measured[3]!) / spread
    const wantRatio = (model[2]! - model[3]!) / want
    expect(wantRatio).toBeLessThan(2)
    expect(Math.abs(ratio - wantRatio)).toBeLessThanOrEqual(wantRatio * 0.15)
  })

  test('chart-ground：定格不动；走半个周期画面变、走满一个周期回到起点（相位按 dt 累加）；减少动态效果不动', () =>
    periodic('chart-ground', (speed) => <ChartGround speed={speed}>{fill}</ChartGround>, 12.5))

  test('fluid-gradient：定格不动；走 N 帧后等于 still={time: N×16ms×漂移速度} 的那一帧；减少动态效果停在 time 0', async () => {
    const n = 20
    const time = ((n * FRAME_MS) / 1000) * FLUID_DRIFT_PER_SECOND
    const frame = await mount(
      <>
        {box(160, 100, <FluidGradient seed={2} />)}
        {box(160, 100, <FluidGradient seed={2} still={{ time }} />)}
        {box(160, 100, <FluidGradient seed={2} still={{ time: 0 }} />)}
      </>,
    )
    await realFrames()
    const [live, want, zero] = [...frame.querySelectorAll<HTMLCanvasElement>('[data-slot="fluid-gradient"] canvas')]
    const p0 = pixels(live!)
    expect(maxDiff(p0, pixels(zero!))).toBeLessThanOrEqual(1)
    await realFrames(6)
    expect(maxDiff(pixels(live!), p0)).toBe(0)
    await steps(n)
    expect(maxDiff(pixels(live!), pixels(want!))).toBeLessThanOrEqual(2)
    expect(maxDiff(pixels(live!), p0)).toBeGreaterThan(0)

    const reduced = await mount(reduce(box(160, 100, <FluidGradient seed={2} />)))
    await realFrames()
    const r = reduced.querySelector<HTMLCanvasElement>('canvas')!
    const r0 = pixels(r)
    await steps(n)
    expect(maxDiff(pixels(r), r0)).toBe(0)
  })

  test('shockwave-ring：环半径逐帧等于 shockFrame(t / 单环时长)；定格不动；减少动态效果不放环', async () => {
    const frame = await mount(box(200, 200, <ShockwaveRing maxRadius={90} thickness={16} />))
    const host = frame.querySelector<HTMLElement>('[data-slot="shockwave-ring"]')!
    const rect = host.getBoundingClientRect()
    flushSync(() =>
      host.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, clientX: rect.left + 100, clientY: rect.top + 100 }),
      ),
    )
    await flush()
    const total = MOTION_TOKENS.settle.ms * shockSpan(1)
    const radius = () => Number(host.querySelector('circle')?.getAttribute('r') ?? Number.NaN)
    const r0 = radius()
    await realFrames(6)
    expect(radius()).toBe(r0)
    for (let t = FRAME_MS; t < total - 2 * FRAME_MS; t += FRAME_MS) {
      await steps(1)
      const at = (x: number) => shockFrame(x / total, { rings: 1, maxRadius: 90, thickness: 16 })[0]?.radius ?? 0
      const hit = compareTrajectory([{ t, ...readFrame(host), x: radius() }], (x) => ({ x: at(x) }))
      expect(hit, `t=${t}`).toEqual([])
    }
    await steps(10)
    expect(host.querySelector('circle')).toBeNull()

    const reduced = await mount(reduce(box(200, 200, <ShockwaveRing />)))
    const rh = reduced.querySelector<HTMLElement>('[data-slot="shockwave-ring"]')!
    flushSync(() => rh.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))
    await steps(5)
    expect(rh.querySelector('circle')).toBeNull()
  })

  test('target-lock：阶段逐帧等于 lockPhase(frameAt(t))；定格不动；减少动态效果直接锁定', async () => {
    let locked = 0
    const frame = await mount(
      <TargetLock active glitch={false} onLock={() => (locked += 1)}>
        <div style={{ width: 120, height: 60 }} />
      </TargetLock>,
    )
    const host = frame.querySelector<HTMLElement>('[data-slot="target-lock"]')!
    await realFrames()
    await flush()
    const phase0 = host.dataset.phase
    await realFrames(6)
    expect(host.dataset.phase).toBe(phase0)
    const last = LOCK_BRACKET_STEPS + LOCK_BEAM_STEPS
    for (let t = FRAME_MS; t <= (last + 2) * LOCK_FRAME_MS; t += FRAME_MS) {
      await steps(1)
      const want = lockPhase(Math.min(frameAt(t), last), LOCK_BRACKET_STEPS, LOCK_BEAM_STEPS)
      expect(host.dataset.phase, `t=${t}`).toBe(want)
    }
    expect(locked).toBe(1)

    let reducedLocked = 0
    const reduced = await mount(
      reduce(
        <TargetLock active onLock={() => (reducedLocked += 1)}>
          <div style={{ width: 120, height: 60 }} />
        </TargetLock>,
      ),
    )
    await flush()
    expect(reduced.querySelector<HTMLElement>('[data-slot="target-lock"]')!.dataset.phase).toBe('locked')
    expect(reducedLocked).toBe(1)
  })

  test('dot-reveal：显影时长 = --dur-enter × REVEAL_ENTERS，差一帧不显、到点才盖原图；定格不动；减少动态效果直接显', async () => {
    const frame = await mount(box(160, 100, <DotReveal alt="pic" src={PICTURE} status="done" />))
    const host = frame.querySelector<HTMLElement>('[data-slot="dot-reveal"]')!
    await new Promise((r) => setTimeout(r, 300))
    await realFrames()
    await realFrames(6)
    expect(host.hasAttribute('data-revealed')).toBe(false)
    const total = 1200 * REVEAL_ENTERS
    await steps(Math.floor(total / FRAME_MS) - 1)
    expect(host.hasAttribute('data-revealed')).toBe(false)
    await steps(2)
    expect(host.hasAttribute('data-revealed')).toBe(true)

    const reduced = await mount(reduce(box(160, 100, <DotReveal alt="pic" src={PICTURE} status="done" />)))
    await expect
      .poll(() => reduced.querySelector('[data-slot="dot-reveal"]')!.hasAttribute('data-revealed'), { timeout: 3000 })
      .toBe(true)
  })

  test('image-loading：等过 300ms 才放显影，显影时长按 --dur-enter × revealMs 缩放、走 settle 曲线；定格不动；减少动态效果直接淡入', async () => {
    let set: (s: 'waiting' | 'done') => void = () => {}
    function Host() {
      const [status, setStatus] = useState<'waiting' | 'done'>('waiting')
      set = setStatus
      return box(160, 100, <ImageLoading alt="pic" src={PICTURE} status={status} />)
    }
    const frame = await mount(<Host />)
    const host = frame.querySelector<HTMLElement>('[data-slot="image-loading"]')!
    await new Promise((r) => setTimeout(r, 200))
    await steps(25)
    flushSync(() => set('done'))
    await new Promise((r) => setTimeout(r, 200))
    await realFrames()
    expect(host.hasAttribute('data-fast')).toBe(false)
    await realFrames(6)
    expect(host.hasAttribute('data-revealed')).toBe(false)
    const ms = 1200 * (PATTERN_SETTINGS.fbm.revealMs / REFERENCE_ENTER_MS)
    await steps(Math.floor(ms / FRAME_MS) - 1)
    expect(host.hasAttribute('data-revealed')).toBe(false)
    await steps(2)
    expect(host.hasAttribute('data-revealed')).toBe(true)

    const reduced = await mount(reduce(box(160, 100, <ImageLoading alt="pic" src={PICTURE} status="done" />)))
    await expect
      .poll(() => reduced.querySelector('[data-slot="image-loading"]')!.hasAttribute('data-fast'), { timeout: 3000 })
      .toBe(true)
  })
})

describe('编排类：动效描述经驱动层解释执行', () => {
  const opacity = (el: Element) => ({ opacity: Number(getComputedStyle(el).opacity) })
  const scale = (el: Element) => ({ scaleX: readFrame(el).scaleX })

  test('pixel-grow（anime）：每格的缩放与不透明度逐帧等于描述的采样；定格不动；减少动态效果全部到位并回调', async () => {
    let grown = 0
    const art = ['aa', 'aa']
    const frame = await mount(<PixelGrow art={art} label="four" onGrown={() => (grown += 1)} palette={{ a: 'red' }} />)
    const cells = [...frame.querySelectorAll('[data-role="pixel-grow-cell"]')]
    expect(cells.length).toBe(4)
    const before = cells.map((c) => getComputedStyle(c).opacity)
    await realFrames(6)
    expect(cells.map((c) => getComputedStyle(c).opacity)).toEqual(before)
    const [scaleTrack, opacityTrack] = pixelGrowMotion(1).tracks
    const total = 3 * 30 + trackDurationMs(scaleTrack!)
    await traceTrack(cells, opacityTrack!, opacity, 'opacity', total)
    await flush()
    expect(grown).toBe(1)
    const frame2 = await mount(<PixelGrow art={art} label="four" palette={{ a: 'red' }} />)
    await traceTrack([...frame2.querySelectorAll('[data-role="pixel-grow-cell"]')], scaleTrack!, scale, 'scaleX', total)

    let reducedGrown = 0
    const reduced = await mount(
      reduce(<PixelGrow art={art} label="four" onGrown={() => (reducedGrown += 1)} palette={{ a: 'red' }} />),
    )
    await flush()
    for (const c of reduced.querySelectorAll('.k-pixel-grow-cell')) {
      expect(Number(getComputedStyle(c).opacity)).toBe(1)
      expect(readFrame(c).scaleX).toBeCloseTo(1, 3)
    }
    expect(reducedGrown).toBe(1)
  })

  test('geometric-title（anime，instant 硬切）：第 i 笔在 i × --stagger 那一帧出现；定格不动；减少动态效果整串直接出现', async () => {
    const frame = await mount(<GeometricTitle text="NEW" />)
    const units = [...frame.querySelectorAll('[data-role="geometric-title-unit"]')]
    expect(units.length).toBeGreaterThan(3)
    expect(Number(getComputedStyle(units.at(-1)!).opacity)).toBe(0)
    await realFrames(6)
    expect(Number(getComputedStyle(units.at(-1)!).opacity)).toBe(0)
    const track = GEOMETRIC_TITLE_MOTION.tracks[0]!
    await traceTrack(units, track, opacity, 'opacity', (units.length - 1) * 30)

    const reduced = await mount(reduce(<GeometricTitle text="NEW" />))
    expect(reduced.querySelector('[data-role="geometric-title-unit"]')).toBeNull()
    for (const p of reduced.querySelectorAll('path')) expect(Number(getComputedStyle(p).opacity)).toBe(1)
  })

  test('icon-motion-card（GSAP）：每条几何的 --k-draw 逐帧等于描述采样、dashoffset = 长度 × (1 − 进度)；定格不动；减少动态效果直接画完', async () => {
    const frame = await mount(<IconMotionCard icon={<PenTool />} label="Vector" />)
    const shapes = [...frame.querySelectorAll<SVGGeometryElement>('[data-role="icon-draw"]')]
    expect(shapes.length).toBeGreaterThan(1)
    const draw = (el: Element) => ({ opacity: Number(getComputedStyle(el).getPropertyValue('--k-draw')) })
    const d0 = shapes.map((s) => draw(s).opacity)
    expect(d0.every((v) => v === 0)).toBe(true)
    await realFrames(6)
    expect(shapes.map((s) => draw(s).opacity)).toEqual(d0)
    const track = ICON_DRAW_MOTION.tracks[0]!
    const total = (shapes.length - 1) * 0.25 * trackDurationMs(track) + trackDurationMs(track)
    // 借 opacity 一栏比（容差 0.01）：值就是 --k-draw。
    await traceTrack(shapes, track, draw, 'opacity', total)
    for (const el of shapes) {
      const offset = Number.parseFloat(getComputedStyle(el).strokeDashoffset)
      expect(offset).toBeCloseTo(0, 1)
    }

    const reduced = await mount(reduce(<IconMotionCard icon={<PenTool />} label="Vector" />))
    for (const el of reduced.querySelectorAll<SVGGeometryElement>('.k-icon-card-icon :is(path, circle, line)'))
      expect(Number.parseFloat(getComputedStyle(el).strokeDashoffset || '0')).toBeCloseTo(0, 1)
  })

  test('message-bubble（anime）：从尾尖放大与淡入逐帧等于描述采样（第 index 条晚 index 个 --stagger）；定格不动；减少动态效果直接到位', async () => {
    const frame = await mount(<MessageBubble index={2}>hello</MessageBubble>)
    const el = frame.querySelector('[data-slot="message-bubble"]')!
    expect(Number(getComputedStyle(el).opacity)).toBe(0)
    await realFrames(6)
    expect(Number(getComputedStyle(el).opacity)).toBe(0)
    const [scaleTrack, opacityTrack] = bubbleMotion(2).tracks
    await traceTrack([el], scaleTrack!, scale, 'scaleX', 60 + trackDurationMs(scaleTrack!))
    const frame2 = await mount(<MessageBubble index={2}>hello</MessageBubble>)
    await traceTrack(
      [frame2.querySelector('[data-slot="message-bubble"]')!],
      opacityTrack!,
      opacity,
      'opacity',
      60 + trackDurationMs(opacityTrack!),
    )

    const reduced = await mount(reduce(<MessageBubble index={2}>hello</MessageBubble>))
    const r = reduced.querySelector('[data-slot="message-bubble"]')!
    expect(Number(getComputedStyle(r).opacity)).toBe(1)
    expect(readFrame(r).scaleX).toBeCloseTo(1, 3)
  })
})

describe('motion 的件：令牌曲线跟时钟', () => {
  test('slash-wipe：斜带逐帧等于 slashBands(hover(t / --dur-gentle))，盖满换内容再让开；定格不动；减少动态效果直接换', async () => {
    let flip: () => void = () => {}
    function Host({ wrap }: { wrap?: boolean }) {
      const [k, setK] = useState(0)
      flip = () => setK((n) => n + 1)
      const node = box(
        200,
        100,
        <SlashWipe transitionKey={k}>
          <div data-testid="content">{k}</div>
        </SlashWipe>,
      )
      return wrap ? reduce(node) : node
    }
    const frame = await mount(<Host />)
    const host = frame.querySelector<HTMLElement>('[data-slot="slash-wipe"]')!
    await flush()
    flushSync(() => flip())
    await flush()
    const [W, H] = [host.clientWidth, host.clientHeight]
    const seconds = MOTION_TOKENS.gentle.s
    const ease = MOTION_TOKENS.hover.ease
    const polys = () =>
      [...host.querySelectorAll('polygon')].map((p) =>
        (p.getAttribute('points') ?? '').split(' ').map((xy) => xy.split(',').map(Number)),
      )
    const p0 = JSON.stringify(polys())
    await realFrames(6)
    expect(JSON.stringify(polys())).toBe(p0)
    const near = (t: number) => {
      const actual = polys()
      return Array.from({ length: 2 * FRAME_MS + 1 }, (_, k) => k - FRAME_MS).some((dt) => {
        const at = Math.max(0, t + dt)
        const phase = at < seconds * 1000 ? 'in' : 'out'
        const p = ease(Math.min(1, (phase === 'in' ? at : at - seconds * 1000) / (seconds * 1000)))
        const want = slashBands(p, phase, 6, W, H).map((b) => bandPolygon(b, H))
        if (want.length !== actual.length) return false
        return want.every((poly, i) =>
          poly.every(([x, y], j) => Math.hypot(x - actual[i]![j]![0]!, y - actual[i]![j]![1]!) <= 0.5),
        )
      })
    }
    let misses = 0
    for (let t = FRAME_MS; t < seconds * 1000 - FRAME_MS; t += FRAME_MS) {
      await steps(1)
      if (!near(t)) misses += 1
    }
    expect(misses).toBe(0)
    expect(host.dataset.transitioning).toBe('in')
    await steps(Math.ceil((seconds * 1000 * 1.2) / FRAME_MS) + 4)
    expect(frame.querySelector('[data-testid="content"]')!.textContent).toBe('1')

    const reduced = await mount(<Host wrap />)
    await flush()
    flushSync(() => flip())
    await flush()
    const rh = reduced.querySelector<HTMLElement>('[data-slot="slash-wipe"]')!
    expect(rh.dataset.transitioning).toBeUndefined()
    expect(reduced.querySelector('[data-testid="content"]')!.textContent).toBe('1')
  })

  test('depth-ring：→ 后转位走 snappy，前景在 ease 过半那一帧（±1 帧）换到下一张；定格不动；减少动态效果直接到位', async () => {
    const cards = ['A', 'B', 'C', 'D', 'E'].map((c) => <div key={c}>{c}</div>)
    const frame = await mount(<DepthRing aria-label="ring">{cards}</DepthRing>)
    const ring = frame.querySelector<HTMLElement>('[data-slot="depth-ring"]')!
    ring.focus()
    await userEvent.keyboard('{ArrowRight}')
    await flush()
    expect(ring.dataset.front).toBe('0')
    await realFrames(6)
    expect(ring.dataset.front).toBe('0')
    const snappy = MOTION_TOKENS.snappy
    let switched = -1
    for (let t = FRAME_MS; t <= snappy.ms + FRAME_MS; t += FRAME_MS) {
      await steps(1)
      if (switched < 0 && ring.dataset.front === '1') switched = t
    }
    let cross = 0
    while (snappy.ease(cross / snappy.ms) < 0.5) cross += 1
    expect(Math.abs(switched - cross)).toBeLessThanOrEqual(FRAME_MS)

    const reduced = await mount(reduce(<DepthRing aria-label="ring">{cards}</DepthRing>))
    const rr = reduced.querySelector<HTMLElement>('[data-slot="depth-ring"]')!
    rr.focus()
    await userEvent.keyboard('{ArrowRight}')
    await flush()
    expect(rr.dataset.front).toBe('1')
  })

  test('book-card：翻开角逐帧等于 gentle 令牌曲线（封面 rotateY）；定格不动；减少动态效果直接翻开', async () => {
    let setOpen: (v: boolean) => void = () => {}
    function Host({ wrap }: { wrap?: boolean }) {
      const [open, set] = useState(false)
      setOpen = set
      const node = (
        <BookCard center={false} cover={<span>cover</span>} label="book" open={open} openAngle={120} trigger="press">
          <div style={{ width: 120, height: 160 }}>page</div>
        </BookCard>
      )
      return wrap ? reduce(node) : node
    }
    const frame = await mount(<Host />)
    await flush()
    const cover = () => frame.querySelector<HTMLElement>('.k-book-card-cover')!
    flushSync(() => setOpen(true))
    await flush()
    await realFrames(6)
    const angle = (el: HTMLElement) => {
      const raw = getComputedStyle(el).transform
      const m = new DOMMatrixReadOnly(raw === 'none' ? undefined : raw)
      return (Math.acos(Math.max(-1, Math.min(1, m.m11))) * 180) / Math.PI
    }
    expect(angle(cover())).toBeLessThan(1)
    const gentle = MOTION_TOKENS.gentle
    const misses: string[] = []
    for (let t = FRAME_MS; t <= gentle.ms; t += FRAME_MS) {
      await steps(1)
      const a = angle(cover())
      const model = (at: number) => ({ rotate: 120 * gentle.ease(Math.min(1, Math.max(0, at / gentle.ms))) })
      for (const m of compareTrajectory([{ t, ...readFrame(cover()), rotate: a }], model))
        misses.push(JSON.stringify(m))
    }
    expect(misses).toEqual([])

    const reduced = await mount(<Host wrap />)
    await flush()
    flushSync(() => setOpen(true))
    await flush()
    expect(angle(reduced.querySelector<HTMLElement>('.k-book-card-cover')!)).toBeCloseTo(120, 0)
  })
})

describe('纯 CSS / 输入驱动的件：时钟管不到，减少动态效果直接到终态', () => {
  const running = (root: Element) =>
    root
      .getAnimations({ subtree: true })
      .filter((a) => a.playState === 'running' && a.timeline instanceof DocumentTimeline).length

  test('segment-counter：sequential 换值时逐段错峰（CSS），减少动态效果时没有错峰步', async () => {
    function Host({ wrap }: { wrap?: boolean }) {
      const [v, setV] = useState('12')
      const node = (
        <>
          <SegmentCounter transition="sequential" value={v} />
          <button onClick={() => setV('89')} type="button">
            go
          </button>
        </>
      )
      return wrap ? reduce(node) : node
    }
    const frame = await mount(<Host />)
    frame.querySelector('button')!.click()
    await flush()
    expect(frame.querySelectorAll('[data-step]').length).toBeGreaterThan(0)
    const reduced = await mount(<Host wrap />)
    reduced.querySelector('button')!.click()
    await flush()
    expect(reduced.querySelectorAll('[data-step]').length).toBe(0)
  })

  test('card-exit：减少动态效果时删掉的卡同一次提交就摘掉', async () => {
    function List() {
      const [keys, setKeys] = useState(['a', 'b', 'c'])
      return reduce(
        <>
          <button onClick={() => setKeys(['a', 'c'])} type="button">
            x
          </button>
          <CardExit>
            {keys.map((k) => (
              <div key={k}>{k}</div>
            ))}
          </CardExit>
        </>,
      )
    }
    const frame = await mount(<List />)
    flushSync(() => frame.querySelector('button')!.click())
    expect(frame.querySelector('[data-slot="card-exit"]')!.children.length).toBe(2)
  })

  test('tactile-press、continuous-corners、liquid-glass、scroll-cards、drag-ripple：静止时没有在跑的动画，定格单步不改它们', async () => {
    const frame = await mount(
      <>
        <TactilePress>
          <button type="button">press</button>
        </TactilePress>
        <ContinuousCorners>
          <div style={{ width: 80, height: 40 }} />
        </ContinuousCorners>
        <LiquidGlass>
          <div style={{ width: 80, height: 40 }}>glass</div>
        </LiquidGlass>
        <ScrollCards label="cards">{[<div key="a">a</div>, <div key="b">b</div>]}</ScrollCards>
        <DragRipple defaultValue={['a', 'b', 'c']} getKey={(k) => k} label="list" renderItem={(k) => <div>{k}</div>} />
      </>,
    )
    await realFrames()
    const html = frame.innerHTML
    expect(running(frame)).toBe(0)
    await steps(30)
    expect(frame.innerHTML).toBe(html)

    const reduced = await mount(reduce(<ScrollCards label="cards">{[<div key="a">a</div>]}</ScrollCards>))
    expect(reduced.querySelector('[data-slot="scroll-cards"]')!.hasAttribute('data-static')).toBe(true)
  })
})
