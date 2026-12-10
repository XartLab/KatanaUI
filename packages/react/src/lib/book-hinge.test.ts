// SPDX-License-Identifier: MIT
// BookCard：铰链角 0 → 最大时书脊阴影单调增、投影单调减、连续；角度夹在范围内；过 90° 看到背面。
import { describe, expect, it } from 'vite-plus/test'
import { hingePose, spreadShift } from './book-hinge.ts'

describe('book-hinge', () => {
  for (const max of [90, 120, 160, 180])
    it(`maxAngle ${max}：书脊阴影单调增、内页投影单调减、步长小时变化也小`, () => {
      let last = hingePose(0, max)
      expect(last.spine).toBe(0)
      expect(last.cast).toBe(1)
      for (let s = 1; s <= 400; s += 1) {
        const pose = hingePose((s / 400) * max, max)
        expect(pose.spine).toBeGreaterThan(last.spine)
        expect(pose.cast).toBeLessThan(last.cast)
        expect(Math.abs(pose.spine - last.spine)).toBeLessThan(0.01)
        expect(pose.spine + pose.cast).toBeCloseTo(1, 12)
        last = pose
      }
    })

  it('居中平移：90° 前为 0，之后单调不减、连续，180° 时半个宽度', () => {
    let last = 0
    for (let s = 0; s <= 360; s += 1) {
      const v = spreadShift(s / 2, 180)
      expect(v).toBeGreaterThanOrEqual(last)
      expect(v - last).toBeLessThan(0.01)
      if (s / 2 <= 90) expect(v).toBe(0)
      last = v
    }
    expect(spreadShift(180, 180)).toBeCloseTo(0.5, 12)
  })

  it('角度夹在 [0, maxAngle]；过 90° 看到背面；90° 时封面侧立（投影宽 0）', () => {
    expect(hingePose(-20).angle).toBe(0)
    expect(hingePose(500, 140).angle).toBe(140)
    expect(hingePose(89).back).toBe(false)
    expect(hingePose(91).back).toBe(true)
    expect(hingePose(90).projected).toBeCloseTo(0, 12)
    expect(hingePose(90).shade).toBeCloseTo(1, 12)
    expect(hingePose(180, 180).spine).toBeCloseTo(1, 12)
  })
})
