// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2310,
  id: 'ai-suggestions',
  group: 'ai',
  cardHeight: 170,
  title: 'AiSuggestions 提示词建议',
  summary:
    '提示词建议的药丸：对话的空态与回答后的追问一行。从中间向两边错开进场，因为这些是同等分量的备选，不是从左到右的优先级。改自 SmoothUI。',
  exports: ['AiSuggestions'],
  propParts: [{ part: 'AiSuggestions', note: '药丸是我们的 Button；换一组 suggestions 时旧的淡出、新的进场。' }],
  states: ['进场：中间先出，两边依次跟上。', '换组：旧的缩淡出，新的进场。'],
  donts: ['不要超过一行半，太多就失去「建议」的意思。', '选中后由调用方决定是否清掉这一排。'],
  composition: 'AiSuggestions\n  p（标题）\n  ul > li > Button',
  keys: [
    ['Tab', '依次聚焦'],
    ['Enter / Space', '选中'],
  ],
  guidance: {
    aliases: ['Prompt chips', 'Quick replies', 'Follow-ups', 'Starter prompts'],
    use: ['对话的空态给几个起手问题。', '回答之后给两三个追问。'],
    avoid: ['需要多选或筛选用 chip-group。', '放太多就不再是建议。'],
    a11y: ['是一组按钮，Tab 依次聚焦。', '标题 label 可选，有就读出。'],
  },
} satisfies DocPage
