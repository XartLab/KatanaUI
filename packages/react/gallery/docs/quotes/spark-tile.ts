// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 840,
  id: 'spark-tile',
  group: 'quotes',
  cardHeight: 358,
  title: 'SparkTile KPI 瓦片',
  summary:
    'KPI 瓦片：点阵小标签、LCD 数值、24px 迷你折线（可画阈值虚线）、一行变化说明；数据由调用方给，没有数据是空态，一行最多放 5 个。2026-11-18 起它就是 MetricCard variant="tile"，SparkTile 留作兼容的旧名。',
  exports: ['SparkTile'],
  props: [
    {
      part: 'SparkTile',
      note: '等于 <MetricCard variant="tile">：delta → changePct、sparkLabel → labels.spark、state → status、onClick → onSelect，新代码写 MetricCard。给了 onClick（onSelect）整块就是按钮，不给是普通块。文案都由调用方传。',
      rows: [
        { name: 'label', type: 'string', desc: '点阵小标签。' },
        { name: 'value', type: 'string | null', desc: '已格式化的数值；null 是没有数据，写 —。' },
        { name: 'unit', type: 'string', desc: '数值后面的小字（/月、/ 150%）。' },
        { name: 'rollValue', type: 'number', desc: '给了数值就像里程表一样滚着变；不给直接换字。' },
        { name: 'series', type: 'readonly number[]', desc: '迷你线的数，从旧到新；少于两个数画不出线，写 —。' },
        { name: 'sparkLabel', type: 'string', desc: '线的读屏名（整句，含「没有数据」的说法）。' },
        {
          name: 'trendTone',
          type: "'series' | 'neutral'",
          default: "'series'",
          desc: 'neutral 给越低越好的指标（线用 ink-300）。',
        },
        {
          name: 'threshold',
          type: 'number',
          desc: '阈值（跟 series 同一单位）：画 1px 琥珀虚线，纵向刻度把它算进去。',
        },
        {
          name: 'state',
          type: "'normal' | 'near' | 'over'",
          default: "'normal'",
          desc: 'near、over：边框转暗橙、说明转琥珀；over 另有一次 2px 脉冲。',
        },
        { name: 'delta', type: 'number', desc: '变化百分数，写成带符号带箭头的 ChangeText，涨跌色跟 data-updown。' },
        { name: 'note', type: 'ReactNode', desc: '变化行的小字说明；near、over 时要在这里写字。' },
        { name: 'onClick', type: '() => void', desc: '给了就是按钮。' },
      ],
    },
  ],
  states: [
    '平常：bg-200 单元格加发丝边，线 1.5px series-1，末点橙。',
    '接近 / 越过阈值：边框转暗橙，说明转琥珀；越过时脉冲一次。',
    '没有数据：数值写 —，线的位置写 —，不画样本。',
    '可点：悬停底色提亮，键盘聚焦画焦点环。',
  ],
  donts: [
    '一行不要超过 5 个；更多拆两行或进表格。',
    '迷你线不画轴、网格、数值。',
    '不要用颜色区分瓦片类型，只用标签；接近阈值要在说明里写字，不只靠边框颜色。',
    '没有数据时不要传一列 0 凑数。',
  ],
  composition:
    'SparkTile = MetricCard variant="tile"\n  ReadoutValue（数值 · RollingText 给了 rollValue 时）\n  迷你线（svg）\n  ChangeText · note',
  keys: [['Enter / Space', '给了 onClick 时触发']],
  guidance: {
    aliases: ['Sparkline card', 'KPI tile', 'Stat tile', 'Mini chart'],
    use: [
      '盘中监控一排关键指标（延迟、敞口、成交率）。',
      '回测摘要里并排放几个核心数。',
      '数值变了闪涨跌色（有 rollValue 时滚轮加闪）；新点追加时线平滑延伸，末点闪一圈光晕。',
      '加载、空、出错传 loading / emptyText / error：只盖 24px 的线，数值与变化照常；series 里的 null 让线断开。',
    ],
    avoid: ['超过 5 个指标改用表格。', '要读历史序列细节时用 metric-card 或 brush-chart。'],
    a11y: ['迷你线是 role="img" 加读屏名，没有数据时写 —。', '接近阈值要在说明里写字，不只靠边框变色。'],
  },
} satisfies DocPage
