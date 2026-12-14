// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2960,
  id: 'aperture-blur-transition',
  group: 'motion',
  cardHeight: 210,
  title: 'ApertureBlurTransition 光圈过场',
  summary:
    '一圈光从中心像光圈一样扩开，带细微的边缘起伏与颗粒，约 0.76 秒，是几个着色器过场里最短的。适合对话框式的内容整体换一页；颜色取主题 token。',
  exports: ['ApertureBlurTransition'],
  propParts: [{ part: 'ApertureBlurTransition' }],
  states: ['静止：不画。', '播放：约 0.76 秒，进度到 0.48 换内容。', 'WebGL 不可用：普通淡入淡出。'],
  donts: ['不要用在盘中行情区。', '不要同时放几个：每个过场件占一个 WebGL 上下文，浏览器对上下文数有上限。'],
  composition: 'ApertureBlurTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
  keys: [],
  guidance: {
    aliases: ['aperture-blur-transition'],
    use: ['对话框式的整块内容换页：最短的一个，0.76 秒。'],
    avoid: ['不要在行情区用。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容。'],
  },
} satisfies DocPage
