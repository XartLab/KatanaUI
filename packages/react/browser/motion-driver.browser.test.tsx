// SPDX-License-Identifier: MIT
// 动效驱动层（#409）在真浏览器里的轨迹测试：manual 时钟按 16ms 推进，每帧读元素实际的 transform / 透明度（dotLottie 读画布像素），
// 跟模型的期望曲线按容差比（位置 ±0.5px、时间 ±1 帧，常量在 src/lib/motion-driver/trajectory.ts）。另测减少动态效果、属性归属、定格。
import wasmUrl from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url'
import { animate as rawAnime } from 'animejs/animation'
import { animate as motionAnimate } from 'motion'
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { LOTTIE_SQUARE } from '../gallery/lottie-square.ts'
import { hover, settle } from '../src/lib/motion.ts'
import { animeAnimate } from '../src/lib/motion-driver/anime.ts'
import { FRAME_MS, type MotionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines, freezeMotion, resumeMotion, stepMotion } from '../src/lib/motion-driver/control.ts'
import { drivenGsap, gsapTo } from '../src/lib/motion-driver/gsap.ts'
import { setLottieWasmUrl } from '../src/lib/motion-driver/lottie.ts'
import { OwnershipError } from '../src/lib/motion-driver/ownership.ts'
import { MOTION_TOKENS, toGsap } from '../src/lib/motion-driver/tokens.ts'
import {
  compareTrajectory,
  readFrame,
  traceTrajectory,
  type FrameSample,
  type FrameValues,
} from '../src/lib/motion-driver/trajectory.ts'
import { ransomScraps } from '../src/motion/text/ransom-note.tsx'
import { GridLoader, RansomNote, ScrollRevealParagraph } from '../src/index.ts'
import { LottieAnimation } from '../src/labs/index.ts'
import { mount } from './render.tsx'

setLottieWasmUrl(wasmUrl)

let clock: MotionClock
beforeEach(() => {
  clock = connectAllEngines()
  clock.manual()
})
afterEach(() => {
  clock.auto()
})

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const report = (mismatches: unknown[]) => JSON.stringify(mismatches.slice(0, 5))

