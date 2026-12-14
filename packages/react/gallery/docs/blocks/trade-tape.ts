// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2070,
  id: 'trade-tape',
  group: 'blocks',
  cardHeight: 520,
  title: 'TradeTape 成交明细',
  summary:
    '最近的成交：时间、价格（按主动方向着涨跌色：主动买走涨色、主动卖走跌色）、数量。新成交从顶上滑入并带蓝线高亮一阵（共用层 live.ts），首次渲染的不闪；大单阈值 largeSize 由调用方传，量不小于它的行整行淡底加粗；aggregate 把紧挨着的同价同方向成交并成一行，右边写笔数（×3），量十进制精确相加，聚合行取最老那笔的 id 当标识，并进新成交时不会再当新行进场一次。只留最近 maxRows 行。只吃 props，调用方把增量并进列表、按从新到旧整份传。',
  exports: ['TradeTape'],
  propParts: [
    { part: 'TradeTape', note: 'trades 从新到旧，id 要稳定；时间默认写 UTC 的时分秒，要本地时区传 formatTime。' },
  ],
  states: [
    '逐笔：一笔一行。聚合：只并紧挨着、同价、同方向的成交，夹了别的价或方向就断开，次序不变。',
    '大单：量不小于 largeSize（聚合行按合计量比）整行淡底、数量加粗，读屏多读一句 labels.large。',
    '新成交：从顶上滑入，蓝线高亮约 1.2 秒；没有成交写 labels.empty。',
  ],
  donts: [
    '不要靠颜色单独表达方向：件里已经带了读屏用的「主动买 / 主动卖」文字，自己换版式时保留它。',
    '成交号要稳定且唯一：用数组下标当 id，每来一笔所有行都会被当成新行高亮。',
    '不要在这里存历史：只留最近 maxRows 行，更早的走调用方的历史查询。',
  ],
  composition: 'TradeTape\n  列头（时间 | 价格 | 数量）\n  list：行（时间 · 价格 · ×n 徽标 + 数量）',
  keys: [],
  guidance: {
    aliases: ['Time and sales', 'Trade tape', 'Tape', 'Recent trades', '成交明细', '逐笔成交'],
    use: [
      '看最近的逐笔成交与主动方向：主动买走涨色、主动卖走跌色。',
      '大单阈值由调用方传（largeSize），超过的行整行高亮。',
      '成交密时开 aggregate，把紧挨着的同价同方向成交并成一行，右边写笔数。',
    ],
    avoid: ['要看某一时刻的挂单分布用 order-book。', '要保存与回看长历史走调用方的历史查询，这里只留最近 maxRows 行。'],
    a11y: [
      '每行是 listitem，方向与大单写成读屏用的文字（视觉隐藏），不只靠颜色与加粗。',
      '新成交只有视觉高亮，不朗读；要播报大单由调用方放 aria-live 区。',
    ],
  },
} satisfies DocPage
