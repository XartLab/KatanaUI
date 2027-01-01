// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
// @ts-expect-error 纯 JS 脚本，没有类型声明
import * as ratchet from '../scripts/motion-ratchet.mjs'

const { HINTS, compare, countClock, countEngine, countRandom, countSpring, readBaseline, scan } = ratchet

// 动效统一的棘轮（#350）：写死的时长与曲线、Tailwind 的 duration-* 类、motion/react 手写参数、没有按下反馈的原生 button，
// 逐文件计数，只许比 motion-baseline.json 少。规则与豁免写法见 scripts/motion-ratchet.mjs 文件头，文档站「设计决策 · 状态切换」。
type Row = { kind: string; file: string; n: number; base: number }

describe('动效棘轮', () => {
  const { over, under } = compare(scan(), readBaseline()) as { over: Row[]; under: Row[] }

  it('没有比基线多的：新写的动效只用令牌（lib/motion.ts、var(--dur-*|--ease-*)），可点的原生 button 带 k-press*', () => {
    const lines = over.map((o) => `${o.kind} ${o.file}: 基线 ${o.base}，现在 ${o.n}（${HINTS[o.kind]}）`)
    expect(
      lines,
      '改成令牌；确属在「跑」的转圈、刻意的装饰节奏，在那一行写 `motion-ok: 原因`（规则见 scripts/motion-ratchet.mjs）',
    ).toEqual([])
  })

  it('修掉的要收紧基线：跑 node scripts/motion-ratchet.mjs --lower', () => {
    expect(under.map((u) => `${u.kind} ${u.file}: 基线 ${u.base}，现在 ${u.n}`)).toEqual([])
  })
})

describe('engine 一类（#409）：绕过动效驱动层的写法能被数出来', () => {
  it('直接引引擎、碰 motion 的帧循环、写引擎自带的缓动名，各算一处', () => {
    const bad = [
      "import { animate } from 'animejs'",
      "import { engine } from 'animejs/engine'",
      "import { gsap } from 'gsap'",
      "import { ScrollTrigger } from 'gsap/ScrollTrigger'",
      "import { DotLottie } from '@lottiefiles/dotlottie-web'",
      "const m = await import('gsap/gsap-core')",
      'MotionGlobalConfig.useManualTiming = true',
      'processFrame(t)',
      "gsap.to(el, { x: 1, ease: 'power2.out' })",
      "animate(el, { x: 1, ease: 'outQuad' })",
      "animate(el, { x: 1, ease: 'inOutBack(1.7)' })",
      "gsap.to(el, { x: 1, ease: 'none' })",
    ]
    for (const line of bad) expect(countEngine(line), line).toBeGreaterThan(0)
  })

  it('经驱动层的写法与 linear 不算', () => {
    const ok = [
      "import { animeAnimate } from '#motion-driver/anime'",
      "import { motion } from 'motion/react'",
      "animeAnimate(els, { translateX: 0, ...toAnime('snappy') })",
      "transition={{ ease: 'linear', repeat: Infinity }}",
      'const frameDataLike = 1',
    ]
    for (const line of ok) expect(countEngine(line), line).toBe(0)
  })
})

describe('spring 一类（#415）：motion 的物理弹簧能被数出来', () => {
  it('type: spring、useSpring、从 motion 引 spring、读令牌的刚度阻尼，各算一处', () => {
    const bad = [
      "const S = { type: 'spring' as const, bounce: 0.1, duration: 0.25 }",
      'transition={{ type: "spring", stiffness: 300 }}',
      'const x = useSpring(source, settle)',
      'const v = springValue(0)',
      "import { animate, spring } from 'motion'",
      "import { spring } from 'motion/react'",
      'velocity += -settle.stiffness * x - settle.damping * velocity',
    ]
    for (const line of bad) expect(countSpring(line), line).toBeGreaterThan(0)
  })

  it('令牌曲线与接速度的跟随不算', () => {
    const ok = [
      'transition={snappy}',
      "const y = useFollowValue(source, carry('settle'))",
      "animate(el, { x: 0 }, carry('gentle'))",
      'const springs = tokens.snappy',
      "// motion-ok: 不是弹簧\nconst s = { type: 'spring' }",
    ]
    for (const line of ok) expect(countSpring(line), line).toBe(0)
  })

  it('旧写法放回去时整库扫描会多出来：故意在 gallery 里写一个 useSpring', () => {
    const base = readBaseline()
    const counts = scan() as Record<string, Record<string, number>>
    counts.spring!['gallery/fake.tsx'] = countSpring('const x = useSpring(v, settle)')
    expect((compare(counts, base) as { over: Row[] }).over.map((o) => o.file)).toContain('gallery/fake.tsx')
  })
})

describe('clock 与 random 两类（#589 A1）：绕过统一时钟与随机源的写法能被数出来', () => {
  it('直接调 setTimeout / setInterval / rAF / performance.now / Date.now / new Date() 各算一处', () => {
    const bad = [
      'const t = setTimeout(fn, 100)',
      'const t = window.setTimeout(fn, 100)',
      'const t = globalThis.setInterval(fn, 1000)',
      'const id = requestAnimationFrame(step)',
      'const id = window.requestAnimationFrame(step)',
      'const t = performance.now()',
      'const t = Date.now()',
      'function f(clock = Date.now) { return clock() }',
      'const d = new Date()',
    ]
    for (const line of bad) expect(countClock(line), line).toBeGreaterThan(0)
  })

  it('经 motion-driver/timers 与带参 new Date(ms) 不算', () => {
    const ok = [
      "import { clockTimeout, clockInterval, clockNow, clockWallNow } from './motion-driver/timers.ts'",
      'const stop = clockTimeout(fn, 100)',
      'const stop = clockInterval(fn, 1000)',
      'const now = clockNow()',
      'const wall = clockWallNow()',
      'const d = new Date(timestamp)',
      'type T = ReturnType<typeof setTimeout>',
      '// motion-ok: 外部宿主桥接\nsetTimeout(fn, 0)',
    ]
    for (const line of ok) expect(countClock(line), line).toBe(0)
  })

  it('直接调 Math.random() 算一处，clockRandom() 不算', () => {
    expect(countRandom('const r = Math.random()')).toBe(1)
    expect(countRandom('const r = clockRandom()')).toBe(0)
    expect(countRandom('// motion-ok: 演示\nMath.random()')).toBe(0)
  })

  it('新增绕过统一时钟或随机源的写法时整库扫描会超标并给出改法提示', () => {
    const base = readBaseline()
    const counts = scan() as Record<string, Record<string, number>>
    counts.clock!['src/fake-clock.ts'] = countClock('const now = Date.now()')
    counts.random!['src/fake-random.ts'] = countRandom('const x = Math.random()')
    const over = (compare(counts, base) as { over: Row[] }).over
    expect(over.map((o) => o.file)).toContain('src/fake-clock.ts')
    expect(over.map((o) => o.file)).toContain('src/fake-random.ts')
    expect(HINTS.clock).toContain('clockTimeout')
    expect(HINTS.random).toContain('clockRandom')
  })
})
