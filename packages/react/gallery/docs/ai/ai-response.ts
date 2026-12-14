// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2230,
  id: 'ai-response',
  group: 'ai',
  cardHeight: 180,
  title: 'AiResponse 流式回答',
  summary:
    '流式的助手文字：词到了才进场（淡入、去模糊、上移 2px），不是定时器逐字打；正文里的 [n] 换成行内引用小标，直接用 WebSearchCitation。切词用 Intl.Segmenter，中文也一词一词进。改自 SmoothUI。',
  exports: ['AiResponse'],
  propParts: [{ part: 'AiResponse', note: 'text 随流增长重新传入；citations 里没有的 [n] 保持普通文字。' }],
  states: [
    '流式中：末尾有明灭的光标。',
    '新来的词进场，已画出的词不再动。',
    '引用：悬停停一会儿或聚焦弹出站名、标题、摘要。',
  ],
  donts: [
    '不要自己用定时器切 text 来模拟打字：节奏要跟真实的流走。',
    'locale 不传时按页面语言切词，混排时建议显式传。',
  ],
  composition: 'AiResponse\n  p\n    span（词）\n    WebSearchCitation（引用小标）\n    span（光标）',
  keys: [['Tab', '聚焦行内引用，立即弹出预览']],
  guidance: {
    aliases: ['Streaming text', 'Typewriter', 'Markdown stream', 'Answer'],
    use: ['显示流式到达的助手文字，词到了才进场。', '正文里用 [n] 标出处，传 citations 就变成行内引用。'],
    avoid: ['整段已经完整的文字不需要它。', '引用来源列表用 web-search，别在正文里堆。'],
    a11y: ['是普通段落，读屏读到的是当前全文；光标 aria-hidden。', '引用小标可聚焦，聚焦立即弹出预览。'],
  },
} satisfies DocPage
