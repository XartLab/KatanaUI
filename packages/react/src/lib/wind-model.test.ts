// SPDX-License-Identifier: MIT
// 风场草地的性质（#470）：两个旋翼旋向相反、核内有限且中心为 0、远处只剩底风、弯折有界、同种子同布局、整周期回到起点。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  bendOf,
  inStream,
  layoutStrands,
  MAX_BEND,
  MAX_STRANDS,
  rippleHeight,
  FLIGHT,
  flightAt,
  groundEffect,
  rotorHubs,
  wetness,
  rotorPair,
  strandPoint,
  vortexVelocity,
  windAt,
  windGridSize,
  WIND_CELL_PX,
  writeWindGrid,
  WIND_PERIOD_S,
  writeBends,
  type Stream,
  type Vec,
  type Vortex,
  type WindScene,
} from './wind-model.ts'

const PAIR = { span: 120, circulation: 160, core: 40, outflow: 60 }
const STREAM: Stream = { y: 0.6, halfWidth: 18, amplitude: 20, wavelength: 300 }

/** 绕中心一圈的环量 ∮v·dl（数值积分，屏幕坐标 y 向下）。 */
function loop(v: Vortex, radius: number) {
  const n = 720
  let sum = 0
  for (let k = 0; k < n; k += 1) {
    const a = (k / n) * Math.PI * 2
    const p: Vec = [v.center[0] + radius * Math.cos(a), v.center[1] + radius * Math.sin(a)]
    const [vx, vy] = vortexVelocity(v, p)
    sum += (vx * -Math.sin(a) + vy * Math.cos(a)) * radius * ((Math.PI * 2) / n)
  }
  return sum
}

describe('涡旋', () => {
  it('一对旋翼的环量反号、大小相等（反向旋转）', () => {
    fc.assert(
      fc.property(fc.double({ min: FLIGHT.spoolEnd, max: FLIGHT.landStart, noNaN: true }), (t) => {
        const [a, b] = rotorPair(800, 400, t, PAIR)
        const ga = loop(a!, 80)
        const gb = loop(b!, 80)
        expect(Math.sign(ga)).toBe(-Math.sign(gb))
        expect(Math.abs(ga + gb)).toBeLessThan(1e-6 * Math.abs(ga))
      }),
    )
  })

  it('中心速度为 0，核内外速度有界（不超过环量与外流的合成），在核边缘连续', () => {
    const v: Vortex = { center: [0, 0], circulation: 160, core: 40, outflow: 60 }
    expect(vortexVelocity(v, [0, 0])).toEqual([0, 0])
    const bound = Math.hypot(160, 60)
    fc.assert(
      fc.property(
        fc.double({ min: -500, max: 500, noNaN: true }),
        fc.double({ min: -500, max: 500, noNaN: true }),
        (x, y) => {
          const [vx, vy] = vortexVelocity(v, [x, y])
          expect(Number.isFinite(vx) && Number.isFinite(vy)).toBe(true)
          expect(Math.hypot(vx, vy)).toBeLessThanOrEqual(bound + 1e-9)
        },
      ),
    )
    const inside = vortexVelocity(v, [40 - 1e-6, 0])
    const outside = vortexVelocity(v, [40 + 1e-6, 0])
    expect(Math.hypot(inside[0] - outside[0], inside[1] - outside[1])).toBeLessThan(1e-4)
  })

  it('远处只剩底风：离两个涡旋越远，总风速越接近底风', () => {
    const scene: WindScene = {
      width: 800,
      height: 400,
      base: [0, 0],
      vortices: rotorPair(800, 400, 5, PAIR),
      stream: null,
    }
    const near = Math.hypot(...windAt(scene, [400, 900], 5))
    const far = Math.hypot(...windAt(scene, [400, 90_000], 5))
    expect(far).toBeLessThan(near)
    expect(far).toBeLessThan(0.5)
  })
})

