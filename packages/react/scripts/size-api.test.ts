// SPDX-License-Identifier: MIT
// 两把尺（#347 S4）自己要能失败：API 报告被改了要红，体积超预算要红。只跑小入口，几秒内完成。
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const run = (script: string, args: string[], env: Record<string, string>) =>
  spawnSync(process.execPath, [join(root, 'scripts', script), ...args], {
    cwd: root,
    env: { ...process.env, ...env },
    encoding: 'utf8',
  })

describe('门禁的两把尺能失败（#347 S4）', () => {
  it('API 报告：已提交的报告被改了一行，比对退出 1 并点名文件', { timeout: 60_000 }, () => {
    const dir = mkdtempSync(join(tmpdir(), 'api-report-'))
    cpSync(join(root, 'api'), dir, { recursive: true })
    const file = join(dir, 'scenarios.api.md')
    writeFileSync(file, readFileSync(file, 'utf8').replace('function scenario(', 'function scenarioRenamed('))
    const result = run('api-report.mjs', [], { API_REPORT_DIR: dir })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('scenarios.api.md')
  })

  it('体积：把场景库的预算压到 1 KB，退出 1 并点名入口', { timeout: 60_000 }, () => {
    const dir = mkdtempSync(join(tmpdir(), 'size-budget-'))
    const budget = join(dir, 'size-budget.json')
    writeFileSync(budget, JSON.stringify({ maxDependencies: 99, entries: { './scenarios': 1024 } }))
    const result = run('size.mjs', ['--only', './scenarios'], { SIZE_BUDGET: budget })
    expect(result.status).toBe(1)
    expect(result.stdout).toMatch(/\.\/scenarios.*超预算/)
  })
})
