// SPDX-License-Identifier: MIT
// HUD 套件模型的性质测试（#373）：fast-check 生成输入，直接跑 hud-model.ts 的真实函数。
// 视差三条：位移不超过上限、与深度成比例、离开后收回到 0（收回用 motion 自己的弹簧生成器，配 HudStage 用的同一条 unit(settle)）。
// 另有引线与底座环的几条。用例数默认每条 300，FC_RUNS 覆盖；失败时 fast-check 打印 seed 与 path，FC_SEED 复现。
import fc from 'fast-check'
import { spring } from 'motion'
import { describe, expect, it } from 'vite-plus/test'
import { settle } from '../../lib/motion.ts'
import { unit } from '../../lib/spring.ts'
import {
  calloutGeometry,
  calloutTextWidth,
  flatProjection,
  HUD_CALLOUT,
  HUD_RINGS,
  HUD_SHIFT_PX,
  hudDepth,
  hudOffset,
  pointerIn,
  ringsGeometry,
} from './hud-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

/** 指针：范围内为主，夹杂越界与坏值。 */
const axisArb = fc.oneof(
  { weight: 6, arbitrary: fc.double({ min: -0.5, max: 0.5, noNaN: true }) },
  { weight: 1, arbitrary: fc.double({ min: -50, max: 50, noNaN: true }) },
  { weight: 1, arbitrary: fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY) },
)
const pointerArb = fc.record({ x: axisArb, y: axisArb })
/** 深度：0–1 为主，夹杂越界与坏值（应被夹进 [0, 1]、坏值当 0）。 */
const depthArb = fc.oneof(
  { weight: 6, arbitrary: fc.double({ min: 0, max: 1, noNaN: true }) },
  { weight: 1, arbitrary: fc.double({ min: -5, max: 5, noNaN: true }) },
  { weight: 1, arbitrary: fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY) },
)
const shiftArb = fc.oneof(fc.constant(HUD_SHIFT_PX), fc.double({ min: 0, max: 200, noNaN: true }))
const EPS = 1e-9

describe('视差 1：位移不超过上限', () => {
  it('任意指针、深度、上限：|位移| ≤ 深度 × 上限，而且是有限数', () => {
    fc.assert(
      fc.property(depthArb, pointerArb, shiftArb, (depth, pointer, shift) => {
        const o = hudOffset(depth, pointer, shift)
        const cap = hudDepth(depth) * shift
        expect(Number.isFinite(o.x) && Number.isFinite(o.y)).toBe(true)
        expect(Math.abs(o.x)).toBeLessThanOrEqual(cap + EPS)
        expect(Math.abs(o.y)).toBeLessThanOrEqual(cap + EPS)
      }),
      params,
    )
  })
  it('方向与指针相反：指针在右（下），层往左（上）', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 1, noNaN: true }),
        fc.double({ min: 0.001, max: 0.5, noNaN: true }),
        (depth, p) => {
          const o = hudOffset(depth, { x: p, y: p })
          expect(o.x).toBeLessThan(0)
          expect(o.y).toBeLessThan(0)
          const back = hudOffset(depth, { x: -p, y: -p })
          expect(back.x).toBeGreaterThan(0)
          expect(back.y).toBeGreaterThan(0)
        },
      ),
      params,
    )
  })
})

describe('视差 2：位移和深度成比例', () => {
  it('同一指针下：位移 = 深度 × 深度 1 的位移（线性），深度越大位移越大（不减）', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        pointerArb,
        (a, b, pointer) => {
          const one = hudOffset(1, pointer)
          for (const d of [a, b]) {
            const o = hudOffset(d, pointer)
            expect(o.x).toBeCloseTo(d * one.x, 9)
            expect(o.y).toBeCloseTo(d * one.y, 9)
          }
          const [lo, hi] = a <= b ? [a, b] : [b, a]
          expect(Math.abs(hudOffset(lo, pointer).x)).toBeLessThanOrEqual(Math.abs(hudOffset(hi, pointer).x) + EPS)
          expect(Math.abs(hudOffset(lo, pointer).y)).toBeLessThanOrEqual(Math.abs(hudOffset(hi, pointer).y) + EPS)
        },
      ),
      params,
    )
  })
  it('深度 0 的层不动；指针在正中时任何层都不动（是 +0，不是 -0）', () => {
    fc.assert(
      fc.property(pointerArb, depthArb, (pointer, depth) => {
        expect(hudOffset(0, pointer)).toEqual({ x: 0, y: 0 })
        const c = hudOffset(depth, { x: 0, y: 0 })
        expect(Object.is(c.x, 0) && Object.is(c.y, 0)).toBe(true)
      }),
      params,
    )
  })
})

describe('视差 3：离开后收回到 0', () => {
  it('指针离开（null）：任意深度、任意上限的位移都是 0', () => {
    fc.assert(
      fc.property(depthArb, shiftArb, (depth, shift) => {
        expect(hudOffset(depth, null, shift)).toEqual({ x: 0, y: 0 })
      }),
      params,
    )
  })
  it('HudStage 用的 settle 弹簧：从上限内任意偏移、任意初速出发，收回 0，途中位移不越过上限', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -0.5, max: 0.5, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        depthArb,
        (from, velocity, depth) => {
          const gen = spring({ keyframes: [from, 0], velocity, ...unit(settle) })
          let state = gen.next(0)
          for (let t = 0; t <= 5000 && !state.done; t += 16) {
            state = gen.next(t)
            const o = hudOffset(depth, { x: state.value, y: 0 })
            expect(Math.abs(o.x)).toBeLessThanOrEqual(hudDepth(depth) * HUD_SHIFT_PX + EPS)
          }
          expect(state.done, '5 秒内停下').toBe(true)
          expect(Math.abs(hudOffset(depth, { x: state.value, y: 0 }).x)).toBeLessThan(0.5)
        },
      ),
      params,
    )
  })
})

