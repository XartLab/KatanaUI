// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { ditherGrid, pixelsToGray } from './image.ts'
import { buildLattice, resampleSeries, sampleField, type DotStatusItem, type PatternRuntime } from './model.ts'

const huesOf = (
  pattern: 'bars' | 'line' | 'matrix' | 'wall',
  input: Parameters<typeof sampleField>[3],
  cols = 8,
  rows = 9,
) => {
  const lattice = buildLattice('square', cols, rows)
  const hues = new Uint8Array(lattice.cells.length)
  const values = sampleField(pattern, lattice, 0, input, {}, undefined, hues)
  return { lattice, values, hues }
}

describe('data patterns', () => {
  test('resampleSeries averages long series and stretches short ones', () => {
    expect(resampleSeries([1, 3, 5, 7], 2)).toEqual([2, 6])
    expect(resampleSeries([1, 2], 4)).toEqual([1, 1, 2, 2])
    expect(resampleSeries([], 3)).toEqual([0, 0, 0])
  })
  test('bars: positive columns use hue 1, negative hue 2; all-positive data keeps the main color', () => {
    const { lattice, values, hues } = huesOf('bars', { seed: 1, data: [2, -2] }, 2, 9)
    const lit = (ix: number) =>
      lattice.cells.filter((c, i) => c.ix === ix && values[i] >= 0.74).map((c) => hues[lattice.cells.indexOf(c)])
    expect(new Set(lit(0))).toEqual(new Set([1]))
    expect(new Set(lit(1))).toEqual(new Set([2]))
    const plain = huesOf('bars', { seed: 1, data: [1, 2, 3] }, 3)
    expect([...plain.hues].every((h) => h === 0)).toBe(true)
  })
  test('bars: taller value lights more cells', () => {
    const { lattice, values } = huesOf('bars', { seed: 1, data: [1, 4] }, 2, 9)
    const count = (ix: number) => lattice.cells.filter((c, i) => c.ix === ix && values[i] >= 0.74).length
    expect(count(1)).toBeGreaterThan(count(0))
  })
  test('line: every column has at least one lit cell and steep jumps stay connected', () => {
    const { lattice, values } = huesOf('line', { seed: 1, data: [0, 10, 0, 10] }, 4, 11)
    for (let ix = 0; ix < 4; ix++) {
      const rows = lattice.cells.filter((c, i) => c.ix === ix && values[i] === 1).map((c) => c.iy)
      expect(rows.length).toBeGreaterThan(0)
      expect(Math.max(...rows) - Math.min(...rows) + 1).toBe(rows.length) // 连续
    }
  })
  test('matrix: diverging grid splits hues by sign and scales by magnitude', () => {
    const { values, hues } = huesOf('matrix', { seed: 1, data: [[-2, 1]] }, 2, 1)
    expect([...hues]).toEqual([2, 1])
    expect(values[0]).toBeCloseTo(1)
    expect(values[1]).toBeCloseTo(0.5)
  })
})

describe('wall', () => {
  test('statuses map to hues; danger blinks; a flash bump lights the cell fully', () => {
    const items: DotStatusItem[] = [{ status: 'ok', flash: 0 }, { status: 'danger' }, { status: 'off' }]
    const lattice = buildLattice('square', 3, 1)
    const run: PatternRuntime = {}
    const hues = new Uint8Array(3)
    const a = [...sampleField('wall', lattice, 0.1, { seed: 1, items }, run, undefined, hues)]
    expect([...hues]).toEqual([1, 3, 5])
    expect(a[2]).toBe(0)
    const b = [...sampleField('wall', lattice, 0.35, { seed: 1, items }, run)]
    expect(a[1]).not.toBe(b[1])
    const flashed = [{ ...items[0], flash: 1 }, items[1], items[2]]
    const c = [...sampleField('wall', lattice, 0.4, { seed: 1, items: flashed }, run)]
    expect(c[0]).toBe(1)
    const d = [...sampleField('wall', lattice, 1.2, { seed: 1, items: flashed }, run)]
    expect(d[0]).toBeLessThan(1)
  })
})

describe('image', () => {
  test('pixelsToGray reads luma times alpha, or alpha', () => {
    const px = [255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 0]
    expect(pixelsToGray(px, 3, 1)[0].map((v) => Math.round(v * 100) / 100)).toEqual([1, 0, 0])
    expect(pixelsToGray(px, 3, 1, { channel: 'alpha' })[0]).toEqual([1, 1, 0])
  })
  test('dithering keeps average brightness and outputs 0/1', () => {
    const gray = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0.25))
    for (const mode of ['bayer', 'floyd'] as const) {
      const out = ditherGrid(gray, mode).flat()
      expect(out.every((v) => v === 0 || v === 1)).toBe(true)
      const mean = out.reduce((s, v) => s + v, 0) / out.length
      expect(mean).toBeGreaterThan(0.15)
      expect(mean).toBeLessThan(0.35)
    }
    expect(ditherGrid([[0.4, 0.6]], 'threshold')).toEqual([[0, 1]])
  })
})
