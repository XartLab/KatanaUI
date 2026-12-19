// SPDX-License-Identifier: MIT
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

// #506：aria-valuenow / min / max 只收经 ariaNumber() 写出的十进制，直接给数会在极小、极大值与 NaN 上写出
// 指数或 NaN，axe 判 aria-valid-attr-value（critical）。这里扫 src 守着：字面整数常量放行，其余一律要经 ariaNumber；
// 命令式的 setAttribute('aria-value*', …) 一律改用 setAriaNumber。
const SRC = fileURLToPath(new URL('..', import.meta.url))
const OWNER = join('lib', 'aria-number.ts')

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts'))
      out.push(path)
  }
  return out
}

const stripComments = (code: string): string =>
  code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/.*$/gm, '$1')

const OPEN = '([{'
const CLOSE = ')]}'

/** 从 start 读一个表达式，读到同层的 stop 里任一字符（或括号失衡）为止；跳过字符串与模板字面量。 */
const readExpression = (code: string, start: number, stop: string): string => {
  let depth = 0
  for (let i = start; i < code.length; i++) {
    const ch = code[i]
    if (ch === "'" || ch === '"' || ch === '`') {
      for (i++; i < code.length && code[i] !== ch; i++) if (code[i] === '\\') i++
      continue
    }
    if (depth === 0 && stop.includes(ch)) return code.slice(start, i)
    if (OPEN.includes(ch)) depth++
    else if (CLOSE.includes(ch)) {
      if (depth === 0) return code.slice(start, i)
      depth--
    }
  }
  return code.slice(start)
}

const lineOf = (code: string, index: number): number => code.slice(0, index).split('\n').length

/** 一个表达式算不算「已经是 ARIA 认得的数」：字面整数，或整个是 ariaNumber(…) 调用。 */
export const isSafeAriaValue = (expression: string): boolean => {
  const e = expression.trim()
  if (/^-?\d+$/.test(e)) return true
  if (!e.startsWith('ariaNumber(')) return false
  return readExpression(e, 'ariaNumber('.length, '') === e.slice('ariaNumber('.length, -1) && e.endsWith(')')
}

/** 找出没经 ariaNumber 就交给 aria-valuenow / min / max 的写法，返回「行号: 表达式」。注释里提到的不算。 */
export const rawAriaValues = (source: string): string[] => {
  const code = stripComments(source)
  const hits: string[] = []
  const report = (index: number, expression: string) => hits.push(`${lineOf(code, index)}: ${expression.trim()}`)
  // JSX：aria-valuenow={…}
  for (const m of code.matchAll(/\baria-value(?:now|min|max)=\{/g)) {
    const start = m.index + m[0].length
    const e = readExpression(code, start, '}')
    if (!isSafeAriaValue(e)) report(m.index, e)
  }
  // JSX 字符串值：aria-valuenow="…"（只放行整数）
  for (const m of code.matchAll(/\baria-value(?:now|min|max)=(["'])(.*?)\1/g))
    if (!/^-?\d+$/.test(m[2])) report(m.index, m[2])
  // 对象键：'aria-valuenow': …（给 {...props} 展开用）
  for (const m of code.matchAll(/(["'])aria-value(?:now|min|max)\1\s*:/g)) {
    const start = m.index + m[0].length
    const e = readExpression(code, start, ',}')
    if (!isSafeAriaValue(e)) report(m.index, e)
  }
  // 命令式：setAttribute('aria-valuenow', …)
  for (const m of code.matchAll(/\.setAttribute\(\s*(["'`])aria-value(?:now|min|max)\1\s*,/g))
    report(m.index, `setAttribute(${readExpression(code, m.index + m[0].length, ')')}) → 改用 setAriaNumber`)
  return hits
}

describe('aria-value* 只收 ariaNumber() 写出的数（#506）', () => {
  it('能抓到几种直接给数的写法', () => {
    for (const bad of [
      '<div aria-valuenow={value} />',
      '<div aria-valuemin={span ? -100 : undefined} />',
      '<div aria-valuemax={Math.max(0, count - 1)} />',
      '<div aria-valuenow={ariaNumber(a) + 1} />',
      '<div aria-valuenow={ariaNumber(a) ?? b} />',
      '<div aria-valuenow="0.5" />',
      "const p = { 'aria-valuenow': active ?? count - 1, role: 'slider' }",
      "const p = { 'aria-valuemax': count - 1 }",
      "line.setAttribute('aria-valuenow', String(percent(value)))",
    ])
      expect(rawAriaValues(bad), bad).not.toEqual([])
  })

  it('放行字面整数与整个经 ariaNumber 的写法；注释里提到的不算', () => {
    for (const ok of [
      '<div aria-valuemin={0} aria-valuemax={100} aria-valuenow={ariaNumber(percent)} />',
      '<div aria-valuemin={-1} aria-valuenow={ariaNumber(Number.isFinite(s) ? clamp(s, -1, 1) : 0)} />',
      '<div aria-valuemin="0" />',
      "const p = { 'aria-valuemin': 0, 'aria-valuenow': ariaNumber(active ?? count - 1), role: 'slider' }",
      '// aria-valuenow={value} 以前这么写\n/* setAttribute("aria-valuenow", x) */',
      "setAriaNumber(line, 'aria-valuenow', percent(value))",
    ])
      expect(rawAriaValues(ok), ok).toEqual([])
  })

  it('src 里交给 aria-valuenow / min / max 的数都经 ariaNumber', () => {
    const hits = walk(SRC)
      .filter((file) => relative(SRC, file) !== OWNER)
      .flatMap((file) => rawAriaValues(readFileSync(file, 'utf8')).map((hit) => `${relative(SRC, file)}:${hit}`))
    expect(hits, '改成 aria-valuenow={ariaNumber(…)}（lib/aria-number.ts）；拖动中改 DOM 用 setAriaNumber').toEqual([])
  })
})
