// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  collapsedStarts,
  dragShifts,
  dropIndex,
  linePosition,
  outside,
  remaining,
  reorder,
  RIPPLE_DECAY,
  rippleOffset,
  stepTarget,
  type AxisLayout,
} from './drag-ripple-model.ts'

/** 随机排布：n 项，各自长度，统一的缝。 */
const layoutArb = fc
  .record({
    sizes: fc.array(fc.integer({ min: 4, max: 120 }), { minLength: 1, maxLength: 24 }),
    gap: fc.integer({ min: 0, max: 24 }),
    origin: fc.integer({ min: -50, max: 50 }),
  })
  .map(({ sizes, gap, origin }) => {
    const starts: number[] = []
    let at = origin
    for (const s of sizes) {
      starts.push(at)
      at += s + gap
    }
    return { layout: { starts, sizes } as AxisLayout, gap }
  })
const withFrom = layoutArb.chain((l) =>
  fc.record({ l: fc.constant(l), from: fc.integer({ min: 0, max: l.layout.starts.length - 1 }) }),
)
const withTarget = withFrom.chain(({ l, from }) =>
  fc.record({
    l: fc.constant(l),
    from: fc.constant(from),
    k: fc.integer({ min: 0, max: l.layout.starts.length - 1 }),
    amp: fc.double({ min: 0.5, max: 20, noNaN: true }),
  }),
)
const centers = (layout: AxisLayout, from: number) =>
  remaining(layout.starts.length, from).map((i) => layout.starts[i]! + layout.sizes[i]! / 2)

describe('DragRipple 落点', () => {
  it('落点 = 原中线在指针前面的剩余项个数，落在 0…n − 1', () => {
    fc.assert(
      fc.property(withFrom, fc.double({ min: -500, max: 3500, noNaN: true }), ({ l, from }, at) => {
        const k = dropIndex(l.layout, from, at)
        expect(k).toBe(centers(l.layout, from).filter((c) => c < at).length)
        expect(k).toBeGreaterThanOrEqual(0)
        expect(k).toBeLessThanOrEqual(l.layout.starts.length - 1)
      }),
    )
  })

  it('指针往后挪，落点单调不减；被拖项不动时落点就是原处', () => {
    fc.assert(
      fc.property(
        withFrom,
        fc.double({ min: -500, max: 3500, noNaN: true }),
        fc.double({ min: 0, max: 400, noNaN: true }),
        ({ l, from }, at, d) => {
          expect(dropIndex(l.layout, from, at + d)).toBeGreaterThanOrEqual(dropIndex(l.layout, from, at))
          const home = l.layout.starts[from]! + l.layout.sizes[from]! / 2
          expect(dropIndex(l.layout, from, home)).toBe(from)
        },
      ),
    )
  })

  it('落点线落在第 k − 1 与第 k 项（收起后）之间；放回原处没有线', () => {
    fc.assert(
      fc.property(withTarget, ({ l, from, k }) => {
        const line = linePosition(l.layout, from, k)
        if (k === from || l.layout.starts.length < 2) {
          expect(line).toBeNull()
          return
        }
        const s = collapsedStarts(l.layout, from)
        const rest = remaining(l.layout.starts.length, from)
        if (k > 0) expect(line!).toBeGreaterThanOrEqual(s[rest[k - 1]!]! + l.layout.sizes[rest[k - 1]!]! - 1e-9)
        if (k < rest.length) expect(line!).toBeLessThanOrEqual(s[rest[k]!]! + 1e-9)
      }),
    )
  })
})

