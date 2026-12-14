// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 860,
  id: 'flow-gauges',
  group: 'quant',
  cardHeight: 390,
  title: 'FlowGauges 订单流仪表行',
  summary:
    '订单流四个仪表一行：Market Pressure、Price Change（零轴居中，−100…+100）、DOM Pressure（前 N 档买卖挂单柱）、Delta Divergence（多周期 LED 矩阵）；只收算好的数，窗口不足写 N/A。',
  exports: ['FlowGauges'],
  props: [
    {
      part: 'FlowGauges',
      note: '口径（窗口、逐笔方向、档位怎么算）不在包里，由调用方（应用的 Worker）算好传入。一屏最多放一行（仪器预算）。不做声音、不做闪烁。',
      rows: [
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
        },
        {
          name: 'gauges',
          type: 'readonly FlowGaugeData[]',
          desc: '每格一个，kind 是 pressure | priceChange | dom | divergence。',
        },
        { name: 'label', type: 'string', desc: '整行的读屏名。' },
        {
          name: 'labels',
          type: '{ na?, estimate? }',
          desc: "没有数的位置写什么（默认 'N/A'）、估算标记的字（默认 'est.'）；旧名 naText / estimateText 留一个版本。",
        },
      ],
    },
    {
      part: 'pressure / priceChange 格',
      rows: [
        { name: 'value', type: 'number | null', desc: '−100 到 +100；窗口不足传 null，不填零。' },
        { name: 'valueText', type: 'string', desc: '已格式化的带符号数。' },
        { name: 'estimated', type: 'boolean', desc: '无逐笔方向、数是估的：灰显并标估算。' },
        { name: 'title / note', type: 'string / ReactNode', desc: '点阵小标题（含周期）与一行说明。' },
      ],
    },
    {
      part: 'dom 格',
      rows: [
        { name: 'bids / asks', type: 'readonly number[]', desc: '各档的量，从最优价往外；两边都空是 N/A。' },
        { name: 'summary', type: 'string', desc: '读屏用的整句，柱子本身对读屏是空的。' },
      ],
    },
    {
      part: 'divergence 格',
      rows: [
        {
          name: 'rows',
          type: '{ window, cells, summary }[]',
          desc: 'cells 是 off | on | ok | warn 的一行 LED；null 是 N/A（数据不足）；summary 是读屏整句。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#291）三种状态：盖在整行四格上，每格只留标题、不画数；没有仪表时给了 emptyText 才盖。缺数据早就有（null 写 N/A，不填零）。四个当下读数没有时间轴与数值轴：不接联动、标注轨道、阈值、图例、提示框，一行固定高，变矮三档不适用。',
    '正常：压力条从中线往右（series-1）或往左（series-2），数字带符号。',
    '窗口不足：写 N/A，条不画，不填零。',
    '估算：数与条灰显，旁边写估算字。',
    '压力不是盈亏：不用涨跌色，data-updown 对它不起作用。',
  ],
  donts: [
    '不要把算法放进组件，传算好的数。',
    '窗口不足不要传 0。',
    '不要加声音或闪烁；告警走告警中心。',
    '一屏不要放两行。',
  ],
  composition: 'FlowGauges\n  每格 section（点阵标题、读数、一行说明）',
  keys: [],
  guidance: {
    aliases: ['Order Flow gauges', 'Market Pressure', 'DOM Pressure', 'Delta divergence'],
    use: ['盘中看买卖压力、盘口挂单与多周期 delta 背离。', '下单前看一眼订单流是否同向。'],
    avoid: ['看长期走势用 horizon-chart 或 equity-curve。', '告警走告警中心，这里不加声音与闪烁。'],
    a11y: [
      '每个仪表是 role="img" 加读屏名，数字带符号写在字里。',
      '窗口不足写 N/A，读屏读到明确的缺失。',
      '压力不用涨跌色，不依赖红绿区分。',
    ],
  },
} satisfies DocPage
