// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
// @ts-expect-error 纯 JS 脚本，没有类型声明
import {
  compare,
  countCssExits,
  countCssScopes,
  countText,
  KINDS,
  readBaseline,
  scan,
} from '../scripts/design-ratchet.mjs'

// 视觉写法的棘轮：直读色阶、阴影（裸色/负扩展/彩晕）、裸颜色字面量、像素微调、侧边条、全大写、
// 扁平控件策略、退场动画层叠、跨表裸类冲突、!important，逐文件计数，只许比 design-baseline.json 少。
// 规则与豁免写法见 scripts/design-ratchet.mjs 文件头与 AGENTS.md「Token」一节。
type Row = { kind: string; file: string; n: number; base: number }
const ZERO_ROW = (KINDS as readonly string[]).map(() => 0)

describe('视觉棘轮', () => {
  const { over, under } = compare(scan(), readBaseline()) as { over: Row[]; under: Row[] }

  it('没有比基线多的：新代码读 characteristics 与语义 token、阴影用 --shadow-*、对齐靠盒子、遵守扁平控件与退场层叠', () => {
    const lines = over.map((o) => `${o.kind} ${o.file}: 基线 ${o.base}，现在 ${o.n}`)
    expect(
      lines,
      '改成令牌或修正层叠；确属合理例外，在那一行或上一行写 `design-ok: 原因`（规则见 scripts/design-ratchet.mjs）',
    ).toEqual([])
  })

  it('修掉的要收紧基线：跑 node scripts/design-ratchet.mjs --lower', () => {
    expect(under.map((u) => `${u.kind} ${u.file}: 基线 ${u.base}，现在 ${u.n}`)).toEqual([])
  })
})

describe('检查器自己能红：每一类的坏写法都数得出来，好写法与豁免不算', () => {
  const kinds = ['scale', 'shadow', 'literal', 'nudge', 'stripe', 'caps', 'control', 'exit', 'important'] as const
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
      '.card { box-shadow: 0 6px 12px -6px var(--k-surface-raised-background); }',
      '.glow { box-shadow: 0 0 6px var(--k-status-ok-foreground); }',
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
    control: [
      '.k-foo-btn { border-radius: 9999px; }',
      '.k-foo-tab { height: 28px; border-radius: 14px; }',
      '.k-foo-chip { background: var(--k-surface-raised-background); box-shadow: inset 0 0 0 1px var(--k-border); }',
      '.k-foo-btn { backdrop-filter: blur(8px); }',
      '.k-foo-btn { background: linear-gradient(var(--k-a), var(--k-b)); }',
    ],
    exit: [
      '.k-pop[data-closed] { animation: out 120ms; }\n.k-wrap .k-pop.is-in { animation: in 120ms; }',
      "[data-slot='popover-content'][data-closed] { animation: out 120ms; }\n" +
        ".wrap [data-slot='popover-content'] { animation: in 120ms; }",
    ],
    important: ['.k-demo { display: none !important; }'],
  }

  for (const kind of kinds)
    it(`${kind} 一类`, () => {
      for (const line of bad[kind]) expect(countText(line)[kind], line).toBeGreaterThan(0)
    })

  it('scope 与跨表 exit 一类：跨文件冲突与退场覆盖都能红，豁免不红', () => {
    expect(
      countCssScopes([
        { file: 'src/theme/a.css', text: '.k-dup { color: var(--k-text-primary); }' },
        { file: 'src/theme/b.css', text: '.k-dup { opacity: 0.8; }' },
      ]),
    ).toEqual({ 'src/theme/a.css': 1, 'src/theme/b.css': 1 })
    expect(
      countCssScopes([
        { file: 'src/theme/a.css', text: '/* design-ok: 共享状态类 */\n.k-dup { color: var(--k-text-primary); }' },
        { file: 'src/theme/b.css', text: '.k-dup { opacity: 0.8; }' },
      ]),
    ).toEqual({})
    expect(
      countCssExits([
        { file: 'src/theme/motion.css', text: "[data-slot='dialog-content'][data-closed] { animation: out 120ms; }" },
        {
          file: 'src/theme/custom.css',
          text: ".k-wrap [data-slot='dialog-content'] { animation: in 120ms; }",
        },
      ]),
    ).toEqual({ 'src/theme/custom.css': 1 })
    expect(
      countCssExits([
        { file: 'src/theme/motion.css', text: "[data-slot='dialog-content'][data-closed] { animation: out 120ms; }" },
        {
          file: 'src/theme/custom.css',
          text: "[data-slot='dialog-content']:not([data-closed]) { animation: in 120ms; }",
        },
      ]),
    ).toEqual({})
    expect(
      countCssExits([
        {
          file: 'src/theme/motion.css',
          text: ".pop[data-state='closed'] { animation: out 120ms; }\n.pop[data-state='open'] { animation: in 120ms; }",
        },
      ]),
    ).toEqual({})
    expect(
      countCssExits([
        {
          file: 'src/theme/motion.css',
          text: '.pop[data-closed] { animation: out 120ms; }\n.pop[data-open] { animation: in 120ms; }',
        },
      ]),
    ).toEqual({})
    expect(
      countCssExits([
        {
          file: 'src/theme/demo.css',
          text: [
            '.pop[data-closed] { animation: out 120ms; }',
            '.special .pop[data-closed] { animation: out-special 120ms; }',
            '.wrap .pop { animation: in 180ms; }',
          ].join('\n'),
        },
      ]),
    ).toEqual({ 'src/theme/demo.css': 1 })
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
      'border-left: 1px solid var(--k-separable-bold-borderColor);',
      'text-transform: none;',
      'border-left: 3px solid red; /* design-ok: 方角整行的标记 */',
      '.k-foo-btn { border-radius: 6px; background: var(--k-actionable-background); }',
      '.k-foo-btn:hover { background: var(--k-actionable-background); box-shadow: inset 0 0 0 1px var(--k-border); }',
      '.k-foo-btn { border-radius: 9999px; /* design-ok: 明确需要的胶囊 */ }',
      '.k-demo { display: none !important; /* design-ok: 覆盖第三方行内样式 */ }',
      '.k-pop { animation: in 120ms; }\n.k-pop[data-closed] { animation: out 120ms; }',
    ]
    for (const line of ok) expect(Object.values(countText(line)), line).toEqual(ZERO_ROW)
  })

  it('上一行写了 design-ok 也豁免', () => {
    expect(Object.values(countText('/* design-ok: 复选框里的勾，几何本身 */\ntop: 1px;'))).toEqual(ZERO_ROW)
  })
})
