// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 340,
  id: 'skeleton',
  group: 'feedback',
  cardHeight: 554,
  title: 'Skeleton 加载骨架',
  summary:
    '骨架条本身：12 高的点阵圆角条（bg-200 底、line-200 边），第一行 40%、最后一行 70%、中间满宽；不脉冲、不转圈。什么时候出、出多久由 Loading 管。',
  exports: ['Skeleton'],
  propParts: [
    {
      part: 'Skeleton',
      note: 'role=status、aria-busy；读屏读 label（必填）。rows 为真时每行占一个表格行高（--row-base），撑满面板主体用；一般经 Loading 用，不单摆。',
    },
  ],
  states: [
    'lines 行：第一行 40%、最后一行 70%、中间满宽；只有一行时 70%。',
    'rows：每行占一个表格行高，行数由 Loading 量。',
  ],
  donts: ['不要脉冲、不要转圈。', '不要自己判断什么时候摆它：500ms 延迟与 2s / 10s 两段在 Loading 里。'],
  composition: 'Skeleton（role=status）\n  span.sr-only（label）\n  span.k-loading-line × lines',
  keys: [],
  guidance: {
    aliases: ['Placeholder', 'Shimmer', 'Skeleton line'],
    use: ['骨架条本身：一般不单摆，经 loading 出现。', '要在自己的占位里画几条一样的点阵条时。'],
    avoid: [
      '等数据、等 Suspense 用 loading（它决定什么时候出骨架）。',
      '卡片、文章这类形状复杂的，用 measured-skeleton。',
    ],
    a11y: ['role=status、aria-busy，读屏读 label；线条对读屏隐藏。'],
  },
} satisfies DocPage
