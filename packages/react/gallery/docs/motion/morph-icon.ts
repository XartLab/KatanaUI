// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1960,
  id: 'morph-icon',
  group: 'motion',
  cardHeight: 120,
  title: 'MorphIcon 变形图标',
  summary:
    '图标的线条与形状在两个状态间补间：侧栏收展、列表与网格、菜单与叉、搜索放大、播放与停止、勾选方块。改自 SmoothUI（MIT）。',
  exports: ['MorphIcon', 'MORPH_ICON_VARIANTS'],
  propParts: [
    { part: 'MorphIcon' },
    {
      part: 'MORPH_ICON_VARIANTS',
      note: '八个字形名的只读数组：sidebar、list、grid、compact、menu、search、play、check。',
    },
  ],
  states: ['active 为假：第一个形状；为真：线条补间到第二个形状（时长 duration，默认 0.3 秒）。'],
  donts: ['不要拿它做纯装饰的循环动画，它只在状态变化时动。', '图标放在按钮里时，名字写在按钮上，图标不要再传 label。'],
  composition: 'MorphIcon\n  svg\n    motion 线条 / 矩形 / 路径',
  keys: [],
} satisfies DocPage
