// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { hexColors, isTintedGrey, oklabChroma, tintedGreys } from './neutral-grey'

const source = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/tokens.json'), 'utf8'),
) as Record<string, { tokens: { name: string; value: Record<string, string> }[] }>

/** 把某个 token 在某个主题里的值换掉，别的不动（深拷贝）。 */
function withValue(name: string, theme: string, replace: (value: string) => string) {
  const copy = structuredClone(source)
  const token = Object.values(copy)
    .flatMap((group) => group.tokens ?? [])
    .find((item) => item.name === name)
  if (!token) throw new Error(`没有 token ${name}`)
  token.value[theme] = replace(token.value[theme])
  return copy
}

describe('带色的灰的判定（#399）', () => {
  it('纯灰不算，暖灰算，有意的信号色不算', () => {
    expect(isTintedGrey('#0b0b0b')).toBe(false)
    expect(isTintedGrey('#000000')).toBe(false)
    expect(isTintedGrey('#fff')).toBe(false)
    expect(isTintedGrey('#2b2823')).toBe(true)
    expect(isTintedGrey('#0b0b09')).toBe(true)
    expect(isTintedGrey('#ede6d6')).toBe(true)
    expect(isTintedGrey('#eebd30')).toBe(false)
    expect(oklabChroma('#808080')).toBeLessThan(1e-3)
  })

  it('十六进制色取得出来，rgba 不算', () => {
    expect(hexColors('0 2px 0 #0d0c0a, 0 0 4px rgba(0,0,0,0.6), #fff')).toEqual(['#0d0c0a', '#fff'])
  })
})

describe('Console 与 Graphite 的灰不带暖色（#399）', () => {
  it('现在的 token 源头里一处都没有', () => {
    expect(tintedGreys(source)).toEqual([])
  })

  it('查得出来：把任意一处改回暖灰就红', () => {
    expect(tintedGreys(withValue('bg-000', 'console', () => '#0b0b09'))).toEqual([
      { token: 'bg-000', theme: 'console', hex: '#0b0b09' },
    ])
    expect(tintedGreys(withValue('line-100', 'console', () => '#2b2823')).map((item) => item.token)).toEqual([
      'line-100',
    ])
    expect(tintedGreys(withValue('hairline', 'console', () => '1px solid #2b2823')).map((item) => item.token)).toEqual([
      'hairline',
    ])
    expect(tintedGreys(withValue('lift', 'console', (value) => value.replace('{bg-000}', '#0d0c0a')))).toHaveLength(1)
    expect(tintedGreys(withValue('hazard', 'console', (value) => value.replace('{bg-000}', '#0b0b09')))).toHaveLength(1)
    expect(
      tintedGreys(withValue('bracket', 'console', (value) => value.replaceAll('{ink-100}', '#ede6d6'))),
    ).toHaveLength(1)
    expect(tintedGreys(withValue('ink-100', 'graphite', () => '#fffdf5')).map((item) => item.token)).toEqual([
      'ink-100',
    ])
  })

  it('别的主题（Paper 本来就是暖纸色）不归这条管', () => {
    expect(tintedGreys(withValue('bg-100', 'paper', () => '#e8e5dd'))).toEqual([])
  })
})
