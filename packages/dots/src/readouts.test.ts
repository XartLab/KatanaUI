// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { buildLattice, sampleField, stringHash, type PatternRuntime } from './model.ts'
import { formatTimeLeft } from './react.tsx'

describe('ticker', () => {
  const lattice = buildLattice('bar', 6 * 6 - 1, 7)
  const litCount = (values: Float32Array, hues: Uint8Array, hue: number) =>
    [...values].filter((v, i) => v > 0.5 && hues[i] === hue).length
  test('only the changed digit flashes, in the up color when the number rises', () => {
    const run: PatternRuntime = {}
    const hues = new Uint8Array(lattice.cells.length)
    sampleField('ticker', lattice, 0, { seed: 1, text: '100.25' }, run, undefined, hues)
    const after = sampleField('ticker', lattice, 1, { seed: 1, text: '100.26' }, run, undefined, hues)
    // 解码期过后、0.6 秒内：变了的最后一位是涨色。
    const mid = sampleField('ticker', lattice, 1.3, { seed: 1, text: '100.26' }, run, undefined, hues)
    expect(after.length).toBe(lattice.cells.length)
    expect(litCount(mid, hues, 1)).toBeGreaterThan(0)
    // 涨色只出现在最后一个字的列里。
    const upCols = lattice.cells.filter((_, i) => mid[i] > 0.5 && hues[i] === 1).map((c) => c.ix)
    expect(Math.min(...upCols)).toBeGreaterThanOrEqual(5 * 6)
    // 0.6 秒后回到主色。
    sampleField('ticker', lattice, 2, { seed: 1, text: '100.26' }, run, undefined, hues)
    expect([...hues].every((h) => h === 0)).toBe(true)
  })
  test('a fall flashes in the down color', () => {
    const run: PatternRuntime = {}
    const hues = new Uint8Array(lattice.cells.length)
    sampleField('ticker', lattice, 0, { seed: 1, text: '100.26' }, run, undefined, hues)
    sampleField('ticker', lattice, 1, { seed: 1, text: '100.19' }, run, undefined, hues)
    const mid = sampleField('ticker', lattice, 1.3, { seed: 1, text: '100.19' }, run, undefined, hues)
    expect(litCount(mid, hues, 2)).toBeGreaterThan(0)
    expect(litCount(mid, hues, 1)).toBe(0)
  })
})

describe('identicon', () => {
  const lattice = buildLattice('square', 5, 5)
  test('is mirrored left-right and stable per id, different across ids', () => {
    const a = [...sampleField('identicon', lattice, 0, { seed: 1, text: 'bot-alpha' }, {})]
    for (const cell of lattice.cells) {
      const mirror = lattice.cells.findIndex((c) => c.iy === cell.iy && c.ix === 4 - cell.ix)
      expect(a[cell.index]).toBe(a[mirror])
    }
    expect([...sampleField('identicon', lattice, 0, { seed: 9, text: 'bot-alpha' }, {})]).toEqual(a)
    expect([...sampleField('identicon', lattice, 0, { seed: 1, text: 'bot-beta' }, {})]).not.toEqual(a)
  })
  test('stringHash is stable', () => {
    expect(stringHash('abc')).toBe(stringHash('abc'))
    expect(stringHash('abc')).not.toBe(stringHash('abd'))
  })
})

describe('calendar', () => {
  test('one column per week, one row per weekday; signs pick up / down hues', () => {
    const lattice = buildLattice('square', 2, 7)
    const days = [1, -1, 0, 2, -2, 3, -3, 5]
    const hues = new Uint8Array(lattice.cells.length)
    const values = sampleField('calendar', lattice, 0, { seed: 1, data: days }, {}, undefined, hues)
    const at = (ix: number, iy: number) => lattice.cells.findIndex((c) => c.ix === ix && c.iy === iy)
    expect(hues[at(0, 0)]).toBe(1)
    expect(hues[at(0, 1)]).toBe(2)
    expect(values[at(1, 0)]).toBeCloseTo(1) // 5 是最大
    expect(values[at(1, 1)]).toBe(0) // 第 9 天没有数据
  })
})

test('formatTimeLeft writes h:mm:ss or mm:ss and never goes negative', () => {
  expect(formatTimeLeft(65_000)).toBe('01:05')
  expect(formatTimeLeft(3_725_000)).toBe('1:02:05')
  expect(formatTimeLeft(-5)).toBe('00:00')
})
