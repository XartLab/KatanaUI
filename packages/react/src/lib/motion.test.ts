// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vite-plus/test'
import tokensJson from '@katana-ui/tokens/tokens.json' with { type: 'json' }
import { exit, gentle, hover, settle, SHAKE_S, snappy, SPIN_S, STAGGER_MAX, STAGGER_S, staggerDelay } from './motion.ts'

const tokensCss = readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8')

describe('motion', () => {
  it('三个弹簧是 spring 类型，带 token 里的参数', () => {
    expect(snappy).toEqual({ type: 'spring', stiffness: 520, damping: 38, mass: 0.8, restDelta: 0.5 })
    expect(gentle).toMatchObject({ type: 'spring', stiffness: 260, damping: 30, mass: 1 })
    expect(settle).toMatchObject({ type: 'spring', stiffness: 180, damping: 28, mass: 1 })
  })

  it('CSS 缓动和时长跟弹簧同一份参数：tokens.css 里三个弹簧各有 --ease-* 与 --dur-*（sync-tokens 生成）', () => {
    for (const name of ['snappy', 'gentle', 'settle']) {
      expect(tokensCss, `--ease-${name}`).toContain(`--ease-${name}: linear(0, `)
      expect(tokensCss, `--dur-${name}`).toMatch(new RegExp(String.raw`--dur-${name}: \d+ms;`))
    }
  })
})

describe('补间与节奏量的 JS 镜像（#350）', () => {
  const motionTokens = Object.fromEntries(
    (tokensJson as { motion: { tokens: { name: string; value: string }[] } }).motion.tokens.map((t) => [
      t.name,
      t.value,
    ]),
  )
  const seconds = (v: string) => (v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v))
  const bezier = (v: string) =>
    v
      .replace(/^cubic-bezier\(|\)$/g, '')
      .split(',')
      .map(Number)

  it('exit / hover 与 tokens.json 的 --dur-* / --ease-* 一致', () => {
    expect(exit.duration).toBe(seconds(motionTokens['dur-exit']!))
    expect([...exit.ease]).toEqual(bezier(motionTokens['ease-exit']!))
    expect(hover.duration).toBe(seconds(motionTokens['dur-hover']!))
    expect([...hover.ease]).toEqual(bezier(motionTokens['ease-hover']!))
  })

  it('转圈、错峰、抖动的数与 tokens.json 一致', () => {
    expect(SPIN_S).toBe(seconds(motionTokens['dur-spin']!))
    expect(STAGGER_S).toBe(seconds(motionTokens.stagger!))
    expect(SHAKE_S).toBe(seconds(motionTokens['dur-shake']!))
  })

  it('错峰：封顶 STAGGER_MAX 项，减少动态效果时为 0', () => {
    expect(staggerDelay(0)).toBe(0)
    expect(staggerDelay(2)).toBeCloseTo(2 * STAGGER_S)
    expect(staggerDelay(100)).toBeCloseTo(STAGGER_MAX * STAGGER_S)
    expect(staggerDelay(3, true)).toBe(0)
  })
})
