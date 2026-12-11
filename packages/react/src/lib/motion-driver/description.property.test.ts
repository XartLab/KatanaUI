// SPDX-License-Identifier: MIT
// 动效描述与按帧订阅的性质测试（#417，fast-check）。期望值按格式说明手算（错峰 = 序号 × 倍数 × 30ms，曲线取令牌），不经被测函数。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { createClock, FRAME_MS, type FrameSource } from './clock.ts'
import {
  compileAnime,
  compileGsap,
  descriptionDurationMs,
  sampleTrack,
  trackDelayMs,
  validateDescription,
  type CurveName,
  type MotionDescription,
  type MotionTrack,
} from './description.ts'
import { subscribeFrames } from './ticker.ts'
import { MOTION_TOKENS, STAGGER_MAX, type MotionTokenName } from './tokens.ts'

const RUNS = Number(process.env.FC_RUNS ?? 200)
const params = { numRuns: RUNS }

const NAMES = Object.keys(MOTION_TOKENS) as MotionTokenName[]
const curve = fc.constantFrom<CurveName>(...NAMES, 'instant')
const track = fc.record({
  target: fc.constantFrom('cell', 'glyph'),
  property: fc.constantFrom<MotionTrack['property']>('opacity', 'x', 'scale', '--k-draw'),
  from: fc.double({ min: -100, max: 100, noNaN: true }),
  to: fc.double({ min: -100, max: 100, noNaN: true }),
  curve,
  delay: fc.option(fc.integer({ min: 0, max: 10 }), { nil: undefined }),
  stagger: fc.option(
    fc.record({
      each: fc.oneof(
        fc.integer({ min: 0, max: 8 }),
        fc.record({ duration: fc.double({ min: 0, max: 1, noNaN: true }) }),
      ),
      max: fc.option(fc.integer({ min: 0, max: 20 }), { nil: undefined }),
      from: fc.constantFrom<'first' | 'last'>('first', 'last'),
    }),
    { nil: undefined },
  ),
}) as fc.Arbitrary<MotionTrack>

const durationOf = (t: MotionTrack) => (t.curve === 'instant' ? 0 : MOTION_TOKENS[t.curve].ms)
const handDelay = (t: MotionTrack, i: number, n: number) => {
  const unit = (s: MotionTrack['delay']) =>
    s === undefined ? 0 : typeof s === 'number' ? s * 30 : s.duration * durationOf(t)
  if (!t.stagger) return unit(t.delay)
  const k = t.stagger.from === 'last' ? n - 1 - i : i
  return unit(t.delay) + Math.min(k, t.stagger.max ?? STAGGER_MAX) * unit(t.stagger.each)
}

