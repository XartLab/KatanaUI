// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3340,
  id: 'svg-draw-on-scroll',
  group: 'motion',
  cardHeight: 305,
  title: 'SvgDrawOnScroll 滚动描线',
  summary:
    'SVG 路径的笔画长度跟滚动进度走，多条路径依次画；marker 挂在笔尖，位置由路径本身的几何算出。适合策略复盘页的权益曲线入场、引导页的路线图；曲线要读数时用 EquityCurve。',
  exports: ['SvgDrawOnScroll'],
  propParts: [{ part: 'SvgDrawOnScroll' }],
  states: ['滚动：按进度画出路径，弹簧跟随。', 'once：画完停在全长。', 'marker：笔尖的标记点随进度移动。'],
  donts: ['不要拿它读数：画到一半的曲线没有刻度。', 'SVG 是 aria-hidden：曲线说明的内容要另外写成文字。'],
  composition: 'SvgDrawOnScroll\n  svg（aria-hidden）> motion.path × 路径数\n  motion.div（marker，可选）',
  keys: [],
  guidance: {
    aliases: ['svg-draw-on-scroll', 'Draw on scroll', 'Path animation'],
    use: [
      '策略复盘页的权益曲线入场、引导页的路线图。',
      'marker 挂在笔尖：位置由路径几何算出，不依赖 CSS offset-path。',
    ],
    avoid: ['要读数的曲线用 EquityCurve：画到一半的曲线没有刻度。'],
    a11y: ['SVG aria-hidden：曲线表达的内容要另外写成文字。'],
  },
} satisfies DocPage
