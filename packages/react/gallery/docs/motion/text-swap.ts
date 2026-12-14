// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2090,
  id: 'text-swap',
  group: 'motion',
  cardHeight: 430,
  title: 'TextSwap 文字换句',
  summary:
    '一句话换成下一句：旧的出、新的进。fade-through（Material 淡入淡出）、axis-x（向左滑出、从右滑入）、axis-z（缩放与景深）、word-cut（逐词硬切的阶梯）、slide-right（整句从左滑入、词依次显现）五种换法，对应 SmoothUI 的 fade-through、shared-axis-x/y/z、short-slide-right。自己轮播，或给 index 由外面控制（切换视图时让标签跟着换）。',
  exports: ['TextSwap'],
  propParts: [{ part: 'TextSwap', note: '外层是 aria-live=polite，换句时读屏播报新句。给了 index 就不再自己轮播。' }],
  states: [
    '没给 index：每 interval 毫秒换到下一句，循环。',
    '给了 index：只跟着 index 换，interval 不起作用。',
    'interval 为 0 或只有一句：不换。',
  ],
  donts: [
    '不要用它显示价格这类每秒都在变的数字：aria-live 会不停播报，数字用 RollingText 或 TextMorph。',
    '不要放很长的句子：换句期间会按最宽的一句撑开，长短差得多时版面会跳。',
  ],
  composition: 'TextSwap\n  AnimatePresence\n    motion.span（当前这一句，按 key 换）',
  keys: [],
  guidance: {
    aliases: [
      'fade-through',
      'shared-axis-x',
      'shared-axis-y',
      'shared-axis-z',
      'short-slide-right',
      'Phrase cycling',
      'Rotating text',
      'Headline ticker',
    ],
    use: [
      '滚动的新闻标题、轮播的提示语。',
      '切换视图时让标题跟着换：给 index，用 axis-x 表示左右并列的视图。',
      '一句话里想要硬切的节奏用 word-cut。',
    ],
    avoid: ['每秒都在变的数字不要用，用 RollingText。', '句子长短差得多时版面会跳，先把容器宽度定下来。'],
    a11y: [
      '外层 aria-live=polite，换句时读屏播报新句；轮播太快会不停播报，interval 别低于 2 秒。',
      '动效只是辅助，换了什么由文字本身说明。',
    ],
  },
} satisfies DocPage
