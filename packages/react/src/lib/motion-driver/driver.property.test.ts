// SPDX-License-Identifier: MIT
// 动效驱动层的性质测试（#409，fast-check）：时钟的单调、幂等、可加；令牌导出前后数值一致；归属规则；轨迹比对本身能红。
// 期望值不经被测函数：弹簧对 tokens.css 生成物，cubic-bezier 对 anime 与 motion 各自的实现。FC_RUNS 覆盖用例数，FC_SEED 复现。
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import fc from 'fast-check'
import { cubicBezier as animeBezier } from 'animejs/easings/cubic-bezier'
import { cubicBezier as motionBezier } from 'motion'
import { describe, expect, it } from 'vite-plus/test'
import tokensJson from '@katana-ui/tokens/tokens.json' with { type: 'json' }
import springs from '@katana-ui/tokens/motion.tokens.json' with { type: 'json' }
import { createClock, FRAME_MS, type FrameSource } from './clock.ts'
import { carryCurve, cubicBezierEase } from './curves.ts'
import { lottieFrameAt } from './lottie.ts'
import { createOwnership, ownedProperty, OwnershipError } from './ownership.ts'
import {
  carryGenerator,
  MOTION_TOKENS,
  staggerMs,
  toAnime,
  toCss,
  toGsap,
  toMotion,
  type MotionTokenName,
} from './tokens.ts'
import { compareTrajectory, type FrameSample } from './trajectory.ts'
import { exit, gentle, hover, settle, snappy, staggerDelay } from '../motion.ts'

const RUNS = Number(process.env.FC_RUNS ?? 200)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

/** 假的帧来源：时间手拨，request 记下回调不自动调。 */
function fakeSource(start = 1000) {
  let t = start
  const pending = new Map<number, (time: number) => void>()
  let id = 0
  const source: FrameSource = {
    now: () => t,
    request: (cb) => {
      pending.set(++id, cb)
      return id
    },
    cancel: (i) => void pending.delete(i),
  }
  return {
    source,
    advance: (ms: number) => (t += ms),
    frame: () => {
      t += FRAME_MS
      const cbs = [...pending.values()]
      pending.clear()
      for (const cb of cbs) cb(t)
    },
    pending: () => pending.size,
  }
}

type Op =
  | { kind: 'step'; ms: number }
  | { kind: 'seek'; ahead: number }
  | { kind: 'mode' }
  | { kind: 'wall'; ms: number }
const opArb: fc.Arbitrary<Op> = fc.oneof(
  fc.record({ kind: fc.constant('step' as const), ms: fc.double({ min: 0, max: 500, noNaN: true }) }),
  fc.record({ kind: fc.constant('seek' as const), ahead: fc.double({ min: 0, max: 500, noNaN: true }) }),
  fc.record({ kind: fc.constant('mode' as const) }),
  fc.record({ kind: fc.constant('wall' as const), ms: fc.double({ min: 0, max: 500, noNaN: true }) }),
)

