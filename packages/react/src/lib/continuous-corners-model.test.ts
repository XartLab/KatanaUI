// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  clampRadius,
  cornerOffsets,
  cssSuperellipseK,
  DEFAULT_EXPONENT,
  nestedRadius,
  strokeOutline,
  superellipseOutline,
  toPathData,
  type Point,
} from './continuous-corners-model.ts'

const sizeArb = fc.double({ min: 1, max: 800, noNaN: true })
const radiusArb = fc.double({ min: 0, max: 400, noNaN: true })
const nArb = fc.double({ min: 1.2, max: 8, noNaN: true })
const near = (a: Point, b: Point) => Math.abs(a.x - b.x) < 1e-7 && Math.abs(a.y - b.y) < 1e-7
const hasMatch = (pts: readonly Point[], p: Point) => pts.some((q) => near(p, q))

describe('连续圆角：超椭圆路径', () => {
  it('关于竖直与水平两条中轴对称', () => {
    fc.assert(
      fc.property(sizeArb, sizeArb, radiusArb, nArb, (w, h, r, n) => {
        const pts = superellipseOutline(w, h, r, n)
        for (const p of pts) {
          expect(hasMatch(pts, { x: w - p.x, y: p.y })).toBe(true)
          expect(hasMatch(pts, { x: p.x, y: h - p.y })).toBe(true)
        }
      }),
    )
  })

  it('角上的点都满足 |dx/r|^n + |dy/r|^n = 1，且整条轮廓在盒子里', () => {
    fc.assert(
      fc.property(sizeArb, sizeArb, radiusArb, nArb, (w, h, r, n) => {
        const rr = clampRadius(w, h, r)
        for (const o of cornerOffsets(rr, n)) {
          if (rr < 1e-6) continue
          expect(Math.abs(o.x / rr) ** n + Math.abs(o.y / rr) ** n).toBeCloseTo(1, 9)
        }
        for (const p of superellipseOutline(w, h, r, n)) {
          expect(p.x).toBeGreaterThanOrEqual(-1e-9)
          expect(p.y).toBeGreaterThanOrEqual(-1e-9)
          expect(p.x).toBeLessThanOrEqual(w + 1e-9)
          expect(p.y).toBeLessThanOrEqual(h + 1e-9)
        }
      }),
    )
  })

  it('n = 2 退化成圆角矩形：角上的点到角心的距离都是 r，端点切在直边上', () => {
    fc.assert(
      fc.property(sizeArb, sizeArb, radiusArb, (w, h, r) => {
        const rr = clampRadius(w, h, r)
        const arc = cornerOffsets(rr, 2)
        for (const o of arc) expect(Math.hypot(o.x, o.y)).toBeCloseTo(rr, 9)
        expect(arc[0]).toEqual({ x: rr, y: 0 })
        expect(arc.at(-1)).toEqual({ x: 0, y: rr })
      }),
    )
  })

  it('n 越大角越方：45° 处的点离角尖越近；K = log2 n，round 是 1、squircle 是 2', () => {
    fc.assert(
      fc.property(nArb, nArb, (a, b) => {
        const [lo, hi] = a < b ? [a, b] : [b, a]
        const mid = (n: number) => cornerOffsets(10, n, 2)[1]!
        expect(mid(hi).x).toBeGreaterThanOrEqual(mid(lo).x - 1e-12)
      }),
    )
    expect(cssSuperellipseK(2)).toBe(1)
    expect(cssSuperellipseK(4)).toBe(2)
    expect(cssSuperellipseK(DEFAULT_EXPONENT)).toBeCloseTo(1.25, 12)
  })

  it('圆角不超过短边一半；path 字符串闭合', () => {
    fc.assert(
      fc.property(sizeArb, sizeArb, radiusArb, (w, h, r) => {
        const rr = clampRadius(w, h, r)
        expect(rr).toBeLessThanOrEqual(Math.min(w, h) / 2)
        expect(rr).toBeGreaterThanOrEqual(0)
        const d = toPathData(superellipseOutline(w, h, r))
        expect(d.startsWith('M')).toBe(true)
        expect(d.endsWith('Z')).toBe(true)
      }),
    )
  })
})

describe('连续圆角：嵌套 r = max(0, R − p)', () => {
  const lenArb = fc.double({ min: 0, max: 200, noNaN: true })
  it('非负；随 R 单调不减、随 p 单调不增', () => {
    fc.assert(
      fc.property(lenArb, lenArb, lenArb, (R, p, k) => {
        const r = nestedRadius(R, p)
        expect(r).toBeGreaterThanOrEqual(0)
        expect(nestedRadius(R + k, p)).toBeGreaterThanOrEqual(r)
        expect(nestedRadius(R, p + k)).toBeLessThanOrEqual(r)
      }),
    )
  })

  it('R ≥ p 时内外两层的角心重合：p + r = R', () => {
    fc.assert(
      fc.property(lenArb, lenArb, (a, b) => {
        const [p, R] = a < b ? [a, b] : [b, a]
        expect(p + nestedRadius(R, p)).toBeCloseTo(R, 9)
      }),
    )
  })

  it('描边路径缩进半个线宽，整条线落在外轮廓里', () => {
    fc.assert(
      fc.property(sizeArb, sizeArb, radiusArb, nArb, fc.double({ min: 0.5, max: 4, noNaN: true }), (w, h, r, n, sw) => {
        const half = Math.min(sw / 2, w / 2, h / 2)
        for (const p of strokeOutline(w, h, r, n, sw)) {
          expect(p.x).toBeGreaterThanOrEqual(half - 1e-9)
          expect(p.y).toBeGreaterThanOrEqual(half - 1e-9)
          expect(p.x).toBeLessThanOrEqual(w - half + 1e-9)
          expect(p.y).toBeLessThanOrEqual(h - half + 1e-9)
        }
      }),
    )
  })
})
