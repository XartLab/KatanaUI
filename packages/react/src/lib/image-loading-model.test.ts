// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  coverRadius,
  DOT_MIN_R,
  dotAlpha,
  dotRadius,
  fbm,
  focusAmount,
  halftoneRadius,
  HALFTONE_TOUCH,
  LOADING_PATTERNS,
  loopPeriod,
  loopRate,
  PATTERN_SETTINGS,
  patternValue,
  vignette,
  zoomScale,
  type Field,
} from './image-loading-model.ts'

const fieldArb = fc
  .record({
    width: fc.integer({ min: 24, max: 900 }),
    height: fc.integer({ min: 24, max: 700 }),
    pitch: fc.integer({ min: 8, max: 36 }),
    scale: fc.integer({ min: 80, max: 360 }),
    period: fc.integer({ min: 2, max: 40 }),
  })
  .map((f) => f as Field)
const pointArb = fieldArb.chain((f) =>
  fc.record({
    f: fc.constant(f),
    x: fc.double({ min: 0, max: f.width, noNaN: true }),
    y: fc.double({ min: 0, max: f.height, noNaN: true }),
    t: fc.double({ min: 0, max: 60, noNaN: true }),
  }),
)
const kindArb = fc.constantFrom(...LOADING_PATTERNS)

describe('ImageLoading 呼吸图案', () => {
  it('九种都在，默认值照 024', () => {
    expect(LOADING_PATTERNS).toHaveLength(9)
    expect(PATTERN_SETTINGS.fbm).toMatchObject({ revealMs: 1600, zoom: 0.08, pitch: 20, scale: 180 })
    expect(PATTERN_SETTINGS.snow).toMatchObject({ pitch: 15, dotSize: 0.14, revealMs: 1800 })
    expect(PATTERN_SETTINGS.warp).toMatchObject({ scale: 220, breathing: 1.2 })
  })

  it('亮度在 [0, 1]', () => {
    fc.assert(
      fc.property(kindArb, pointArb, (kind, { f, x, y, t }) => {
        const v = patternValue(kind, x, y, t, f)
        expect(Number.isFinite(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }),
      { numRuns: 400 },
    )
  })

  it('对时间以设定的周期为周期：v(t + period) = v(t)', () => {
    fc.assert(
      fc.property(kindArb, pointArb, (kind, { f, x, y, t }) => {
        expect(patternValue(kind, x, y, t + f.period, f)).toBeCloseTo(patternValue(kind, x, y, t, f), 6)
      }),
      { numRuns: 400 },
    )
  })

  it('扫带绕回的那一刻连续：落在绕回点上的 t 与 t + period 一样亮（#431 的反例）', () => {
    const f: Field = { width: 707, height: 25, pitch: 9, scale: 94, period: 15 }
    // 59.99999999999999 / 3 还差一点到 20，加上 15 后舍入成 75 / 3 = 25 整：一边在扫带绕回前，一边在绕回后
    for (const [x, y] of [
      [0, 0],
      [707, 25],
      [353, 12],
    ] as const) {
      const t = 59.99999999999999
      expect(patternValue('band', x, y, t + f.period, f)).toBeCloseTo(patternValue('band', x, y, t, f), 6)
    }
  })

  it('整片点阵扫一个周期：不出 [0, 1]，而且会变', () => {
    for (const kind of LOADING_PATTERNS) {
      const f: Field = { width: 320, height: 200, pitch: 20, scale: 180, period: 20 }
      const seen = new Set<number>()
      for (let t = 0; t < 20; t += 0.5)
        for (let x = 10; x < 320; x += 20)
          for (let y = 10; y < 200; y += 20) {
            const v = patternValue(kind, x, y, t, f)
            expect(v, kind).toBeGreaterThanOrEqual(0)
            expect(v, kind).toBeLessThanOrEqual(1)
            seen.add(Math.round(v * 100))
          }
      expect(seen.size, kind).toBeGreaterThan(3)
    }
  })

  it('fBm 在 [0, 1)，取整后的角频率与周期都让 period 是整圈', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.double({ min: 0, max: 60, noNaN: true }),
        fc.integer({ min: 1, max: 60 }),
        fc.double({ min: 0.05, max: 6, noNaN: true }),
        (u, v, t, period, w) => {
          const n = fbm(u, v, t, period)
          expect(n).toBeGreaterThanOrEqual(0)
          expect(n).toBeLessThan(1)
          const turns = (loopRate(w, period) * period) / (2 * Math.PI)
          expect(Math.abs(turns - Math.round(turns))).toBeLessThan(1e-9)
          const beats = period / loopPeriod(w, period)
          expect(Math.abs(beats - Math.round(beats))).toBeLessThan(1e-9)
        },
      ),
    )
  })

  it('点的半径与不透明度随亮度单调，范围照 024；暗角在 [0.45, 1]', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.integer({ min: 8, max: 36 }),
        fc.double({ min: 0.05, max: 0.3, noNaN: true }),
        fc.double({ min: 0, max: 400, noNaN: true }),
        (a, b, pitch, size, d) => {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          expect(dotRadius(hi, pitch, size)).toBeGreaterThanOrEqual(dotRadius(lo, pitch, size))
          expect(dotAlpha(hi)).toBeGreaterThanOrEqual(dotAlpha(lo))
          expect(dotRadius(0, pitch, size)).toBe(DOT_MIN_R)
          expect(dotRadius(1, pitch, size)).toBeCloseTo(Math.max(DOT_MIN_R, size * pitch), 9)
          expect(dotAlpha(0)).toBeCloseTo(0.1, 12)
          expect(vignette(d)).toBeGreaterThanOrEqual(0.45)
          expect(vignette(d)).toBeLessThanOrEqual(1)
        },
      ),
    )
  })
})

