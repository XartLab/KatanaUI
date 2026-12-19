// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1470,
  id: 'performance-strip',
  group: 'quotes',
  cardHeight: 150,
  title: 'PerformanceStrip 业绩条',
  summary:
    '照 TradingView 品种页的 Performance 一行（2026-11-15 实测）：一排等宽格，上行周期（1 day … All time）、下行涨跌幅（涨跌色，过千写成 K%、M%）；点一格选中（灰底，aria-pressed）并回调，由调用方去切图表区间。数与周期名都由调用方传，件不算涨跌幅。选中用中性灰，不用 TV 的蓝。',
  exports: ['PerformanceStrip', 'formatPerformance'],
  props: [
    {
      part: 'PerformanceStrip',
      rows: [
        {
          name: 'items',
          type: 'PerformanceItem[]',
          desc: '{ id（旧名 key）, label, change（百分数；没有写 null，画「—」）}。',
        },
        {
          name: 'value / defaultValue / onValueChange',
          type: 'string / string / (id) => void',
          desc: '选中的格子；不给 value 就自己记。',
        },
        { name: 'label', type: 'string', desc: '读屏名（role=group），必填。' },
        { name: 'digits', type: 'number', default: '2', desc: '涨跌幅位数。' },
      ],
    },
    {
      part: 'formatPerformance(value, digits)',
      note: '纯函数：+12.50%、+1.84K%、+142.60K%；不是有限数写「—」。',
      rows: [],
    },
  ],
  states: [
    '选中的格子灰底、aria-pressed=true；悬停提亮。',
    '涨红跌绿由 data-updown 决定，平不着色。',
    '没有数据的格写「—」。',
  ],
  donts: ['不要在件里算涨跌幅；由调用方传。', '不要用蓝色表示选中。'],
  composition: 'PerformanceStrip role=group\n  button × n（周期名 · 涨跌幅）',
  keys: [['Tab / Space / Enter', '到格子上、选中']],
  guidance: {
    aliases: ['Performance row', 'Returns table', 'Period selector', 'Segmented stats'],
    use: ['品种页上按周期（1 日到全部）看涨跌幅。', '点一格同时切换图表区间。'],
    avoid: ['只选区间不显示涨跌用 toggle-group 或 tabs。', '要列多只品种用 quote-table。'],
    a11y: ['整排是 role=group，读屏名取 label。', '每格是按钮，选中用 aria-pressed。', '涨跌带符号，不只靠颜色。'],
  },
} satisfies DocPage