describe('草丝', () => {
  it('弯折有界：不超过 MAX_BEND 倍草长，方向跟风；无风不弯', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        fc.double({ min: 1, max: 40, noNaN: true }),
        (wx, wy, length) => {
          const [bx, by] = bendOf([wx, wy], length)
          expect(Math.hypot(bx, by)).toBeLessThanOrEqual(length * MAX_BEND + 1e-9)
          expect(bx * wx + by * wy).toBeGreaterThanOrEqual(0)
        },
      ),
    )
    expect(bendOf([0, 0], 10)).toEqual([0, 0])
  })

  it('根不动，梢 = 根 + 静止向量 + 弯折', () => {
    const strand = { root: [10, 20] as Vec, rest: [1, -12] as Vec, length: 12, shade: 0.5 }
    expect(strandPoint(strand, [5, 3], 0)).toEqual([10, 20])
    expect(strandPoint(strand, [5, 3], 1)).toEqual([16, 11])
  })

  it('同种子同布局；换种子不同；河道里不长；根数不超上限', () => {
    const options = { seed: 7, density: 2, length: 14, facing: 0.2, spread: 0.3 }
    const a = layoutStrands(600, 300, STREAM, options)
    const b = layoutStrands(600, 300, STREAM, options)
    expect(a).toEqual(b)
    expect(layoutStrands(600, 300, STREAM, { ...options, seed: 8 })).not.toEqual(a)
    expect(a.some((s) => inStream(STREAM, 300, s.root))).toBe(false)
    expect(layoutStrands(4000, 4000, null, { ...options, density: 50 }).length).toBeLessThanOrEqual(MAX_STRANDS)
  })
})

describe('时间', () => {
  it('整周期回到起点：弯折与水波在 t 与 t + 周期 相同', () => {
    const strands = layoutStrands(400, 200, STREAM, { seed: 3, density: 1, length: 14, facing: 0, spread: 0.3 })
    const sceneAt = (t: number): WindScene => ({
      width: 400,
      height: 200,
      base: [30, 0],
      vortices: rotorPair(400, 200, t, PAIR),
      stream: STREAM,
    })
    const a = new Float32Array(strands.length * 2)
    const b = new Float32Array(strands.length * 2)
    writeBends(sceneAt(2.5), strands, 2.5, a)
    writeBends(sceneAt(2.5 + WIND_PERIOD_S), strands, 2.5 + WIND_PERIOD_S, b)
    for (let i = 0; i < a.length; i += 1) expect(b[i]).toBeCloseTo(a[i]!, 3)
    const halfway = new Float32Array(strands.length * 2)
    writeBends(sceneAt(2.5 + WIND_PERIOD_S / 2), strands, 2.5 + WIND_PERIOD_S / 2, halfway)
    expect(halfway.some((value, i) => Math.abs(value - a[i]!) > 0.5)).toBe(true)
    // 水波：外扩速度 × 周期 是波长的整数倍，所以也回到起点。
    const p: Vec = [123, 117]
    const h0 = rippleHeight(sceneAt(5), p, 5)
    const h1 = rippleHeight(sceneAt(5 + WIND_PERIOD_S), p, 5 + WIND_PERIOD_S)
    expect(h1).toBeCloseTo(h0, 6)
  })
})

describe('风场网格', () => {
  it('格点上的值就是 windAt；网格覆盖整个画面', () => {
    const scene: WindScene = {
      width: 301,
      height: 157,
      base: [26, 0],
      vortices: rotorPair(301, 157, 3, PAIR),
      stream: STREAM,
    }
    const { columns, rows } = windGridSize(301, 157)
    expect((columns - 1) * WIND_CELL_PX).toBeGreaterThanOrEqual(301)
    expect((rows - 1) * WIND_CELL_PX).toBeGreaterThanOrEqual(157)
    const grid = new Float32Array(columns * rows * 2)
    writeWindGrid(scene, 3, grid)
    fc.assert(
      fc.property(fc.nat(columns - 1), fc.nat(rows - 1), (i, j) => {
        const [vx, vy] = windAt(scene, [i * WIND_CELL_PX, j * WIND_CELL_PX], 3)
        const k = (j * columns + i) * 2
        expect(grid[k]).toBeCloseTo(vx, 3)
        expect(grid[k + 1]).toBeCloseTo(vy, 3)
      }),
    )
  })
})

