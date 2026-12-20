// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
// @ts-expect-error 纯 JS 脚本，没有类型声明
import { compare, countText, readBaseline, scan } from '../scripts/design-ratchet.mjs'

// 视觉写法的棘轮：直读色阶、阴影里写死颜色、裸颜色字面量、像素微调对齐，逐文件计数，只许比 design-baseline.json 少。
// 规则与豁免写法见 scripts/design-ratchet.mjs 文件头与 AGENTS.md「Token」一节。
type Row = { kind: string; file: string; n: number; base: number }

describe('视觉棘轮', () => {
  const { over, under } = compare(scan(), readBaseline()) as { over: Row[]; under: Row[] }

  it('没有比基线多的：新代码读 characteristics 与语义 token、阴影用 --shadow-*、对齐靠盒子', () => {
    const lines = over.map((o) => `${o.kind} ${o.file}: 基线 ${o.base}，现在 ${o.n}`)
    expect(
      lines,
      '改成令牌；确属几何本身的偏移，在那一行写 `design-ok: 原因`（规则见 scripts/design-ratchet.mjs）',
    ).toEqual([])
  })

  it('修掉的要收紧基线：跑 node scripts/design-ratchet.mjs --lower', () => {
    expect(under.map((u) => `${u.kind} ${u.file}: 基线 ${u.base}，现在 ${u.n}`)).toEqual([])
  })
})

describe('检查器自己能红：每一类的坏写法都数得出来，好写法与豁免不算', () => {
  const kinds = ['scale', 'shadow', 'literal', 'nudge', 'stripe', 'caps'] as const
  const bad: Record<(typeof kinds)[number], string[]> = {
    scale: [
      'background: var(--bg-3);',
      'className="bg-ink-2 text-signal-up"',
      'border-alpha-white-6',
      'color: var(--signal-up)',
    ],
    shadow: [
      'box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);',
      'className="shadow-[0_1px_#000]"',
      'filter: drop-shadow(0 0 2px #000);',
    ],
    literal: ['color: #ff0000;', 'fill="#000"', 'color:#abc', 'background: rgb(1, 2, 3)'],
    nudge: [
      'top: 1px;',
      'className="mt-px"',
      'transform: translateY(-1px)',
      'vertical-align: -2px',
      'className="translate-y-[1px]"',
    ],
    stripe: [
      'border-left: 3px solid var(--k-accent);',
      'box-shadow: inset 2px 0 0 var(--k-accent);',
      'className="border-l-2"',
    ],
    caps: ['text-transform: uppercase;', 'className="text-xs uppercase"'],
  }

  for (const kind of kinds)
    it(`${kind} 一类`, () => {
      for (const line of bad[kind]) expect(countText(line)[kind], line).toBeGreaterThan(0)
    })

  it('令牌写法、注释、issue 号、color-mix 派生色、写了 design-ok 的行都不算', () => {
    const ok = [
      'color: var(--k-text-primary);',
      'box-shadow: var(--shadow-overlay);',
      'top: 0;',
      'className="bg-(--k-actionable-background)"',
      '// 原来是 var(--bg-3)',
      'width: 1px; /* 见 #190 */',
      'x = 1 // 见 #353',
      'background: color-mix(in srgb, var(--k-accent) 40%, transparent);',
      'top: 1px; /* design-ok: 右上角角标的几何偏移 */',
    ]
    ok.push(
      'border-left: 1px solid var(--k-separable-bold-borderColor);',
      'text-transform: none;',
      'border-left: 3px solid red; /* design-ok: 方角整行的标记 */',
    )
    for (const line of ok) expect(Object.values(countText(line)), line).toEqual([0, 0, 0, 0, 0, 0])
  })

  it('上一行写了 design-ok 也豁免', () => {
    expect(Object.values(countText('/* design-ok: 复选框里的勾，几何本身 */\ntop: 1px;'))).toEqual([0, 0, 0, 0, 0, 0])
  })
})
