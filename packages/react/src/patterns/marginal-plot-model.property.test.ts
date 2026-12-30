// SPDX-License-Identifier: MIT
// MarginalPlot 投影的性质测试（#460 M2）：投影是主图沿轴的聚合。期望值直接从原始 z 算，不经被测函数。
// 用例数默认每条 200，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { binGrid, crosshairGeometry, marginalLayout, projections, type MarginalReduce } from './marginal-plot-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 200)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const value = fc.oneof(
  { weight: 8, arbitrary: fc.integer({ min: -1000, max: 1000 }).map((n) => n / 8) },
  { weight: 1, arbitrary: fc.constant(Number.NaN) },
  { weight: 1, arbitrary: fc.constantFrom(Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY) },
)
/** 矩形的 z（1–24 行、1–24 列），带缺值。 */
const grid = fc
  .tuple(fc.integer({ min: 1, max: 24 }), fc.integer({ min: 1, max: 24 }))
  .chain(([rows, cols]) =>
    fc.array(fc.array(value, { minLength: cols, maxLength: cols }), { minLength: rows, maxLength: rows }),
  )

const finite = (xs: Iterable<number>) => [...xs].filter(Number.isFinite)
const total = (xs: Iterable<number>) => finite(xs).reduce((a, b) => a + b, 0)
const close = (a: number, b: number) =>
  expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-6 * Math.max(1, Math.abs(a), Math.abs(b)))
const column = (z: number[][], c: number) => z.map((row) => row[c]!)
const transpose = (z: number[][]) => z[0]!.map((_, c) => column(z, c))

