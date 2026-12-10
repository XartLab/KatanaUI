// SPDX-License-Identifier: MIT
// HoloDepth 模型的性质测试（#371）：fast-check 生成输入，直接跑 holo-depth-model.ts 的真实函数；收回用的是 motion 自己的弹簧生成器，配组件用的同一条 unit(settle)。
// 用例数默认每条 300，FC_RUNS 覆盖；失败时 fast-check 打印 seed 与 path，FC_SEED 复现。
import fc from 'fast-check'
import { spring } from 'motion'
import { describe, expect, it } from 'vite-plus/test'
import { settle } from '../../lib/motion.ts'
import { unit } from '../../lib/spring.ts'
import {
  BASE_CAMERA,
  BOOK_HALF_WIDTH,
  BOOK_HEIGHT,
  bookTotals,
  buildScene,
  cumulative,
  HUD_DEPTHS,
  HUD_SHIFT_PX,
  hudOffset,
  PARALLAX_LIMIT,
  parallaxCamera,
  pointerIn,
  prepareBook,
  project,
  TIME_DEPTH,
  type HoloDepthSnapshot,
} from './holo-depth-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

/** 挂单量：正常数，夹杂 0、负数、NaN、±Infinity。 */
const sizeArb = fc.oneof(
  { weight: 8, arbitrary: fc.double({ min: 0, max: 1e9, noNaN: true }) },
  {
    weight: 1,
    arbitrary: fc.constantFrom(0, -1, -1e6, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY),
  },
)
const sizesArb = fc.array(sizeArb, { maxLength: 60 })
/** 指针：范围内为主，夹杂越界与坏值。 */
const axisArb = fc.oneof(
  { weight: 6, arbitrary: fc.double({ min: -0.5, max: 0.5, noNaN: true }) },
  { weight: 1, arbitrary: fc.double({ min: -50, max: 50, noNaN: true }) },
  { weight: 1, arbitrary: fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY) },
)
const pointerArb = fc.record({ x: axisArb, y: axisArb })
/** 相机参数范围：视差上限之内的任意 yaw、pitch。 */
const cameraArb = fc.record({
  yaw: fc.double({ min: BASE_CAMERA.yaw - PARALLAX_LIMIT.yaw, max: BASE_CAMERA.yaw + PARALLAX_LIMIT.yaw, noNaN: true }),
  pitch: fc.double({
    min: BASE_CAMERA.pitch - PARALLAX_LIMIT.pitch,
    max: BASE_CAMERA.pitch + PARALLAX_LIMIT.pitch,
    noNaN: true,
  }),
})
const viewportArb = fc.record({
  width: fc.integer({ min: 120, max: 3840 }),
  height: fc.integer({ min: 80, max: 2160 }),
})
const snapshotArb: fc.Arbitrary<HoloDepthSnapshot> = fc.record({
  mid: fc.oneof(
    { weight: 8, arbitrary: fc.double({ min: -1e6, max: 1e6, noNaN: true }) },
    { weight: 1, arbitrary: fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY) },
  ),
  bid: sizesArb,
  ask: sizesArb,
})

describe('性质 1：累计量单调不减', () => {
  it('任意挂单量（含 0、负数、NaN、Infinity）的逐档累计都不减、不为负、没有 NaN', () => {
    fc.assert(
      fc.property(sizesArb, fc.integer({ min: 0, max: 80 }), (sizes, levels) => {
        const c = cumulative(sizes, levels)
        expect(c).toHaveLength(levels)
        for (let k = 0; k < c.length; k += 1) {
          expect(Number.isNaN(c[k])).toBe(false)
          expect(c[k]).toBeGreaterThanOrEqual(k === 0 ? 0 : c[k - 1]!)
        }
      }),
      params,
    )
  })
})

