// SPDX-License-Identifier: MIT
// AgentMap 模型的性质测试（#373）：fast-check 生成参与者与地图，直接跑 agent-map-model.ts 的真实函数。
// 用例数默认每条 300，FC_RUNS 覆盖；失败时 fast-check 打印 seed 与 path，FC_SEED 复现。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import {
  cellPaths,
  fieldRenderer,
  inside,
  intersects,
  layoutLabels,
  normalizeCells,
  packingBound,
  slotCapacity,
  CANVAS_THRESHOLD,
  type AgentCellState,
  type LabelInput,
  type LabelLayoutOptions,
} from './agent-map-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const BASE: Omit<LabelLayoutOptions, 'width' | 'height'> = {
  labelHeight: 18,
  maxLabelWidth: 140,
  gap: 4,
  spacing: 3,
  dotRadius: 4,
  maxStagger: 3,
  overflowWidth: 30,
}

/** 地图：宽高 0 到 600，偶尔很小（比一个标签还窄还矮）。 */
const mapArb = fc.record({
  width: fc.oneof(fc.integer({ min: 0, max: 600 }), fc.integer({ min: 0, max: 40 })),
  height: fc.oneof(fc.integer({ min: 0, max: 400 }), fc.integer({ min: 0, max: 30 })),
})

/** 参与者：坐标可以挤在一角、可以越界，名字宽 0 到 400（超长名字）。 */
const agentsArb = (width: number, height: number) =>
  fc.array(
    fc.record({
      x: fc.oneof(
        fc.double({ min: -20, max: width + 20, noNaN: true }),
        fc.double({ min: 0, max: Math.min(width, 30), noNaN: true }),
      ),
      y: fc.oneof(
        fc.double({ min: -20, max: height + 20, noNaN: true }),
        fc.double({ min: 0, max: Math.min(height, 30), noNaN: true }),
      ),
      w: fc.double({ min: 0, max: 400, noNaN: true }),
    }),
    { maxLength: 40 },
  )

const caseArb = mapArb.chain(({ width, height }) =>
  agentsArb(width, height).map((raw) => ({
    options: { ...BASE, width, height },
    inputs: raw.map((a, i): LabelInput => ({ id: `a${i}`, ...a })),
  })),
)

const shownRects = (layout: ReturnType<typeof layoutLabels>) => [
  ...layout.placed.map((p) => p.rect),
  ...(layout.overflow ? [layout.overflow.rect] : []),
]

