// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3330,
  id: 'svg-clip-mask',
  group: 'motion',
  cardHeight: 324,
  title: 'SvgClipMask 形状裁切',
  summary:
    '内容按一条 objectBoundingBox 路径（内置 blob、拱、菱形、波浪，或自定义）裁成异形；可循环变形、随滚动换形、悬停换形。变形的路径要有相同的命令结构。适合头像、封面图的异形裁切；数据图表不裁。',
  exports: ['SvgClipMask'],
  propParts: [{ part: 'SvgClipMask' }],
  states: [
    '静态：按 shape 或 path 裁。',
    'morph：在 morphPaths 之间循环插值。',
    'scroll：随滚动进度换下一条。',
    'hover：悬停换成 morphPaths 的第二条（精细指针）。',
  ],
  donts: [
    '不要用结构不同的路径做变形：浏览器按位置插值，结构不同会跳。',
    '被裁掉的部分点不到，也看不到：别把可点的东西放在边角。',
  ],
  composition: 'SvgClipMask\n  svg（aria-hidden）> defs > clipPath > path\n  div（clip-path）> children',
  keys: [],
  guidance: {
    aliases: ['svg-clip-mask', 'Clip path morph', 'Blob mask'],
    use: [
      '头像、封面图的异形裁切：blob、拱、菱形、波浪，或自己的路径（0 到 1 的坐标）。',
      '变形用的路径要有相同的命令结构。',
      '外框要给定宽高（className 或父级）：路径按外框算，外框被 flex 或块级撑宽时形状跟着拉宽、内容只露出一截；要铺满（如横幅波浪）就让外框铺满。',
    ],
    avoid: ['数据图表不裁。', '被裁掉的角上别放可点的东西。'],
    a11y: ['裁切只是视觉，children 是普通 DOM；被裁掉的部分看不到也点不到。'],
  },
} satisfies DocPage