describe('轨迹：各引擎跟同一个时钟、读同一套令牌', () => {
  test('anime（RansomNote 飞入）：每张纸片按 snappy 令牌曲线 + 30ms 错峰落位', async () => {
    const frame = await mount(<RansomNote seed={7} text="No signal" />)
    const spans = [...frame.querySelectorAll<HTMLElement>('[data-slot="ransom-note"] [aria-hidden] > span')]
    const scraps = ransomScraps('No signal', 7, 0.6, 8, [], [])
    expect(spans).toHaveLength(scraps.length)
    const snappy = MOTION_TOKENS.snappy
    const total = snappy.ms + 30 * scraps.length + 2 * FRAME_MS
    const traces = spans.map(() => [] as FrameSample[])
    const read = () => {
      spans.forEach((el, i) => traces[i]!.push({ t: traces[i]!.length * FRAME_MS, ...readFrame(el) }))
      return readFrame(spans[0]!)
    }
    traceTrajectory(clock, read, total)
    scraps.forEach((scrap, i) => {
      const model = (t: number): Partial<FrameValues> => {
        const e = snappy.ease(clamp01((t - i * 30) / snappy.ms))
        return {
          x: scrap.entranceOffsetX * (1 - e),
          y: scrap.entranceOffsetY * (1 - e),
          rotate: scrap.rotation + scrap.entranceRotation * (1 - e),
          opacity: Math.min(1, e),
        }
      }
      const bad = compareTrajectory(traces[i]!, model)
      expect(bad, `第 ${i} 张纸片：${report(bad)}`).toEqual([])
    })
    expect(traces[0]!.length).toBeGreaterThan(30)
  })

  test('GSAP（按时间的补间）：gentle 令牌，x 从 0 到 100', async () => {
    const frame = await mount(<div style={{ width: 20, height: 20, background: 'var(--accent)' }} />)
    const box = frame.firstElementChild as HTMLElement
    const { stop } = gsapTo([box], { x: 100, ...toGsap('gentle') })
    const gentle = MOTION_TOKENS.gentle
    const samples = traceTrajectory(clock, () => readFrame(box), gentle.ms + 3 * FRAME_MS)
    const bad = compareTrajectory(samples, (t) => ({ x: 100 * gentle.ease(clamp01(t / gentle.ms)) }))
    expect(bad, report(bad)).toEqual([])
    expect(samples.at(-1)!.x).toBe(100)
    stop()
  })

  test('GSAP（滚动编排，ScrollRevealParagraph）：每个词的透明度 = 滚动进度切成 n 段的第 i 段', async () => {
    const paragraph = 'Breadth narrowed for a third session as megacap leadership held the index up.'
    const ref: { current: HTMLDivElement | null } = { current: null }
    const frame = await mount(
      <div data-testid="scroller" ref={ref} style={{ height: 200, width: 320, overflowY: 'auto' }}>
        <div style={{ height: 240 }} />
        <ScrollRevealParagraph container={ref} paragraph={paragraph} />
        <div style={{ height: 400 }} />
      </div>,
    )
    const box = frame.querySelector<HTMLElement>('[data-testid="scroller"]')!
    const p = box.querySelector<HTMLElement>('[data-slot="scroll-reveal-paragraph"]')!
    const lit = [...p.querySelectorAll<HTMLElement>('[data-lit]')]
    const n = lit.length
    const { ScrollTrigger } = drivenGsap()
    const bad: string[] = []
    for (let top = 0; top <= 400; top += 16) {
      box.scrollTop = top
      ScrollTrigger.update()
      clock.step()
      const rel = p.getBoundingClientRect().top - box.getBoundingClientRect().top
      const progress = clamp01((0.9 * box.clientHeight - rel) / ((0.9 - 0.25) * box.clientHeight))
      lit.forEach((el, i) => {
        const want = clamp01(progress * n - i)
        const got = Number(getComputedStyle(el).opacity)
        if (Math.abs(got - want) > 0.01) bad.push(`scroll ${top} 词 ${i}: ${got} ≠ ${want.toFixed(3)}`)
      })
    }
    expect(bad.slice(0, 5)).toEqual([])
  })

  test('motion（manual timing）：hover 令牌，x 从 0 到 100', async () => {
    const frame = await mount(<div style={{ width: 20, height: 20, background: 'var(--accent)' }} />)
    const box = frame.firstElementChild as HTMLElement
    const controls = motionAnimate(box, { x: 100 }, hover)
    const token = MOTION_TOKENS.hover
    const samples = traceTrajectory(clock, () => readFrame(box), token.ms + 3 * FRAME_MS)
    const bad = compareTrajectory(samples, (t) => ({ x: 100 * token.ease(clamp01(t / token.ms)) }))
    expect(bad, report(bad)).toEqual([])
    controls.stop()
  })

  test('motion（#415）：lib/motion.ts 的 settle 就是令牌曲线，x 从 0 到 100 逐帧对上（不再是物理弹簧）', async () => {
    const frame = await mount(<div style={{ width: 20, height: 20, background: 'var(--accent)' }} />)
    const box = frame.firstElementChild as HTMLElement
    const controls = motionAnimate(box, { x: 100 }, settle)
    const token = MOTION_TOKENS.settle
    const samples = traceTrajectory(clock, () => readFrame(box), token.ms + 3 * FRAME_MS)
    const bad = compareTrajectory(samples, (t) => ({ x: 100 * token.ease(clamp01(t / token.ms)) }))
    expect(bad, report(bad)).toEqual([])
    expect(samples.at(-1)!.x).toBe(100)
    controls.stop()
  })

  test('dotLottie（LottieAnimation）：画布上方块的中心按素材的直线走，按素材的 30fps 走，第 29 帧（最后一帧）停在 x≈87.3', async () => {
    const frame = await mount(
      <div style={{ width: 100, height: 100 }}>
        <LottieAnimation data={LOTTIE_SQUARE} label="square" />
      </div>,
    )
    const canvas = frame.querySelector('canvas')!
    const centroid = () => {
      const ctx = canvas.getContext('2d')!
      const { width, height } = canvas
      const { data } = ctx.getImageData(0, 0, width, height)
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
    await expect.poll(() => centroid(), { timeout: 10_000 }).not.toBeNaN()
    const read = () => ({ ...readFrame(canvas), x: centroid() })
    const samples = traceTrajectory(clock, read, 1000 + 2 * FRAME_MS)
    // 素材：第 f 帧中心在 10 + 80·f/30；dotLottie 的帧号钳在 0..29。画布按整像素栅格化，中心的取整误差在 ±0.5px 内。
    const bad = compareTrajectory(samples, (t) => ({ x: 10 + (80 * Math.min(Math.max(0, (t * 30) / 1000), 29)) / 30 }))
    expect(bad, report(bad)).toEqual([])
  })
})

describe('减少动态效果：驱动层统一让各引擎直接落到终态', () => {
  test('anime、GSAP、dotLottie 在 data-motion=reduce 下第 0 帧就是终态', async () => {
    const frame = await mount(
      <div data-motion="reduce">
        <RansomNote seed={7} text="No signal" />
        <div data-testid="box" style={{ width: 20, height: 20 }} />
        <div style={{ width: 100, height: 100 }}>
          <LottieAnimation data={LOTTIE_SQUARE} />
        </div>
      </div>,
    )
    const scraps = ransomScraps('No signal', 7, 0.6, 8, [], [])
    const spans = [...frame.querySelectorAll<HTMLElement>('[data-slot="ransom-note"] [aria-hidden] > span')]
    spans.forEach((el, i) => {
      const f = readFrame(el)
      expect(Math.abs(f.x) + Math.abs(f.y)).toBeLessThan(0.5)
      expect(Math.abs(f.rotate - scraps[i]!.rotation)).toBeLessThan(0.5)
      expect(f.opacity).toBe(1)
    })
    const box = frame.querySelector<HTMLElement>('[data-testid="box"]')!
    gsapTo([box], { x: 100, ...toGsap('gentle') })
    expect(readFrame(box).x).toBe(100)
    const canvas = frame.querySelector('canvas')!
    await expect
      .poll(
        () => {
          const ctx = canvas.getContext('2d')!
          const { data, width } = ctx.getImageData(0, 0, canvas.width, canvas.height)
          let sum = 0
          let weight = 0
          for (let i = 3; i < data.length; i += 4) {
            sum += (((i - 3) / 4) % width) * data[i]!
            weight += data[i]!
          }
          return weight ? Math.round(((sum / weight + 0.5) * 100) / width) : 0
        },
        { timeout: 10_000 },
      )
      .toBeGreaterThanOrEqual(87)
  })
})

describe('属性归属与定格', () => {
  test('同一元素的 transform 已由 anime 驱动时，GSAP 再来驱动 x 抛 OwnershipError；anime 停了就能接手', async () => {
    const frame = await mount(<div style={{ width: 20, height: 20 }} />)
    const box = frame.firstElementChild as HTMLElement
    const first = animeAnimate([box], { translateX: 50, duration: 300, ease: MOTION_TOKENS.snappy.ease })
    expect(() => gsapTo([box], { x: 100, ...toGsap('gentle') })).toThrow(OwnershipError)
    first.stop()
    expect(() => gsapTo([box], { x: 100, ...toGsap('gentle') }).stop()).not.toThrow()
  })

  test('raf 模式下跑着的 GSAP 与 anime 动画，定格后墙上时间过去也不动，按一帧走一帧，继续后接着走', async () => {
    clock.auto()
    const frame = await mount(
      <div>
        <div data-testid="g" style={{ width: 20, height: 20 }} />
        <div data-testid="a" style={{ width: 20, height: 20 }} />
        <div data-testid="stray" style={{ width: 20, height: 20 }} />
      </div>,
    )
    const g = frame.querySelector<HTMLElement>('[data-testid="g"]')!
    const a = frame.querySelector<HTMLElement>('[data-testid="a"]')!
    // 不经驱动层直接建的 anime 动画（应用里的、第三方的）：定格时也要停住。
    const stray = frame.querySelector<HTMLElement>('[data-testid="stray"]')!
    gsapTo([g], { x: 100, duration: MOTION_TOKENS.settle.s * 4, ease: MOTION_TOKENS.settle.ease })
    animeAnimate([a], { translateX: 100, duration: MOTION_TOKENS.settle.ms * 4, ease: MOTION_TOKENS.settle.ease })
    rawAnime(stray, { translateX: 100, duration: MOTION_TOKENS.settle.ms * 4, ease: MOTION_TOKENS.settle.ease })
    await new Promise((r) => setTimeout(r, 120))
    freezeMotion()
    const held = [readFrame(g).x, readFrame(a).x, readFrame(stray).x]
    expect(held[0]).toBeGreaterThan(0)
    expect(held[0]).toBeLessThan(100)
    await new Promise((r) => setTimeout(r, 250))
    expect([readFrame(g).x, readFrame(a).x, readFrame(stray).x]).toEqual(held)
    stepMotion()
    expect(readFrame(g).x).toBeGreaterThan(held[0]!)
    expect(readFrame(a).x).toBeGreaterThan(held[1]!)
    const stepped = readFrame(g).x
    resumeMotion()
    await new Promise((r) => setTimeout(r, 100))
    expect(readFrame(g).x).toBeGreaterThan(stepped)
    // 继续之后不跳：定格的 250ms 没被补上（100ms 墙上时间走不完剩下的路）。
    expect(readFrame(g).x).toBeLessThan(100)
  })
})

describe('motion 定格后继续接上时间（#415）', () => {
  test('定格中开始的 motion 动画：墙上时间过去不动，继续后从定格处接着走，不跳到墙上时间的位置；再定格再继续也一样', async () => {
    const frame = await mount(<div style={{ width: 20, height: 20 }} />)
    const box = frame.firstElementChild as HTMLElement
    const token = MOTION_TOKENS.settle
    const model = (t: number) => ({ x: 100 * token.ease(clamp01(t / token.ms)) })
    const start = clock.now()
    const onModel = (x: number) => compareTrajectory([{ ...readFrame(box), x, t: clock.now() - start }], model)
    const controls = motionAnimate(box, { x: 100 }, settle)
    for (let i = 0; i < 6; i++) clock.step()
    const atFreeze = readFrame(box).x
    expect(onModel(atFreeze)).toEqual([])
    // 定格 500ms：比整段 settle（783ms）剩下的大半还长，回 raf 时若读墙上时间就会跳到接近终点。
    await new Promise((r) => setTimeout(r, 500))
    expect(readFrame(box).x).toBe(atFreeze)
    for (const round of [0, 1]) {
      const before = clock.now()
      const x0 = readFrame(box).x
      const started = performance.now()
      clock.auto()
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      clock.manual()
      const wall = performance.now() - started
      // 定格后再读：motion 与时钟停在同一刻。先读再定格，中间机器一忙两边就差一截（#566）。
      const x1 = readFrame(box).x
      // 时钟只走了这两帧的墙上时间，motion 画出来的跟模型在时钟时间上对得上：没有补上定格的那段墙上时间。
      expect(clock.now() - before, `第 ${round} 轮：时钟走的不超过真实过去的时间`).toBeLessThanOrEqual(wall + 1)
      expect(x1, `第 ${round} 轮：继续后接着走`).toBeGreaterThan(x0)
      expect(onModel(x1), `第 ${round} 轮：位置等于模型在时钟时间上的值，没跳`).toEqual([])
      await new Promise((r) => setTimeout(r, 400))
      expect(readFrame(box).x, `第 ${round} 轮：再定格也停得住`).toBe(x1)
    }
    controls.stop()
  })
})

describe('机器忙的时候再定格（#566）', () => {
  test('最后一帧之后主线程卡了 200ms 才定格：新开始的 motion 动画第一步只走一帧，不把卡住的时间补上', async () => {
    clock.auto()
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const until = performance.now() + 200
    while (performance.now() < until);
    clock.manual()
    const frame = await mount(<div style={{ width: 20, height: 20 }} />)
    const box = frame.firstElementChild as HTMLElement
    const controls = motionAnimate(box, { x: 100 }, settle)
    const token = MOTION_TOKENS.settle
    const samples = traceTrajectory(clock, () => readFrame(box), token.ms + 3 * FRAME_MS)
    const bad = compareTrajectory(samples, (t) => ({ x: 100 * token.ease(clamp01(t / token.ms)) }))
    expect(bad, report(bad)).toEqual([])
    controls.stop()
  })
})

describe('转圈截图要定格（#255）', () => {
  const cellOpacities = (frame: HTMLElement) =>
    [...frame.querySelectorAll<HTMLElement>('[data-slot="grid-loader-cell"]')].map(
      (cell) => getComputedStyle(cell).opacity,
    )

  test('对照：不定格时 grid-loader 的亮度随真实时间变，所以「等 250ms 再截」截到哪一帧看运气', async () => {
    clock.auto()
    const frame = await mount(<GridLoader label="Loading quotes" pattern="border" mode="pulse" size={32} />)
    const seen = new Set<string>()
    for (const wait of [0, 130, 260, 390]) {
      await new Promise((r) => setTimeout(r, wait))
      seen.add(cellOpacities(frame).join())
    }
    expect(seen.size).toBeGreaterThan(1)
  })

  test('定格后走固定帧数：真实时间过去多久，每一格的亮度都不变；再走一帧才变', async () => {
    const frame = await mount(<GridLoader label="Loading quotes" pattern="border" mode="pulse" size={32} />)
    for (let i = 0; i < 30; i++) stepMotion(1000 / 60)
    const held = cellOpacities(frame)
    expect(held.length).toBe(8)
    await new Promise((r) => setTimeout(r, 400))
    expect(cellOpacities(frame)).toEqual(held)
    stepMotion(1000 / 60)
    expect(cellOpacities(frame)).not.toEqual(held)
  })
})
