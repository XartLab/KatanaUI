// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3008,
  id: 'hex-fill',
  group: 'motion',
  cardHeight: 260,
  title: 'HexFill 蜂窝填充',
  summary:
    '尖顶六边形密铺满整块，按帧（125ms 一步）一批批亮起：left 从左往右推、前沿参差 4 格；center 由中心一圈圈往外。填满后停 8 帧再从头。密铺（列距 √3·R、行距 1.5·R、奇数行错半格）与先后是 hexGrid / hexOrder 的纯函数，按量到的尺寸铺。',
  exports: ['HexFill'],
  propParts: [
    {
      part: 'HexFill',
    },
  ],
  states: [
    '运行：每 125ms 推进一格。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
    '尺寸变化：按新尺寸重新铺。',
  ],
  donts: ['半径不要小于 6px：缝 1.6px 占比太大，看着像点阵。', '不要拿填满的比例当进度条：有参差、会循环。'],
  composition: 'HexFill\n  div（量尺寸）\n    svg（aria-hidden）：polygon × 已亮的格',
  keys: [],
  guidance: {
    aliases: ['hex-fill', 'Honeycomb', 'Hex grid', 'Cell fill', '蜂窝'],
    use: [
      '格 --k-monitor-hex-background、0.8px 边 --k-monitor-hex-borderColor，格间缝 1.6px（Ibelick 画板 #C77F42 / #E4771D）。',
      '默认半径 14px；高度读可继承的 --k-monitor-height（默认 240px），在外层设一次或给 className。',
    ],
    avoid: ['格数上千时（大面积小半径）每步要重画很多 polygon：大于 1200×800 的面半径至少 12。'],
    a11y: ['svg aria-hidden，是装饰。'],
  },
} satisfies DocPage