describe('性质 2：同一时刻档位越远，屏幕 x 越偏（相机参数范围内）', () => {
  it('同一高度、同一时刻：卖侧档位越远 x 越大，买侧越远 x 越小', () => {
    fc.assert(
      fc.property(
        cameraArb,
        viewportArb,
        fc.double({ min: 0, max: BOOK_HEIGHT, noNaN: true }),
        fc.double({ min: -TIME_DEPTH / 2, max: TIME_DEPTH / 2, noNaN: true }),
        fc.integer({ min: 1, max: 50 }),
        (camera, viewport, y, z, levels) => {
          const step = BOOK_HALF_WIDTH / levels
          for (let k = 1; k < levels; k += 1) {
            const near = k * step
            const far = (k + 1) * step
            expect(project(far, y, z, camera, viewport).x).toBeGreaterThan(project(near, y, z, camera, viewport).x)
            expect(project(-far, y, z, camera, viewport).x).toBeLessThan(project(-near, y, z, camera, viewport).x)
          }
        },
      ),
      params,
    )
  })

  it('整幅场景：坐标都是有限数；每条帘线买侧最远一档在卖侧最远一档的左边', () => {
    // 场景里相邻两档的高度可以差很多（累计量从 0 跳到最高），透视下高处的点会往消失点收一点，所以逐档单调只在同一高度上成立（上一条）；
    // 整条帘线只要求两端不交叉。
    fc.assert(
      fc.property(
        fc.array(snapshotArb, { minLength: 2, maxLength: 30 }),
        fc.integer({ min: 1, max: 20 }),
        cameraArb,
        viewportArb,
        (snapshots, levels, camera, viewport) => {
          const book = prepareBook(snapshots, levels)
          const scene = buildScene(book, [], camera, viewport)
          if (book.empty) {
            expect(scene).toBeNull()
            return
          }
          expect(JSON.stringify(scene)).not.toMatch(/NaN|Infinity/)
          for (const curtain of scene!.curtains) {
            const xs = curtain.d
              .slice(1)
              .split('L')
              .map((p) => Number(p.split(',')[0]))
            expect(xs[0]!).toBeLessThan(xs.at(-1)!)
          }
        },
      ),
      params,
    )
  })
})

describe('性质 3：视差位移不超过上限', () => {
  it('任意指针（含越界与坏值）：相机偏离 BASE_CAMERA 不超过 PARALLAX_LIMIT', () => {
    fc.assert(
      fc.property(pointerArb, (pointer) => {
        const c = parallaxCamera(pointer)
        expect(Math.abs(c.yaw - BASE_CAMERA.yaw)).toBeLessThanOrEqual(PARALLAX_LIMIT.yaw + 1e-12)
        expect(Math.abs(c.pitch - BASE_CAMERA.pitch)).toBeLessThanOrEqual(PARALLAX_LIMIT.pitch + 1e-12)
      }),
      params,
    )
  })

  it('任意指针、任意深度：HUD 位移 ≤ 深度 × HUD_SHIFT_PX，方向与指针相反，深度越大位移越大', () => {
    fc.assert(
      fc.property(pointerArb, (pointer) => {
        const offsets = [HUD_DEPTHS.far, HUD_DEPTHS.mid, HUD_DEPTHS.near].map((d) => ({ d, o: hudOffset(d, pointer) }))
        for (const { d, o } of offsets) {
          expect(Math.abs(o.x)).toBeLessThanOrEqual(d * HUD_SHIFT_PX + 1e-9)
          expect(Math.abs(o.y)).toBeLessThanOrEqual(d * HUD_SHIFT_PX + 1e-9)
          if (Number.isFinite(pointer.x) && pointer.x !== 0) expect(Math.sign(o.x)).toBe(-Math.sign(pointer.x))
        }
        for (let i = 1; i < offsets.length; i += 1)
          expect(Math.abs(offsets[i]!.o.x)).toBeGreaterThanOrEqual(Math.abs(offsets[i - 1]!.o.x))
      }),
      params,
    )
  })

  it('指针事件换算：任意位置都夹进 ±0.5', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        fc.record({ left: fc.integer({ min: -500, max: 500 }), top: fc.integer({ min: -500, max: 500 }) }),
        fc.integer({ min: 0, max: 2000 }),
        fc.integer({ min: 0, max: 2000 }),
        (cx, cy, at, width, height) => {
          const p = pointerIn(cx, cy, { ...at, width, height })
          expect(Math.abs(p.x)).toBeLessThanOrEqual(0.5)
          expect(Math.abs(p.y)).toBeLessThanOrEqual(0.5)
        },
      ),
      params,
    )
  })
})