describe('时钟：性质', () => {
  it('单调：任意 step / seek / 切模式 / 墙上时间流逝的序列里，now() 从不回退，tick 的 dt 非负且累加等于走过的时间', () => {
    fc.assert(
      fc.property(fc.array(opArb, { maxLength: 40 }), (ops) => {
        const fake = fakeSource()
        const clock = createClock(fake.source)
        const ticks: [number, number][] = []
        clock.onTick((t, dt) => ticks.push([t, dt]))
        clock.manual()
        let prev = clock.now()
        for (const op of ops) {
          if (op.kind === 'mode') {
            if (clock.mode() === 'manual') clock.auto()
            else clock.manual()
          } else if (op.kind === 'wall') fake.advance(op.ms)
          else if (clock.mode() === 'manual') {
            if (op.kind === 'step') clock.step(op.ms)
            else clock.seek(clock.now() + op.ahead)
          } else fake.frame()
          const t = clock.now()
          expect(t).toBeGreaterThanOrEqual(prev)
          prev = t
        }
        for (const [, dt] of ticks) expect(dt).toBeGreaterThanOrEqual(0)
        for (let i = 1; i < ticks.length; i++) expect(ticks[i]![0] - ticks[i - 1]![0]).toBeCloseTo(ticks[i]![1], 9)
      }),
      params,
    )
  })

  it('seek 幂等：seek(t) 两次与一次一样，第二次不发 tick', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1e6, noNaN: true }), (ahead) => {
        const clock = createClock(fakeSource().source)
        clock.manual()
        const target = clock.now() + ahead
        let n = 0
        clock.onTick(() => n++)
        clock.seek(target)
        const once = [clock.now(), n]
        clock.seek(target)
        expect([clock.now(), n]).toEqual(once)
        expect(clock.now()).toBe(target)
      }),
      params,
    )
  })

  it('可加：step(a) 再 step(b) 与 step(a + b)、seek(now + a + b) 到同一时刻', () => {
    fc.assert(
      fc.property(fc.nat(10_000), fc.nat(10_000), (a, b) => {
        const make = () => {
          const c = createClock(fakeSource().source)
          c.manual()
          return c
        }
        const one = make()
        one.step(a)
        one.step(b)
        const two = make()
        two.step(a + b)
        const three = make()
        three.seek(three.now() + a + b)
        expect(one.now()).toBe(two.now())
        expect(three.now()).toBe(two.now())
      }),
      params,
    )
  })

  it('往回 seek 与负的 step 抛错，raf 模式下 step / seek 抛错', () => {
    fc.assert(
      fc.property(fc.double({ min: 1e-6, max: 1e6, noNaN: true }), (back) => {
        const clock = createClock(fakeSource().source)
        expect(() => clock.step(16)).toThrow(/manual/)
        clock.manual()
        clock.step(100)
        expect(() => clock.seek(clock.now() - back)).toThrow(RangeError)
        expect(() => clock.step(-back)).toThrow(RangeError)
      }),
      params,
    )
  })

  it('定格后回 raf：时间从定格处接着走，不跳到墙上时间', () => {
    const fake = fakeSource()
    const clock = createClock(fake.source)
    clock.manual()
    const frozen = clock.now()
    fake.advance(5000)
    expect(clock.now()).toBe(frozen)
    clock.auto()
    expect(clock.now()).toBe(frozen)
    fake.advance(10)
    expect(clock.now()).toBe(frozen + 10)
  })

  it('raf 模式只在有 tick 订阅者时开帧循环，manual 下不开', () => {
    const fake = fakeSource()
    const clock = createClock(fake.source)
    expect(fake.pending()).toBe(0)
    const off = clock.onTick(() => {})
    expect(fake.pending()).toBe(1)
    clock.manual()
    expect(fake.pending()).toBe(0)
    clock.auto()
    expect(fake.pending()).toBe(1)
    off()
    expect(fake.pending()).toBe(0)
  })
})

const tokensCss = readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8')
const rootBlock = tokensCss.slice(0, tokensCss.indexOf('}'))
const cssVar = (name: string) => rootBlock.match(new RegExp(String.raw`--${name}: ([^;]+);`))?.[1] ?? ''
const motionTokens = Object.fromEntries(
  (tokensJson as { motion: { tokens: { name: string; value: string }[] } }).motion.tokens.map((t) => [t.name, t.value]),
)

