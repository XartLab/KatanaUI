// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2250,
  id: 'ai-reasoning',
  group: 'ai',
  cardHeight: 230,
  title: 'AiReasoning 推理过程',
  summary:
    '可折叠的推理过程：摘要行只在模型真在想的时候有流光；结束后停一拍自动收起并报耗时。手动开合过就不再替你决定。改自 SmoothUI。',
  exports: ['AiReasoning'],
  propParts: [{ part: 'AiReasoning', note: 'labels 三条文案必传；duration 不给就自己计时。' }],
  states: ['流式中：展开，摘要流光。', '结束：停 600ms 后收起，摘要报耗时。', '手动开合后不再自动。'],
  donts: ['流光只给「还在干活」，不要常亮。', '要展示最终回答别放在这里，用 AiResponse。'],
  composition: 'AiReasoning\n  button（展开钮 + 摘要）\n  div（推理内容，左侧竖线）',
  keys: [['Enter / Space', '展开或收起']],
} satisfies DocPage
