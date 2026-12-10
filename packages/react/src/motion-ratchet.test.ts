// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
// @ts-expect-error 纯 JS 脚本，没有类型声明
import { compare, readBaseline, scan } from '../scripts/motion-ratchet.mjs'

// 动效统一的棘轮（#350）：写死的时长与曲线、Tailwind 的 duration-* 类、motion/react 手写参数、没有按下反馈的原生 button，
// 逐文件计数，只许比 motion-baseline.json 少。规则与豁免写法见 scripts/motion-ratchet.mjs 文件头，文档站「设计决策 · 状态切换」。
type Row = { kind: string; file: string; n: number; base: number }

describe('动效棘轮', () => {
  const { over, under } = compare(scan(), readBaseline()) as { over: Row[]; under: Row[] }

  it('没有比基线多的：新写的动效只用令牌（lib/motion.ts、var(--dur-*|--ease-*)），可点的原生 button 带 k-press*', () => {
    const lines = over.map((o) => `${o.kind} ${o.file}: 基线 ${o.base}，现在 ${o.n}`)
    expect(
      lines,
      '改成令牌；确属在「跑」的转圈、刻意的装饰节奏，在那一行写 `motion-ok: 原因`（规则见 scripts/motion-ratchet.mjs）',
    ).toEqual([])
  })

  it('修掉的要收紧基线：跑 node scripts/motion-ratchet.mjs --lower', () => {
    expect(under.map((u) => `${u.kind} ${u.file}: 基线 ${u.base}，现在 ${u.n}`)).toEqual([])
  })
})
