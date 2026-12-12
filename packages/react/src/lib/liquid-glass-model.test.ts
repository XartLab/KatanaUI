// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  BEZEL_MAX,
  BEZEL_MIN,
  composite,
  deviation,
  contrastRatio,
  defaultBezel,
  displacementAt,
  displacementMap,
  displacementScale,
  edgeSample,
  encodeShift,
  lensEnabled,
  luminance,
  minTintAlpha,
  refractionShift,
  surfaceHeight,
  type LensOptions,
  type Rgb,
} from './liquid-glass-model.ts'

const lensArb = fc.record({
  w: fc.integer({ min: 32, max: 400 }),
  h: fc.integer({ min: 32, max: 400 }),
  radius: fc.double({ min: 0, max: 200, noNaN: true }),
  n: fc.double({ min: 2, max: 6, noNaN: true }),
  maxShift: fc.double({ min: 1, max: 60, noNaN: true }),
  ior: fc.double({ min: 1.1, max: 2.4, noNaN: true }),
})
const opts = (l: { w: number; h: number; radius: number; n: number; maxShift: number; ior: number }): LensOptions => ({
  radius: l.radius,
  n: l.n,
  bezel: defaultBezel(l.w, l.h),
  maxShift: l.maxShift,
  ior: l.ior,
})
const unit = fc.double({ min: 0, max: 1, noNaN: true })
const rgbArb = fc.tuple(unit, unit, unit) as fc.Arbitrary<Rgb>

describe('液态玻璃：折射位移', () => {
  it('平面中心位移为 0', () => {
    fc.assert(
      fc.property(lensArb, (l) => {
        const v = displacementAt(0, 0, l.w, l.h, opts(l))
        expect(v.x).toBe(0)
        expect(v.y).toBe(0)
      }),
    )
  })

  it('大小随离边距离单调不增，最外沿正好等于 maxShift，过了边宽为 0', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 60, noNaN: true }),
        fc.double({ min: 1, max: 60, noNaN: true }),
        fc.double({ min: 1.05, max: 2.4, noNaN: true }),
        fc.array(fc.double({ min: 0, max: 80, noNaN: true }), { minLength: 2, maxLength: 12 }),
        (bezel, max, ior, ds) => {
          const sorted = ds.toSorted((a, b) => a - b)
          const m = sorted.map((d) => refractionShift(d, bezel, max, ior))
          for (let i = 1; i < m.length; i += 1) expect(m[i]!).toBeLessThanOrEqual(m[i - 1]! + 1e-9)
          expect(refractionShift(0, bezel, max, ior)).toBeCloseTo(max, 9)
          expect(refractionShift(bezel, bezel, max, ior)).toBe(0)
        },
      ),
    )
  })

  it('偏折满足斯涅尔定律：sin α = ior · sin(α − 偏折)，α = atan(斜率)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e3, noNaN: true }),
        fc.double({ min: 1.05, max: 2.4, noNaN: true }),
        (s, ior) => {
          const a = Math.atan(s)
          const dev = deviation(s, ior)
          expect(dev).toBeGreaterThanOrEqual(0)
          expect(Math.sin(a)).toBeCloseTo(ior * Math.sin(a - dev), 9)
        },
      ),
    )
  })

  it('关于中心对称：左右镜像 x 分量反号，上下镜像 y 分量反号', () => {
    fc.assert(
      fc.property(lensArb, unit, unit, (l, u, v) => {
        const px = (u - 0.5) * l.w
        const py = (v - 0.5) * l.h
        const o = opts(l)
        const a = displacementAt(px, py, l.w, l.h, o)
        const mx = displacementAt(-px, py, l.w, l.h, o)
        const my = displacementAt(px, -py, l.w, l.h, o)
        expect(mx.x).toBeCloseTo(-a.x, 9)
        expect(mx.y).toBeCloseTo(a.y, 9)
        expect(my.x).toBeCloseTo(a.x, 9)
        expect(my.y).toBeCloseTo(-a.y, 9)
      }),
    )
  })

  it('任何一点的位移长度都不超过 maxShift，方向朝里（与朝外法线反向）', () => {
    fc.assert(
      fc.property(lensArb, unit, unit, (l, u, v) => {
        const px = (u - 0.5) * l.w
        const py = (v - 0.5) * l.h
        const o = opts(l)
        const d = displacementAt(px, py, l.w, l.h, o)
        expect(Math.hypot(d.x, d.y)).toBeLessThanOrEqual(l.maxShift + 1e-9)
        const e = edgeSample(px, py, l.w, l.h, l.radius, l.n)
        expect(d.x * e.nx + d.y * e.ny).toBeLessThanOrEqual(1e-9)
      }),
    )
  })

  it('位移图：中心像素是 128；每个字节在 1–255；镜像像素的红通道关于 128 对称', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 32, max: 90 }),
        fc.integer({ min: 32, max: 90 }),
        fc.double({ min: 0, max: 40, noNaN: true }),
        (w, h, radius) => {
          const o: LensOptions = { radius, n: 2.4, bezel: defaultBezel(w, h), maxShift: 12 }
          const map = displacementMap(w, h, o)
          expect(map.length).toBe(w * h * 4)
          const at = (i: number, j: number) => (j * w + i) * 4
          const c = at(Math.floor(w / 2), Math.floor(h / 2))
          expect([map[c], map[c + 1]]).toEqual([128, 128])
          for (let j = 0; j < h; j += 3)
            for (let i = 0; i < w; i += 3) {
              expect(map[at(i, j)]! - 128).toBe(128 - map[at(w - 1 - i, j)]!)
              expect(map[at(i, j)]!).toBeGreaterThanOrEqual(1)
            }
        },
      ),
    )
  })

  it('编码：±maxShift 到 1 / 255，scale 让 127 级正好走 maxShift（误差半级）', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 60, noNaN: true }),
        fc.double({ min: -1, max: 1, noNaN: true }),
        (max, f) => {
          const byte = encodeShift(f * max, max)
          expect(byte).toBeGreaterThanOrEqual(1)
          expect(byte).toBeLessThanOrEqual(255)
          const moved = (displacementScale(max) * (byte - 128 + 0.5)) / 255
          expect(Math.abs(moved - f * max)).toBeLessThanOrEqual(max / 127 + 1e-9)
        },
      ),
    )
  })

  it('边宽 = min(44, 短边 / 3.5)、不小于 4；短边小于 32 不折射；高度场从 0 升到 1', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 2000, noNaN: true }),
        fc.double({ min: 1, max: 2000, noNaN: true }),
        (w, h) => {
          const b = defaultBezel(w, h)
          expect(b).toBeGreaterThanOrEqual(BEZEL_MIN)
          expect(b).toBeLessThanOrEqual(BEZEL_MAX)
          expect(lensEnabled(w, h)).toBe(Math.min(w, h) >= 32)
        },
      ),
    )
    expect(surfaceHeight(0)).toBe(0)
    expect(surfaceHeight(1)).toBe(1)
    for (let x = 0.05; x <= 1; x += 0.05) expect(surfaceHeight(x)).toBeGreaterThan(surfaceHeight(x - 0.05))
  })
})