describe('指针归一化', () => {
  it('任意事件坐标、任意矩形：结果在 [-0.5, 0.5]，没有面积的矩形是正中', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e5, max: 1e5, noNaN: true }),
        fc.double({ min: -1e5, max: 1e5, noNaN: true }),
        fc.record({
          left: fc.double({ min: -1e4, max: 1e4, noNaN: true }),
          top: fc.double({ min: -1e4, max: 1e4, noNaN: true }),
          width: fc.double({ min: -10, max: 4000, noNaN: true }),
          height: fc.double({ min: -10, max: 4000, noNaN: true }),
        }),
        (cx, cy, rect) => {
          const p = pointerIn(cx, cy, rect)
          for (const v of [p.x, p.y]) {
            expect(v).toBeGreaterThanOrEqual(-0.5)
            expect(v).toBeLessThanOrEqual(0.5)
          }
          if (!(rect.width > 0 && rect.height > 0)) expect(p).toEqual({ x: 0, y: 0 })
        },
      ),
      params,
    )
  })
})

/** 标签的字：拉丁、数字为主，夹杂中文与全角标点（*ST 名、「（退市整理期）」）。 */
const NARROW_CHARS = Array.from('LAST 0.123456789·*ST')
const WIDE_CHARS = Array.from('长江三峡能源（退市整理期）')
const charsArb = fc.array(fc.oneof(fc.constantFrom(...NARROW_CHARS), fc.constantFrom(...WIDE_CHARS)), { maxLength: 40 })
const labelArb = charsArb.map((cs) => cs.join(''))

describe('引线', () => {
  it('字放得下就往右、放不下就往左；往右时字的估宽不伸出宿主右边，往左时字的左端不伸出左边', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 2000 }),
        fc.integer({ min: 0, max: 1200 }),
        labelArb,
        fc.integer({ min: 100, max: 2400 }),
        (x, y, text, width) => {
          const g = calloutGeometry({ x, y }, text, width)
          const tw = calloutTextWidth(text)
          if (g.dir === 1) {
            expect(x + HUD_CALLOUT.gap + tw).toBeLessThanOrEqual(width)
            expect(g.text.anchor).toBe('start')
            expect(g.text.x).toBe(x + HUD_CALLOUT.gap)
          } else {
            expect(x + HUD_CALLOUT.gap + tw).toBeGreaterThan(width)
            expect(g.text.anchor).toBe('end')
            expect(g.text.x - tw, '右对齐的字左端 ≥ 0').toBeGreaterThanOrEqual(0)
          }
          // 字落在横线上方 gap 处；引线从锚点出。
          expect(g.text.y).toBe(y - HUD_CALLOUT.gap)
          expect(g.d.startsWith(`M${x},${y} `)).toBe(true)
        },
      ),
      params,
    )
  })
  it('半角 8.4、全角 13.2 估宽；legacy（HoloDepth 原排法）每字一律 charPx、往左翻不夹左边', () => {
    fc.assert(
      fc.property(charsArb, fc.integer({ min: 0, max: 400 }), (chars, x) => {
        const text = chars.join('')
        const wide = chars.filter((c) => WIDE_CHARS.includes(c)).length
        const narrow = chars.length - wide
        expect(calloutTextWidth(text)).toBeCloseTo(narrow * HUD_CALLOUT.latinPx + wide * HUD_CALLOUT.widePx, 9)
        const g = calloutGeometry({ x, y: 100 }, text, 0, true)
        expect(g.dir).toBe(-1)
        expect(g.text.x).toBe(x - HUD_CALLOUT.gap)
      }),
      params,
    )
  })
})

describe('底座环', () => {
  it('平面投影：每道环的点都在以圆心为中心、半径 × 单位 × 压扁的椭圆上（一位小数的误差内）', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.05, max: 1, noNaN: true }),
        fc.double({ min: 1, max: 40, noNaN: true }),
        (tilt, k) => {
          const cx = 200
          const cy = 100
          const g = ringsGeometry(flatProjection(cx, cy, k, tilt), { ...HUD_RINGS, stretch: 1 })
          expect(g.rings).toHaveLength(HUD_RINGS.rings.length)
          g.rings.forEach((ring, i) => {
            const r = HUD_RINGS.rings[i]!.radius * k
            const points = ring.d
              .slice(1)
              .split('L')
              .map((p) => p.split(',').map(Number) as [number, number])
            expect(points).toHaveLength(91)
            for (const [px, py] of points) {
              const ex = (px - cx) / r
              const ey = (py - cy) / (r * tilt)
              // 坐标取一位小数：误差最多 0.05px，换成单位圆上的距离。
              expect(Math.abs(Math.hypot(ex, ey) - 1)).toBeLessThan(0.06 / (r * tilt) + 0.06 / r + 1e-6)
            }
            expect(ring.opacity).toBe(HUD_RINGS.rings[i]!.opacity)
          })
          // 刻度：360 / 6 = 60 根，每根两点。
          expect(g.ticks.split('M').filter(Boolean)).toHaveLength(360 / HUD_RINGS.tickStep)
        },
      ),
      { ...params, numRuns: Math.min(RUNS, 60) },
    )
  })
})
