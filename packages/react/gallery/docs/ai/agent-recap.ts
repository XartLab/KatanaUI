// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2370,
  id: 'agent-recap',
  group: 'ai',
  cardHeight: 420,
  title: 'AgentRecap 离开期间回顾',
  summary:
    '隔夜或离开几小时回来，后台 Agent 做了什么：上面一条离开期间的分布（每段几件、每件一个点；装饰，对读屏隐藏，卡里都有），下面三列：要你拍板、失败、做完，列头写总数（含超出 limit 的）。每张卡写状态字、时间、标题、小注、数量与动作：要你的有查看与主动作（批准），失败的有查看与重试，做完的有查看与撤销。动作可以返回 Promise：等的时候写「处理中」，失败退回原状；做完换成状态字加撤销，撤销后可重做。悬停或聚焦一张卡，分布上它的点变亮。卡等高。主动作只把人的决定回调出去，件不替人做。功能参照 affectUI 的 Agent Recap（affectui.com/components/agent-recap，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；不做开场回放动画。演示数据是示例。',
  exports: ['AgentRecap', 'recapBuckets', 'recapCounts', 'recapLanes'],
  propParts: [
    {
      part: 'AgentRecap',
      note: 'since 与 until 由调用方给（不在渲染里取时间）；onAction / onUndo / onRedo 可返回 Promise。',
    },
    { part: 'recapLanes', note: '纯函数：按类分开，每类新的在前。' },
    { part: 'recapCounts', note: '纯函数：各类的个数。' },
    { part: 'recapBuckets', note: '纯函数：since 到 until 等分，每段几件。' },
  ],
  states: [
    '要你：状态字 warn 色，主动作是 primary 按钮。',
    '失败：状态字 danger 色，主动作是重试。',
    '做完：状态字 ok 色，有撤销（给了 onUndo）。',
    '处理中：按钮写 working，aria-busy，仍可聚焦。',
    '已处理 / 已撤销：状态字换成 doneLabel（或 acted）/ undone，按钮换成撤销 / 重做。',
    '某列没有：写 empty。',
  ],
  donts: [
    '不要拿它盯正在跑的：用 RunningNow 或 AgentLanes。',
    '不要拿它当完整的变更记录：它只摘离开期间的几件。',
    '不要在聊天里放三列：对话里用 AwaySummary。',
  ],
  composition:
    'AgentRecap（section，标题命名）\n  分布 svg（每段柱 · 每件一个点）· 起止钟点\n  三列 section（列头与总数 · ul 卡：状态字 · time · 标题 · 小注与数量 · Button × 2）\n  播报',
  keys: [
    ['Tab', '一张一张走卡里的按钮：先查看，再主动作或撤销 / 重做'],
    ['Enter / Space', '执行；做完焦点移到撤销，撤销后回到动作'],
  ],
  guidance: {
    aliases: ['Agent Recap', 'While you were away', 'Overnight summary', '离开期间', '昨夜回顾'],
    use: [
      '隔夜或离开几小时回来，要把要人拍板的、失败的、做完的分开看。',
      '动作要等服务端确认时让回调返回 Promise。',
      '忙碌用 Button 的 pending：只有按下的那个钮转圈（满 300ms 出、留 500ms），字与宽度不变；同卡别的钮 aria-disabled 吞掉再按。',
    ],
    avoid: ['对话里的小卡用 AwaySummary。', '盯正在跑的用 RunningNow。'],
    a11y: [
      '整块是以标题命名的 section；三列各有带总数的列头。',
      '每个按钮的读屏名带动作与条目标题，重复的「查看」也分得清。',
      '分布图对读屏隐藏（卡里都有）；做完的动作在 aria-live 里播报，焦点移到撤销。',
    ],
  },
} satisfies DocPage
