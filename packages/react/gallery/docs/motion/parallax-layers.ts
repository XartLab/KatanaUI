// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3300,
  id: 'parallax-layers',
  group: 'motion',
  cardHeight: 285,
  title: 'ParallaxLayers 视差层',
  summary:
    '多层内容随滚动（可选再随指针）按各自的深度错位移动，每层可加模糊与透明度；container 指向滚动容器时跟它滚。适合首页头图、章节引子；数据、表格不放进去。深度 0 不动，1 动得最多。',
  exports: ['ParallaxLayers'],
  propParts: [{ part: 'ParallaxLayers' }],
  states: ['滚动：每层按 depth 乘以 range 平移，弹簧跟随。', 'pointerParallax：精细指针下再随指针偏移，最多 20px。'],
  donts: ['不要把要读的正文放进最前面的层：它在动，读不稳。', '不要不给容器高度：层是绝对定位，容器高度要自己定。'],
  composition: 'ParallaxLayers\n  div（relative，量滚动进度）\n    motion.div × layers（absolute，各自位移）',
  keys: [],
  guidance: {
    aliases: ['parallax-layers', 'Parallax', 'Scroll parallax'],
    use: ['首页头图、章节引子：多层按深度随滚动错位。', 'container 指向滚动容器时跟它滚。'],
    avoid: ['不要把要读的正文放进最前面的层。', '数据、表格不放进去。'],
    a11y: ['层的内容是普通 DOM，读屏照读；装饰层请自己带 aria-hidden。'],
  },
} satisfies DocPage