describe('令牌导出：前后数值一致', () => {
  for (const name of ['snappy', 'gentle', 'settle'] as const) {
    it(`${name}：时长等于 --dur-${name}，曲线在每个 linear() 采样点上与 tokens.css 一致`, () => {
      const token = MOTION_TOKENS[name]
      expect(`${token.ms}ms`).toBe(cssVar(`dur-${name}`))
      expect(toAnime(name).duration).toBe(token.ms)
      expect(toGsap(name).duration).toBe(token.ms / 1000)
      expect(toCss(name)).toEqual({ duration: `var(--dur-${name})`, easing: `var(--ease-${name})` })
      const samples = cssVar(`ease-${name}`)
        .replace(/^linear\(|\)$/g, '')
        .split(',')
        .map(Number)
      expect(samples).toHaveLength(25)
      // CSS 的第 i 个采样取的是离 i/24 最近的积分点（步长 1/600 秒）并四舍五入到千分位：那个积分点在曲线上就是第 k = round(i/24 × 步数) 个节点。
      const steps = Math.round(token.s * 600)
      samples.forEach((value, i) => {
        const k = Math.round((i / 24) * steps)
        const near = [k - 1, k, k + 1].map((j) => Math.abs(token.ease(Math.min(1, Math.max(0, j / steps))) - value))
        expect(Math.min(...near), `${name} 第 ${i} 个采样`).toBeLessThanOrEqual(0.0005 + 1e-9)
      })
    })
  }

  it('性质：弹簧曲线 0 进 0 出、1 进 1 出，单调不降到第一次越过 1', () => {
    for (const name of ['snappy', 'gentle', 'settle'] as const) {
      const { ease } = MOTION_TOKENS[name]
      expect(ease(0)).toBe(0)
      expect(ease(1)).toBe(1)
      fc.assert(
        fc.property(fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: 0, max: 1, noNaN: true }), (a, b) => {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          if (ease(lo) < 1) expect(ease(hi)).toBeGreaterThanOrEqual(ease(lo) - 1e-12)
        }),
        params,
      )
    }
  })

  for (const name of ['exit', 'hover'] as const) {
    it(`${name}：CSS 写法与 tokens.json 一字不差，时长对得上，曲线与 anime、motion 的 cubic-bezier 实现处处一致（±1e-4）`, () => {
      const token = MOTION_TOKENS[name]
      expect(token.css).toBe(motionTokens[`ease-${name}`])
      expect(`${token.ms}ms`).toBe(motionTokens[`dur-${name}`])
      const bezier = token.css
        .replace(/^cubic-bezier\(|\)$/g, '')
        .split(',')
        .map(Number) as [number, number, number, number]
      const viaAnime = animeBezier(...bezier)
      const viaMotion = motionBezier(...bezier)
      fc.assert(
        fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (p) => {
          expect(Math.abs(token.ease(p) - viaAnime(p))).toBeLessThanOrEqual(1e-4)
          expect(Math.abs(token.ease(p) - viaMotion(p))).toBeLessThanOrEqual(1e-4)
        }),
        params,
      )
    })
  }

  // 任意曲线在参数空间里验：取曲线参数 s，算出点 (X(s), Y(s))，ease(X(s)) 应等于 Y(s)。不经任何求解器，所以参照不会错。
  // 端点切线竖直时（x1 = 0 或 x2 = 1）一个双精度的 x 对应一小段 s（x≈s³ 时约 5e-6），y 本身就有这么大的不确定，容差按 |Y'(s)| 放宽。
  const cubic = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3
  const cubicSlope = (a: number, b: number, s: number) =>
    3 * a * (1 - s) ** 2 + 6 * (b - a) * s * (1 - s) + 3 * (1 - b) * s * s
  it('性质：任意 cubic-bezier（x 在 0 到 1）上的点都被 ease 精确还原（±1e-6 + |dy/ds|·1e-5）', () => {
    const unit = fc.double({ min: 0, max: 1, noNaN: true })
    const y = fc.double({ min: -1, max: 2, noNaN: true })
    fc.assert(
      fc.property(unit, y, unit, y, unit, (x1, y1, x2, y2, s) => {
        const got = cubicBezierEase([x1, y1, x2, y2])(cubic(x1, x2, s))
        const want = cubic(y1, y2, s)
        expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-6 + Math.abs(cubicSlope(y1, y2, s)) * 1e-5)
      }),
      params,
    )
  })

  it('错峰：staggerMs 就是 staggerDelay 换成毫秒', () => {
    fc.assert(
      fc.property(fc.integer({ min: -5, max: 100 }), fc.boolean(), (i, reduce) => {
        expect(staggerMs(i, reduce)).toBe(Math.round(staggerDelay(i, reduce) * 1000))
      }),
      params,
    )
  })
})

