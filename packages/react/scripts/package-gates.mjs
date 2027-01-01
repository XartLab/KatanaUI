#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 发包这一面的快检（#398）：公开接口快照、使用方类型测试（含随包技能里的示例）、体积棘轮、随包技能。并行跑，任一失败退出码非 0。
// fast.mjs 在改到 src、api、type-tests、skills、llms.txt、package.json、tsconfig、vite.config.ts、size-budget.json 或这几个脚本时调它；pnpm test 也调它。
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOTS_DIR, ensureBuilt, LOGOS_DIR, logosTypesPath } from './package-gates-lib.mjs'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 使用方类型测试读 api/*.d.ts，其中引了 @katana-ui/logos；那个包的类型出口指向它的构建产物 lib/（types 条件）。
// lib/ 只在 pnpm install 时由它的 prepare 生成，门禁机器的工作目录里可能没有（2026-12-12，#324 在机器人上红：
// TS2307 Cannot find module '@katana-ui/logos'，本机删掉 lib/ 复现）。缺了就先构建一次，跟使用方拿到的发布物一致。
// 构建要在真实路径上跑：经 node_modules 的链接路径跑，tsc 把 logos 自己的 @types/react 认成
// 「@katana-ui/logos/node_modules/…」，推断类型报 TS2883（门禁机器 2026-12-12 在 322f317 上红，本机用链接路径 -p 复现）。
// @katana-ui/dots（点阵引擎，#303）同理：接口快照里引了它。
for (const linked of [LOGOS_DIR, DOTS_DIR]) {
  const dir = realpathSync(resolve(pkgDir, linked))
  const types = logosTypesPath(JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8')), linked)
  const built = ensureBuilt({
    exists: () => existsSync(resolve(pkgDir, types)),
    build: () =>
      spawnSync(process.execPath, [resolve(dir, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.build.json'], {
        cwd: dir,
        stdio: 'inherit',
      }).status,
  })
  if (built !== 0) process.exit(built)
}

const steps = [
  ['公开接口快照', process.execPath, ['scripts/api-report.mjs', '--check']],
  [
    '使用方类型测试',
    process.execPath,
    [resolve(pkgDir, 'node_modules/typescript/bin/tsc'), '-p', 'type-tests/tsconfig.json'],
  ],
  ['包体积', process.execPath, ['scripts/size.mjs']],
  ['随包技能', process.execPath, ['scripts/check-skills.mjs']],
  ['打包冒烟', process.execPath, ['scripts/pack-smoke.mjs', '--skip-deps-build']],
]

const results = await Promise.all(
  steps.map(
    ([label, cmd, args]) =>
      new Promise((done) => {
        const started = Date.now()
        const child = spawn(cmd, args, { cwd: pkgDir })
        let out = ''
        child.stdout.on('data', (d) => (out += d))
        child.stderr.on('data', (d) => (out += d))
        child.on('close', (code) => done({ label, code, out, secs: ((Date.now() - started) / 1000).toFixed(1) }))
      }),
  ),
)
for (const { label, code, out, secs } of results) {
  process.stdout.write(`${code === 0 ? '✓' : '✗'} ${label}（${secs}s）\n`)
  if (code !== 0 || process.argv.includes('--verbose')) process.stdout.write(out.replace(/^/gm, '    '))
}
process.exit(results.some((r) => r.code !== 0) ? 1 : 0)
