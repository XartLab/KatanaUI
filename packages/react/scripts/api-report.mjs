#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 公开接口快照（#398，照 lightweight-charts 的 dts-changes 任务）：每个 JS 出口把类型声明打包，提交在 api/（共用的声明在 api/_shared/）。
// --check 只比类型的形状：注释改了、声明在共用块之间搬了家都不算接口变了（只提示顺手刷新）；形状或某个出口给出的名字变了才红。
// 用法：node scripts/api-report.mjs（重新生成）/ --check（只比对）
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite-plus/pack'
import { compareSnapshots, entryFileName, sourceEntries } from './package-gates-lib.mjs'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const apiDir = join(pkgDir, 'api')
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const check = process.argv.includes('--check')
const entries = Object.fromEntries(sourceEntries(pkg).map(([name, source]) => [entryFileName(name), source]))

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
const read = (dir, prefix = '') =>
  existsSync(dir)
    ? Object.fromEntries(
        readdirSync(dir, { recursive: true, encoding: 'utf8' })
          .filter((f) => f.endsWith('.d.ts'))
          .map((f) => [f, prefix + strip(readFileSync(join(dir, f), 'utf8'))]),
      )
    : {}
const fresh = read(outDir, header)
rmSync(outDir, { recursive: true, force: true })

if (!check) {
  rmSync(apiDir, { recursive: true, force: true })
  for (const [f, text] of Object.entries(fresh)) {
    mkdirSync(dirname(join(apiDir, f)), { recursive: true })
    writeFileSync(join(apiDir, f), text)
  }
  process.stdout.write(`公开接口快照已写到 api/（${Object.keys(fresh).length} 个文件）\n`)
  process.exit(0)
}

const committed = read(apiDir)
const result = compareSnapshots(
  committed,
  fresh,
  Object.keys(entries).map((e) => `${e}.d.ts`),
)
if (result.same) {
  process.stdout.write(`公开接口快照一致（${Object.keys(committed).length} 个文件）\n`)
  process.exit(0)
}
if (result.shapeSame) {
  process.stdout.write('接口的形状没变（只是注释或共用块里的位置变了）：顺手跑 pnpm api 刷新快照。\n')
  process.exit(0)
}
for (const { file, gone, added } of result.exports) {
  if (gone.length) process.stdout.write(`✗ ${file} 不再给出：${gone.join(', ')}（破坏性改动）\n`)
  if (added.length) process.stdout.write(`✗ ${file} 新给出：${added.join(', ')}\n`)
}
process.stdout.write(`✗ 类型形状：+${result.added.length} / -${result.removed.length} 行\n`)
for (const l of result.removed.slice(0, 8)) process.stdout.write(`    - ${l.slice(0, 140)}\n`)
if (result.removed.length > 8) process.stdout.write(`    …还有 ${result.removed.length - 8} 行删掉或改了的\n`)
process.stdout.write(
  '公开接口变了：跑 pnpm api 更新快照随改动提交；删掉或改了的多半是破坏性改动，在 CHANGELOG 的 Changed 里写「Breaking：改了什么、怎么改」。\n',
)
process.exit(1)
