// SPDX-License-Identifier: MIT
// layoutLeaders 的性质测试：放出来的标签框两两不相交、都在 bounds 里；与输入次序无关；同样输入同样输出；放得下时一个都不藏。
// 用例数默认每条 300，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { layoutLeaders, type LeaderBounds, type LeaderItem, type LeaderPlacement } from './leader-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }
const EPS = 1e-9

const boundsArb: fc.Arbitrary<LeaderBounds> = fc.record({
  x: fc.integer({ min: -200, max: 200 }),
  y: fc.integer({ min: -200, max: 200 }),
  width: fc.integer({ min: 40, max: 800 }),
  height: fc.integer({ min: 20, max: 600 }),
})

const caseArb = boundsArb.chain((bounds) =>
  fc
    .uniqueArray(
      fc.record({
        id: fc.string({ minLength: 1, maxLength: 4 }),
        // 锚点可以在 bounds 外一点，标签宽可以超过 bounds（应被藏起）。用整数加小数尾：fc.double 偏爱极小值，框几乎都是零宽零高、撞不上，删掉避让也会绿。
        anchor: fc.tuple(
          fc.integer({ min: bounds.x - 20, max: bounds.x + bounds.width + 20 }).map((n) => n + 0.5),
          fc.integer({ min: bounds.y - 20, max: bounds.y + bounds.height + 20 }).map((n) => n + 0.25),
        ),
        width: fc.integer({ min: 0, max: Math.round(bounds.width * 1.2) }),
        height: fc.integer({ min: 0, max: 40 }),
        side: fc.constantFrom<LeaderItem['side']>(undefined, 'auto', 'left', 'right'),
      }),
      { selector: (item) => item.id, maxLength: 24 },
    )
    .map((items) => ({ bounds, items: items as LeaderItem[] })),
)

const intersects = (a: LeaderPlacement, b: LeaderPlacement) =>
  a.x < b.x + b.width - EPS && b.x < a.x + a.width - EPS && a.y < b.y + b.height - EPS && b.y < a.y + a.height - EPS

const inside = (p: LeaderPlacement, b: LeaderBounds) =>
  p.x >= b.x - EPS && p.y >= b.y - EPS && p.x + p.width <= b.x + b.width + EPS && p.y + p.height <= b.y + b.height + EPS

const noOverlap = (placed: readonly LeaderPlacement[]) => {
  const shown = placed.filter((p) => !p.hidden)
  for (let i = 0; i < shown.length; i++)
    for (let j = i + 1; j < shown.length; j++) if (intersects(shown[i]!, shown[j]!)) return false
  return true
}

describe('layoutLeaders', () => {
  it('标签框两两不相交（零宽零高的框不算相交）', () => {
    fc.assert(
      fc.property(caseArb, ({ items, bounds }) => noOverlap(layoutLeaders(items, bounds))),
      params,
    )
  })

  it('放出来的标签框全在 bounds 里', () => {
    fc.assert(
      fc.property(caseArb, ({ items, bounds }) =>
        layoutLeaders(items, bounds).every((p) => p.hidden || inside(p, bounds)),
      ),
      params,
    )
  })

  it('输入次序不影响结果：打乱后每个 id 的位置一样，也一样无重叠', () => {
    fc.assert(
      fc.property(
        caseArb.chain((c) => fc.shuffledSubarray(c.items, { minLength: c.items.length }).map((s) => ({ ...c, s }))),
        ({ items, bounds, s }) => {
          const a = layoutLeaders(items, bounds)
          const b = layoutLeaders(s, bounds)
          const byId = new Map(b.map((p) => [p.id, p]))
          expect(noOverlap(b)).toBe(true)
          for (const p of a) expect(byId.get(p.id)).toEqual(p)
        },
      ),
      params,
    )
  })

  it('确定性：同样输入同样输出', () => {
    fc.assert(
      fc.property(caseArb, ({ items, bounds }) => {
        expect(layoutLeaders(items, bounds)).toEqual(layoutLeaders(structuredClone(items), { ...bounds }))
      }),
      params,
    )
  })

  it('放得下时一个都不藏：总高（含间隔）不超过 bounds 高、每个都不比 bounds 宽', () => {
    fc.assert(
      fc.property(caseArb, ({ items, bounds }) => {
        const fits = items.filter((i) => i.width <= bounds.width && i.height <= bounds.height)
        const total = fits.reduce((sum, i) => sum + i.height, 0) + Math.max(0, fits.length - 1) * 4
        fc.pre(total <= bounds.height)
        return layoutLeaders(fits, bounds).every((p) => !p.hidden)
      }),
      params,
    )
  })

  it('输出与输入一一对应、次序相同；比 bounds 宽的藏起', () => {
    const bounds = { x: 0, y: 0, width: 100, height: 100 }
    const out = layoutLeaders(
      [
        { id: 'a', anchor: [10, 50], width: 40, height: 16 },
        { id: 'b', anchor: [90, 50], width: 140, height: 16 },
      ],
      bounds,
    )
    expect(out.map((p) => [p.id, p.hidden, p.side])).toEqual([
      ['a', false, 'left'],
      ['b', true, 'right'],
    ])
  })

  it('同侧挤在一起的三个标签竖向错开，第一个中线对着锚点、后面的往下排', () => {
    const out = layoutLeaders(
      ['a', 'b', 'c'].map((id) => ({ id, anchor: [150, 50] as const, width: 30, height: 16, side: 'right' as const })),
      { x: 0, y: 0, width: 200, height: 100 },
    )
    expect(out.map((p) => p.y)).toEqual([42, 62, 82])
    expect(out.every((p) => p.x === 158)).toBe(true)
  })
})
