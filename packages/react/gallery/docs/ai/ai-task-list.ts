// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2340,
  id: 'ai-task-list',
  group: 'ai',
  cardHeight: 320,
  title: 'AiTaskList Agent 计划',
  summary:
    'Agent 要走完的一份计划，只读：每一步是 排队 / 进行中 / 完成 / 失败，可带一层子步骤与小注。表头计数从任务派生；完成的行安静下来，进行中的行有流光下划线。与 TaskList（人来勾的清单）是两回事。改自 SmoothUI。',
  exports: ['AiTaskList'],
  propParts: [{ part: 'AiTaskList', note: 'label 与 statusLabels 必传；读者不能改状态，调用方推进 tasks。' }],
  states: [
    'pending：空框。',
    'running：流光下划线。',
    'done：绿框、对勾被画出来、行淡到 65%。',
    'failed：红框、叉被画出来。',
  ],
  donts: ['要让用户勾选用 TaskList。', '计数别手传，它是派生的。'],
  composition: 'AiTaskList\n  div（标题 + n/m）\n  ul > li（框 + 文字 + 小注，子步骤缩进一层）',
  keys: [],
} satisfies DocPage
