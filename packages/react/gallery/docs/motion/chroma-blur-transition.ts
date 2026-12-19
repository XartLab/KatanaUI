// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2970,
  id: 'chroma-blur-transition',
  group: 'motion',
  cardHeight: 210,
  title: 'ChromaBlurTransition 色散过场',
  summary:
    '一道带色散的柔光帘子斜着扫过整块内容，约 1 秒；比光圈更柔、更慢。适合整页或整块视图的切换；颜色取主题 token。',
  exports: ['ChromaBlurTransition'],
  propParts: [{ part: 'ChromaBlurTransition' }],
  states: ['静止：不画。', '播放：约 1.04 秒，过半换内容。', 'WebGL 不可用：普通淡入淡出。'],
  donts: ['不要用在盘中行情区。', '不要同时放几个：每个过场件占一个 WebGL 上下文。'],
  composition: 'ChromaBlurTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
  keys: [],
  guidance: {
    aliases: ['chroma-blur-transition'],
    use: ['整页或整块视图的切换：更柔更慢，1 秒出头。'],
    avoid: ['不要在行情区用。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容。'],
  },
} satisfies DocPage
