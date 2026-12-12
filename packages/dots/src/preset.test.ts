// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { textToGrid } from './font.ts'
import { buildLattice, definePattern, DOT_PATTERN_CATEGORY, DOT_PATTERN_NAMES, sampleField } from './model.ts'
import { DOT_LOOKS, DOT_LOOK_NAMES } from './looks.ts'
import { DOT_SHAPES } from './model.ts'
import { fromPresetJson, toPresetJson } from './preset.ts'

describe('preset JSON', () => {
  test('round-trips and keeps a stable key order', () => {
    const json = toPresetJson({ pattern: 'radar', layout: 'ring', shape: 'square', cols: 11, rows: 11, tone: 'info' })
    expect(Object.keys(JSON.parse(json))).toEqual(['version', 'pattern', 'layout', 'shape', 'cols', 'rows', 'tone'])
    expect(fromPresetJson(json)).toEqual({
      version: 1,
      pattern: 'radar',
      layout: 'ring',
      shape: 'square',
      cols: 11,
      rows: 11,
      tone: 'info',
    })
  })
  test('rejects what it does not know, naming the field', () => {
    expect(() => fromPresetJson('{')).toThrow('JSON')
    expect(() => fromPresetJson('{"pattern":"nope"}')).toThrow('pattern')
    expect(() => fromPresetJson('{"pattern":"wave","cols":0}')).toThrow('cols')
    expect(() => fromPresetJson('{"pattern":"wave","cols":2.5}')).toThrow('整数')
    expect(() => fromPresetJson('{"pattern":"wave","render":"blur"}')).toThrow('render')
    expect(() => fromPresetJson('{"pattern":"wave","version":2}')).toThrow('版本')
  })
  test('keeps a look and rejects an unknown one', () => {
    expect(fromPresetJson('{"look":"vfd","pattern":"wave"}').look).toBe('vfd')
    expect(() => fromPresetJson('{"look":"plasma-tv","pattern":"wave"}')).toThrow('look')
  })
  test('fills layout, shape and size defaults', () => {
    expect(fromPresetJson('{"pattern":"wave"}')).toMatchObject({ layout: 'square', shape: 'square', cols: 9, rows: 9 })
  })
})

test('custom patterns plug into sampleField', () => {
  const diagonal = definePattern({ still: 0, at: (cell) => (Math.abs(cell.u - cell.v) < 0.1 ? 1 : 0) })
  const values = sampleField(diagonal, buildLattice('square', 10, 10), 0, { seed: 1 }, {})
  expect([...values].filter((v) => v === 1).length).toBe(10)
})

test('every built-in pattern has a category', () => {
  for (const name of DOT_PATTERN_NAMES) expect(DOT_PATTERN_CATEGORY[name]).toBeTruthy()
})

test('textToGrid: 7 rows, one blank column between glyphs, unknown chars blank', () => {
  const grid = textToGrid('A+')
  expect(grid).toHaveLength(7)
  expect(grid[0]).toHaveLength(11)
  expect(
    textToGrid('~')
      .flat()
      .every((x) => x === 0),
  ).toBe(true)
})

test('every look names a real shape, keeps fill in (0, 1] and effects in [0, 1]', () => {
  expect(DOT_LOOK_NAMES.length).toBeGreaterThanOrEqual(15)
  for (const name of DOT_LOOK_NAMES) {
    const look = DOT_LOOKS[name]
    expect(DOT_SHAPES, name).toContain(look.shape)
    expect(look.fill).toBeGreaterThan(0)
    expect(look.fill).toBeLessThanOrEqual(1)
    for (const v of [
      look.ghost,
      look.glow,
      ('scanlines' in look ? look.scanlines : 0) ?? 0,
      ('flicker' in look ? look.flicker : 0) ?? 0,
    ]) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  }
})
