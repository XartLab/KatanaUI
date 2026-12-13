// SPDX-License-Identifier: MIT
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { isReduced } from './motion-preference.tsx'

describe('isReduced', () => {
  it('full 不看系统，reduce 一律减少，system 跟系统', () => {
    expect(isReduced('full', true)).toBe(false)
    expect(isReduced('reduce', false)).toBe(true)
    expect(isReduced('system', true)).toBe(true)
    expect(isReduced('system', false)).toBe(false)
  })
})

// 产品底线（用户 2026-12-06 定，#230）：不跟系统的「减少动态效果」，要减少走自己的开关 MotionPreference（data-motion）。
// 所以件里不许自己读系统设置：只有开关本身、动效驱动层的判断、令牌里 data-motion='system' 的块可以。
const SRC = fileURLToPath(new URL('..', import.meta.url))
const ALLOWED = new Set([join('lib', 'motion-preference.tsx'), join('lib', 'motion-driver', 'reduced.ts')])

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else if (
      /\.(css|tsx?)$/.test(entry.name) &&
      !/\.(test|spec|browser\.test)\.tsx?$/.test(entry.name) &&
      !entry.name.endsWith('.d.ts')
    )
      out.push(path)
  }
  return out
}

const stripComments = (code: string): string =>
  code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/.*$/gm, '$1')

/** 件里读系统「减少动态效果」的几种写法。注释里提到的不算。 */
export const readsSystemReducedMotion = (code: string): string[] =>
  stripComments(code)
    .split('\n')
    .flatMap((line, i) =>
      /prefers-reduced-motion|\buseReducedMotion\b|\breducedMotion\b|\busePrefersReducedMotion\b/.test(line)
        ? [`${i + 1}: ${line.trim()}`]
        : [],
    )

describe('件里不许直接读系统的减少动态效果', () => {
  it('能抓到几种写法', () => {
    for (const bad of [
      'const reduced = useReducedMotion() ?? false',
      "window.matchMedia('(prefers-reduced-motion: reduce)').matches",
      '@media (prefers-reduced-motion: reduce) { .a { transition: none } }',
      '<MotionConfig reducedMotion="user">',
    ])
      expect(readsSystemReducedMotion(bad), bad).not.toEqual([])
    expect(readsSystemReducedMotion('const reduced = useMotionReduced()')).toEqual([])
    expect(readsSystemReducedMotion('// 不跟 prefers-reduced-motion\n/* 去掉 useReducedMotion */')).toEqual([])
  })

  it('src 里除了开关本身与驱动层，没有人读 prefers-reduced-motion / useReducedMotion / reducedMotion', () => {
    const hits = walk(SRC)
      .filter((file) => !ALLOWED.has(relative(SRC, file)))
      .flatMap((file) =>
        readsSystemReducedMotion(readFileSync(file, 'utf8')).map((hit) => `${relative(SRC, file)}:${hit}`),
      )
    expect(
      hits,
      '改成 useMotionReduced()（JS）、--k-motion 与 --dur-*（CSS）、动效驱动层（引擎件）；规则见 AGENTS.md',
    ).toEqual([])
  })
})