const NAMES = ['snappy', 'gentle', 'settle', 'exit', 'hover'] as const
const nameArb = fc.constantFrom<MotionTokenName>(...NAMES)
const pos = fc.double({ min: -500, max: 500, noNaN: true })
const speed = fc.double({ min: -5000, max: 5000, noNaN: true })

describe('令牌曲线一处定义（#415）：motion 与 anime / GSAP / CSS 同一条', () => {
  it('lib/motion.ts 的五个导出与驱动层令牌同一个时长、同一条曲线', () => {
    const exports = { snappy, gentle, settle, exit, hover }
    for (const name of NAMES) {
      const token = MOTION_TOKENS[name]
      expect(exports[name].type).toBe('tween')
      expect(exports[name].duration).toBe(token.s)
      expect(toMotion(name).duration).toBe(toGsap(name).duration)
      expect(toMotion(name).duration * 1000).toBe(toAnime(name).duration)
    }
    for (const name of ['snappy', 'gentle', 'settle'] as const) {
      expect(exports[name].ease).toBe(MOTION_TOKENS[name].ease)
      expect(toMotion(name).ease).toBe(toAnime(name).ease)
    }
    // exit / hover 给 motion 的是 cubic-bezier 四元组（交给 WAAPI 时原样成 cubic-bezier），与令牌的 CSS 写法一字不差。
    for (const name of ['exit', 'hover'] as const)
      expect(`cubic-bezier(${exports[name].ease.join(', ')})`).toBe(MOTION_TOKENS[name].css)
  })

  it('性质：起点速度为 0 时，接速度的曲线就是令牌曲线本身（任意起止）', () => {
    fc.assert(
      fc.property(nameArb, pos, pos, fc.double({ min: 0, max: 1, noNaN: true }), (name, from, to, u) => {
        const token = MOTION_TOKENS[name]
        const at = carryCurve(token.ease, token.s, from, to)
        expect(at(u * token.s)).toBeCloseTo(from + (to - from) * token.ease(u), 9)
      }),
      params,
    )
  })

  it('速度项的阶数取自 motion.tokens.json 的阻尼：起点减速度 2k·v0/T 等于弹簧的 阻尼/质量 × v0', () => {
    for (const name of ['snappy', 'gentle', 'settle'] as const) {
      const { damping, mass } = springs[name]
      const token = MOTION_TOKENS[name]
      expect((2 * token.carryK) / token.s).toBeCloseTo(damping / mass, 9)
    }
    expect(MOTION_TOKENS.exit.carryK).toBe(MOTION_TOKENS.snappy.carryK)
    expect(MOTION_TOKENS.hover.carryK).toBe(MOTION_TOKENS.snappy.carryK)
  })

  it('性质：每帧都换目标（跟手）时不会越追越晃：阶跃后过冲不超过 2%，最后落在目标', () => {
    fc.assert(
      fc.property(nameArb, fc.double({ min: 10, max: 500, noNaN: true }), (name, target) => {
        const generator = carryGenerator(name)
        let x = 0
        let v = 0
        let peak = 0
        for (let i = 0; i < 200; i++) {
          const g = generator({ keyframes: [x, target], velocity: v })
          const next = g.next(FRAME_MS).value
          // 速度照 motion 的取法：这一刻往前 5ms 的差分（motion-dom 的 calcGeneratorVelocity）。
          v = ((next - g.next(FRAME_MS - 5).value) / 5) * 1000
          x = next
          peak = Math.max(peak, x)
        }
        expect(peak).toBeLessThanOrEqual(target * 1.02)
        expect(Math.abs(x - target)).toBeLessThanOrEqual(target * 1e-3)
      }),
      params,
    )
  })

  it('性质：两端落在起止点；起点速度 = v0 + 令牌起点斜率；终点处附加项的斜率归零', () => {
    fc.assert(
      fc.property(nameArb, pos, pos, speed, (name, from, to, v0) => {
        const token = MOTION_TOKENS[name]
        const T = token.s
        const at = carryCurve(token.ease, T, from, to, v0, token.carryK)
        const base = carryCurve(token.ease, T, from, to)
        expect(at(0)).toBe(from)
        expect(at(T)).toBe(to)
        const h = 1e-6
        const slope = (f: (t: number) => number, t: number) => (f(t + h) - f(t)) / h
        expect(Math.abs(slope(at, 0) - slope(base, 0) - v0)).toBeLessThanOrEqual(Math.abs(v0) * 1e-4 + 1e-6)
        const tail = (t: number) => at(t) - base(t)
        expect(Math.abs((tail(T - h) - tail(T - 2 * h)) / h)).toBeLessThanOrEqual(Math.abs(v0) * 1e-4 + 1e-6)
      }),
      params,
    )
  })

  it('性质：motion 生成器逐毫秒等于 carryCurve；交给 WAAPI 的进度曲线从静止起等于令牌曲线', () => {
    fc.assert(
      fc.property(nameArb, pos, pos, speed, fc.double({ min: 0, max: 1.2, noNaN: true }), (name, from, to, v0, u) => {
        const token = MOTION_TOKENS[name]
        const generator = carryGenerator(name)
        const g = generator({ keyframes: [from, to], velocity: v0 })
        expect(g.calculatedDuration).toBe(token.ms)
        const t = u * token.ms
        const want = t >= token.ms ? to : carryCurve(token.ease, token.s, from, to, v0, token.carryK)(t / 1000)
        expect(g.next(t).value).toBeCloseTo(want, 9)
        expect(g.next(t).done).toBe(t >= token.ms)
        const options = generator.applyToOptions!({ keyframes: [from, to], velocity: 0 } as never) as {
          ease: (p: number) => number
          duration: number
        }
        expect(options.duration).toBe(token.ms)
        const p = Math.min(1, u)
        expect(options.ease(p)).toBeCloseTo(p >= 1 ? 1 : token.ease(p), 9)
      }),
      params,
    )
  })

  it('性质：中途掉头时位置连续、速度接上（弹簧导出的三条起点斜率近 0，所以差只有令牌起点斜率那一点）', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<MotionTokenName>('snappy', 'gentle', 'settle'),
        fc.double({ min: 20, max: 500, noNaN: true }),
        fc.double({ min: 0.1, max: 0.9, noNaN: true }),
        (name, distance, cut) => {
          const token = MOTION_TOKENS[name]
          const first = carryGenerator(name)({ keyframes: [0, distance] })
          const t0 = cut * token.ms
          const here = first.next(t0).value
          const v = ((first.next(t0).value - first.next(t0 - 0.05).value) / 0.05) * 1000
          const back = carryGenerator(name)({ keyframes: [here, 0], velocity: v })
          expect(back.next(0).value).toBe(here)
          const vBack = ((back.next(0.05).value - back.next(0).value) / 0.05) * 1000
          // 令牌曲线的起点斜率（积分第一步）给的速度，按位移算：
          const startSlope = (token.ease(1e-4) / 1e-4) * (here / token.s)
          expect(Math.abs(vBack - v)).toBeLessThanOrEqual(startSlope + Math.abs(v) * 0.02 + 1 + 1e-6)
        },
      ),
      params,
    )
  })
})

