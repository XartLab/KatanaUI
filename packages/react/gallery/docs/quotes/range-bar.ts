// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1570,
  id: 'range-bar',
  group: 'quotes',
  cardHeight: 60,
  title: 'RangeBar 区间条',
  summary: '一条横线从最低到最高，标记指着现价在区间里的位置，两端写最低与最高。用来看当日区间、52 周区间。',
  exports: ['RangeBar', 'rangeShare', 'CompareBar'],
  propParts: [
    {
      part: 'RangeBar',
      note: 'low / high / value 是数，两端的字由 digits 或调用方的 lowLabel / highLabel 写；role=meter 要 label。',
    },
    {
      part: 'CompareBar',
      note: '两条同比例尺的细条，比成交量与 30 日均量；只用中性灰（没有方向，不上涨跌色）。',
    },
    {
      part: 'rangeShare(low, high, value)',
      symbol: 'rangeShare',
      note: '现价在区间里的位置 0 到 1；算不出是 null。',
    },
  ],
  states: [
    '现价在区间内：标记停在对应位置，标记按弹簧滑动。',
    '现价在区间外：标记贴边。',
    '最高不大于最低或数不是有限数：不画标记，只留两端的数。',
  ],
  donts: ['不要拿它画没有上下界的量。', '不要省略 label：它是 role=meter，读屏要名字。'],
  composition: 'RangeBar role=meter\n  span（最低）\n  span（轨道：填充 · 标记）\n  span（最高）',
  keys: [],
  guidance: {
    aliases: ['Range slider', '52-week range', 'Min-max bar', 'Position bar'],
    use: [
      '当日区间、52 周区间里现价的位置。',
      '用 CompareBar 对比两个区间。',
      '缺的数传 null（或 NaN）：那一端写「—」、不画标记；加载中传 loading。',
    ],
    avoid: ['可拖动选区间用 slider 或 range-histogram-slider。', '没有上下界的量用 gauge-bar。'],
    a11y: [
      'RangeBar 是 role=meter，带最小、最大、当前值与可读的 aria-valuetext，名字取 label，必传。',
      'CompareBar 是 role=group，名字也必传。',
    ],
  },
} satisfies DocPage
