// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3320,
  id: 'scroll-image-reveal',
  group: 'motion',
  cardHeight: 305,
  title: 'ScrollImageReveal 滚动揭图',
  summary:
    '图片随滚动进度揭开：擦除、帘子、圆形、百叶、缩放五种遮罩，里面的图再做反向视差；once 时揭开后不再合上。适合首页、策略介绍页配图；盘中界面里的图表不用它。必须写 alt。',
  exports: ['ScrollImageReveal'],
  propParts: [{ part: 'ScrollImageReveal' }],
  states: ['滚动进入：遮罩随进度打开，弹簧跟随。', 'once：打开后停在全开。'],
  donts: ['不要揭开需要立刻看到的图：滚到一半时图还是缺的。', 'alt 必填：图是内容，不是装饰。'],
  composition: 'ScrollImageReveal\n  motion.div（clip-path 或 mask）\n    motion.img',
  keys: [],
  guidance: {
    aliases: ['scroll-image-reveal', 'Image reveal', 'Scroll mask'],
    use: ['首页、策略介绍页的配图：擦除、帘子、圆形、百叶、缩放。', 'once 让图揭开后不再合上。'],
    avoid: ['盘中界面的图表不用它。'],
    a11y: ['alt 必填：图是内容，不是装饰。'],
  },
} satisfies DocPage