describe('标签避让 layoutLabels', () => {
  it('性质 1：显示的标签与「+N」全部在地图边界内', () => {
    fc.assert(
      fc.property(caseArb, ({ options, inputs }) => {
        for (const r of shownRects(layoutLabels(inputs, options)))
          expect(inside(r, options.width, options.height)).toBe(true)
      }),
      params,
    )
  })

  it('性质 2：任意两个显示的标签（含「+N」）不相交，且至少隔 spacing', () => {
    fc.assert(
      fc.property(caseArb, ({ options, inputs }) => {
        const rects = shownRects(layoutLabels(inputs, options))
        for (let i = 0; i < rects.length; i++)
          for (let j = i + 1; j < rects.length; j++)
            expect(intersects(rects[i]!, rects[j]!, options.spacing)).toBe(false)
      }),
      params,
    )
  })

  it('性质 3：同样的输入得到同样的输出（再算一次、拷贝一份输入再算，都一样）', () => {
    fc.assert(
      fc.property(caseArb, ({ options, inputs }) => {
        const a = layoutLabels(inputs, options)
        expect(layoutLabels(inputs, options)).toEqual(a)
        expect(layoutLabels(structuredClone(inputs), { ...options })).toEqual(a)
      }),
      params,
    )
  })

  it('性质 4：每个参与者不是显示就是折叠；有折叠时「+N」的 N 等于折叠数（放得下时）', () => {
    fc.assert(
      fc.property(caseArb, ({ options, inputs }) => {
        const layout = layoutLabels(inputs, options)
        expect(layout.placed.length + layout.hidden.length).toBe(inputs.length)
        const ids = [...layout.placed, ...layout.hidden].map((p) => p.id).toSorted()
        expect(ids).toEqual(inputs.map((a) => a.id).toSorted())
        if (layout.overflow) expect(layout.overflow.count).toBe(layout.hidden.length)
        if (layout.hidden.length === 0) expect(layout.overflow).toBeNull()
        // 地图放得下一个「+N」时，有折叠就一定有徽标。
        if (layout.hidden.length > 0 && options.width >= options.overflowWidth && options.height >= options.labelHeight)
          expect(layout.overflow).not.toBeNull()
      }),
      params,
    )
  })

  it('性质 5（必然上限）：显示的标签数不超过 packingBound', () => {
    fc.assert(
      fc.property(caseArb, ({ options, inputs }) => {
        const layout = layoutLabels(inputs, options)
        const rects = shownRects(layout)
        if (rects.length === 0) return
        const minW = Math.min(...rects.map((r) => r.w))
        expect(rects.length).toBeLessThanOrEqual(
          packingBound(options.width, options.height, minW, options.labelHeight, options.spacing),
        )
      }),
      params,
    )
  })

  it('性质 6（可满足的密度）：参与者落在槽上、不超过 slotCapacity 个时，全部显示、都在首选位置', () => {
    const arb = fc
      .record({
        width: fc.integer({ min: 60, max: 600 }),
        height: fc.integer({ min: 30, max: 400 }),
        w: fc.integer({ min: 10, max: 140 }),
      })
      .chain(({ width, height, w }) => {
        const options = { ...BASE, width, height }
        const cap = slotCapacity(width, height, w, options)
        const cols = Math.floor(width / (w + 2 * BASE.dotRadius + BASE.gap))
        return fc
          .subarray(
            Array.from({ length: cap }, (_, i) => i),
            { minLength: 0, maxLength: cap },
          )
          .chain((slots) => fc.shuffledSubarray(slots, { minLength: slots.length, maxLength: slots.length }))
          .map((slots) => ({ options, w, cap, cols, slots }))
      })
    fc.assert(
      fc.property(arb, ({ options, w, cols, slots }) => {
        const slotW = w + 2 * BASE.dotRadius + BASE.gap
        const slotH = BASE.labelHeight + BASE.spacing
        const inputs = slots.map((s) => ({
          id: `s${s}`,
          x: (s % cols) * slotW + BASE.dotRadius,
          y: Math.floor(s / cols) * slotH + BASE.labelHeight / 2,
          w,
        }))
        const layout = layoutLabels(inputs, options)
        expect(layout.hidden).toEqual([])
        expect(layout.overflow).toBeNull()
        for (const p of layout.placed) {
          expect(p.side).toBe('right')
          expect(p.stagger).toBe(0)
        }
      }),
      params,
    )
  })

  it('性质 7（超过上限就折叠）：20 个参与者挤在 30 × 30 的一角，折叠数 > 0、显示数 ≤ packingBound、有「+N」', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({ x: fc.double({ min: 0, max: 30, noNaN: true }), y: fc.double({ min: 0, max: 30, noNaN: true }) }),
          { minLength: 20, maxLength: 20 },
        ),
        (points) => {
          const options = { ...BASE, width: 240, height: 160 }
          const layout = layoutLabels(
            points.map((p, i) => ({ id: `c${i}`, ...p, w: 60 })),
            options,
          )
          expect(layout.hidden.length).toBeGreaterThan(0)
          expect(layout.overflow?.count).toBe(layout.hidden.length)
          expect(layout.placed.length + 1).toBeLessThanOrEqual(
            packingBound(240, 160, 30, BASE.labelHeight, BASE.spacing),
          )
        },
      ),
      params,
    )
  })

  it('贴右边时翻到左边', () => {
    const layout = layoutLabels([{ id: 'edge', x: 195, y: 50, w: 60 }], { ...BASE, width: 200, height: 100 })
    expect(layout.placed[0]!.side).toBe('left')
    expect(layout.placed[0]!.rect.x + layout.placed[0]!.rect.w).toBeLessThanOrEqual(195)
  })

  it('两个圆点挨着时，后一个上下错开', () => {
    const layout = layoutLabels(
      [
        { id: 'a', x: 20, y: 50, w: 60 },
        { id: 'b', x: 22, y: 52, w: 60 },
      ],
      { ...BASE, width: 300, height: 120 },
    )
    expect(layout.placed.map((p) => p.stagger)).toEqual([0, 1])
  })
})

describe('像素场', () => {
  const STATES: AgentCellState[] = ['idle', 'running', 'changed', 'error']
  it('二维网格与列表两种写法整理成同一个网格', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 12 }).chain((cols) =>
          fc.array(fc.array(fc.constantFrom(...STATES), { minLength: cols, maxLength: cols }), {
            minLength: 1,
            maxLength: 12,
          }),
        ),
        (grid) => {
          const a = normalizeCells(grid)
          const points = grid.flatMap((row, y) => row.map((state, x) => ({ x, y, state })))
          const b = normalizeCells(points, grid[0]!.length, grid.length)
          expect(b).toEqual(a)
          // 每格恰好画一次：四条 path 的方点总数等于格数。
          const paths = cellPaths(a, 6, 4)
          const count = Object.values(paths).reduce((n, d) => n + (d.match(/M/g)?.length ?? 0), 0)
          expect(count).toBe(a.cols * a.rows)
        },
      ),
      params,
    )
  })

  it(`超过 ${CANVAS_THRESHOLD} 格用 canvas，以下用 SVG`, () => {
    expect(fieldRenderer(normalizeCells([], 64, 64))).toBe('svg')
    expect(fieldRenderer(normalizeCells([], 65, 64))).toBe('canvas')
  })

  it('越界、不是有限数、不认识的状态丢掉，不抛错', () => {
    const grid = normalizeCells(
      [
        { x: 1, y: 1, state: 'running' },
        { x: -1, y: 0, state: 'error' },
        { x: Number.NaN, y: 0, state: 'error' },
        { x: 0, y: 0, state: 'bogus' as AgentCellState },
      ],
      3,
      3,
    )
    expect([...grid.codes]).toEqual([0, 0, 0, 0, 1, 0, 0, 0, 0])
  })
})
