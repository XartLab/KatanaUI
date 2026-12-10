// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  clockAngle,
  growthOrder,
  parseArt,
  pickSeed,
  PITCH_SPAN,
  stepPitch,
  type GrowFrom,
} from './pixel-grow-model.ts'

const artArb = fc
  .record({ cols: fc.integer({ min: 1, max: 14 }), rows: fc.integer({ min: 1, max: 14 }) })
  .chain(({ cols, rows }) =>
    fc.array(fc.array(fc.constantFrom('.', '.', 'a', 'b', 'c'), { minLength: cols, maxLength: cols }), {
      minLength: rows,
      maxLength: rows,
    }),
  )
  .map((grid) => grid.map((row) => row.join('')))
const fromArb = fc.constantFrom<GrowFrom>('bottom', 'top', 'left', 'right', 'center')
const touching = (p: { x: number; y: number }, q: { x: number; y: number }) =>
  Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) === 1

const DAISY = ['.aaa.', 'abyba', '.aaa.', '..g..', '.gg..', '..g..']

describe('PixelGrow 生长顺序', () => {
  it('是全部有色格的一个排列，颜色跟着格子走', () => {
    fc.assert(
      fc.property(artArb, fromArb, (art, from) => {
        const parsed = parseArt(art)
        const order = growthOrder(parsed, from)
        expect(order.length).toBe(parsed.cells.length)
        expect(new Set(order.map((c) => `${c.x}:${c.y}`)).size).toBe(order.length)
        order.forEach((c) => expect(art[c.y]![c.x]).toBe(c.ch))
      }),
    )
  })

  it('步数单调不减；同一块里相邻两格的步数最多差 1（就是最短格数）', () => {
    fc.assert(
      fc.property(artArb, fromArb, (art, from) => {
        const order = growthOrder(parseArt(art), from)
        for (let i = 1; i < order.length; i += 1) expect(order[i]!.step).toBeGreaterThanOrEqual(order[i - 1]!.step)
        for (const p of order)
          for (const q of order) if (touching(p, q)) expect(Math.abs(p.step - q.step)).toBeLessThanOrEqual(1)
      }),
    )
  })

  it('不凭空出现：除了每块的第一格，每格出场时已有一个出场的邻格；新的一块从离已长出部分最近的格开始', () => {
    fc.assert(
      fc.property(artArb, fromArb, (art, from) => {
        const order = growthOrder(parseArt(art), from)
        order.forEach((c, i) => {
          if (i === 0) return
          const linked = order.slice(0, i).some((p) => touching(p, c))
          if (linked) return
          const gap = (q: { x: number; y: number }) =>
            Math.min(...order.slice(0, i).map((p) => Math.hypot(p.x - q.x, p.y - q.y)))
          for (const rest of order.slice(i)) expect(gap(c)).toBeLessThanOrEqual(gap(rest) + 1e-9)
        })
      }),
    )
  })

  it('同一步里按绕种子的角度排，从正上方顺时针', () => {
    fc.assert(
      fc.property(artArb, fromArb, (art, from) => {
        const parsed = parseArt(art)
        const order = growthOrder(parsed, from)
        if (order.length === 0) return
        const seed = pickSeed(parsed, from)
        const first = order.filter(
          (c) => c.step === order[0]!.step + 1 && order[0]!.x === seed.x && order[0]!.y === seed.y,
        )
        for (let i = 1; i < first.length; i += 1)
          expect(clockAngle(first[i]!.x - seed.x, first[i]!.y - seed.y)).toBeGreaterThanOrEqual(
            clockAngle(first[i - 1]!.x - seed.x, first[i - 1]!.y - seed.y),
          )
      }),
    )
  })

  it('种子：from 指的那一边最靠外的格；雏菊从茎底开始，花心晚于茎', () => {
    const parsed = parseArt(DAISY)
    expect(pickSeed(parsed, 'bottom')).toEqual({ x: 2, y: 5 })
    expect(pickSeed(parsed, 'top')).toEqual({ x: 2, y: 0 })
    expect(pickSeed(parsed, 'center')).toEqual({ x: 2, y: 2 })
    const order = growthOrder(parsed, 'bottom')
    expect(order[0]).toMatchObject({ x: 2, y: 5, step: 0 })
    const at = (ch: string) => order.findIndex((c) => c.ch === ch)
    expect(at('y')).toBeGreaterThan(order.findLastIndex((c) => c.ch === 'g'))
  })

  it('角度：上 0、右 π/2、下 π、左 3π/2', () => {
    expect(clockAngle(0, -1)).toBe(0)
    expect(clockAngle(1, 0)).toBeCloseTo(Math.PI / 2, 12)
    expect(clockAngle(0, 1)).toBeCloseTo(Math.PI, 12)
    expect(clockAngle(-1, 0)).toBeCloseTo((3 * Math.PI) / 2, 12)
  })

  it('音高：一轮之内随步数严格升，满一轮折回起点', () => {
    for (let s = 1; s < PITCH_SPAN; s += 1) expect(stepPitch(s)).toBeGreaterThan(stepPitch(s - 1))
    expect(stepPitch(PITCH_SPAN)).toBe(stepPitch(0))
  })
})
