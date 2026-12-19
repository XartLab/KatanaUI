// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2950,
  id: 'sdf-blob-transition',
  group: 'motion',
  cardHeight: 212,
  title: 'SdfBlobTransition 融球过场',
  summary:
    '圆、扭环、两球相融、放射圆簇与全部叠加五种距离场形状，从中间长大，遮住的那一刻换内容。和 ShaderReveal 共用同一个 WebGL 引擎，形状更柔，适合首页与引导页的切换；盘中视图用更克制的 ShaderReveal 的 wipe。',
  exports: ['SdfBlobTransition'],
  propParts: [{ part: 'SdfBlobTransition' }],
  states: ['静止：不画。', '播放：约 1.1 秒，过半换内容。', 'WebGL 不可用：普通淡入淡出。'],
  donts: ['不要用在高频切换的视图上。', '不要拿它盖住需要立刻读的数据。'],
  composition: 'SdfBlobTransition\n  div（内容层）\n  canvas（aria-hidden，WebGL）',
  keys: [],
  guidance: {
    aliases: [
      'sdf-blob-transition',
      'sdf-circle-transition',
      'warped-circle-transition',
      'organic-merge-transition',
      'radial-circles-transition',
    ],
    use: [
      '首页、引导页的整页切换：形状从中间长开。',
      '五种形状（circle、warped、merge、radial、final）对应原件的五个名字。',
    ],
    avoid: ['盘中视图切换用更克制的 ShaderReveal 的 wipe。'],
    a11y: ['画布 aria-hidden，不挡指针。', '过半换内容，读屏拿到的是新内容。'],
  },
} satisfies DocPage
