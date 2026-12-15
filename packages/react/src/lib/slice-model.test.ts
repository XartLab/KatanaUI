// SPDX-License-Identifier: MIT
// 切片叠层的性质（#470）：层越高越往上、拆层只加不减、支点层不动、填缝份数、明暗范围、旋转保距。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { fillCopies, sliceLayerOffset, layerShade, sliceSize, sliceToScreen, type SlicePose } from './slice-model.ts'

const pose = fc.record({
  angle: fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
  scale: fc.double({ min: 0.5, max: 8, noNaN: true }),
  explode: fc.double({ min: 0, max: 1, noNaN: true }),
  lift: fc.double({ min: 0, max: 100, noNaN: true }),
}) as fc.Arbitrary<SlicePose>

describe('切片叠层', () => {
  it('高的层在上（屏幕 y 更小），合拢时第 i 层上移 i × 间距 + 抬高', () => {
    fc.assert(
      fc.property(pose, fc.nat(30), (p, i) => {
        expect(sliceLayerOffset(i + 1, p)).toBeLessThan(sliceLayerOffset(i, p))
        expect(sliceLayerOffset(i, { ...p, explode: 0 })).toBeCloseTo(-(i * p.scale + (p.lift ?? 0)), 9)
      }),
    )
  })

  it('拆层把每层相对支点拉开；支点层不动', () => {
    fc.assert(
      fc.property(pose, fc.nat(30), fc.nat(30), (p, i, pivot) => {
        const closed = sliceLayerOffset(i, { ...p, explode: 0, explodePivot: pivot })
        const open = sliceLayerOffset(i, { ...p, explode: 1, explodePivot: pivot })
        if (i === pivot) expect(open).toBeCloseTo(closed, 9)
        else if (i > pivot) expect(open).toBeLessThan(closed)
        else expect(open).toBeGreaterThan(closed)
      }),
    )
  })

  it('填缝：至少一份；拆满只画一份', () => {
    fc.assert(
      fc.property(pose, (p) => {
        expect(fillCopies(p)).toBeGreaterThanOrEqual(1)
        expect(fillCopies({ ...p, explode: 1 })).toBe(1)
      }),
    )
  })

  it('明暗：最下 0.62、最上 1、单调', () => {
    expect(layerShade(0, 14)).toBeCloseTo(0.62, 9)
    expect(layerShade(13, 14)).toBe(1)
    for (let i = 1; i < 14; i += 1) expect(layerShade(i, 14)).toBeGreaterThan(layerShade(i - 1, 14))
  })

  it('旋转保距：同一层上两点的屏幕距离 = 格距 × scale', () => {
    fc.assert(
      fc.property(pose, fc.integer({ min: -30, max: 30 }), fc.integer({ min: -30, max: 30 }), (p, x, y) => {
        const a = sliceToScreen([0, 0], 3, p, [100, 100])
        const b = sliceToScreen([x, y], 3, p, [100, 100])
        expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(Math.hypot(x, y) * p.scale, 6)
      }),
    )
  })

  it('外接尺寸取最宽的行与最多的行', () => {
    expect(sliceSize([['ab', 'a'], ['abc']])).toEqual({ width: 3, height: 2 })
  })
})
