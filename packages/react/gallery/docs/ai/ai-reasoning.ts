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
  guidance: {
    aliases: ['Thinking', 'Chain of thought', 'Thought process', 'Reasoning trace'],
    use: [
      '模型推理期间展开给人看，结束后自动收起。',
      '只想让人在需要时才看过程。',
      '展开收起是 Collapsible 的测量高度（--dur-snappy，收 --dur-exit），可中途掉头，键盘触发直接到位；箭头转 90 度走 --dur-snappy。',
    ],
    avoid: ['最终回答别放进来，用 ai-response。', '行内的一句状态用 ai-status。'],
    a11y: ['摘要是按钮，aria-expanded 表示开合，aria-controls 指向内容。', '流光只在思考中，结束停下；不靠颜色传意。'],
  },
} satisfies DocPage
