// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import {
  buildLattice,
  DOT_FIELD_PRESET_NAMES,
  DOT_FIELD_PRESETS,
  DOT_LAYOUTS,
  DOT_PATTERN_NAMES,
  sampleField,
  type PatternRuntime,
} from './model.ts'

describe('buildLattice', () => {
  test('square keeps every cell; masks keep a subset', () => {
    expect(buildLattice('square', 9, 9).cells).toHaveLength(81)
    const circle = buildLattice('circle', 9, 9).cells.length
    const ring = buildLattice('ring', 9, 9).cells.length
    expect(circle).toBeLessThan(81)
    expect(ring).toBeLessThan(circle)
    expect(ring).toBeGreaterThan(0)
  })
  test('every layout gives cells inside its box, with path order spanning 0..1', () => {
    for (const layout of DOT_LAYOUTS) {
      const lattice = buildLattice(layout, 14, 7)
      expect(lattice.cells.length, layout).toBeGreaterThan(0)
      for (const cell of lattice.cells) {
        expect(cell.x).toBeGreaterThan(0)
        expect(cell.x).toBeLessThan(lattice.width)
        expect(cell.y).toBeGreaterThan(0)
        expect(cell.y).toBeLessThan(lattice.height)
      }
      const ks = lattice.cells.map((c) => c.k)
      expect(Math.min(...ks)).toBe(0)
      expect(Math.max(...ks)).toBe(1)
    }
  })
  test('size follows pitch', () => {
    const lattice = buildLattice('square', 4, 2, 6)
    expect(lattice.width).toBe(24)
    expect(lattice.height).toBe(12)
  })
})

describe('patterns', () => {
  test('every pattern stays in [0, 1] on every layout and lights something over time', () => {
    const outOfRange: string[] = []
    for (const pattern of DOT_PATTERN_NAMES) {
      for (const layout of DOT_LAYOUTS) {
        const lattice = buildLattice(layout, 16, 9)
        const run: PatternRuntime = {}
        let lit = 0
        for (let t = 0; t <= 4; t += 0.25) {
          const data =
            pattern === 'matrix'
              ? [
                  [-1, 0.5, 2],
                  [3, -2, 1],
                ]
              : pattern === 'calendar'
                ? Array.from({ length: 112 }, (_, i) => ((i * 37) % 11) - 5)
                : [1, 3, -2, 4, 2, -1, 5]
          const items = [{ status: 'ok' as const }, { status: 'danger' as const }, { status: 'warn' as const }]
          const values = sampleField(pattern, lattice, t, { seed: 1, text: 'KATANA 01', data, items }, run)
          // 逐格一条 expect 要五万多次断言，CI 上超过 5 秒（2026-12-12 Pages 红）；越界的先收集，最后断言一次
          for (const v of values) {
            if (!(Number.isFinite(v) && v >= 0 && v <= 1)) outOfRange.push(`${pattern}/${layout}@${t}: ${v}`)
            if (v > 0.5) lit++
          }
        }
        expect(lit, `${pattern}/${layout}`).toBeGreaterThan(0)
      }
    }
    expect(outOfRange).toEqual([])
  })
  test('the same seed gives the same frame', () => {
    const lattice = buildLattice('square', 12, 8)
    const a = sampleField('sparkle', lattice, 1.3, { seed: 7 }, {})
    const b = sampleField('sparkle', lattice, 1.3, { seed: 7 }, {})
    expect([...a]).toEqual([...b])
  })
  test('fill lights more cells as value grows, all at 1, none at 0', () => {
    const lattice = buildLattice('bar', 20, 3)
    const count = (value: number) =>
      [...sampleField('fill', lattice, 0, { seed: 1, value }, {})].filter((v) => v > 0).length
    expect(count(0)).toBeLessThanOrEqual(1)
    expect(count(0.5)).toBeGreaterThan(count(0.2))
    expect(count(1)).toBe(lattice.cells.length)
  })
  test('text centers when it fits and scrolls when it does not', () => {
    const wide = buildLattice('bar', 40, 9)
    const short = sampleField('text', wide, 0, { seed: 1, text: 'OK' }, {})
    const later = sampleField('text', wide, 3, { seed: 1, text: 'OK' }, {})
    expect([...short]).toEqual([...later])
    const narrow = buildLattice('bar', 12, 9)
    const run: PatternRuntime = {}
    const a = [...sampleField('text', narrow, 0.5, { seed: 1, text: 'BTC-USDT 97000' }, run)]
    const b = [...sampleField('text', narrow, 1.5, { seed: 1, text: 'BTC-USDT 97000' }, run)]
    expect(a).not.toEqual(b)
  })
  test('life evolves and reseeds instead of dying out', () => {
    const lattice = buildLattice('square', 18, 10)
    const run: PatternRuntime = {}
    for (let t = 0; t <= 30; t += 0.5) {
      const values = sampleField('life', lattice, t, { seed: 3 }, run)
      expect(
        [...values].some((v) => v === 1),
        `t=${t}`,
      ).toBe(true)
    }
  })
})

test('presets name real patterns and layouts', () => {
  for (const name of DOT_FIELD_PRESET_NAMES) {
    const preset = DOT_FIELD_PRESETS[name]
    expect(DOT_PATTERN_NAMES).toContain(preset.pattern)
    expect(DOT_LAYOUTS).toContain(preset.layout)
  }
})