describe('液态玻璃：可读性保底', () => {
  it('着色层达到的 alpha 下，任何背景上的文字对比度都 ≥ 目标', () => {
    fc.assert(
      fc.property(rgbArb, rgbArb, fc.array(rgbArb, { minLength: 1, maxLength: 8 }), (text, tint, backs) => {
        const { alpha, reachable } = minTintAlpha(text, tint, 4.5)
        expect(alpha).toBeGreaterThanOrEqual(0)
        expect(alpha).toBeLessThanOrEqual(1)
        if (!reachable) return
        for (const back of [...backs, [0, 0, 0] as Rgb, [1, 1, 1] as Rgb]) {
          const c = contrastRatio(luminance(text), luminance(composite(tint, alpha, back)))
          expect(c).toBeGreaterThanOrEqual(4.5 - 1e-6)
        }
      }),
    )
  })

  it('是最小值：再淡 0.01，纯黑或纯白背景上就不够了', () => {
    fc.assert(
      fc.property(rgbArb, rgbArb, (text, tint) => {
        const { alpha, reachable } = minTintAlpha(text, tint, 4.5)
        if (!reachable || alpha < 0.01) return
        const lower = alpha - 0.01
        const worst = Math.min(
          ...[[0, 0, 0] as Rgb, [1, 1, 1] as Rgb].map((b) =>
            contrastRatio(luminance(text), luminance(composite(tint, lower, b))),
          ),
        )
        const lt = luminance(text)
        const lo = luminance(composite(tint, lower, [0, 0, 0]))
        const hi = luminance(composite(tint, lower, [1, 1, 1]))
        expect(worst < 4.5 || (lt > lo && lt < hi)).toBe(true)
      }),
    )
  })

  it('目标越高 alpha 越大（单调）', () => {
    fc.assert(
      fc.property(
        rgbArb,
        rgbArb,
        fc.double({ min: 1, max: 7, noNaN: true }),
        fc.double({ min: 0, max: 7, noNaN: true }),
        (t, k, a, d) => {
          const lo = minTintAlpha(t, k, a)
          const hi = minTintAlpha(t, k, Math.min(21, a + d))
          if (lo.reachable && hi.reachable) expect(hi.alpha).toBeGreaterThanOrEqual(lo.alpha - 1e-9)
        },
      ),
    )
  })

  it('白字配近黑的底：要盖到六成以上才过 4.5', () => {
    const { alpha, reachable } = minTintAlpha([0.95, 0.95, 0.95], [0.1, 0.1, 0.11], 4.5)
    expect(reachable).toBe(true)
    expect(alpha).toBeGreaterThan(0.6)
    expect(alpha).toBeLessThan(0.8)
  })
})
