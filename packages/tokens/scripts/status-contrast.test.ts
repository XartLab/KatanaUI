// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import {
  contrastRatio,
  failing,
  resolveColor,
  statusContrasts,
  SURFACES,
  TONES,
  type TokenSource,
} from './status-contrast'

const source = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/tokens.json'), 'utf8'),
) as TokenSource

const summary = (rows: ReturnType<typeof statusContrasts>) =>
  failing(rows).map((row) => `${row.theme} ${row.tone} ${row.variant} ${row.surface} ${row.ratio.toFixed(2)}`)

describe('状态 Tag 的字色对比度（#217）', () => {
  it('涨跌的小字版（Tag 的 up / down，#468）就是各主题的 status-ok / status-danger：对比度由下面的状态 Tag 检查一并守着', () => {
    for (const { id: theme } of source.color.themes) {
      expect(resolveColor(source, 'pnl-up-text', theme), theme).toEqual(
        resolveColor(source, 'k-status-ok-foreground', theme),
      )
      expect(resolveColor(source, 'pnl-down-text', theme), theme).toEqual(
        resolveColor(source, 'k-status-danger-foreground', theme),
      )
    }
  })

  it('量得对：黑白 21:1，同色 1:1，color-mix 与引用解析得出', () => {
    const black = { r: 0, g: 0, b: 0, a: 1 }
    const white = { r: 255, g: 255, b: 255, a: 1 }
    expect(contrastRatio(white, black)).toBeCloseTo(21, 5)
    expect(contrastRatio(white, white)).toBeCloseTo(1, 5)
    expect(resolveColor(source, 'k-status-ok-background', 'paper').a).toBeCloseTo(0.1, 5)
    expect(resolveColor(source, 'k-status-neutral-foreground', 'graphite')).toEqual(
      resolveColor(source, 'ink-300', 'graphite'),
    )
  })

  it('覆盖面：7 个主题 × 4 种语气 × 5 个面 × 填充 / 描边', () => {
    expect(statusContrasts(source)).toHaveLength(source.color.themes.length * TONES.length * SURFACES.length * 2)
    expect(SURFACES).toContain('bg-400')
  })

  it('所有主题、所有面（含浮层 bg-400）、填充与描边都 ≥ 4.5:1', () => {
    expect(summary(statusContrasts(source))).toEqual([])
  })

  it('查得出来：把 Paper 的状态色换回 signal 原值就红，Dim、Crimson 也一样', () => {
    for (const [theme, tokens] of [
      ['paper', { 'status-ok': 'green', 'status-warn': 'amber', 'status-danger': 'red' }],
      ['dim', { 'status-ok': 'green', 'status-danger': 'red' }],
      ['crimson', { 'status-danger': 'red' }],
      ['paper', { 'status-info': 'blue' }],
      ['dim', { 'status-info': 'blue' }],
    ] as const) {
      const copy = structuredClone(source)
      const palette = (copy.color as unknown as { tokens: { name: string; value: Record<string, string> }[] }).tokens
      for (const [name, signal] of Object.entries(tokens))
        palette.find((item) => item.name === name)!.value[theme] = `{signal-${signal}}`
      const bad = summary(statusContrasts(copy))
      expect(bad.length, theme).toBeGreaterThan(0)
      expect(
        bad.every((line) => line.startsWith(theme)),
        theme,
      ).toBe(true)
    }
  })
})