describe('动效描述（#417）：采样与令牌曲线一致、错峰时刻正确', () => {
  it('第 i 项在起步后 u 比例处的值 = from + (to − from) × 令牌 ease(u)；起步前是 from', () => {
    fc.assert(
      fc.property(
        track,
        fc.integer({ min: 1, max: 30 }),
        fc.nat(29),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (t, n, raw, u) => {
          const i = raw % n
          const start = handDelay(t, i, n)
          expect(trackDelayMs(t, i, n)).toBeCloseTo(start, 9)
          const d = durationOf(t)
          if (start > 0) expect(sampleTrack(t, i, n, start - 1)).toBe(t.from)
          // 时刻先算出来，进度按这个时刻回推（浮点下 start + u·d − start 不一定等于 u·d）。
          const at = start + (d === 0 ? 0 : u * d)
          const p = d === 0 ? 1 : Math.min(1, Math.max(0, (at - start) / d))
          const want = d === 0 ? t.to : t.from + (t.to - t.from) * MOTION_TOKENS[t.curve as MotionTokenName].ease(p)
          expect(sampleTrack(t, i, n, at)).toBeCloseTo(want, 9)
          expect(sampleTrack(t, i, n, start + d + 1)).toBeCloseTo(t.to, 9)
        },
      ),
      params,
    )
  })

  it('错峰：相邻两项起步差 = 每项错开量，过了封顶项后同时起步；从后往前时最后一项先起', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 8 }),
        fc.integer({ min: 0, max: 10 }),
        fc.integer({ min: 2, max: 20 }),
        (each, max, n) => {
          const t: MotionTrack = {
            target: 'a',
            property: 'opacity',
            from: 0,
            to: 1,
            curve: 'snappy',
            stagger: { each, max },
          }
          for (let i = 1; i < n; i++) {
            const gap = trackDelayMs(t, i, n) - trackDelayMs(t, i - 1, n)
            expect(gap).toBeCloseTo(i <= max ? each * 30 : 0, 9)
          }
          const back = { ...t, stagger: { each, max: null, from: 'last' as const } }
          expect(trackDelayMs(back, n - 1, n)).toBe(0)
          expect(trackDelayMs(back, 0, n)).toBeCloseTo((n - 1) * each * 30, 9)
        },
      ),
      params,
    )
  })

  it('减少动态效果：任何时刻都是终值，延迟为 0', () => {
    fc.assert(
      fc.property(track, fc.double({ min: -1000, max: 5000, noNaN: true }), (t, at) => {
        expect(sampleTrack(t, 3, 5, at, true)).toBe(t.to)
        expect(trackDelayMs(t, 3, 5, true)).toBe(0)
      }),
      params,
    )
  })

  it('编译：anime 的时长、缓动、逐项延迟与描述一致；GSAP 换成秒、起点在 startAt、错峰函数给同样的延迟', () => {
    fc.assert(
      fc.property(track, fc.integer({ min: 1, max: 12 }), (t, n) => {
        const a = compileAnime(t)
        const g = compileGsap(t)
        expect(a.duration).toBe(durationOf(t))
        expect(g.duration).toBeCloseTo(durationOf(t) / 1000, 12)
        const list = Array.from({ length: n })
        for (let i = 0; i < n; i++) {
          expect(a.delay(null, i, n)).toBeCloseTo(handDelay(t, i, n), 9)
          expect(g.stagger(i, null, list)).toBeCloseTo(handDelay(t, i, n) / 1000, 12)
        }
        for (const u of [0.1, 0.5, 0.9]) expect(a.ease(u)).toBe(g.ease(u))
        const name = t.property === 'rotate' ? 'rotation' : t.property
        expect(g.startAt).toEqual({ [name]: t.from })
        expect(g[name]).toBe(t.to)
      }),
      params,
    )
  })

  it('整段时长 = 最后一项起步 + 本轨时长，取各轨最大', () => {
    fc.assert(
      fc.property(
        fc.array(track, { minLength: 1, maxLength: 4 }),
        fc.array(fc.integer({ min: 1, max: 12 }), { minLength: 4, maxLength: 4 }),
        (tracks, counts) => {
          const desc: MotionDescription = {
            version: 1,
            name: 't',
            trigger: { kind: 'mount' },
            tracks,
          }
          const want = Math.max(...tracks.map((t, i) => handDelay(t, counts[i]! - 1, counts[i]!) + durationOf(t)))
          expect(descriptionDurationMs(desc, counts)).toBeCloseTo(want, 9)
        },
      ),
      params,
    )
  })

  it('格式检查能红：曲线不是令牌名、属性不认、关键帧不是有限数都抛错', () => {
    const ok: MotionDescription = {
      version: 1,
      name: 'x',
      trigger: { kind: 'mount' },
      tracks: [{ target: 'a', property: 'opacity', from: 0, to: 1, curve: 'snappy' }],
    }
    expect(() => validateDescription(ok)).not.toThrow()
    const bad = (patch: Partial<MotionTrack>) =>
      ({ ...ok, tracks: [{ ...ok.tracks[0]!, ...patch }] }) as MotionDescription
    expect(() => validateDescription(bad({ curve: 'easeOut' as CurveName }))).toThrow(/令牌名/)
    expect(() => validateDescription(bad({ property: 'left' as MotionTrack['property'] }))).toThrow(/属性/)
    expect(() => validateDescription(bad({ to: Number.NaN }))).toThrow(/有限数/)
    expect(() => validateDescription(bad({ delay: -1 }))).toThrow(/非负/)
  })
})

function fakeSource() {
  let t = 1000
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
    frame: (ms = FRAME_MS) => {
      t += ms
      const cbs = [...pending.values()]
      pending.clear()
      for (const cb of cbs) cb(t)
    },
  }
}

describe('按帧订阅（#417）：定格不动、单步按步长走、各订阅者各算各的', () => {
  it('manual 下 elapsed = 订上之后 step 的总和，dt 不钳；不 step 就不回调', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 1, max: 2000 }), { maxLength: 30 }), (steps) => {
        const clock = createClock(fakeSource().source)
        clock.manual()
        clock.step(500)
        const seen: [number, number][] = []
        const off = subscribeFrames((e, dt) => seen.push([e, dt]), { clock })
        expect(seen).toEqual([])
        let sum = 0
        for (const s of steps) {
          clock.step(s)
          sum += s
          expect(seen.at(-1)).toEqual([sum, s])
        }
        off()
        clock.step(16)
        expect(seen.length).toBe(steps.length)
      }),
      params,
    )
  })

  it('raf 下 dt 钳到 maxStepMs，两个先后订上的订阅者 elapsed 各从自己订上时算', () => {
    const f = fakeSource()
    const clock = createClock(f.source)
    const a: number[] = []
    const b: number[] = []
    const offA = subscribeFrames((e) => a.push(e), { clock, maxStepMs: 50 })
    f.frame(16)
    f.frame(500)
    const offB = subscribeFrames((e) => b.push(e), { clock, maxStepMs: 50 })
    f.frame(16)
    expect(a).toEqual([16, 66, 82])
    expect(b).toEqual([16])
    offA()
    offB()
  })
})
