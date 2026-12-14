// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2110,
  id: 'typewriter-text',
  group: 'motion',
  cardHeight: 200,
  title: 'TypewriterText 打字机',
  summary:
    '一个字一个字地打出来，可以带光标、循环。文字变长（新文字以已打出的部分开头）时接着往下打，不从头重来，所以流式追加的 AI 回复和交易建议可以直接把累积的文字传进来。读屏读完整的句子，不读打到一半的字。',
  exports: ['TypewriterText'],
  propParts: [{ part: 'TypewriterText', note: '整句放在 sr-only 里，打字的过程是 aria-hidden，读屏不会读到半句话。' }],
  states: [
    '打字中：根上有 data-typing。',
    '打完：触发一次 onComplete（循环时不触发）；loop 为真则停 1 秒后重打。',
    '文字被换成别的（不是追加）：从头打。',
  ],
  donts: ['不要用它显示用户必须马上读到的告警：先出整句，再决定要不要动画。'],
  composition: 'TypewriterText\n  span.sr-only\n  span（已打出的字，aria-hidden）\n  span.k-tw-caret（caret 时）',
  keys: [],
} satisfies DocPage
