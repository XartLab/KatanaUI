// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2100,
  id: 'word-build',
  group: 'motion',
  cardHeight: 220,
  title: 'WordBuild 逐词搭句',
  summary:
    '一句话一个词一个词地搭起来，停一会儿，整句退场，再搭下一句。from="right" 是新词从右边进来、把一行推到居中（SmoothUI kinetic-center-build）；from="top" 是新词从上方落下、叠成一列（short-slide-down）。适合一句话的市场摘要、AI 的一行结论。',
  exports: ['WordBuild'],
  propParts: [{ part: 'WordBuild', note: '外层是 aria-live=polite；读屏读到的是已经出现的词。' }],
  states: [
    '搭建中：每隔 wordInterval 毫秒多出一个词。',
    '搭好：停 hold 毫秒。',
    '退场：整句淡出并略位移，然后换下一句；只有一句时搭好就停住。',
  ],
  donts: ['不要用来显示需要一眼读完的关键数据：词是慢慢出现的，读完整句要等。'],
  composition: 'WordBuild\n  AnimatePresence\n    motion.span（一个词）',
  keys: [],
  guidance: {
    aliases: ['kinetic-center-build', 'short-slide-down', 'Word by word', 'Keynote build'],
    use: ['一句话的市场摘要、AI 的一行结论，一个词一个词地出现。'],
    avoid: ['需要一眼读完的关键数据不要用：整句要等所有词出齐。'],
    a11y: ['外层 aria-live=polite，读屏读到的是已出现的词；句子短一些，播报才不零碎。'],
  },
} satisfies DocPage
