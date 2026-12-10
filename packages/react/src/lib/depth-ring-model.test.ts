// SPDX-License-Identifier: MIT
// DepthRing：等角分布、质心在轴上、吸附到最近一张、最短路线、模糊与暗度随 |Δz| 单调、正前方清晰。
import { describe, expect, it } from 'vite-plus/test'
import {
  cardPose,
  depthBlur,
  depthDim,
  nearestIndex,
  positionFor,
  ringRadius,
  snapPosition,
} from './depth-ring-model.ts'

const TAU = Math.PI * 2

describe('depth-ring', () => {
  for (const count of [3, 5, 8, 12])
    it(`${count} 张：相邻夹角恒为 2π/N，质心在 y 轴上`, () => {
      const radius = ringRadius(count, 160, 16)
      for (const pos of [0, 0.3, 2.7, -1.4]) {
        const poses = Array.from({ length: count }, (_, i) => cardPose(i, count, pos, radius))
        for (let i = 0; i < count; i += 1) {
          const a = poses[i]!
          const b = poses[(i + 1) % count]!
          const diff = (((b.angle - a.angle) % TAU) + TAU) % TAU
          expect(diff).toBeCloseTo(TAU / count, 9)
          expect(Math.hypot(a.x, a.z)).toBeCloseTo(radius, 9)
        }
        expect(poses.reduce((s, p) => s + p.x, 0)).toBeCloseTo(0, 8)
        expect(poses.reduce((s, p) => s + p.z, 0)).toBeCloseTo(0, 8)
      }
    })

  it('相邻卡中心弦长 = 卡宽 + 间隔', () => {
    for (const count of [3, 6, 10]) {
      const r = ringRadius(count, 160, 16)
      const a = cardPose(0, count, 0, r)
      const b = cardPose(1, count, 0, r)
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeCloseTo(176, 9)
    }
  })

  it('吸附到最近一张：吸附后与 pos 的距离不超过 0.5，且任何别的整数都不更近', () => {
    for (let s = -300; s <= 300; s += 7) {
      const pos = s / 37
      const snap = snapPosition(pos)
      expect(Math.abs(snap - pos)).toBeLessThanOrEqual(0.5)
      for (const other of [snap - 1, snap + 1])
        expect(Math.abs(other - pos)).toBeGreaterThanOrEqual(Math.abs(snap - pos))
      expect(nearestIndex(pos, 6)).toBe(((snap % 6) + 6) % 6)
      expect(cardPose(nearestIndex(pos, 6), 6, snap, 100).depth).toBeCloseTo(0, 12)
    }
  })

  it('最短路线：从 pos 到第 index 张转不超过半圈，终点正对那一张', () => {
    for (const count of [5, 8])
      for (const pos of [0, 3.2, -7.6, 11])
        for (let index = 0; index < count; index += 1) {
          const target = positionFor(index, pos, count)
          expect(Math.abs(target - pos)).toBeLessThanOrEqual(count / 2)
          expect(cardPose(index, count, target, 100).depth).toBeCloseTo(0, 9)
        }
  })

  it('模糊与暗度随 |Δz| 单调增：正前方 0，正后方最大', () => {
    const count = 8
    const r = ringRadius(count, 160, 16)
    const poses = Array.from({ length: 64 }, (_, s) => cardPose(0, count, (s / 64) * count, r))
    const byGap = poses.map((p) => ({
      gap: Math.abs(r - p.z),
      blur: depthBlur(p.depth, 6),
      dim: depthDim(p.depth, 0.6),
    }))
    const sorted = byGap.toSorted((a, b) => a.gap - b.gap)
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i]!.blur).toBeGreaterThanOrEqual(sorted[i - 1]!.blur - 1e-12)
      expect(sorted[i]!.dim).toBeGreaterThanOrEqual(sorted[i - 1]!.dim - 1e-12)
    }
    expect(depthBlur(cardPose(0, count, 0, r).depth, 6)).toBe(0)
    expect(depthBlur(cardPose(4, count, 0, r).depth, 6)).toBeCloseTo(6, 12)
  })
})
