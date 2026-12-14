// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2280,
  id: 'ai-approval',
  group: 'ai',
  cardHeight: 620,
  title: 'AiApproval 审批卡',
  summary:
    'Agent 动手之前摆出来的一张卡：问题、事实表（标的、方向、数量、理由）、几个选项。选中不是勾单选钮：选中的一项展开铺满，其余收没。高风险动作（真的下单）的选项带 hold，画成 HoldToConfirm，按住填满才批。改自 SmoothUI，hold 是我们加的。',
  exports: ['AiApproval'],
  propParts: [
    {
      part: 'AiApproval',
      note: 'options 里 hold 有值的项画成「按住确认」；其余是普通按钮。facts 的 tone 读 --pnl-up / --pnl-down。',
    },
  ],
  states: [
    '待决定：事实表加选项，逐个错开进场。',
    '按住确认：底色从左填满，松手退回，填满才触发 onDecide。',
    '已决定：选中项铺满，其余收没；resolvedId 可直接画成已决定。',
  ],
  donts: [
    '下单、撤单、停策略这类不可撤的动作必须给 hold，不要一次点击就批。',
    '不要把被否的选项灰着留着。',
    '一次只决定一次：决定后不能再改。',
  ],
  composition:
    'AiApproval\n  p（问题）\n  dl（事实表）\n  div（理由）\n  div role=group\n    HoldToConfirm / Button（选项）\n    div role=status（已决定）',
  keys: [
    ['Tab', '依次聚焦各选项'],
    ['Enter / Space（按住）', 'hold 项：按住到填满才触发；单击与松开都不触发'],
    ['Enter / Space', '普通选项：触发'],
  ],
  guidance: {
    aliases: ['Human in the loop', 'Confirm action', 'Permission prompt', 'Order approval'],
    use: [
      'AI 建议下单、撤单、停策略时，先摆出标的、方向、数量与理由让人拍板。',
      '不可撤的选项给 hold，按住确认。',
      '选中后选项那块收起、结果一行展开，两块都是测量高度（--dur-snappy），卡片跟着高度变、不整卡缩放；选项进场错峰 staggerDelay（30ms 一档，最多 6 档）。',
    ],
    avoid: ['可撤的小动作不必审批，直接做并给撤销。', '只展示不需要决定的信息用 alert。'],
    a11y: [
      '选项区是 role=group，名字取问题；决定后 role=status 播报选中项。',
      'hold 项的读屏提示写明要「按住」，键盘按住空格或回车同样有效。',
    ],
  },
} satisfies DocPage
