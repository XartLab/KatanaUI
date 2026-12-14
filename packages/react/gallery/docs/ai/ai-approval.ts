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
} satisfies DocPage
