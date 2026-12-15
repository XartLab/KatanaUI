// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 显示器图形（#488，1990 年代机甲动画的监视器画面）：Ibelick extract-taste 画板与用户手搭的 canvas-reference 做成可复用件 ——
export default {
  order: 3006,
  id: 'sync-bars',
  group: 'motion',
  cardHeight: 300,
  title: 'SyncBars 同步条',
  summary:
    '几列薄荷绿的斜条从下往上一帧两条地叠起来（83ms 一步），叠满后右边一列 SYNC 斜牌一块块亮，停 16 帧从头；底下一条暗橙的走线连着各列。斜条是 syncBars 的纯函数，宽 62、上抬 40、厚 14、条距 27。',
  exports: ['SyncBars'],
  propParts: [
    {
      part: 'SyncBars',
    },
  ],
  states: [
    '运行：每 83ms 多亮两块。',
    '叠满后停 16 帧（1.3 秒）再从空开始。',
    'play：loop / enter / still。动画经动效驱动层的 anime.js（跟全局时钟，可定格、按帧步进），阶梯缓动硬切；减少动态效果或 still 直接画终态、不动。',
  ],
  donts: ['薄荷绿一屏只用一处：别跟 ok 语气的标签放在一屏。', '不要拿条数表示进度：节拍是装饰的。'],
  composition:
    'SyncBars\n  svg（aria-hidden，viewBox 按列数算，宽度撑满）\n    走线、斜条 × N（每三条一块橙色端头）、SYNC 斜牌 × tags',
  keys: [],
  guidance: {
    aliases: ['sync-bars', 'Sync indicator', 'Stacked bars', 'Link sync', '同步条'],
    use: [
      '条 --k-monitor-ok-foreground 带 3px 光晕，每第三条左端 8px 橙色端头；走线是信号橙 45%、2px。',
      'SYNC 牌与条同斜度（tan = 40 / 62），1.5px 薄荷框、Antonio 700 14px。',
      '宽度撑满容器，按 viewBox 等比。',
    ],
    avoid: ['列数多于 6 时整块变得很宽，高度跟着缩小。'],
    a11y: ['svg aria-hidden；要表示同步状态时另放文字（如 MonitorLabel tone="ok"）。'],
  },
} satisfies DocPage
