// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2170,
  id: 'kinetic-type-scroll',
  group: 'motion',
  cardHeight: 300,
  title: 'KineticTypeScroll 滚动波浪排版',
  summary:
    '随滚动，一道「波」从第一个词走到最后一个词：波峰上的词放大、拉开字距、上浮、变亮，过了就回落；字体是可变字体时还能随之变粗（给 weightRange）。标题与分段大字用。',
  exports: ['KineticTypeScroll'],
  propParts: [
    {
      part: 'KineticTypeScroll',
      note: '整句放在 sr-only，逐词是 aria-hidden。字重默认不动，给了 weightRange 才随波变化（需要可变字体）。',
    },
  ],
  states: [
    '没滚到：所有词在静止值（略小、略暗）。',
    '滚动中：波峰处的词到峰值，前后的词按距离过渡。',
    '滚过：回到静止值。',
  ],
  donts: ['不要用在正文：字距与大小在变，正文阅读会被打断。'],
  composition: 'KineticTypeScroll\n  div\n    span.sr-only\n    motion.span（一个词，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['kinetic-type-scroll', 'Scroll typography', 'Variable font scroll'],
    use: ['标题与分段大字随滚动「呼吸」。', '用可变字体时给 weightRange，波峰处变粗。'],
    avoid: ['正文不要用，字距与大小在变会打断阅读。'],
    a11y: ['整句在 sr-only，逐词 aria-hidden。', '最暗时仍有 45% 的不透明度，句子不会消失。'],
  },
} satisfies DocPage
