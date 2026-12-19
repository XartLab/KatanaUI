// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2440,
  id: 'flow-builder',
  group: 'blocks',
  cardHeight: 520,
  title: 'FlowBuilder 流程编排',
  summary:
    '一条自动化（收盘后拉数据 → 条件 → 发提醒 / 交给 Agent）自上而下摆在一块定高、两向滚动、拖空白处平移的画布上，打开时居中。第一步总是触发；每条线上一个「+」，点开是调用方给的模板菜单（流程为空时是「加触发」与触发模板）；条件步分出几条有名字的路并排画、最后汇回主线。步骤可在自己那一列里上下挪（Alt+↑↓）、删（Backspace；删条件步时第一条路的步骤留在原处）、撤销（Ctrl/⌘+Z）；选中一步回调 onSelect，检查器由调用方开。给了 onRun 且至少两步时出「测试运行」，跑的时候换成「停止」；每步的状态与开始、结束时间由调用方的 run 给，在跑的步写它的 note，整条路都跳过的变淡。件不取时间：耗时量到调用方给的 now。底座没用 Whiteboard：这里是有结构的流程（一个触发、分出的路汇回），结构由数据保证，键盘按读的次序走；自由连线的图用 Whiteboard。功能参照 affectUI 的 Flow Builder（affectui.com/components/flow-builder，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['FlowBuilder', 'flowElapsed', 'flowOrder', 'insertStep', 'moveStep', 'removeStep'],
  propParts: [
    { part: 'FlowBuilder', note: 'steps 受控或 defaultSteps 不受控，每次改动 onStepsChange 回整份新列表。' },
    { part: 'flowOrder', note: '纯函数：读的次序（键盘上下走的次序）。' },
    { part: 'insertStep', note: '纯函数：在插入点放一步；最外层插不到触发前面。' },
    { part: 'removeStep', note: '纯函数：删一步，返回新列表与该聚焦的那一步；触发后面还有步骤时返回 null。' },
    { part: 'moveStep', note: '纯函数：在自己那一列里上下挪一格，挪不动返回 null。' },
    { part: 'flowElapsed', note: '纯函数：一步跑了多久（量到 now）。' },
  ],
  states: [
    '空：只有一个虚线框的「加触发」。',
    '选中：卡片焦点色边、选中底色，aria-pressed 为真。',
    '在跑：强调色边，第二行换成 note、强调色，右边写耗时。',
    '通过：图标 ok 色。失败：danger 边与图标。跳过：整张卡 45%；整条路都跳过时路名与步骤 40%。',
    '窄于 480px：卡缩到 168px，两条路仍并排，耗时不写。',
  ],
  donts: [
    '不要拿它画自由连线的图：用 Whiteboard。',
    '不要拿它审 Agent 跑之前的计划：用 AiTaskList 或 PlanVsActual。',
    '不要拿它回看跑过的：用 TraceWaterfall。',
  ],
  composition:
    'FlowBuilder\n  头（名字 · Button 撤销 · Button 测试运行 / 停止）\n  画布 region\n    列：步骤 button（图标 · 名字 · detail 或 note · 耗时）· 「+」DropdownMenu（模板项）\n    条件步：短竖线 · 并排的路（路名 · 列 · 尾线）\n  键位说明（aria-describedby）· 播报',
  keys: [
    ['Tab', '依次走步骤与「+」'],
    ['↑ ↓ / ← →', '按读的次序到上一步 / 下一步（含路里的）'],
    ['Home / End', '第一步 / 最后一步'],
    ['Enter / Space', '选中或取消这一步；在「+」上打开模板菜单'],
    ['Alt+↑ / Alt+↓', '在自己那一列里上挪 / 下挪'],
    ['Backspace / Delete', '删这一步，焦点去它前面那一步'],
    ['Ctrl+Z / ⌘+Z', '撤销上一次改动'],
    ['Esc', '关菜单；再按清掉选中'],
  ],
  guidance: {
    aliases: ['Flow Builder', 'Workflow builder', 'Automation editor', '流程编排', '自动化'],
    use: [
      '盘后、告警触发的自动化要人搭：触发 → 动作 / Agent → 条件分路 → 提醒。',
      '要测试运行时给 onRun / onStop，每步的状态与时间经 run 回给件；时钟经 now 给。',
      '检查器（改一步的参数）由调用方在 onSelect 里开。',
    ],
    avoid: ['自由连线、要摆位置的图用 Whiteboard。', '回看跑过的一次用 TraceWaterfall。'],
    a11y: [
      '每步是 aria-pressed 的切换钮，读屏名写种类、名字与测试运行的状态；aria-describedby 写挪与删的键。',
      '每个「+」的读屏名写它加在哪；模板菜单是真的菜单，Esc 回到「+」。',
      '加、删、挪、撤销与测试运行的结果在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