describe('属性归属：性质', () => {
  const engines = ['anime', 'gsap', 'motion', 'lottie'] as const
  const props = ['x', 'y', 'scale', 'rotate', 'opacity', 'width', 'backgroundColor'] as const

  it('transform 的分量都归到 transform，其余转成连字符写法', () => {
    expect(['x', 'translateY', 'scale', 'rotate', 'skewX'].map(ownedProperty)).toEqual(Array(5).fill('transform'))
    expect(ownedProperty('backgroundColor')).toBe('background-color')
  })

  it('性质：任意认领 / 释放序列，冲突当且仅当另一家正持有同一归一后的属性；释放后可被别家认领', () => {
    type Step = { engine: (typeof engines)[number]; prop: (typeof props)[number]; release: number | null }
    const stepArb = fc.record({
      engine: fc.constantFrom(...engines),
      prop: fc.constantFrom(...props),
      release: fc.option(fc.nat(20), { nil: null }),
    })
    fc.assert(
      fc.property(fc.array(stepArb, { maxLength: 30 }), (steps: Step[]) => {
        // 参照的归组不经被测的 ownedProperty：x、y、scale、rotate 同属 transform。
        const group = (p: string) => (['x', 'y', 'scale', 'rotate'].includes(p) ? 'transform' : p)
        const reg = createOwnership()
        const target = {}
        const live: { engine: string; prop: string; release: () => void }[] = []
        for (const step of steps) {
          if (step.release !== null && live.length > 0) {
            const [gone] = live.splice(step.release % live.length, 1)
            gone!.release()
          }
          const holder = live.find((h) => group(h.prop) === group(step.prop))?.engine
          if (holder && holder !== step.engine) {
            expect(() => reg.claim(target, [step.prop], step.engine)).toThrow(OwnershipError)
          } else {
            live.push({ engine: step.engine, prop: step.prop, release: reg.claim(target, [step.prop], step.engine) })
          }
          for (const h of live) expect(reg.holder(target, h.prop)).toBe(h.engine)
        }
      }),
      params,
    )
  })
})

