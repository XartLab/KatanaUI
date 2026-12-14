// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2160,
  id: 'scroll-reveal-paragraph',
  group: 'motion',
  cardHeight: 300,
  title: 'ScrollRevealParagraph 滚动逐词点亮',
  summary:
    '一段话随滚动一个词一个词地亮起来：每个词叠两层，底层是暗字，上层按滚动进度的一小段从 0 渐到 1。适合长篇研报摘要、说明页的导读。在某个滚动容器里滚时传 container。',
  exports: ['ScrollRevealParagraph'],
  propParts: [{ part: 'ScrollRevealParagraph', note: '整段放在 sr-only，读屏读到全文，与滚动位置无关。' }],
  states: ['还没滚到：全是暗字。', '滚动中：按进度从前往后逐词变亮。', '滚过：全文亮着。'],
  donts: ['不要用在需要一眼读完的重点：未点亮的暗字对比度低。'],
  composition: 'ScrollRevealParagraph\n  p\n    span.sr-only\n    span（一个词：暗字 + 亮字叠层，aria-hidden）',
  keys: [],
} satisfies DocPage
