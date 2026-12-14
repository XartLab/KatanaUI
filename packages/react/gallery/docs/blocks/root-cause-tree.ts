// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1300,
  id: 'root-cause-tree',
  group: 'blocks',
  cardHeight: 420,
  title: 'RootCauseTree 排查树',
  summary:
    '数据异常（缺 K、断流、对不上账）的排查：故障在最上一行，下面一层层假设，每行写门（任一 / 同时，父行才有）、状态（待查 / 在查 / 已排除 / 已确认）、标题与涉及的文件或数据源。已排除的行变淡、竖线变虚；已确认且没有子假设的是根因，从它到故障的一条线点亮。Enter 打开这一行的证据（结论、证据种类与原文、文件、检查时间），有 onAction 时根因下面有「修复」「从这里重跑」。只画缩进树，不画分叉图。状态是字加线型，不只靠颜色。功能参照 affectUI 的 Root Cause Tree（affectui.com/components/root-cause-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['RootCauseTree', 'flattenCauses', 'isRootCause', 'litPath', 'moveCause'],
  propParts: [
    { part: 'RootCauseTree', note: '证据面板受控或不受控（openId / defaultOpenId）；不给 onAction 证据只读。' },
    { part: 'flattenCauses', note: '纯函数：前序展开成行，故障一行在最前。' },
    { part: 'isRootCause', note: '纯函数：已确认且没有子假设。' },
    { part: 'litPath', note: '纯函数：每个根因与它到故障的祖先。' },
    { part: 'moveCause', note: '纯函数：树的键盘移动。' },
  ],
  states: [
    '待查：灰字。在查：warn 色字。',
    '已排除：整行变淡、删除线、竖线变虚线。',
    '已确认：danger 色字；没有子假设的是根因，整行淡 danger 底，到故障的竖线点亮。',
    '打开一行：行底变选中色，右侧（窄时下方）是证据；还没有证据写 noEvidence。',
  ],
  donts: [
    '不要拿它画谁调用了谁：用 TraceWaterfall。',
    '不要在件里判定根因：状态由排查的人或 Agent 写回。',
    '不要让「修复」直接改数据：onAction 交给调用方，走它自己的确认。',
  ],
  composition:
    'RootCauseTree\n  头（标题 · 计数）\n  tree（每行 treeitem：门 · 状态 · 标题 · 文件）\n  region（证据：结论 · 种类 · pre 原文 · 文件 · 时间 · Button × 2）',
  keys: [
    ['Tab', '进树（一个停点），再到证据原文与按钮'],
    ['↑ ↓', '上一行 / 下一行'],
    ['← / →', '回父行 / 到第一个子'],
    ['Home / End', '故障行 / 最后一行'],
    ['Enter / Space', '打开或收起这一行的证据'],
    ['Esc', '收起证据，焦点回到树上'],
  ],
} satisfies DocPage
