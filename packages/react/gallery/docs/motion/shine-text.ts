// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2140,
  id: 'shine-text',
  group: 'motion',
  cardHeight: 150,
  title: 'ShineText 流光文字',
  summary:
    '一道高光循环扫过文字：背景渐变裁进字形，再平移。AI 在分析、数据在加载这类「进行中」的文字用它；底色默认次要文字色，高光默认主文字色，都可传 token。',
  exports: ['ShineText'],
  propParts: [{ part: 'ShineText', note: '就是一个 span；文字对读屏照常可读。' }],
  states: ['一直循环：每次扫过 duration 秒，之间停 repeatDelay 秒。'],
  donts: ['不要给已经完成的状态用：流光表示「还在进行」，完成了就换成普通文字。'],
  composition: 'ShineText\n  motion.span（背景渐变裁到字形）',
  keys: [],
} satisfies DocPage