describe('MarginalPlot 投影（性质）', () => {
  it('sum：顶部投影之和 = 左侧投影之和 = 全部有效格之和', () => {
    fc.assert(
      fc.property(grid, (z) => {
        const p = projections(binGrid({ z }), 'sum')
        const all = total(z.flat())
        close(total(p.x), all)
        close(total(p.y), all)
      }),
      params,
    )
  })

  it('sum：每一列、每一行的投影等于那一列、那一行的有效格之和；全缺是 NaN', () => {
    fc.assert(
      fc.property(grid, (z) => {
        const p = projections(binGrid({ z }), 'sum')
        z[0]!.forEach((_, c) => {
          const col = finite(column(z, c))
          if (col.length === 0) expect(p.x[c]).toBeNaN()
          else close(p.x[c]!, total(col))
        })
        z.forEach((row, r) => {
          const ok = finite(row)
          if (ok.length === 0) expect(p.y[r]).toBeNaN()
          else close(p.y[r]!, total(ok))
        })
      }),
      params,
    )
  })

  it('mean：每条投影落在那一列（行）有效值的最小与最大之间，等于有效值的均值', () => {
    fc.assert(
      fc.property(grid, (z) => {
        const p = projections(binGrid({ z }), 'mean')
        z[0]!.forEach((_, c) => {
          const col = finite(column(z, c))
          if (col.length === 0) return expect(p.x[c]).toBeNaN()
          expect(p.x[c]!).toBeGreaterThanOrEqual(Math.min(...col) - 1e-9)
          expect(p.x[c]!).toBeLessThanOrEqual(Math.max(...col) + 1e-9)
          close(p.x[c]!, total(col) / col.length)
        })
      }),
      params,
    )
  })

  it('max：投影等于那一列（行）有效值的最大，且不小于其中任何一个', () => {
    fc.assert(
      fc.property(grid, (z) => {
        const p = projections(binGrid({ z }), 'max')
        z.forEach((row, r) => {
          const ok = finite(row)
          if (ok.length === 0) return expect(p.y[r]).toBeNaN()
          expect(p.y[r]).toBe(Math.max(...ok))
        })
      }),
      params,
    )
  })

  it('NaN 与 ±Infinity 不污染：把缺值换成别的缺值，投影不变', () => {
    fc.assert(
      fc.property(grid, fc.constantFrom<MarginalReduce>('sum', 'mean', 'max'), (z, reduce) => {
        const swapped = z.map((row) => row.map((v) => (Number.isFinite(v) ? v : Number.NaN)))
        const a = projections(binGrid({ z }), reduce)
        const b = projections(binGrid({ z: swapped }), reduce)
        expect([...a.x]).toEqual([...b.x])
        expect([...a.y]).toEqual([...b.y])
        for (const v of [...a.x, ...a.y])
          expect(v === Number.POSITIVE_INFINITY || v === Number.NEGATIVE_INFINITY).toBe(false)
      }),
      params,
    )
  })

  it('转置主图，两条投影互换', () => {
    fc.assert(
      fc.property(grid, fc.constantFrom<MarginalReduce>('sum', 'mean', 'max'), (z, reduce) => {
        const a = projections(binGrid({ z }), reduce)
        const b = projections(binGrid({ z: transpose(z) }), reduce)
        expect([b.x.length, b.y.length]).toEqual([a.y.length, a.x.length])
        a.y.forEach((v, i) => (Number.isNaN(v) ? expect(b.x[i]).toBeNaN() : close(b.x[i]!, v)))
        a.x.forEach((v, i) => (Number.isNaN(v) ? expect(b.y[i]).toBeNaN() : close(b.y[i]!, v)))
      }),
      params,
    )
  })

  it('降采样后 sum 总和守恒，max 不变，mean 仍等于原格每组的有效均值', () => {
    fc.assert(
      fc.property(grid, fc.integer({ min: 1, max: 8 }), fc.integer({ min: 1, max: 8 }), (z, mc, mr) => {
        const full = projections(binGrid({ z }), 'sum')
        const binned = binGrid({ z }, mc, mr)
        expect(binned.cols).toBeLessThanOrEqual(mc)
        expect(binned.rows).toBeLessThanOrEqual(mr)
        const p = projections(binned, 'sum')
        close(total(p.x), total(full.x))
        close(total(p.y), total(full.y))
        // max：bin 的列投影 = 它所含原列的最大。
        const pm = projections(binned, 'max')
        const fm = projections(binGrid({ z }), 'max')
        pm.x.forEach((v, b) => {
          const group = finite(fm.x.slice(b * binned.fx, (b + 1) * binned.fx))
          if (group.length === 0) expect(v).toBeNaN()
          else expect(v).toBe(Math.max(...group))
        })
        // mean：bin 的列投影 = 所含原列全部有效格的均值。
        const pmean = projections(binned, 'mean')
        pmean.x.forEach((v, b) => {
          const cells = finite(z.flatMap((row) => row.slice(b * binned.fx, (b + 1) * binned.fx)))
          if (cells.length === 0) expect(v).toBeNaN()
          else close(v, total(cells) / cells.length)
        })
      }),
      params,
    )
  })

  it('十字准线：主图的 x 与顶部投影的 x、主图的 y 与左侧投影的 y 落在同一个外框坐标', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 120, max: 1600 }),
        fc.constantFrom('small', 'default', 'large' as const),
        fc.integer({ min: 1, max: 600 }),
        fc.integer({ min: 1, max: 600 }),
        fc.nat(),
        fc.nat(),
        (width, size, cols, rows, a, b) => {
          const layout = marginalLayout(width, size)
          const cell = { col: a % cols, row: b % rows }
          const g = crosshairGeometry(layout, cols, rows, cell)
          expect([layout.top.left, layout.top.width]).toEqual([layout.plot.left, layout.plot.width])
          expect([layout.side.top, layout.side.height]).toEqual([layout.plot.top, layout.plot.height])
          expect(layout.top.left + g.top.x).toBe(layout.plot.left + g.plot.x)
          expect(layout.side.top + g.side.y).toBe(layout.plot.top + g.plot.y)
          expect(g.plot.x).toBeGreaterThanOrEqual(0)
          expect(g.plot.x).toBeLessThanOrEqual(layout.plot.width)
          expect(g.plot.y).toBeGreaterThanOrEqual(0)
          expect(g.plot.y).toBeLessThanOrEqual(layout.plot.height)
        },
      ),
      params,
    )
  })
})
