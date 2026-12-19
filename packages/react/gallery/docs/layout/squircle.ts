// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2890,
  id: 'squircle',
  group: 'layout',
  cardHeight: 220,
  title: 'Squircle 平滑圆角',
  summary:
    '把元素用 clip-path 裁成曲率连续的圆角矩形（苹果图标那种角）：比 border-radius 的圆弧过渡柔和。smoothing 为 0 就是普通圆角，1 把曲线推到很深。边框改成沿同一条曲线画的 SVG 描边（CSS 边框会被裁断）。本系统的面板默认直角，这件只给头像、徽标、图标底这类单个小方块用。',
  exports: ['Squircle', 'squirclePath'],
  propParts: [
    { part: 'Squircle', note: '裁切会连阴影与焦点环一起裁掉：不要给它放要伸出去的东西。' },
    { part: 'squirclePath', note: '纯函数 (宽, 高, 半径, 平滑度)：返回 clip-path: path() 用的 SVG 路径。' },
  ],
  states: [
    'smoothing 0：与 border-radius 一样。',
    'smoothing 0.6（默认）：柔和的连续曲率。',
    'border：沿曲线的 1px 描边。',
  ],
  donts: ['不要用在要带焦点环的可聚焦元素上：焦点环会被裁掉。', '不要在一个面板里混用 Squircle 与直角：整块面板统一。'],
  composition: 'Squircle\n  div（clip-path）\n    children\n    svg（描边，border 时）',
  keys: [],
  guidance: {
    aliases: ['Smooth corners', 'Superellipse', 'Continuous corners', 'Rounded rectangle'],
    use: ['头像、徽标、图标底这类单个小方块要柔和的角。'],
    avoid: ['整块面板默认直角，不要混用。', '要带焦点环的可聚焦元素不要用：焦点环会被裁。'],
    a11y: ['只是形状，没有语义。', '裁切会连阴影与焦点环一起裁掉。'],
  },
} satisfies DocPage