describe('性质 4：指针离开后收回到 0', () => {
  it('离开（null）：相机正好是 BASE_CAMERA，每层 HUD 位移正好是 0', () => {
    expect(parallaxCamera(null)).toEqual(BASE_CAMERA)
    for (const d of Object.values(HUD_DEPTHS)) expect(hudOffset(d, null)).toEqual({ x: 0, y: 0 })
  })

  it('组件用的 settle 弹簧：从上限内任意偏移、任意初速出发，收回 0，途中不越过上限', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -0.5, max: 0.5, noNaN: true }),
        fc.double({ min: -2, max: 2, noNaN: true }),
        (from, velocity) => {
          const gen = spring({ keyframes: [from, 0], velocity, ...unit(settle) })
          let state = gen.next(0)
          for (let t = 0; t <= 4000 && !state.done; t += 16) {
            state = gen.next(t)
            // 指针偏移进相机与 HUD 时都过 unitAxis 夹紧，所以弹簧本身略微越界也不会让位移越过上限；这里再看弹簧本身：
            // 只许在 ±0.5 外多走初速带来的一点（settle 接近临界阻尼）。
            expect(Math.abs(state.value)).toBeLessThanOrEqual(0.5 + Math.abs(velocity) * 0.2)
            expect(Math.abs(hudOffset(HUD_DEPTHS.near, { x: state.value, y: 0 }).x)).toBeLessThanOrEqual(HUD_SHIFT_PX)
          }
          expect(state.done).toBe(true)
          expect(Math.abs(state.value)).toBeLessThanOrEqual(0.001)
        },
      ),
      params,
    )
  })
})

describe('性质 5：空、1 个、0 档、NaN 都不崩', () => {
  it('任意输入（含 null、空、单个、坏 mid、坏档位）：prepareBook 给出原因，buildScene 不抛、不出 NaN', () => {
    fc.assert(
      fc.property(
        fc.option(fc.array(snapshotArb, { maxLength: 8 }), { nil: undefined }),
        fc.oneof(fc.integer({ min: -5, max: 60 }), fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY, 0.5)),
        cameraArb,
        viewportArb,
        (snapshots, levels, camera, viewport) => {
          const book = prepareBook(snapshots, levels)
          const usable = (snapshots ?? []).filter((s) => Number.isFinite(s.mid)).length
          if (usable === 0) expect(book.empty).toBe('empty')
          else if (usable === 1) expect(book.empty).toBe('single')
          else if (!(Number.isFinite(levels) && levels >= 1)) expect(book.empty).toBe('no-levels')
          else expect(book.empty).toBeNull()
          const scene = buildScene(book, [{ side: 'ask', level: 6 }], camera, viewport)
          expect(scene === null).toBe(book.empty !== null)
          if (scene) expect(JSON.stringify(scene)).not.toMatch(/NaN|Infinity/)
          const totals = bookTotals(book)
          expect(Number.isNaN(totals.bid) || Number.isNaN(totals.ask)).toBe(false)
        },
      ),
      params,
    )
  })

  it('四个固定的坏例子', () => {
    expect(prepareBook([], 10).empty).toBe('empty')
    expect(prepareBook([{ mid: 1, bid: [1], ask: [1] }], 10).empty).toBe('single')
    const two = [
      { mid: 1, bid: [1], ask: [1] },
      { mid: 2, bid: [2], ask: [2] },
    ]
    expect(prepareBook(two, 0).empty).toBe('no-levels')
    const nan = [
      { mid: Number.NaN, bid: [1], ask: [1] },
      { mid: 2, bid: [Number.NaN], ask: [2] },
    ]
    expect(prepareBook(nan, 3).empty).toBe('single')
    expect(buildScene(prepareBook(nan, 3), [], BASE_CAMERA, { width: 640, height: 360 })).toBeNull()
    expect(buildScene(prepareBook(two, 3), [], BASE_CAMERA, { width: 0, height: 0 })).toBeNull()
  })
})
