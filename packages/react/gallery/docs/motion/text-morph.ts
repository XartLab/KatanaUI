// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2130,
  id: 'text-morph',
  group: 'motion',
  cardHeight: 220,
  title: 'TextMorph 文字变形',
  summary:
    '把一串字变成另一串：按字（或词）对比，两边都有的沿用同一个 key、用布局动画滑到新位置，没了的缩着出去，新来的弹着进来。价格 106,977.4 变 107,011.0 时没变的位置不动；订单状态词整个换。',
  exports: ['TextMorph', 'morphTokens'],
  propParts: [
    { part: 'TextMorph', note: '完整文字放在 sr-only，逐字是 aria-hidden；根元素用 as 换成标题或段落。' },
    {
      part: 'morphTokens',
      note: '纯函数 (text, mode)：切成片并给 key，同一个字第二次出现是「字-1」，对比才能一一对上。',
    },
  ],
  states: ['文字没变：静止。', '文字变了：共有的字滑到新位置，多出的字弹入，没了的字缩出。'],
  donts: [
    '不要用在要逐位翻滚方向的数字上：涨跌方向的里程表式滚动用 RollingText。',
    '不要放整段正文：每个字一个动画节点，字多了会卡。',
  ],
  composition:
    'TextMorph\n  span.sr-only\n  motion.span（排列容器，layout）\n    motion.span（一个字或词，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['text-morph', 'Text diff', 'Shared element text', 'Morphing text'],
    use: ['订单状态词、价格这类在原地变成另一串字的文字。', '没变的字要原地不动时用它，比整串淡入淡出看得清哪里变了。'],
    avoid: ['要看涨跌方向的滚动数字用 RollingText。', '整段正文不要用，每个字一个动画节点。'],
    a11y: ['完整文字在 sr-only，逐字 aria-hidden；根元素可用 as 换成标题。'],
  },
} satisfies DocPage
