// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2410,
  id: 'fan-out-grid',
  group: 'ai',
  cardHeight: 260,
  title: 'FanOutGrid 分发网格',
  summary:
    '一个 Agent 把一件大活（给 300 只票补资金流、给 240 篇研报打标签）拆给很多 worker，每个子任务一格，按状态着色：排队灰、在跑强调色、重试 warn、成功 ok、失败 danger。头一行写任务、进度、剩余时间（没跑完的 × 跑完的平均耗时 ÷ 并行数）与花费合计；悬停或聚焦一格，下面写它的 worker、耗时、第几次、结果与错误，Enter 钉住。底下一排状态计数是开关钮（一次亮一种，其余格变淡），有失败的出「重试失败的」。进度每过一成播报一次。功能参照 affectUI 的 Fan-out Grid（affectui.com/components/fan-out-grid，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；花费写法由调用方给，在跑的格不做流光动画。演示数据是示例。',
  exports: ['FanOutGrid', 'fanCounts', 'fanEta', 'fanProgress'],
  propParts: [
    { part: 'FanOutGrid', note: '格子按 tasks 的次序摆；onSelect 收到钉住的任务或 null。' },
    { part: 'fanCounts', note: '纯函数：各状态的个数。' },
    { part: 'fanProgress', note: '纯函数：跑完（含失败）的占比。' },
    { part: 'fanEta', note: '纯函数：剩余时间，估不出来是 null。' },
  ],
  states: [
    '排队：轨道色。在跑：强调色。重试：warn。成功：ok。失败：danger。',
    '钉住：格子一圈焦点色，aria-pressed 为真。',
    '只看一种：那个计数钮按下，其余格降到 25%。',
    '有失败：底栏出「重试失败的」（给了 onRetry）。',
  ],
  donts: [
    '不要拿它看几个 Agent 各干什么：用 AgentLanes。',
    '不要拿它看一个队列的积压：用 AgentQueue。',
    '不要只靠格子颜色：详情与计数都写成字。',
  ],
  composition:
    'FanOutGrid\n  头（标题 · 任务 · 进度 · 剩余 · 花费）· 进度细条\n  ul（每格一个按钮）\n  详情一行（aria-describedby）\n  底栏（计数开关 group · Button 重试）\n  播报',
  keys: [
    ['Tab', '进格子（一个停点），再到计数开关与重试'],
    ['← →', '前一格 / 后一格'],
    ['↑ ↓', '上一行 / 下一行'],
    ['Home / End', '第一格 / 最后一格'],
    ['Enter / Space', '钉住或放开这一格的详情'],
    ['Esc', '放开钉住的格'],
  ],
  guidance: {
    aliases: ['Fan-out Grid', 'Map step', 'Batch progress', '分发', '批量进度'],
    use: ['一个 Agent 把一批同样的活（每只票、每篇研报一个）分给很多 worker，要看进度、失败与剩余时间。'],
    avoid: ['几个 Agent 各干各的用 AgentLanes。', '一个队列的积压用 AgentQueue。'],
    a11y: [
      '格子是一个 Tab 停点，方向键走；聚焦的格的详情经 aria-describedby 读出。',
      '状态计数是 aria-pressed 的开关钮，一次亮一种。',
      '进度每过一成在 aria-live 里播报一次，不逐格播。',
    ],
  },
} satisfies DocPage
