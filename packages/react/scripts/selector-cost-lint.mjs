#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 查 src 里会让消费方「动一下就整页重算样式」的选择器，和默认开着的滚动吸附（KATANAview#3657：看盘页切盘段，样式时间近一半花在这里的三条重置规则上）。
// 规则与改写在 selector-cost.cjs（来自 design-pipeline 的 design-lint）。不设基线：一处都不许有。
// 合理的例外在上一行写 /* design-lint-disable-next-line lint.selector-cost -- 原因 */（吸附是 lint.scroll-snap），原因不能空。
// 用法：node scripts/selector-cost-lint.mjs        → 列出来，有就退出 1
//       node scripts/selector-cost-lint.mjs --fix  → 含义不变的直接改掉（给属性清单前面补一个属性判断、去掉默认吸附），剩下的要给元素加类名
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import cost from './selector-cost.cjs'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const blank = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))

/** 一份 CSS 里的问题：{ rule, line, selector, message, edit? }，写了例外原因的不算。 */
export function lintCss(css) {
  const text = blank(css)
  const lines = css.split('\n')
  return [
    ...cost.check(text).map((hit) => ({ ...hit, rule: 'lint.selector-cost' })),
    ...cost
      .snaps(text)
      .map((hit) => ({ ...hit, rule: 'lint.scroll-snap', selector: hit.value, message: '滚动吸附默认关' })),
  ]
    .map((hit) => ({ ...hit, line: css.slice(0, hit.index).split('\n').length }))
    .filter(({ rule, line }) => {
      const above = lines[line - 2] ?? ''
      return !new RegExp(`design-lint-disable-next-line\\s+${rule.replace('.', '\\.')}\\s+--\\s+[^\\s*]`).test(above)
    })
}

/** 含义不变的改写。 */
export function fixCss(css) {
  let out = css
  const edits = lintCss(css).flatMap((hit) => (hit.edit ? [hit.edit] : []))
  for (const { start, end, guard } of edits.sort((a, b) => b.start - a.start))
    out = out.slice(0, start) + (guard ? cost.guard(out.slice(start, end)) : '') + out.slice(end)
  return out
}

export function run({ fix = false } = {}) {
  const files = readdirSync(join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((name) =>
    name.endsWith('.css'),
  )
  return files.flatMap((name) => {
    const path = join(ROOT, 'src', name)
    let css = readFileSync(path, 'utf8')
    if (fix) {
      const next = fixCss(css)
      if (next !== css) writeFileSync(path, next)
      css = next
    }
    return lintCss(css).map(
      (hit) =>
        `${relative(ROOT, path).split(sep).join('/')}:${hit.line} ${hit.rule} ${hit.selector.slice(0, 120)}（${hit.message}）${hit.edit ? ' 可自动改' : ''}`,
    )
  })
}

/** fast 里：改了样式或这套规则本身才跑（读源码文本，vitest --changed 挑不到它）。 */
export const selectorCostNeeded = (changed) => changed.some((f) => /^(src\/.*\.css$|scripts\/selector-cost)/.test(f))

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = run({ fix: process.argv.includes('--fix') })
  for (const problem of problems) console.error(problem)
  if (problems.length > 0) process.exitCode = 1
  else console.log('选择器代价：通过')
}
