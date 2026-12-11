#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 发包这一面的快检（#398）：公开接口快照、使用方类型测试（含随包技能里的示例）、体积棘轮、随包技能。并行跑，任一失败退出码非 0。
// fast.mjs 在改到 src、api、type-tests、skills、llms.txt、package.json、tsconfig、vite.config.ts、size-budget.json 或这几个脚本时调它；pnpm test 也调它。
import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const steps = [
  ['公开接口快照', process.execPath, ['scripts/api-report.mjs', '--check']],
  [
    '使用方类型测试',
    process.execPath,
    [resolve(pkgDir, 'node_modules/typescript/bin/tsc'), '-p', 'type-tests/tsconfig.json'],
  ],
  ['包体积', process.execPath, ['scripts/size.mjs']],
  ['随包技能', process.execPath, ['scripts/check-skills.mjs']],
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
