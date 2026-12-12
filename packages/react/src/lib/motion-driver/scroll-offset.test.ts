// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { scrollTriggerPosition } from './scroll-offset.ts'

describe('motion 的滚动区间 → ScrollTrigger 位置', () => {
  it('边名、小数、像素、百分比与数对', () => {
    expect(scrollTriggerPosition('start 0.9')).toBe('0% 90%')
    expect(scrollTriggerPosition('end start')).toBe('100% 0%')
    expect(scrollTriggerPosition('center 120px')).toBe('50% 120px')
    expect(scrollTriggerPosition([0.5, 1])).toBe('50% 100%')
    expect(scrollTriggerPosition('start')).toBeNull()
    expect(scrollTriggerPosition('top 90vh')).toBeNull()
  })

  it('性质：字符串写法与数对写法给同一个结果', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), fc.integer({ min: 0, max: 100 }), (a, b) => {
        expect(scrollTriggerPosition(`${a / 100} ${b / 100}`)).toBe(scrollTriggerPosition([a / 100, b / 100]))
      }),
    )
  })
})
