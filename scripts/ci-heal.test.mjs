// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { classify, clean } from './ci-heal.mjs'

const pnpmEcho = ` [ELIFECYCLE] Test failed. See above for more details.
 Error: ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL
   × "pnpm recursive run" failed in /runner/_work/KatanaUI/packages/react`

describe('ci-heal 判定', () => {
  it('测试没出汇总行就退出、只有 pnpm 的转述：中断（#519 与 main 的 gate 就是这样）', () => {
    const log = ` ✓ src/lib/room.property.test.ts (14 tests) 221ms\n ✓ src/katana/loading-gate.test.ts (16 tests) 31ms\n${pnpmEcho}`
    assert.equal(classify(log).kind, 'infra')
  })

  it('vitest 的失败用例与汇总：真失败', () => {
    const log = ` ✓ a.test.ts (3 tests)\n     × 入口里的链接都通 7ms\n FAIL  src/x.test.ts > a\nAssertionError: expected [] \n Test Files  1 failed | 293 passed (294)\n${pnpmEcho}`
    const r = classify(log)
    assert.equal(r.kind, 'real')
    assert.ok(r.evidence.length > 0)
  })

  it('playwright 的失败行：真失败', () => {
    assert.equal(classify('  2 failed\n  393 passed (8.2m)\n##[error]  1) [dpr-1] › e2e/a.spec.ts:21:1 › x').kind, 'real')
  })

  it('类型错误与格式检查：真失败', () => {
    assert.equal(classify('src/a.ts(3,1): error TS2322: Type').kind, 'real')
    assert.equal(classify('Found 3 errors.').kind, 'real')
  })

  it('有失败证据，哪怕同时被杀过：先当真失败，让人看代码', () => {
    assert.equal(classify(' FAIL  src/x.test.ts\nKilled').kind, 'real')
  })

  it('runner 被关、内存不够、磁盘满：中断，并把痕迹带出来', () => {
    for (const sign of ['The runner has received a shutdown signal', 'JavaScript heap out of memory', 'ENOSPC: no space left']) {
      const r = classify(`running\n${sign}\n`)
      assert.equal(r.kind, 'infra')
      assert.match(r.evidence[0], /shutdown|heap|ENOSPC/)
    }
  })

  it('「0 failed」不算失败证据；颜色码与时间戳先清掉', () => {
    assert.equal(classify('Tests  0 failed | 12 passed\nENOSPC').kind, 'infra')
    assert.equal(clean('2026-12-20T06:24:57.2514058Z \x1b[31mboom\x1b[0m'), 'boom')
  })
})
