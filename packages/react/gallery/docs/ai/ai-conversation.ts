// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// ---- AI 组：对话、推理、工具调用、审批、来源（多数改自 SmoothUI，MIT） ----
export default {
  order: 2210,
  id: 'ai-conversation',
  group: 'ai',
  cardHeight: 640,
  title: 'AiConversation 对话容器',
  summary:
    '对话的滚动容器：只在读者本来就贴着底部时才跟着往下，往上翻读东西时不拽人；不再跟时冒出「回到最新」药丸。页上是一整段交易助手的演示：问「600519 今天为什么跌」→ 推理 → 调工具 → 带来源的回答 → 一条减仓建议进审批。改自 SmoothUI。',
  exports: ['AiConversation'],
  propParts: [
    {
      part: 'AiConversation',
      note: 'role=log，读屏名取 label；contentKey 变了（消息数或流式文字长度）且读者在底部时跟随。',
    },
  ],
  states: [
    '贴着底部：内容长高时即时滚到底（不用平滑，平滑滚动途中会把「贴底」误判成「已离开」）。',
    '离开底部：冒出药丸，点击平滑滚回。',
  ],
  donts: ['不要在读者往上翻时把他拽回底部。', 'label 与 jumpLabel 必传。'],
  composition: 'AiConversation\n  div role=log（滚动区，可聚焦）\n  button（回到最新药丸，离底时出现）',
  keys: [
    ['Tab', '聚焦滚动区'],
    ['方向键 / PageUp / PageDown', '滚动'],
  ],
  guidance: {
    aliases: ['Chat thread', 'Message list', 'Stick to bottom', 'Scroll anchor'],
    use: ['装一串对话消息，流式中自动跟到底。', '读者往上翻后停止跟随，给一键回到最新。'],
    avoid: ['不是对话的长列表用 data-grid 或普通滚动区。', '别在读者往上翻时用代码把他拽回底部。'],
    a11y: ['滚动区是 role=log，读屏名取 label，新消息会被礼貌地播报。', '滚动区可聚焦，方向键与翻页键直接滚动。'],
  },
} satisfies DocPage
