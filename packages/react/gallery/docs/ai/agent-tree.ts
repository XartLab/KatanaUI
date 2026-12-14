// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2450,
  id: 'agent-tree',
  group: 'ai',
  cardHeight: 380,
  title: 'AgentTree Agent 树',
  summary:
    '一次多 Agent 运行里，编排 Agent 派生子 Agent、子 Agent 再派生，画成一棵卡片树：每张卡写名字、模型、状态、任务（前面一排工具小方块，多于 4 个摆 3 个加 +N）、花费（有子的写整个分支的花费）与耗时；排队与停下的卡和通向它的线变淡。头一行合计几个 Agent、在跑、要你、失败与总花费（读屏会播）。宽于 560px 时第一层子 Agent 在根下面并排，再往下挂在各自的父下面；窄了每层往里缩。要你、失败与带步骤的卡 Enter 或点开小窗：步骤清单、问题或失败原因、「批准 / 拒绝」「重试 / 不管了」（给了 onResolve）。件不取时间（在跑的耗时量到调用方给的 now）；回答只回调人的决定，状态由调用方的数据改。树的键盘复用 TraceWaterfall 的 moveSpan。功能参照 affectUI 的 Agent Tree（affectui.com/components/agent-tree，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['AgentTree', 'agentElapsed', 'agentTotals', 'branchCost', 'visibleAgents'],
  propParts: [
    { part: 'AgentTree', note: '收起的分支 collapsed 受控或 defaultCollapsed 不受控；花费与时间写法由调用方给。' },
    { part: 'branchCost', note: '纯函数：分支花费（自己加整棵子树，不是有限数字的不算）。' },
    { part: 'agentElapsed', note: '纯函数：耗时，没结束量到 now；开始在将来算 0。' },
    { part: 'agentTotals', note: '纯函数：几个 Agent、在跑、要你、失败、做完与花费。' },
    { part: 'visibleAgents', note: '纯函数：按收起的分支展开成可见行（读的次序）。' },
  ],
  states: [
    '在跑：状态字强调色。做完：ok。要你：warn 边与字。失败：danger 边与字。',
    '排队、停了：卡 55%，通向它的线变虚。',
    '收起：chevron 朝右，aria-expanded 为假，子卡不画。',
    '小窗：步骤清单（每步一个状态点）、问题或失败原因、回答钮（给了 onResolve）。',
    '窄于 560px：每层往里缩 20px，线在左边。',
  ],
  donts: [
    '不要拿它看几个 Agent 随时间的分工：用 AgentLanes。',
    '不要拿它看几个并行的主 Agent：用 AgentFleet。',
    '不要拿它看常驻的小组与上下文：用 AgentCrew。',
  ],
  composition:
    'AgentTree\n  头（标题 · 合计 status）\n  ul tree\n    li treeitem（卡：chevron · 名字 · 模型 · 状态 · 工具小方块 · 任务 · 花费 · 耗时；Popover 小窗）\n      ul group（子 Agent）\n  键位说明',
  keys: [
    ['Tab', '进树（一个停点）'],
    ['↑ ↓', '上一张 / 下一张卡'],
    ['→', '收着的先展开，展开的到第一个子'],
    ['←', '展开的先收起，否则回父'],
    ['Home / End', '第一张 / 最后一张'],
    ['Enter', '选中这张卡；要你、失败、带步骤的打开小窗'],
    ['Space', '有子的收起或展开，没子的同 Enter'],
    ['Esc', '关小窗，焦点回卡'],
  ],
  guidance: {
    aliases: ['Agent Tree', 'Orchestrator tree', 'Sub-agents', 'Agent 树', '子 Agent'],
    use: [
      '一次运行里子 Agent 还会派生子 Agent，要看哪条分支在跑、哪条要你、哪条最贵。',
      '运行中每次重建 root 交给件；在跑的耗时要显示就给 now。',
      '回答（批准、重试……）落库时接 onResolve，再改数据里的状态。',
      '子级展开收起走 Collapsible 的测量高度（--dur-snappy，收 --dur-exit），可中途掉头；空格与方向键触发的整棵树直接到位。',
    ],
    avoid: ['常驻的小组用 AgentCrew。', '几个并行的主 Agent 用 AgentFleet。'],
    a11y: [
      'role=tree，每张卡是带层级的 treeitem，读屏名写名字、状态、任务、花费与耗时；有子的带 aria-expanded。',
      '卡里没有可聚焦的钮（nested-interactive）：收起展开走 ← →，小窗走 Enter。',
      '小窗是带名字的 dialog，打开时焦点到第一个回答，Esc 关了回卡；合计在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
