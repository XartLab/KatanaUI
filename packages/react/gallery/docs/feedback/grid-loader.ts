// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2900,
  id: 'grid-loader',
  group: 'feedback',
  cardHeight: 360,
  title: 'GridLoader 点阵加载',
  summary:
    '3×3 像素点阵的转圈：几何小方块按图案亮起、呼吸（pulse）、依次点亮（stagger）或整图案轮换（sequence），带一点辉光。与 Loading 的分工：Loading 是「等数据时先出骨架」的整块门，GridLoader 是小的、不定长等待指示（按钮里、面板角上、AI 在想）。图案有 15 个常用的，也可传自己的 3×3 矩阵。',
  exports: ['GridLoader', 'GRID_LOADER_PATTERNS'],
  propParts: [
    { part: 'GridLoader', note: 'role=status，label 必填。颜色是任意 CSS 颜色，默认当前文字色。' },
    { part: 'GRID_LOADER_PATTERNS', note: '常量：15 个预置图案（3×3 的 0/1 矩阵）。' },
  ],
  states: [
    'pulse：亮的格 0.4 到 1 之间呼吸。',
    'stagger：亮的格按顺序一个一个点亮再灭。',
    'sequence：每个周期换下一个图案。',
    'still：只画图案，不动。',
  ],
  donts: ['不要用来表示有进度的等待：有进度用 Progress。', '不要在一屏里放超过三个：同时闪烁抢注意。'],
  composition: 'GridLoader\n  span（role=status）\n    motion.span（一格）',
  keys: [],
  guidance: {
    aliases: ['Spinner', 'Loading indicator', 'Pixel loader', 'Activity indicator'],
    use: ['按钮里、面板角上、AI 在想这类小的不定长等待。', '像素风的界面里替代圆形转圈。'],
    avoid: ['等一整块数据时用 skeleton 与 Loading。', '有进度时用 progress。'],
    a11y: ['role=status，读屏名取 label（必填）。', '颜色之外靠运动表达「在等」。'],
  },
} satisfies DocPage
