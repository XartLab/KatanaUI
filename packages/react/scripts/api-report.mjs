#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 公开接口快照（#398，照 lightweight-charts 的 dts-changes 任务）：每个 JS 出口把类型声明打成一个文件，提交在 api/。
// 接口一变，PR 的 diff 里就看得到；--check 时跟提交的快照不一致就红，并点出删掉的行（多半是破坏性改动）。
// 用法：node scripts/api-report.mjs（重新生成）/ --check（只比对）
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite-plus/pack'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const apiDir = join(pkgDir, 'api')
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const check = process.argv.includes('--check')

const entries = Object.fromEntries(
  Object.entries(pkg.exports)
    .filter(([, t]) => typeof t === 'object' && t.source?.endsWith('.ts'))
    .map(([name, t]) => [name === '.' ? 'index' : name.slice(2).replaceAll('/', '-'), t.source]),
)

const outDir = mkdtempSync(join(tmpdir(), 'katana-api-'))
const warn = console.warn
console.warn = (...a) =>
  String(a[0]).includes('TypeScript 7.0 does not yet have a stable API') ? undefined : warn(...a)
await build({
  cwd: pkgDir,
  config: false,
  entry: entries,
  outDir,
  tsconfig: 'tsconfig.build.json',
  dts: { emitDtsOnly: true },
  format: ['esm'],
  platform: 'neutral',
  clean: true,
  hash: false,
  outputOptions: { chunkFileNames: '_shared/[name].js', minifyInternalExports: false },
  logLevel: 'error',
})
console.warn = warn

const header =
  '// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。\n'
const strip = (text) => text.replace(/\/\/# sourceMappingURL=.*$/gm, '').trimEnd() + '\n'
const fresh = Object.fromEntries(
  readdirSync(outDir, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.d.ts'))
    .map((f) => [f, header + strip(readFileSync(join(outDir, f), 'utf8'))]),
)
rmSync(outDir, { recursive: true, force: true })

if (!check) {
  rmSync(apiDir, { recursive: true, force: true })
  mkdirSync(apiDir, { recursive: true })
  for (const [f, text] of Object.entries(fresh)) {
    mkdirSync(dirname(join(apiDir, f)), { recursive: true })
    writeFileSync(join(apiDir, f), text)
  }
  process.stdout.write(`公开接口快照已写到 api/（${Object.keys(fresh).length} 个文件）\n`)
  process.exit(0)
}

/** a 里有、b 里没有的行（按次数算：同一行在 a 里多出来的那几次也算）。 */
function minus(a, b) {
  const left = new Map()
  for (const l of b.split('\n')) left.set(l, (left.get(l) ?? 0) + 1)
  return a.split('\n').filter((l) => {
    const n = left.get(l) ?? 0
    if (n > 0) {
      left.set(l, n - 1)
      return false
    }
    return l.trim() !== ''
  })
}

const committed = existsSync(apiDir)
  ? readdirSync(apiDir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.d.ts'))
  : []
let failed = false
for (const f of new Set([...committed, ...Object.keys(fresh)])) {
  const before = committed.includes(f) ? readFileSync(join(apiDir, f), 'utf8') : null
  const after = fresh[f] ?? null
  if (before === after) continue
  failed = true
  if (before === null) {
    process.stdout.write(`✗ api/${f}：新文件（新出口或新的共用声明块）\n`)
    continue
  }
  if (after === null) {
    process.stdout.write(`✗ api/${f}：没了——出口删掉是破坏性改动\n`)
    continue
  }
  const removed = minus(before, after)
  const added = minus(after, before)
  process.stdout.write(`✗ api/${f}：+${added.length} / -${removed.length} 行\n`)
  for (const l of removed.slice(0, 8)) process.stdout.write(`    - ${l.trim().slice(0, 140)}\n`)
  if (removed.length > 8) process.stdout.write(`    …还有 ${removed.length - 8} 行删掉的\n`)
}
if (failed) {
  process.stdout.write(
    '公开接口变了：跑 pnpm api 更新快照随改动提交；删掉或改了的行多半是破坏性改动，在 CHANGELOG 的 Changed 里写「Breaking：改了什么、怎么改」。\n',
  )
  process.exit(1)
}
process.stdout.write(`公开接口快照一致（${committed.length} 个文件）\n`)
