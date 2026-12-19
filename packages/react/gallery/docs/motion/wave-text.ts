// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2150,
  id: 'wave-text',
  group: 'motion',
  cardHeight: 150,
  title: 'WaveText 波浪文字',
  summary: '每个字依次上下起伏，一道波在文字里循环走，表示「正在实时」。起伏高度、一个周期的时长、字与字的间隔都可调。',
  exports: ['WaveText'],
  propParts: [{ part: 'WaveText', note: '整句放在 sr-only，逐字是 aria-hidden。' }],
  states: ['一直循环，没有静止态。'],
  donts: ['不要放在密集的表格里：一整屏的字都在起伏会盖过数据本身。'],
  composition: 'WaveText\n  span.sr-only\n  motion.span（一个字，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['wave-text', 'Bouncing text', 'Live indicator text'],
    use: ['一个词表示「正在实时」，如 Live、Streaming。'],
    avoid: ['不要放进密集的表格，一整屏起伏会盖过数据。'],
    a11y: ['整句在 sr-only，逐字 aria-hidden。', '一直在动，尽量只放一处。'],
  },
} satisfies DocPage
