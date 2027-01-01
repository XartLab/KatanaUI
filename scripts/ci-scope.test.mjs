// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  affectedWorkspacePackages,
  computeCiScope,
  FULL_E2E_SHARDS,
  FULL_SHOTS_SHARDS,
  loadWorkspaceGraph,
} from './ci-scope.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

test('工作区依赖图：tokens / dots / logos 均传递波及 @katana-ui/react', () => {
  const graph = loadWorkspaceGraph(repoRoot)
  assert.ok(graph.pkgs.has('@katana-ui/tokens'))
  assert.ok(graph.pkgs.has('@katana-ui/react'))
  const fromTokens = affectedWorkspacePackages(['packages/tokens/src/tokens.json'], graph)
  assert.ok(fromTokens.all.includes('@katana-ui/tokens'))
  assert.ok(fromTokens.all.includes('@katana-ui/dots'))
  assert.ok(fromTokens.all.includes('@katana-ui/react'))
  const fromLogos = affectedWorkspacePackages(['packages/logos/src/index.ts'], graph)
  assert.deepEqual(fromLogos.all, ['@katana-ui/logos', '@katana-ui/react'])
})

test('main 分支与 workflow_dispatch 一律全量，不丢任何检查项', () => {
  const onMain = computeCiScope({ repoRoot, event: 'push', changed: ['README.md'] })
  assert.equal(onMain.mode, 'full')
  assert.equal(onMain.run_shots, true)
  assert.deepEqual(onMain.shots_shards, FULL_SHOTS_SHARDS)
  assert.equal(onMain.run_memleak, true)
  assert.equal(onMain.run_e2e, true)
  assert.deepEqual(onMain.e2e_shards, FULL_E2E_SHARDS)
  assert.equal(onMain.run_visual, false)

  const onManual = computeCiScope({ repoRoot, event: 'workflow_dispatch', changed: ['README.md'] })
  assert.equal(onManual.mode, 'full')
  assert.equal(onManual.run_visual, true)
  assert.deepEqual(onManual.e2e_shards, FULL_E2E_SHARDS)
})

test('纯文档改动：跳过浏览器套件（gate 仍全量运行）', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['README.md', 'docs/engineering.md'],
  })
  assert.equal(scope.mode, 'scoped')
  assert.equal(scope.run_shots, false)
  assert.equal(scope.run_memleak, false)
  assert.equal(scope.run_e2e, false)
  assert.equal(scope.run_visual, false)
})

test('全局底座与工作流文件改动保守回退全量', () => {
  for (const file of [
    '.github/workflows/ci.yml',
    'pnpm-lock.yaml',
    'packages/tokens/src/tokens.json',
    'packages/react/src/ui.css',
    'packages/react/browser/settle.ts',
    'scripts/ci-scope.mjs',
  ]) {
    const scope = computeCiScope({ repoRoot, event: 'pull_request', changed: [file] })
    assert.equal(scope.mode, 'full', `${file} 必须触发全量`)
    assert.deepEqual(scope.e2e_shards, FULL_E2E_SHARDS)
    assert.deepEqual(scope.shots_shards, FULL_SHOTS_SHARDS)
    assert.equal(scope.run_visual, true)
    assert.equal(scope.run_memleak, true)
  }
})

test('单组件 PR（toast-stack）：精准命中对应截图与 E2E，不起多余切片', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/src/katana/toast-stack.tsx'],
  })
  assert.equal(scope.mode, 'scoped')
  assert.equal(scope.run_shots, true)
  assert.equal(scope.shots_mode, 'scoped')
  assert.deepEqual(scope.shots_shards, [1])
  assert.ok(scope.shots_files.includes('browser/katana.browser.test.tsx'))
  assert.equal(scope.run_e2e, true)
  assert.equal(scope.e2e_mode, 'scoped')
  assert.deepEqual(scope.e2e_shards, [1])
  assert.ok(scope.e2e_files.includes('e2e/toast-stack.spec.ts'))
  assert.equal(scope.e2e_a11y_grep, '文档站(?:外壳)? (?:toast-stack)（')
  assert.equal(scope.run_memleak, false)
})

test('无组件截图覆盖的组件（funding-rate）：经多导出演示文件仍精准命中，不误扩全量', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/src/blocks/funding-rate/funding-rate.tsx'],
  })
  assert.equal(scope.mode, 'scoped')
  assert.equal(scope.run_shots, true)
  assert.equal(scope.shots_mode, 'scoped')
  assert.ok(scope.shots_files.includes('browser/account.browser.test.tsx'))
  assert.equal(scope.run_visual, true)
  assert.equal(scope.visual_mode, 'scoped')
  assert.ok(scope.visual_main_only.includes('graphite--funding-rate'))
  assert.ok(scope.visual_main_only.includes('console--funding-rate'))
  assert.equal(scope.run_e2e, true)
  assert.equal(scope.e2e_mode, 'scoped')
  assert.ok(scope.e2e_files.includes('e2e/account.spec.ts'))
  assert.equal(scope.e2e_a11y_grep, '文档站(?:外壳)? (?:funding-rate)（')
  assert.equal(scope.run_memleak, false)
})

test('无组件截图覆盖的独立组件（sunburst）：命中对应 visual 与 a11y 页面而非跳过', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/src/blocks/sunburst/sunburst.tsx'],
  })
  assert.equal(scope.mode, 'scoped')
  assert.equal(scope.run_visual, true)
  assert.equal(scope.visual_mode, 'scoped')
  assert.ok(scope.visual_main_only.includes('graphite--sunburst'))
  assert.ok(scope.visual_main_only.includes('console--sunburst'))
  assert.equal(scope.run_e2e, true)
  assert.equal(scope.e2e_mode, 'scoped')
  assert.equal(scope.e2e_a11y_grep, '文档站(?:外壳)? (?:sunburst)（')
})

test('高频共用原语（button 真实影响超过阈值）：保守回退全量', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/src/primitives/button.tsx'],
  })
  assert.equal(scope.mode, 'full')
  assert.equal(scope.visual_mode, 'full')
  assert.equal(scope.e2e_mode, 'full')
  assert.deepEqual(scope.e2e_shards, FULL_E2E_SHARDS)
})

test('memleak 覆盖的组件（intraday-chart）变动必须触发 memleak', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/src/cn/intraday-chart.tsx'],
  })
  assert.equal(scope.run_memleak, true)
})

test('仅改单个 E2E 用例：只跑该用例且不跑 shots / visual / memleak', () => {
  const scope = computeCiScope({
    repoRoot,
    event: 'pull_request',
    changed: ['packages/react/e2e/toast-stack.spec.ts'],
  })
  assert.equal(scope.mode, 'scoped')
  assert.equal(scope.run_shots, false)
  assert.equal(scope.run_visual, false)
  assert.equal(scope.run_memleak, false)
  assert.equal(scope.run_e2e, true)
  assert.equal(scope.e2e_mode, 'scoped')
  assert.equal(scope.e2e_files, 'e2e/toast-stack.spec.ts')
  assert.equal(scope.e2e_a11y_grep, '')
})
