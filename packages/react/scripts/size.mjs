#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 包体积棘轮（#398，照 lightweight-charts 的 .size-limit.js）：每个 JS 出口打一次包（依赖不算进来、压缩、brotli），
// 量「出口自己 + 它静态引到的块」的大小，跟 size-budget.json 比：超了就红；变小了提示 --lower 把预算收紧一起提交。
// 新出口没有预算也红：加多少要自己决定。用法：node scripts/size.mjs [--lower] [--json]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants } from 'node:zlib'
import { build } from 'vite-plus'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8'))
const budgetPath = resolve(pkgDir, 'size-budget.json')
const budget = JSON.parse(readFileSync(budgetPath, 'utf8'))
const args = process.argv.slice(2)

/** 预算留的余量：量出来的数向上取到这么多字节的整倍数，小改动不用每次动预算。 */
export const BUDGET_STEP = 512

const entries = Object.fromEntries(
  Object.entries(pkg.exports)
    .filter(([, target]) => typeof target === 'object' && target.source?.endsWith('.ts'))
    .map(([name, target]) => [
      name === '.' ? 'root' : name.slice(2).replaceAll('/', '-'),
      resolve(pkgDir, target.source),
    ]),
)
const deps = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})]
const external = (id) => deps.some((d) => id === d || id.startsWith(`${d}/`)) || id.startsWith('node:')

const out = await build({
  configFile: false,
  root: pkgDir,
  logLevel: 'silent',
  resolve: { conditions: ['source'] },
  build: {
    write: false,
    minify: true,
    cssCodeSplit: true,
    lib: { entry: entries, formats: ['es'] },
    rolldownOptions: { external },
  },
})
const chunks = new Map(
  (Array.isArray(out) ? out[0] : out).output.filter((o) => o.type === 'chunk').map((c) => [c.fileName, c]),
)
const brotli = (code) => brotliCompressSync(code, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length
const sizeOf = new Map([...chunks].map(([name, chunk]) => [name, brotli(chunk.code)]))

function closure(fileName, seen = new Set()) {
  if (seen.has(fileName)) return seen
  seen.add(fileName)
  for (const dep of chunks.get(fileName)?.imports ?? []) if (chunks.has(dep)) closure(dep, seen)
  return seen
}

const measured = {}
for (const chunk of chunks.values()) {
  if (!chunk.isEntry) continue
  measured[chunk.name] = [...closure(chunk.fileName)].reduce((sum, f) => sum + sizeOf.get(f), 0)
}

if (args.includes('--json')) {
  process.stdout.write(`${JSON.stringify(measured, null, 2)}\n`)
  process.exit(0)
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`
const ceil = (n) => Math.ceil(n / BUDGET_STEP) * BUDGET_STEP
let failed = false
let canLower = false
const next = {}
for (const [name, size] of Object.entries(measured).toSorted(([a], [b]) => a.localeCompare(b))) {
  const limit = budget[name]
  next[name] = limit === undefined ? ceil(size) : Math.min(limit, ceil(size))
  if (limit === undefined) {
    failed = true
    process.stdout.write(
      `✗ ${name}：${kb(size)}，没有预算——在 size-budget.json 里加 "${name}": ${ceil(size)}（这个数是要你决定的）\n`,
    )
  } else if (size > limit) {
    failed = true
    process.stdout.write(`✗ ${name}：${kb(size)}，超过预算 ${kb(limit)}（+${kb(size - limit)}）\n`)
  } else {
    if (ceil(size) < limit) canLower = true
    process.stdout.write(`  ${name}：${kb(size)} / ${kb(limit)}\n`)
  }
}
for (const name of Object.keys(budget))
  if (!(name in measured)) process.stdout.write(`! ${name} 在预算里但已经不是出口：从 size-budget.json 删掉\n`)

if (args.includes('--lower') && !failed) {
  writeFileSync(budgetPath, `${JSON.stringify(next, null, 2)}\n`)
  process.stdout.write('预算已收紧，随改动一起提交。\n')
} else if (canLower) process.stdout.write('有出口变小了：跑 node scripts/size.mjs --lower 把预算收紧，一起提交。\n')
process.exit(failed ? 1 : 0)
