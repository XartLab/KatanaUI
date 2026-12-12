#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 随包技能的检查（#398，照 Vela 的 scripts/check-skills.mjs）：frontmatter 有 name 与 description、name 等于目录名、
// description 不超过 1024 字、正文不超过 500 行；正文与 llms.txt 里提到的包内路径随包发（在 package.json 的 files 里且存在）、
// 提到的 `@katana-ui/react/...` 出口真的有（CSS 出口也在 exports 里）、提到的 CSS 变量在 tokens.css 或本包的 CSS 里有定义；
// data-theme / data-density 的取值在 CSS 里有对应的选择器。技能里的代码示例由 type-tests/skill-examples.tsx 编译。
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const problems = []
const shipped = (rel) => pkg.files.some((f) => rel === f || rel.startsWith(`${f}/`))
const exportsOk = (spec) => {
  const sub = spec === '@katana-ui/react' ? '.' : `./${spec.slice('@katana-ui/react/'.length)}`
  return sub in pkg.exports
}

const cssText = [
  join(pkgDir, '../tokens/src/tokens.css'),
  ...readdirSync(join(pkgDir, 'src/theme')).map((f) => join(pkgDir, 'src/theme', f)),
]
  .filter((f) => f.endsWith('.css') && existsSync(f))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
const defined = new Set([...cssText.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))
const attrValues = (attr) =>
  new Set([...cssText.matchAll(new RegExp(`\\[${attr}=['"]?([\\w-]+)`, 'g'))].map((m) => m[1]))

function checkTokens(file, text) {
  for (const [, name] of text.matchAll(/`(--[\w-]+?)(-\*)?`/g)) {
    if (name.endsWith('-')) continue
    const prefix = name
    const ok = defined.has(name) || [...defined].some((d) => d.startsWith(`${prefix}-`))
    if (!ok) problems.push(`${file}: CSS 变量 ${name} 在 tokens.css 与 src/theme 里都没有定义`)
  }
  for (const [attr, quoted] of [...text.matchAll(/(data-theme|data-density)="([^`]+?)"`/g)].map((m) => [m[1], m[2]])) {
    const have = attrValues(attr)
    for (const value of quoted.split(/["|\s]+/).filter(Boolean))
      if (!have.has(value)) problems.push(`${file}: ${attr}="${value}" 在 CSS 里没有对应的选择器`)
  }
}

function checkRefs(file, text) {
  for (const [, rel] of text.matchAll(/node_modules\/@katana-ui\/react\/([\w./-]+)/g)) {
    const clean = rel.replace(/[.)]+$/, '')
    if (!shipped(clean)) problems.push(`${file}: 引用的 ${clean} 不在 package.json 的 files 里`)
    else if (!existsSync(join(pkgDir, clean))) problems.push(`${file}: 引用的 ${clean} 不存在`)
  }
  for (const [spec] of text.matchAll(/@katana-ui\/react(?:\/[\w.-]+)*/g)) {
    if (spec.startsWith('@katana-ui/react/api') || spec.startsWith('@katana-ui/react/skills')) continue
    if (!exportsOk(spec)) problems.push(`${file}: 出口 ${spec} 不存在`)
  }
}

const skillsDir = join(pkgDir, 'skills')
for (const name of readdirSync(skillsDir)) {
  const file = `skills/${name}/SKILL.md`
  if (!existsSync(join(pkgDir, file))) {
    problems.push(`${file}: 缺 SKILL.md`)
    continue
  }
  const text = readFileSync(join(pkgDir, file), 'utf8')
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!fm) {
    problems.push(`${file}: 缺 frontmatter`)
    continue
  }
  const field = (k) => new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(fm[1])?.[1]?.trim()
  if (field('name') !== name) problems.push(`${file}: name 要等于目录名 ${name}`)
  const description = field('description')
  if (!description) problems.push(`${file}: 缺 description`)
  else if (description.length > 1024) problems.push(`${file}: description 超过 1024 字`)
  const lines = text.slice(fm[0].length).split('\n').length
  if (lines > 500) problems.push(`${file}: 正文 ${lines} 行，超过 500`)
  checkRefs(file, text)
  checkTokens(file, text)
}
checkRefs('llms.txt', readFileSync(join(pkgDir, 'llms.txt'), 'utf8'))
for (const f of ['skills', 'llms.txt', 'api'])
  if (!pkg.files.includes(f)) problems.push(`package.json 的 files 缺 ${f}`)

if (problems.length) {
  for (const p of problems) process.stdout.write(`✗ ${p}\n`)
  process.exit(1)
}
process.stdout.write('随包技能检查通过\n')
