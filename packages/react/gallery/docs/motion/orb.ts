// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3220,
  id: 'orb',
  group: 'motion',
  cardHeight: 280,
  title: 'Orb 着色球',
  summary:
    'WebGL2 画的一颗带光照的球，内部是 OkLab 混色的缓慢流动，循环首尾无缝；高光、边缘亮、内部散射、虹彩都可调。适合 AI 思考中、连接中的占位；要表达听与想的状态用 MatrixOrb。读屏看不到它：状态要用文字另外说。',
  exports: ['Orb'],
  propParts: [{ part: 'Orb' }],
  states: ['运行：约 60 帧封顶，离开屏幕就停。', '暂停（paused）：停在当前帧。', 'WebGL2 不可用：一块径向渐变的圆。'],
  donts: ['不要拿它表达数据：颜色只是氛围。', '不要不配文字：画布是 aria-hidden，状态要用文字说。'],
  composition: 'Orb\n  canvas（aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['orb', 'Gradient orb', 'AI orb', 'Shader orb'],
    use: ['AI 思考中、连接中的占位：配一行文字说明状态。', '要听与想的状态（待命、聆听、思考）用 MatrixOrb。'],
    avoid: ['不要拿颜色表达数据。'],
    a11y: ['画布 aria-hidden：状态必须用文字另外说。', '约 60 帧封顶，离开屏幕就停。'],
  },
} satisfies DocPage
