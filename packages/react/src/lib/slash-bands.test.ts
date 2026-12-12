// SPDX-License-Identifier: MIT
// SlashWipe 的几何：进度 0→1 覆盖面积单调（in 增、out 减），端点 0 与 1，斜边恒为 45°，面积闭式解与数值积分一致。
import { describe, expect, it } from 'vite-plus/test'
import { areaBelow, bandPolygon, bandProgress, slashBands, slashCoverage } from './slash-bands.ts'

const SIZES = [
  [320, 180],
  [180, 320],
  [200, 200],
] as const

describe('slash-bands', () => {
  it('areaBelow 与网格数值积分一致（误差 < 0.5%）', () => {
    for (const [w, h] of SIZES)
      for (const c of [0, 37, 150, w, h, w + h - 10, w + h]) {
        let count = 0
        const n = 400
        for (let i = 0; i < n; i += 1)
          for (let j = 0; j < n; j += 1) if (((i + 0.5) * w) / n + ((j + 0.5) * h) / n <= c) count += 1
        expect(Math.abs(areaBelow(c, w, h) / (w * h) - count / (n * n))).toBeLessThan(0.005)
      }
  })

  for (const count of [1, 3, 7, 16])
    for (const direction of ['right', 'left'] as const)
      it(`${count} 条 ${direction}：in 覆盖从 0 单调增到 1，out 从 1 单调减到 0`, () => {
        for (const [w, h] of SIZES) {
          const cover = (p: number, phase: 'in' | 'out') =>
            slashCoverage(slashBands(p, phase, count, w, h, direction), w, h)
          expect(cover(0, 'in')).toBe(0)
          expect(cover(1, 'in')).toBeCloseTo(1, 12)
          expect(cover(0, 'out')).toBeCloseTo(1, 12)
          expect(cover(1, 'out')).toBe(0)
          let lastIn = -1
          let lastOut = 2
          for (let s = 0; s <= 200; s += 1) {
            const p = s / 200
            const a = cover(p, 'in')
            const b = cover(p, 'out')
            expect(a).toBeGreaterThanOrEqual(lastIn - 1e-12)
            expect(b).toBeLessThanOrEqual(lastOut + 1e-12)
            lastIn = a
            lastOut = b
          }
        }
      })

  it('每条带的局部进度对总进度单调，前一条总不落后于后一条', () => {
    for (let s = 0; s <= 100; s += 1)
      for (let i = 0; i < 5; i += 1) {
        expect(bandProgress(s / 100, i, 6)).toBeGreaterThanOrEqual(bandProgress((s - 1) / 100, i, 6))
        expect(bandProgress(s / 100, i, 6)).toBeGreaterThanOrEqual(bandProgress(s / 100, i + 1, 6))
      }
  })

  it('斜边恒为 45°：任何时刻任何带的两条斜边都沿 (−1, 1)', () => {
    for (const [w, h] of SIZES)
      for (const p of [0.13, 0.5, 0.88])
        for (const phase of ['in', 'out'] as const)
          for (const band of slashBands(p, phase, 5, w, h, 'left')) {
            const [a, b, c, d] = bandPolygon(band, h)
            for (const [top, bottom] of [
              [a!, d!],
              [b!, c!],
            ]) {
              const angle = (Math.atan2(bottom[1] - top[1], bottom[0] - top[0]) * 180) / Math.PI
              expect(angle).toBeCloseTo(135, 9)
            }
          }
  })
})