describe('DragRipple 涟漪', () => {
  it('位移随距离严格衰减、线两侧方向相反、不超过振幅', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 40 }), fc.double({ min: 0.5, max: 20, noNaN: true }), (n, amp) => {
        const before = rippleOffset(n, -1, amp)
        const after = rippleOffset(n, 1, amp)
        expect(before).toBeLessThan(0)
        expect(after).toBeGreaterThan(0)
        expect(before).toBeCloseTo(-after, 12)
        expect(Math.abs(after)).toBeLessThanOrEqual(amp)
        expect(Math.abs(rippleOffset(n + 1, 1, amp))).toBeLessThan(Math.abs(after))
        expect(rippleOffset(n + 1, 1, amp) / after).toBeCloseTo(RIPPLE_DECAY, 12)
      }),
    )
  })

  it('拖动中：线前的项往前、线后的往后，挨着线的错峰步数是 0；被拖项与放回原处时没有涟漪', () => {
    fc.assert(
      fc.property(withTarget, ({ l, from, k, amp }) => {
        const shifts = dragShifts(l.layout, from, k, amp)
        const live = linePosition(l.layout, from, k) !== null
        expect(shifts[from]).toEqual({ offset: 0, ripple: 0, step: 0 })
        remaining(l.layout.starts.length, from).forEach((i, r) => {
          const { ripple, step } = shifts[i]!
          if (!live) {
            expect(ripple).toBe(0)
            return
          }
          expect(Math.sign(ripple)).toBe(r < k ? -1 : 1)
          expect(step).toBe(r < k ? k - 1 - r : r - k)
          expect(Math.abs(ripple)).toBeLessThanOrEqual(amp)
        })
      }),
    )
  })

  it('原槽位收起：涟漪之外，from 之后的项正好前移「from 到下一项」的距离，之前的不动', () => {
    fc.assert(
      fc.property(withTarget, ({ l, from, k, amp }) => {
        expect(collapsedStarts(l.layout, from)[from]).toBe(l.layout.starts[from])
        const shifts = dragShifts(l.layout, from, k, amp)
        const step = from + 1 < l.layout.starts.length ? l.layout.starts[from + 1]! - l.layout.starts[from]! : 0
        shifts.forEach((s, i) => {
          if (i === from) return
          expect(s.offset - s.ripple).toBeCloseTo(i > from ? -step : 0, 9)
        })
      }),
    )
  })

  it('缝不小于 (1 − 0.7) × 振幅时，涟漪中的项不会互相压住', () => {
    fc.assert(
      fc.property(withTarget, ({ l, from, k, amp }) => {
        if (l.gap < (1 - RIPPLE_DECAY) * amp) return
        const shifts = dragShifts(l.layout, from, k, amp)
        const rest = remaining(l.layout.starts.length, from)
        for (let r = 1; r < rest.length; r += 1) {
          const a = rest[r - 1]!
          const b = rest[r]!
          const endA = l.layout.starts[a]! + shifts[a]!.offset + l.layout.sizes[a]!
          expect(l.layout.starts[b]! + shifts[b]!.offset).toBeGreaterThanOrEqual(endA - 1e-9)
        }
      }),
    )
  })
})

describe('DragRipple 重排', () => {
  const listArb = fc.uniqueArray(fc.integer(), { minLength: 1, maxLength: 30 })
  it('结果是原顺序的一个排列，被拖项落在第 to 位，只挪了它', () => {
    fc.assert(
      fc.property(
        listArb.chain((list) =>
          fc.record({
            list: fc.constant(list),
            from: fc.integer({ min: 0, max: list.length - 1 }),
            to: fc.integer({ min: 0, max: list.length - 1 }),
          }),
        ),
        ({ list, from, to }) => {
          const next = reorder(list, from, to)
          expect(next.toSorted((a, b) => a - b)).toEqual(list.toSorted((a, b) => a - b))
          expect(next[to]).toBe(list[from])
          expect(next.filter((x) => x !== list[from])).toEqual(list.filter((x) => x !== list[from]))
          if (to === from) expect(next).toEqual(list)
        },
      ),
    )
  })

  it('按指针算出的落点重排后，被拖项在新顺序里的位置就是落点', () => {
    fc.assert(
      fc.property(withFrom, fc.double({ min: -500, max: 3500, noNaN: true }), ({ l, from }, at) => {
        const ids = l.layout.starts.map((_, i) => i)
        const k = dropIndex(l.layout, from, at)
        expect(reorder(ids, from, k).indexOf(from)).toBe(k)
      }),
    )
  })

  it('键盘挪一格夹在 0…n − 1；框外判定', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 50 }), fc.integer({ min: -60, max: 60 }), fc.integer(), (n, k, d) => {
        const t = stepTarget(Math.max(0, Math.min(n - 1, k)), Math.sign(d), n)
        expect(t).toBeGreaterThanOrEqual(0)
        expect(t).toBeLessThanOrEqual(n - 1)
      }),
    )
    const box = { left: 0, top: 0, right: 100, bottom: 40 }
    expect(outside(box, 50, 20, 10)).toBe(false)
    expect(outside(box, 50, 45, 10)).toBe(false)
    expect(outside(box, 50, 60, 10)).toBe(true)
    expect(outside(box, -11, 20, 10)).toBe(true)
  })
})
