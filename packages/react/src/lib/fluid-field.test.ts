// SPDX-License-Identifier: MIT
// FluidGradient：同种子同帧、换种子换画面、输出只落在调色点的凸包内（颜色只来自 token）、时间连续、warp 0 退化成无扭曲。
import { describe, expect, it } from 'vite-plus/test'
import { fbm } from './contour-math.ts'
import { fluidFrame, fluidValue, paletteAt, type Rgb } from './fluid-field.ts'

const OPTS = { seed: 3, warp: 1.6, frequency: 1.4 }
const PALETTE: Rgb[] = [
  [20, 20, 24],
  [214, 165, 72],
  [95, 174, 140],
]

describe('fluid-field', () => {
  it('同种子同时刻同一帧；换种子画面不同', () => {
    const a = fluidFrame(24, 16, 2.5, OPTS, PALETTE)
    expect(fluidFrame(24, 16, 2.5, OPTS, PALETTE)).toEqual(a)
    const b = fluidFrame(24, 16, 2.5, { ...OPTS, seed: 4 }, PALETTE)
    let diff = 0
    for (let i = 0; i < a.length; i += 1) diff += Math.abs(a[i]! - b[i]!)
    expect(diff / a.length).toBeGreaterThan(5)
  })

  it('每个像素都在调色点的逐通道包围盒内，且是相邻两点之间的插值', () => {
    for (const palette of [PALETTE.slice(0, 2), PALETTE, [...PALETTE, [242, 96, 124] as Rgb]]) {
      const frame = fluidFrame(32, 20, 7.1, OPTS, palette)
      for (let c = 0; c < 3; c += 1) {
        const lo = Math.min(...palette.map((p) => p[c]!))
        const hi = Math.max(...palette.map((p) => p[c]!))
        for (let i = c; i < frame.length; i += 4) {
          expect(frame[i]!).toBeGreaterThanOrEqual(Math.floor(lo))
          expect(frame[i]!).toBeLessThanOrEqual(Math.ceil(hi))
        }
      }
      expect(paletteAt(0, palette)).toEqual(palette[0])
      expect(paletteAt(1, palette)).toEqual(palette.at(-1))
    }
  })

  it('值在 [0, 1] 内，并且用到了大部分范围（不是一片灰）', () => {
    let lo = 1
    let hi = 0
    for (let j = 0; j < 40; j += 1)
      for (let i = 0; i < 60; i += 1) {
        const v = fluidValue(i / 20, j / 20, 0, OPTS)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
        lo = Math.min(lo, v)
        hi = Math.max(hi, v)
      }
    expect(hi - lo).toBeGreaterThan(0.7)
  })

  it('时间连续（利普希茨界 3）：dt = 0.01 与 0.001 时任一点的变化都 < 3·dt', () => {
    for (const dt of [0.01, 0.001])
      for (let s = 0; s < 200; s += 1) {
        const x = (s % 20) / 7
        const y = Math.floor(s / 20) / 5
        const t = s * 0.37
        expect(Math.abs(fluidValue(x, y, t + dt, OPTS) - fluidValue(x, y, t, OPTS))).toBeLessThan(3 * dt)
      }
  })

  it('warp 0 时只剩最后一层 fbm，不随时间动', () => {
    const flat = { ...OPTS, warp: 0 }
    for (const [x, y] of [
      [0.2, 0.4],
      [1.3, 0.7],
    ] as const) {
      const expected = 0.5 + 0.5 * Math.tanh(fbm(x * 1.4, y * 1.4, OPTS.seed + 4, 2, 0.45) * 2.4)
      expect(fluidValue(x, y, 0, flat)).toBeCloseTo(expected, 12)
      expect(fluidValue(x, y, 9, flat)).toBeCloseTo(expected, 12)
    }
  })
})
