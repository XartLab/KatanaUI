// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 460,
  id: 'metric-card',
  group: 'quotes',
  cardHeight: 780,
  title: 'MetricCard 指标卡与卡片墙（跨市场共用）',
  summary:
    '报价类读数卡的共用壳（2026-11-18）：variant="card" 照 uiarc 的 Metric explorer 的结构，variant="tile" 是 KPI 瓦片（原 SparkTile）。卡：标题、大号当前值、较前日 / 周 / 月 / 年的变化（涨跌色）、迷你走势线（1 月 / 3 月 / 6 月 / 1 年分段）、可选阶段带（五档边界与文案由调用方给）、来源与更新时间一行；MetricCardGrid 把卡排成墙。组件只画不算，数据与文字都由调用方传，没有数据就是空态。',
  exports: ['MetricCard', 'MetricCardGrid', 'metricTrendTone', 'metricStageIndex'],
  props: [
    {
      part: 'MetricCard',
      rows: [
        {
          name: 'variant',
          type: "'card' | 'tile'",
          default: "'card'",
          desc: 'card 是完整指标卡；tile 是 KPI 瓦片（原 SparkTile，字段见 SparkTile 页）。',
        },
        {
          name: 'label / value / unit',
          type: 'string / string | null / string',
          desc: '标题（旧名 title）、已格式化的当前值（没有数据传 null，写 —）、数值后的小字。',
        },
        {
          name: 'changePct / changes',
          type: 'number / MetricChange[]',
          desc: 'changePct 一个变化（百分数）；changes 多个：{ id, label, value（百分数，null 写 —） }，涨跌色带箭头。',
        },
        {
          name: 'series / ranges',
          type: 'number[] / MetricRange[]',
          desc: 'series 一段走势；ranges 多段：{ id, label, values }（从旧到新），多于一段时出分段控件。',
        },
        {
          name: 'range / defaultRange / onRangeChange',
          type: 'string / string / (key) => void',
          desc: '当前段；不给就内部管。',
        },
        {
          name: 'trendTone',
          type: "'direction' | 'neutral' | 'inverse'",
          desc: '走势线着色：direction 头尾涨跌（默认）；neutral 中性灰白（恐惧贪婪、情绪分这类没有好坏方向的）；inverse 涨是坏（如 VIX），涨取跌色。',
        },
        {
          name: 'labels',
          type: '{ range?, spark }',
          desc: '分段控件与走势线的读屏名（整句；旧名 rangeLabel / sparkLabel）。',
        },
        {
          name: 'stages / current',
          type: 'MetricStage[] / number',
          desc: '阶段带：{ label, from, to } 从低到高，current 是当前值；所在档全亮、其余 35%，带上一根竖线标当前，下面写档名。',
        },
        { name: 'source / updatedAt', type: 'ReactNode', desc: '来源与更新时间，底部一行。' },
      ],
    },
    {
      part: 'MetricCardGrid',
      rows: [
        { name: 'label', type: 'string', desc: '整墙的读屏名。' },
        {
          name: 'ranges / range / defaultRange / onRangeChange / rangeLabel',
          type: '{ id, label }[] / string / string / (id) => void / string',
          desc: '共用区间分段，放在墙顶一次；传了它卡片不再各画分段控件，都按这个 id 取自己 ranges 里同 id 的一段。',
        },
        { name: 'minWidth', type: 'number', desc: '每张卡最小宽（px），默认 260；一行几张由容器宽决定。' },
      ],
    },
    {
      part: 'metricTrendTone(trend, values) / metricStageIndex(stages, value)',
      note: '纯函数，跟件里用的同一份。metricTrendTone：按 trendTone 与走势线头尾给 up / down / flat（neutral 恒为 flat，inverse 涨跌色互换）。metricStageIndex：当前值落在第几档（最后一档含上界），没有值或落在所有档外返回 -1。',
      rows: [],
    },
  ],
  states: [
    '变化与走势线用涨跌色（跟 data-updown）；走势线颜色按所选区间的头尾涨跌。',
    '阶段带从跌色经灰到涨色，当前档全亮；档名写在带下面，不只靠颜色。',
    '没有数据：数值写 —，变化写 —，线的位置写 —，不画样本。',
    'variant="tile"：DOM 与样子同原 SparkTile（k-spark-tile*），数值一格与卡共用 ReadoutValue（— / 闪色 / 滚轮 / 单位）。',
  ],
  donts: [
    '不要在件里算指标、写死中文或写死阶段边界；都由调用方传。',
    '不要再新写 SparkTile：用 MetricCard variant="tile"，SparkTile 只是兼容的旧名。',
    '不要把阶段带当买卖信号；它只是读数落在哪一档。',
    '不要用橙色或蓝色画数据。',
  ],
  composition:
    'MetricCardGrid\n  MetricCard\n    标题 | 分段控件（ToggleGroup）\n    当前值\n    变化（ChangeText）\n    走势线（Sparkline）\n    阶段带\n    来源 · 更新时间',
  keys: [['Tab', '到分段控件（← → 移动，Space / Enter 选）']],
  guidance: {
    aliases: ['Metric explorer', 'KPI card', 'Stat card', 'Scorecard'],
    use: [
      '研究页展示一个宏观或市场指标的当前值与区间变化。',
      '多个指标排成卡片墙做宏观看板。',
      '大号当前值与变化变了闪涨跌色；走势线新点追加时平滑延伸，换区间直接换。',
    ],
    avoid: ['一行放多个小指标用 spark-tile。', '要读完整时间序列与扫读时用 brush-chart 或 vintage-series。'],
    a11y: [
      '走势线有读屏名，数值与变化都是文字。',
      '阶段带的档名写在带下面，不只靠颜色。',
      '没有数据时写 —，不画样本。',
    ],
  },
} satisfies DocPage
