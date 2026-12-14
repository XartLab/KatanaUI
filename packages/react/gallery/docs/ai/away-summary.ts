// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2380,
  id: 'away-summary',
  group: 'ai',
  cardHeight: 300,
  title: 'AwaySummary 离开摘要',
  summary:
    '回到对话或面板时的一张小卡：头一行写离开了多久（或从几点起，由调用方的 heading 写）与各类计数；下面一行一件：状态字（要你 / 失败 / 做完）、标题、小注、一个动作（默认决定 / 重试 / 打开，可改字，action 给 null 不要）。要你的排最前、失败其次、做完最后；超过 limit 的收进「再看 n 件」。「知道了」或 Esc 把卡折成一行分隔条，点分隔条再展开、焦点回到上次用的动作。动作可以返回 Promise，等的时候写「处理中」。行等高。件不走钟：now 由调用方给。功能参照 affectUI 的 Away Summary（affectui.com/components/away-summary，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['AwaySummary', 'recapOrder'],
  propParts: [
    {
      part: 'AwaySummary',
      note: '折叠受控或不受控（collapsed / defaultCollapsed）；onDismiss 让调用方记下「看过了」。',
    },
    { part: 'recapOrder', note: '纯函数：要你的在前、失败其次、做完最后，同类新的在前。' },
  ],
  states: [
    '展开：标题、计数、清单与底栏。',
    '折起：只剩一行分隔条（aria-expanded 为假），折起的内容不在焦点里。',
    '处理中：这一行的按钮写 working，仍可聚焦。',
    '超出 limit：底栏有「再看 n 件」，展开后焦点到第一个新行的动作。',
    '窄于 420px：计数换到标题下，长标题截断（title 里有全文）。',
  ],
  donts: [
    '不要拿它放整夜的回顾与分布图：用 AgentRecap。',
    '不要拿它批一个高风险动作：用 AiApproval 或 DecisionQueue（按住确认）。',
  ],
  composition:
    'AwaySummary（section，标题命名）\n  头（标题 · 计数）\n  ul（每行：状态字 · 标题与小注 · Button）\n  底栏（再看 n 件 · 知道了）\n  折起时：button 分隔条',
  keys: [
    ['Tab', '按清单次序走每行的动作，再到「再看」「知道了」'],
    ['Enter / Space', '执行；「知道了」折起并把焦点放到分隔条'],
    ['Esc', '折起，焦点到分隔条；点分隔条展开、焦点回到上次用的动作'],
  ],
  guidance: {
    aliases: ['Away Summary', 'Catch-up card', '离开摘要', '回来看看'],
    use: [
      '回到对话或面板，Agent 在你不在时做了几件事，要一眼看完再折起来。',
      '要记「看过了」接 onDismiss。',
      '忙碌用 Button 的 pending：字不换成「处理中」、宽度不变，满 300ms 出转圈、至少留 500ms；折起与展开是分隔条与卡片两块测量高度一收一长（--dur-snappy，收 --dur-exit），Esc / Enter 触发的直接到位。',
    ],
    avoid: ['整夜的回顾与分布用 AgentRecap。', '高风险的批准用 AiApproval。'],
    a11y: [
      '整块是以标题命名的 section，清单是 ul，每行的状态写成字。',
      '「知道了」与分隔条都写 aria-expanded；折起的内容不在焦点里。',
      '处理中的按钮仍可聚焦，焦点不会掉到页面上。',
    ],
  },
} satisfies DocPage
