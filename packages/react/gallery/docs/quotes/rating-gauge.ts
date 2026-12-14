// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1590,
  id: 'rating-gauge',
  group: 'quotes',
  cardHeight: 190,
  title: 'RatingGauge 评级仪表',
  summary:
    '半圆分五段（强烈卖出到强烈买入），一根指针转到分数那一段，圆心下面写档位词，下面可再放卖出 / 中性 / 买入各几个。',
  exports: ['RatingGauge', 'ratingZone', 'ratingAngle'],
  propParts: [
    {
      part: 'RatingGauge',
      note: 'score 是 −1 到 +1 的数，五个档位名由调用方传（zones）；children 放在档位词下面（常是卖出 / 中性 / 买入的个数）。',
    },
    {
      part: 'ratingZone(score) / ratingAngle(score)',
      symbol: 'ratingZone',
      note: '落在第几段（0 到 4）；指针转角（度，−90 到 +90）。',
    },
  ],
  states: [
    '五段之一高亮，其余淡显；指针用 gentle 弹簧转到分数。',
    '分数越界夹到边，不是有限数当 0（中性）。',
    '可在档位词下放个数统计。',
  ],
  donts: ['不要在包里决定评级怎么算：分数与五个档位名由调用方传。', '不要把中间一段当没有信号：中性是一个有效档位。'],
  composition: 'RatingGauge\n  svg（五段弧 · 指针 · 圆心）\n  figcaption（档位词）\n  div（children）',
  keys: [],
} satisfies DocPage
