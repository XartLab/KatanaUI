// SPDX-License-Identifier: MIT
// 体积与依赖预算（#347 S4，对齐 Lightweight Charts 的「包体积 / 依赖数」两枚徽章）：
// package.json 每个 JS 入口单独打一份压缩后的 ES 包（依赖打进去、peer 依赖不打，跟消费方实际要下载的一致），量 gzip 字节数，跟 size-budget.json 比。
//   node scripts/size.mjs            比预算，超了退出码 1
//   node scripts/size.mjs --update   按当前体积重写预算（当前 × 1.05 向上取整到 KB），预期的增长用它收，随代码提交
//   node scripts/size.mjs --only ./quant,./cn   只量这几个入口（单测用它只量小入口）
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'vite-plus'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
// SIZE_BUDGET 只给测试用：指到一份压低的预算，看会不会红。
const budgetPath = process.env.SIZE_BUDGET ?? join(root, 'size-budget.json')
const args = process.argv.slice(2)
const update = args.includes('--update')
const onlyArg = args[args.indexOf('--only') + 1]
const only = args.includes('--only') && onlyArg ? new Set(onlyArg.split(',')) : null

/** peer 依赖与它们的子路径（react/jsx-runtime、zod/v4 这类）都不打进包。 */
const peers = Object.keys(pkg.peerDependencies ?? {})
const external = (id) => peers.some((p) => id === p || id.startsWith(`${p}/`))

/** exports 里有 source 字段的就是 JS 入口；CSS、JSON 那几条不量。 */
const entries = () =>
  Object.entries(pkg.exports)
    .filter(([, v]) => typeof v === 'object' && v.source)
    .map(([name, v]) => ({ name, source: join(root, v.source) }))

async function measure(entry) {
  const out = await build({
    configFile: false,
    logLevel: 'silent',
    root,
    resolve: { conditions: ['katana-source', 'module', 'browser', 'default'] },
    build: {
      write: false,
      minify: true,
      cssCodeSplit: false,
      lib: { entry: entry.source, formats: ['es'], fileName: 'entry' },
      rollupOptions: { external },
    },
  })
  const outputs = (Array.isArray(out) ? out : [out]).flatMap((o) => o.output)
  const js = outputs.filter((o) => o.type === 'chunk').map((o) => o.code)
  const code = js.join('\n')
  return { raw: Buffer.byteLength(code), gzip: gzipSync(code, { level: 9 }).length }
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`
const budget = JSON.parse(readFileSync(budgetPath, 'utf8'))
const deps = Object.keys(pkg.dependencies ?? {}).length
const rows = []
let failed = false

for (const entry of entries()) {
  if (only && !only.has(entry.name)) continue
  const size = await measure(entry)
  const limit = budget.entries[entry.name]
  const over = limit !== undefined && size.gzip > limit
  if (limit === undefined && !update) failed = true
  if (over) failed = true
  rows.push({ entry, size, limit, over })
  if (update) budget.entries[entry.name] = Math.ceil((size.gzip * 1.05) / 1024) * 1024
}
if (deps > budget.maxDependencies && !update) failed = true

console.log('入口'.padEnd(18), 'gzip'.padStart(10), '预算'.padStart(10), '未压缩'.padStart(10))
for (const { entry, size, limit, over } of rows)
  console.log(
    entry.name.padEnd(18),
    kb(size.gzip).padStart(10),
    (limit === undefined ? '没有预算' : kb(limit)).padStart(10),
    kb(size.raw).padStart(10),
    over ? '  ✗ 超预算' : '',
  )
console.log(
  `dependencies：${deps} 个（上限 ${budget.maxDependencies}）${deps > budget.maxDependencies ? '  ✗ 超上限' : ''}`,
)

if (update) {
  if (!only) {
    const names = new Set(entries().map((e) => e.name))
    for (const name of Object.keys(budget.entries)) if (!names.has(name)) delete budget.entries[name]
  }
  writeFileSync(budgetPath, `${JSON.stringify(budget, null, 2)}\n`)
  console.log('已按当前体积重写 size-budget.json')
} else if (failed) {
  console.error(
    '体积或依赖超预算（或新入口没有预算）：确实要长，跑 pnpm size --update 收为新预算并在 PR 里写为什么长。',
  )
  process.exit(1)
}
