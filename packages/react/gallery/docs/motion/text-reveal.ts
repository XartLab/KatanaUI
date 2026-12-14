// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2080,
  id: 'text-reveal',
  group: 'motion',
  cardHeight: 520,
  title: 'TextReveal 文字进场',
  summary:
    '文字一块一块进场：整段、按行、按词或按字，从上下左右某一侧来，可带一点模糊与缩放，按顺序、从中间向外或从两头向中间错峰。SmoothUI 的 17 个文字进场原件（blur-out-up、bottom-up-letters、per-word-crossfade、soft-blur-in、stagger-from-center、mask-reveal-up 等）是同一个机制的不同参数，这里合成一个件：preset 取原件的参数，再改任一项就是自己的变体。新闻标题进场、结论句出现都用它。',
  exports: ['TextReveal', 'TEXT_REVEAL_PRESETS', 'TEXT_REVEAL_EASES'],
  propParts: [
    {
      part: 'TextReveal',
      note: '读屏读完整的句子（sr-only 副本），逐块的字是 aria-hidden。by="all" 时整段就是一块，不拆。',
    },
    {
      part: 'TEXT_REVEAL_PRESETS',
      note: '17 个原件的参数表，键是原件名（短横线小写）；值只有时长、位移、模糊、缩放这些数，直接来自原件。',
    },
    {
      part: 'TEXT_REVEAL_EASES',
      note: '原件用到的六条三次贝塞尔缓动：out、steep、tv、calm、soft、overshoot（过冲）。',
    },
  ],
  states: [
    '进场前：每块透明，按 from 偏到一侧，带 blur 与 scale 的起点。',
    '播放中：每块按 stagger 与 order 的次序到位，到位后不再动。',
    'triggerOnView 且还没滚进视口：保持进场前的样子，进视口才播。',
    'replayKey 变了：从头再播一遍。',
  ],
  donts: [
    '不要给整页的表格或长段落按字进场：按字适合 40px 以上的短标题，长文用 by="word" 或 by="line"。',
    '不要在行情刷新时反复用：它是出现一次的进场，数据变化用 TextMorph 或 RollingText。',
  ],
  composition: 'TextReveal\n  span.sr-only（整句）\n  motion.span（逐块，aria-hidden）',
  keys: [],
  guidance: {
    aliases: [
      'blur-out-up',
      'bottom-up-letters',
      'top-down-letters',
      'per-character-rise',
      'soft-blur-in',
      'per-word-crossfade',
      'depth-parallax-words',
      'spring-scale-in',
      'stagger-from-center',
      'stagger-from-edges',
      'reveal-text',
      'micro-scale-fade',
      'scale-down-fade',
      'focus-blur-resolve',
      'shimmer-sweep',
      'line-by-line-slide',
      'mask-reveal-up',
      'Split text',
      'Text animate',
    ],
    use: [
      '新闻标题、结论句、空状态标题出现的那一下：短标题按字，句子按词，两三行的标题按行。',
      '要换成某个 SmoothUI 原件的样子，给 preset 填它的名字；之后改任一参数就是自己的变体。',
      '放在长列表里时开 triggerOnView，滚进视口才播。',
    ],
    avoid: [
      '数据变了的刷新用 TextMorph 或 RollingText，进场只出现一次。',
      '长段落不要按字进场，用 by="word" 或 by="line"。',
    ],
    a11y: [
      '读屏读完整的句子（sr-only 副本），逐块的字是 aria-hidden。',
      '动效不跟系统的减少动态设置；时长都在一秒内，不遮挡内容。',
    ],
  },
} satisfies DocPage
