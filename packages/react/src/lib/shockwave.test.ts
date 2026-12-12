// SPDX-License-Identifier: MIT
// ShockwaveRing：能量守恒（网格数值积分 ∫强度 ≈ π·w0²）、半径单调到 maxRadius、厚度与强度单调减、令牌曲线与 CSS 一致、多重环错峰。
import { describe, expect, it } from 'vite-plus/test'
import { hover } from './motion.ts'
import {
  cubicBezier,
  ringEase,
  ringEnergy,
  ringProfile,
  ringRadius,
  shockFrame,
  SHOCK_TAIL,
  tailFade,
} from './shockwave.ts'

/** 在像素网格上数值积分环的强度：中线半径 r、宽 w、强度 I。 */
function integrate(r: number, w: number, intensity: number, step = 0.25): number {
  const outer = r + w / 2
  const inner = Math.max(0, r - w / 2)
  let sum = 0
  for (let x = -outer; x <= outer; x += step)
    for (let y = -outer; y <= outer; y += step) {
      const d = Math.hypot(x + step / 2, y + step / 2)
      if (d >= inner && d < outer) sum += intensity * step * step
    }
  return sum
}

describe('shockwave', () => {
  it('cubicBezier 与已知点一致：线性曲线恒等，hover 端点 0 与 1、单调', () => {
    const linear = cubicBezier(0, 0, 1, 1)
    for (const x of [0.1, 0.37, 0.8]) expect(linear(x)).toBeCloseTo(x, 6)
    let last = -1
    for (let s = 0; s <= 100; s += 1) {
      const y = ringEase(s / 100)
      expect(y).toBeGreaterThanOrEqual(last)
      last = y
    }
    expect(ringEase(0)).toBe(0)
    expect(ringEase(1)).toBe(1)
    expect([...hover.ease]).toEqual([0, 0, 0.58, 1])
  })

  it('半径从 r0 单调增到 maxRadius；厚度与强度随半径单调减', () => {
    const w0 = 18
    let lastR = 0
    let lastW = Infinity
    let lastI = Infinity
    for (let s = 0; s <= 200; s += 1) {
      const r = ringRadius(s / 200, 240, w0 / 2)
      const { thickness, intensity } = ringProfile(r, w0)
      expect(r).toBeGreaterThanOrEqual(lastR)
      expect(thickness).toBeLessThanOrEqual(lastW + 1e-12)
      expect(intensity).toBeLessThanOrEqual(lastI + 1e-12)
      lastR = r
      lastW = thickness
      lastI = intensity
    }
    expect(ringRadius(0, 240, 9)).toBe(9)
    expect(ringRadius(1, 240, 9)).toBe(240)
  })

  it('能量守恒：闭式 2πrwI 恒为 π·w0²，网格积分 ∫强度 在各半径都与它差 < 2%', () => {
    for (const w0 of [8, 18, 32]) {
      const expected = Math.PI * w0 * w0
      for (const t of [0, 0.1, 0.3, 0.6, 1 - SHOCK_TAIL]) {
        const r = ringRadius(t, 200, w0 / 2)
        const { thickness, intensity } = ringProfile(r, w0)
        expect(ringEnergy(r, thickness, intensity)).toBeCloseTo(expected, 8)
        expect(Math.abs(integrate(r, thickness, intensity) / expected - 1)).toBeLessThan(0.02)
      }
    }
  })

  it('shockFrame 守恒段内首环能量不变，尾段淡出到 0', () => {
    const energy = (p: number) => {
      const ring = shockFrame(p, { maxRadius: 200, thickness: 16 })[0]!
      return ringEnergy(ring.radius, ring.thickness, ring.opacity)
    }
    const e0 = energy(0)
    for (const p of [0.05, 0.4, 0.8, 1 - SHOCK_TAIL]) expect(energy(p) / e0).toBeCloseTo(1, 9)
    expect(tailFade(1)).toBe(0)
    expect(shockFrame(1, { maxRadius: 200, thickness: 16 })).toHaveLength(0)
  })

  it('多重环：后面的环晚起步、总在前一环内侧', () => {
    for (let s = 1; s < 100; s += 1) {
      const rings = shockFrame(s / 100, { rings: 3, maxRadius: 200, thickness: 16 })
      for (let i = 1; i < rings.length; i += 1) expect(rings[i]!.radius).toBeLessThan(rings[i - 1]!.radius)
    }
    expect(shockFrame(0.05, { rings: 3, maxRadius: 200, thickness: 16 })).toHaveLength(1)
  })
})