describe('轨迹比对：自己要能红', () => {
  const ramp = (t: number) => ({ x: Math.min(100, Math.max(0, t / 5)) })
  const trace = (f: (t: number) => number, n = 40): FrameSample[] =>
    Array.from({ length: n }, (_, i) => ({
      t: i * FRAME_MS,
      x: f(i * FRAME_MS),
      y: 0,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
      width: 0,
      height: 0,
      opacity: 1,
    }))

  it('性质：与模型一致、或整体错开不超过 1 帧的，都对得上', () => {
    fc.assert(
      fc.property(fc.double({ min: -FRAME_MS, max: FRAME_MS, noNaN: true }), (shift) => {
        expect(
          compareTrajectory(
            trace((t) => ramp(t + shift).x),
            ramp,
          ),
        ).toEqual([])
      }),
      params,
    )
  })

  it('性质：偏出 0.5px 以上、或错开 2 帧以上（斜率够大时）的，一定报出来', () => {
    fc.assert(
      fc.property(fc.double({ min: 0.51, max: 50, noNaN: true }), fc.boolean(), (off, sign) => {
        const d = sign ? off : -off
        expect(
          compareTrajectory(
            trace((t) => ramp(t).x + d),
            ramp,
          ).length,
        ).toBeGreaterThan(0)
      }),
      params,
    )
    expect(
      compareTrajectory(
        trace((t) => ramp(t - 2.2 * FRAME_MS).x),
        ramp,
      ).length,
    ).toBeGreaterThan(0)
  })
})

describe('dotLottie 的帧换算', () => {
  it('性质：帧数在 [0, 最后一帧]、按素材帧率走，不循环时单调不降并停在最后一帧，循环时按周期重复', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 240 }),
        fc.double({ min: 0.1, max: 10, noNaN: true }),
        fc.double({ min: 0, max: 30_000, noNaN: true }),
        fc.double({ min: 0, max: 5_000, noNaN: true }),
        (total, duration, a, extra) => {
          const last = total - 1
          // 按素材帧率：半个时长走到 total/2 帧（不循环、没到头时）。
          expect(lottieFrameAt(duration * 500, total, duration, false)).toBeCloseTo(Math.min(total / 2, last), 6)
          const once = lottieFrameAt(a, total, duration, false)
          expect(once).toBeGreaterThanOrEqual(0)
          expect(once).toBeLessThanOrEqual(last)
          expect(lottieFrameAt(a + extra, total, duration, false)).toBeGreaterThanOrEqual(once)
          expect(lottieFrameAt(duration * 1000 + extra, total, duration, false)).toBe(last)
          const looped = lottieFrameAt(a, total, duration, true)
          expect(looped).toBeLessThanOrEqual(last)
          // 周期上看：差一个周期的两刻在帧环上是同一点（落在环的接缝处时一个是 0、一个是最后一帧之前一点点）。
          const gap = Math.abs(lottieFrameAt(a + duration * 1000, total, duration, true) - looped)
          expect(Math.min(gap, total - gap, Math.abs(last - gap))).toBeLessThan(1e-6)
        },
      ),
      params,
    )
  })
})
