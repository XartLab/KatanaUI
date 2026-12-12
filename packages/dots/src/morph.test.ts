// SPDX-License-Identifier: MIT
import { expect, test } from 'vite-plus/test'
import { buildLattice, DOT_MORPHS, morphOrder } from './model.ts'
import { towardWhite } from './paint.ts'

const lattice = buildLattice('square', 9, 9)
const center = lattice.cells.findIndex((c) => c.ix === 4 && c.iy === 4)
const corner = lattice.cells.findIndex((c) => c.ix === 0 && c.iy === 0)
const left = lattice.cells.findIndex((c) => c.ix === 0 && c.iy === 4)
const right = lattice.cells.findIndex((c) => c.ix === 8 && c.iy === 4)

test('every morph order stays in [0, 1]', () => {
  for (const mode of DOT_MORPHS) for (const v of morphOrder(lattice, mode)) expect(v >= 0 && v <= 1, mode).toBe(true)
})

test('wave starts in the middle, implode at the edge, sweep on the left', () => {
  const wave = morphOrder(lattice, 'wave')
  expect(wave[center]).toBeLessThan(wave[corner])
  const implode = morphOrder(lattice, 'implode')
  expect(implode[corner]).toBeLessThan(implode[center])
  const sweep = morphOrder(lattice, 'sweep')
  expect(sweep[left]).toBeLessThan(sweep[right])
})

test('dissolve is seeded and scattered; flow moves every cell together', () => {
  expect([...morphOrder(lattice, 'dissolve', 3)]).toEqual([...morphOrder(lattice, 'dissolve', 3)])
  expect(new Set(morphOrder(lattice, 'dissolve')).size).toBeGreaterThan(40)
  expect([...morphOrder(lattice, 'flow')].every((v) => v === 0)).toBe(true)
})

test('towardWhite mixes rgb toward white and leaves unknown formats alone', () => {
  expect(towardWhite('rgb(0, 0, 0)', 0.5)).toBe('rgb(128 128 128)')
  expect(towardWhite('rgb(255 0 0)', 1)).toBe('rgb(255 255 255)')
  expect(towardWhite('color(display-p3 1 0 0)', 0.5)).toBe('color(display-p3 1 0 0)')
})

test('every agent status names a real pattern, and final states are done / error / cancelled', async () => {
  const { DOT_AGENT_STATES, DOT_AGENT_STATUSES } = await import('./agent.ts')
  const { DOT_PATTERN_NAMES } = await import('./model.ts')
  expect(DOT_AGENT_STATUSES).toHaveLength(14)
  for (const status of DOT_AGENT_STATUSES) expect(DOT_PATTERN_NAMES, status).toContain(DOT_AGENT_STATES[status].pattern)
  expect(DOT_AGENT_STATUSES.filter((s) => DOT_AGENT_STATES[s].final)).toEqual(['done', 'error', 'cancelled'])
})
