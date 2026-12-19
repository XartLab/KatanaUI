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
  guidance: {
    aliases: ['contour-field', 'Topographic background', 'Contour lines', 'Isolines'],
    use: [
      '标题卡、空状态、封面的底：9 条等级、特征尺寸 0.4 短边、域扭曲 0.35、采样 4px（texture.ef-contour-field 的默认）。',
      '线宽 1px（原片 2px@1080 短边），方格格距 0.29 短边、1px；强调色只给一条等级（accentLevel）。',
      '漂移默认每秒 1/40 个等级间距（CONTOUR_DRIFT_PER_SECOND）；speed 是倍数，0 不动。',
      '换种子换地形；要固定画面就固定 seed，同种子同尺寸逐像素同一张。',
    ],
    avoid: ['线的疏密不表示任何数据。', '一屏不要放多个在跑的：每帧要重切 9 条等级。'],
    a11y: ['画布 aria-hidden；减少动态效果时只画相位 0 的一帧；paused 定格；屏外与标签页隐藏时停。'],
  },
} satisfies DocPage
