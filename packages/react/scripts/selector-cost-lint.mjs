#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 查 src 里会让消费方「动一下就整页重算样式」的选择器，和默认开着的滚动吸附（KATANAview#3657：看盘页切盘段，样式时间近一半花在这里的三条重置规则上）。
// 规则与改写在 rules/（来自 design-pipeline 的 design-lint）。不设基线：一处都不许有。
// 合理的例外在上一行写 /* design-lint-disable-next-line lint.selector-cost -- 原因 */（吸附是 lint.scroll-snap），原因不能空。
// 用法：node scripts/selector-cost-lint.mjs        → 列出来，有就退出 1
//       node scripts/selector-cost-lint.mjs --fix  → 含义不变的直接改掉（给属性清单前面补一个属性判断、去掉默认吸附），剩下的要给元素加类名
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { groups, ROOT } from './rules.mjs'
export const lintCss = (text) => groups.selector.flatMap((rule) => rule.find({ file: 'inline.css', text }))
export const fixCss = (css) =>
  groups.selector.reduce((text, rule) => rule.fix({ file: 'inline.css', text, disableSnap: true }), css)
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
export const selectorCostNeeded = (changed) =>
  changed.some((f) => /^(rules\/|scripts\/rule|src\/.*\.css$|scripts\/selector-cost)/.test(f))

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = run({ fix: process.argv.includes('--fix') })
  for (const problem of problems) console.error(problem)
  if (problems.length > 0) process.exitCode = 1
  else console.log('选择器代价：通过')
}