describe('飞行', () => {
  const t = fc.double({ min: 0, max: WIND_PERIOD_S, noNaN: true })

  it('整周期回到起点：位置、航向、高度、转速、前倾、拆层都相同', () => {
    fc.assert(
      fc.property(t, (time) => {
        const a = flightAt(800, 400, time)
        const b = flightAt(800, 400, time + WIND_PERIOD_S)
        for (const key of ['altitude', 'strength', 'tilt', 'explode'] as const) expect(b[key]).toBeCloseTo(a[key], 9)
        expect(b.mid[0]).toBeCloseTo(a.mid[0], 6)
        expect(b.heading[1]).toBeCloseTo(a.heading[1], 6)
      }),
    )
    // 周期首尾接得上：15.999 与 0 几乎一样。
    const end = flightAt(800, 400, WIND_PERIOD_S - 1e-4)
    const start = flightAt(800, 400, 0)
    expect(Math.abs(end.strength - start.strength) + Math.abs(end.altitude - start.altitude)).toBeLessThan(1e-3)
  })

  it('时间线：0 秒在地面不转；起转后先在地面吹；巡航在空中；拆层只在悬停里', () => {
    const f0 = flightAt(800, 400, 0)
    expect(f0.strength).toBe(0)
    expect(f0.altitude).toBe(0)
    const spool = flightAt(800, 400, FLIGHT.spoolEnd)
    expect(spool.strength).toBeCloseTo(1, 9)
    expect(spool.altitude).toBe(0)
    expect(flightAt(800, 400, (FLIGHT.climbEnd + FLIGHT.pathEnd) / 2).altitude).toBeCloseTo(1, 9)
    fc.assert(
      fc.property(t, (time) => {
        const f = flightAt(800, 400, time)
        for (const key of ['altitude', 'strength', 'tilt', 'explode'] as const) {
          expect(f[key]).toBeGreaterThanOrEqual(0)
          expect(f[key]).toBeLessThanOrEqual(1)
        }
        if (time < FLIGHT.explodeStart || time > FLIGHT.explodeEnd) expect(f.explode).toBe(0)
        if (f.explode > 0) expect(f.altitude).toBeCloseTo(1, 9)
        expect(Math.hypot(...f.heading)).toBeCloseTo(1, 9)
      }),
    )
    expect(flightAt(800, 400, (FLIGHT.explodeStart + FLIGHT.explodeEnd) / 2).explode).toBeCloseTo(1, 9)
  })

  it('旋翼毂：两毂相距一个间距、中点是航迹点、连线垂直于航向；涡心就在毂上', () => {
    fc.assert(
      fc.property(t, (time) => {
        const flight = flightAt(800, 400, time)
        const [a, b] = rotorHubs(flight, PAIR.span)
        expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeCloseTo(PAIR.span, 6)
        expect((a[0] + b[0]) / 2).toBeCloseTo(flight.mid[0], 6)
        expect((a[0] - b[0]) * flight.heading[0] + (a[1] - b[1]) * flight.heading[1]).toBeCloseTo(0, 6)
        const [va, vb] = rotorPair(800, 400, time, PAIR)
        expect(va!.center).toEqual(a)
        expect(vb!.center).toEqual(b)
      }),
    )
  })

  it('下洗：飞高了、舱前倾了都变弱；不转就没有风眼', () => {
    const base = { mid: [0, 0] as Vec, heading: [1, 0] as Vec, explode: 0 }
    const g = (altitude: number, tilt: number, strength = 1) => groundEffect({ ...base, altitude, tilt, strength })
    expect(g(1, 0)).toBeLessThan(g(0, 0))
    expect(g(0, 1)).toBeLessThan(g(0, 0))
    expect(g(0, 0, 0)).toBe(0)
    const [still] = rotorPair(800, 400, 0, PAIR)
    expect(still!.circulation).toBe(0)
  })

  it('水波只在涡旋到了水上才有：离河道远的涡旋 wetness 为 0，水面高度为 0', () => {
    const far: Vortex = { center: [100, 0], circulation: 200, core: 40, outflow: 60 }
    expect(wetness(far, STREAM, 300)).toBe(0)
    const scene: WindScene = { width: 600, height: 300, base: [0, 0], vortices: [far], stream: STREAM }
    expect(rippleHeight(scene, [100, 180], 3)).toBe(0)
    const on: Vortex = { ...far, center: [150, 0.6 * 300 + 10] }
    expect(wetness(on, STREAM, 300)).toBe(1)
  })
})
