// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

// —— 数学质感（#384）：程序化、可计算、可验证；数学移植自 XartLab/design-pipeline 的模板库（MIT）——
export default {
  order: 2980,
  id: 'contour-field',
  group: 'motion',
  cardHeight: 240,
  title: 'ContourField 等高线场',
  summary:
    '固定种子的地形高度场（三个八度的梯度噪声加域扭曲），用行进方块切出 9 条等高线，等级相位缓慢漂移，线像呼吸一样收放；可叠细方格，可把一条等级标成强调色。同种子永远同一片地形；canvas 画，屏外与标签页隐藏时停。适用标题卡、空状态、封面的底；只当底，不承载数据。',
  exports: ['ContourField'],
  propParts: [{ part: 'ContourField' }],
  states: [
    '运行：等级相位每秒移动 1/40 个等级间距（speed 1），周期 1，循环没有接缝。',
    '暂停（paused）或屏外：停在当前相位。',
    '减少动态效果：画相位 0 的一帧，不动。',
    '尺寸或 DPR 变化：画布按 DPR（封顶 2）重设像素，高度场按新短边重新采样。',
  ],
  donts: ['不要在它上面直接放小字而不加底：线密处对比不够。', '不要拿线的疏密表示数据：地形是种子生成的装饰。'],
  composition: 'ContourField\n  canvas（aria-hidden）\n  div（children）',
  keys: [],
} satisfies DocPage