describe('ImageLoading 半调显影', () => {
  const args = fc.record({
    lum: fc.double({ min: 0, max: 1, noNaN: true }),
    pitch: fc.integer({ min: 4, max: 40 }),
    start: fc.double({ min: 0, max: 12, noNaN: true }),
    order: fc.constantFrom('dark-first' as const, 'bright-first' as const),
  })
  it('半径随进度单调不减', () => {
    fc.assert(
      fc.property(
        args,
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        ({ lum, pitch, start, order }, a, b) => {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          expect(halftoneRadius(hi, lum, pitch, start, order)).toBeGreaterThanOrEqual(
            halftoneRadius(lo, lum, pitch, start, order) - 1e-9,
          )
        },
      ),
    )
  })

  it('一半时全部相切（半个点距），完成时铺满整格（半对角线），起点接着等待时的点', () => {
    fc.assert(
      fc.property(args, ({ lum, pitch, start, order }) => {
        expect(halftoneRadius(HALFTONE_TOUCH, lum, pitch, start, order)).toBeCloseTo(pitch / 2, 9)
        const full = halftoneRadius(1, lum, pitch, start, order)
        expect(full).toBeCloseTo(coverRadius(pitch), 9)
        // 格里最远的点（角）到中心的距离不超过半径：铺满。
        expect(Math.hypot(pitch / 2, pitch / 2)).toBeLessThanOrEqual(full + 1e-9)
        expect(halftoneRadius(0, lum, pitch, start, order)).toBeCloseTo(Math.min(start, pitch / 2), 9)
      }),
    )
  })

  it('对焦与放大：对焦单调升、前一半不出图；放大从 1 + zoom 降到 1', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 0.3, noNaN: true }),
        (a, b, zoom) => {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          expect(focusAmount(hi)).toBeGreaterThanOrEqual(focusAmount(lo))
          expect(zoomScale(hi, zoom)).toBeLessThanOrEqual(zoomScale(lo, zoom))
          if (lo <= HALFTONE_TOUCH) expect(focusAmount(lo)).toBe(0)
        },
      ),
    )
    expect(focusAmount(1)).toBe(1)
    expect(zoomScale(0, 0.1)).toBeCloseTo(1.1, 12)
    expect(zoomScale(1, 0.1)).toBe(1)
  })
})
