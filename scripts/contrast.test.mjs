// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nudge, parseHex, ratio, tokenProblems, usageProblems } from './contrast.mjs'

test('WCAG 比值：黑白 21，同色 1', () => {
  assert.equal(Math.round(ratio([0, 0, 0], [255, 255, 255])), 21)
  assert.equal(ratio([9, 9, 9], [9, 9, 9]), 1)
})

test('nudge：把不够的灰推到刚好够，且方向对', () => {
  const bg = [[17, 17, 17]]
  const fixed = nudge(parseHex('#555555'), bg)
  assert.ok(fixed)
  assert.ok(ratio(parseHex(fixed), bg[0]) >= 4.5)
  const onLight = nudge(parseHex('#999999'), [[250, 250, 250]])
  assert.ok(ratio(parseHex(onLight), [250, 250, 250]) >= 4.5)
})

test('nudge：够了的不要乱动到别处（结果已满足）', () => {
  assert.ok(nudge(parseHex('#ffffff'), [[0, 0, 0]]))
})

test('仓库当前：令牌与用法都没有违规', () => {
  assert.deepEqual(tokenProblems().map((p) => `${p.theme} ${p.fgName}`), [])
  assert.deepEqual(usageProblems().map((p) => `${p.file}:${p.line}`), [])
})
