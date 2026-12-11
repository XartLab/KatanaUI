// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vite-plus/test'
import tokensJson from '@katana-ui/tokens/tokens.json' with { type: 'json' }
import {
  carry,
  exit,
  gentle,
  hover,
  settle,
  SHAKE_S,
  snappy,
  SPIN_S,
  STAGGER_MAX,
  STAGGER_S,
  staggerDelay,
} from './motion.ts'
import { carryGenerator, MOTION_TOKENS } from './motion-driver/tokens.ts'

const tokensCss = readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8')

describe('motion', () => {
  it('三条入场曲线是令牌曲线（#415）：tween + 驱动层的同一个缓动函数与时长，不再是物理弹簧', () => {
    for (const [name, t] of [
      ['snappy', snappy],
      ['gentle', gentle],
      ['settle', settle],
    ] as const) {
      expect(t).toEqual({ type: 'tween', duration: MOTION_TOKENS[name].s, ease: MOTION_TOKENS[name].ease })
      expect(t.ease).toBe(MOTION_TOKENS[name].ease)
      expect(Object.keys(t)).not.toContain('stiffness')
    }
  })

  it('carry(名) 给的是同名令牌的接速度生成器，同一个名字同一个函数（useFollowValue 不会因此重挂）', () => {
    expect(carry('settle').type).toBe(carryGenerator('settle'))
    expect(carry().type).toBe(carryGenerator('snappy'))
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
