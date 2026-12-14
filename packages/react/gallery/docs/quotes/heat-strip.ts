// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1580,
  id: 'heat-strip',
  group: 'quotes',
  cardHeight: 120,
  title: 'HeatStrip 行内热力条',
  summary:
    '一行等宽小格，一格一天（或一期），格的深浅是这一天的量；放进表格的一格看「近 20 日热度」这类节奏。大小用中性前景色五档浓度（--k-heat-1..5，跟 CalendarHeatmap、ThemeHeatMatrix 同一套，不用橙），有正负时用发散色（跟 data-updown）；缺的一期画空心格，不当成 0；最后一格（今天）顶上一道 2px 标记。A 股分析格子模式页补的通用件。',
  exports: ['HeatStrip', 'heatLevel', 'heatMax', 'HEAT_LEVELS'],
  propParts: [
    { part: 'HeatStrip', note: 'role=img，整条一个读屏名（label，必传）；每格可带原生悬停提示（cellTitle）。' },
    {
      part: 'heatLevel(value, max, mode, log)',
      symbol: 'heatLevel',
      note: '纯函数：顺序 0–5 档（≤ 0 是 0 档），发散 -3..3；不是有限数是 null（缺）。',
    },
    { part: 'heatMax(values, max)', symbol: 'heatMax', note: '纯函数：刻度上限，给了用给的，没给取 |值| 的最大。' },
    { part: 'HEAT_LEVELS', note: '顺序档数：5。' },
  ],
  states: [
    '顺序（默认）：0 档接近面板色，1–5 档主文字色 16% 到 84% 浓度；几行共用一个 max 才可比。',
    '发散：正负各三档（div-*-100、-200、满色），跟根上 data-updown 换红绿；零是 0 档。',
    '缺的一期（null、NaN）：空心格，1px 内描边。',
    '今天：最后一格顶上 2px 主文字色标记（markLast={false} 关掉）。',
    '数据是静的：值变了直接换色，不加过渡。',
  ],
  donts: ['不要拿它画价格走势：连续的价格用 sparkline。', '不要给它上橙色或涨跌色画大小：橙只给焦点，涨跌色不上面积。'],
  composition: 'HeatStrip role=img\n  格 × N（data-level / data-missing / data-last）',
  keys: [],
} satisfies DocPage
