// SPDX-License-Identifier: MIT
// #211：「在跑」的颜色（--k-status-progress-foreground）在 Graphite 下跟失败、阻塞、完成三种状态色，
// 正常视觉与绿色弱、红色弱模拟下 OKLab 色差都要 ≥ 0.15。以前用强调橙，跟失败红绿色弱只差 0.041。
// 色弱模拟矩阵：Machado, Oliveira & Fernandes 2009，严重度 1.0；OKLab：Björn Ottosson 2020。
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vite-plus/test'

const css = readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8')
const root = css.slice(0, css.indexOf('}'))
const decl = new Map([...root.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]))
/** :root（Graphite）里一个变量解析到底的 #rrggbb。 */
function resolve(name: string): string {
  const value = decl.get(name)
  if (!value) throw new Error(`没有 --${name}`)
  const ref = /^var\(--([\w-]+)\)$/.exec(value)
  return ref ? resolve(ref[1]!) : value
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const rgb = (hex: string) => [1, 3, 5].map((i) => lin(Number.parseInt(hex.slice(i, i + 2), 16) / 255))
const MATRIX = {
  normal: null,
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
} as const
type Vision = keyof typeof MATRIX
const simulate = (c: number[], vision: Vision) => {
  const m = MATRIX[vision]
  return m ? m.map((row) => Math.min(1, Math.max(0, row[0] * c[0]! + row[1] * c[1]! + row[2] * c[2]!))) : c
}
const oklab = ([r, g, b]: number[]) => {
  const l = Math.cbrt(0.4122214708 * r! + 0.5363325363 * g! + 0.0514459929 * b!)
  const m = Math.cbrt(0.2119034982 * r! + 0.6806995451 * g! + 0.1073969566 * b!)
  const s = Math.cbrt(0.0883024619 * r! + 0.2817188376 * g! + 0.6299787005 * b!)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
const deltaE = (a: string, b: string, vision: Vision) => {
  const [x, y] = [oklab(simulate(rgb(a), vision)), oklab(simulate(rgb(b), vision))]
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!)
}

describe('「在跑」的颜色跟别的状态分得开（#211）', () => {
  const progress = resolve('k-status-progress-foreground')
  for (const other of ['k-status-danger-foreground', 'k-status-warn-foreground', 'k-status-ok-foreground']) {
    for (const vision of Object.keys(MATRIX) as Vision[]) {
      it(`${other}（${vision}）ΔE ≥ 0.15`, () => {
        expect(deltaE(progress, resolve(other), vision)).toBeGreaterThanOrEqual(0.15)
      })
    }
  }

  it('对照：旧的强调橙跟失败红在绿色弱下分不开（这条检查自己能红）', () => {
    expect(deltaE(resolve('accent'), resolve('k-status-danger-foreground'), 'deutan')).toBeLessThan(0.15)
  })
})
