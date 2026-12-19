// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1710,
  id: 'mae-mfe-scatter',
  group: 'quant',
  cardHeight: 760,
  title: 'MaeMfeScatter MAE / MFE 散点',
  summary:
    '每笔交易一个点：横轴是持仓期间的最大浮亏（MAE）或最大浮盈（MFE）的大小，纵轴是这笔最终盈亏，赢是圆、亏是方（不只靠颜色），可切百分比与金额。看 MAE：赢单从没亏多深、亏单一路亏穿，止损就能收紧；看 MFE：亏单曾浮盈很多，止盈放得太远。每笔的 MAE、MFE 两套单位由调用方给（件不算，要逐笔行情）；移到点上或方向键走点，读数区写这一笔，底下是赢亏两侧的平均偏移。新做；参照 MultiCharts 的 Strategy Performance Report，演示数据是固定种子合成的。',
  exports: ['MaeMfeScatter', 'excursionPoints', 'summarizeExcursions', 'outwardDomain'],
  props: [
    {
      part: 'MaeMfeScatter',
      note: '文字与数值写法全由 props 传。横轴与单位都可受控（axis / unit + 回调），不给用内部状态。',
      rows: [
        {
          name: 'legend / legendPosition',
          type: 'ChartLegendLabels · auto | right | bottom',
          desc: '给了就把赢 / 亏两类换成共用图例（可隐去、只看一类）；不给照旧在头里写色例。',
        },
        { name: 'height', type: "'fill'", desc: '填满外框，变矮分三档。' },
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'trades',
          type: 'ExcursionTrade[]',
          desc: '{ id, pnl, pnlPct, mae, maePct, mfe, mfePct }：金额与百分比（小数）两套都要；mae ≤ 0、mfe ≥ 0，画图取绝对值。',
        },
        { name: 'label', type: 'string', desc: '整张图的读屏名。' },
        { name: 'axis / onAxisChange', type: "'mae' | 'mfe'", default: 'mae', desc: '横轴看哪个。' },
        { name: 'unit / onUnitChange', type: "'amount' | 'percent'", default: 'percent', desc: '金额还是百分比。' },
        {
          name: 'formatAmount / formatPercent',
          type: '(value: number) => string',
          desc: '两种单位的写法（带不带币种、正负号）。',
        },
        { name: 'labels', type: 'MaeMfeScatterLabels', desc: '开关、纵轴名、赢亏、平均偏移、空读数的文字。' },
        {
          name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
          type: 'ChartViewProps',
          desc: '同其他图：三个图工具的名字、表格视图、来源一行、导出与全屏的回调。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在绘图区上；给了 legend 时赢 / 亏用共用图例（圆与方的色块，可隐去一类、Alt 加点或长按只看一类，汇总仍按全部算）；选中一笔出 LcdTooltip；height="fill" 时分三档（< 160 不画开关、图例与按钮，< 50 只画点）。',
    '默认：横轴 MAE，百分比；赢是圆、亏是方，持平是空心圆。',
    '悬停或聚焦后方向键：选中最近的点，白环加粗，读数区写这一笔的盈亏、MAE、MFE（金额与百分比）。',
    '切横轴或单位：选中清空，点与刻度重算。',
    '某一侧没有单（比如全是赢单）：那一侧的平均偏移不写。',
  ],
  donts: [
    '不要在件里算 MAE / MFE：它要逐笔行情，由回测内核给。',
    '不要只靠颜色分赢亏：形状不同，读数里也有数。',
    '不要超过几千笔：每笔是一个 SVG 元素，更多的先在调用方聚合。',
  ],
  composition:
    'MaeMfeScatter\n  头（横轴开关 · 单位开关 · 赢亏图例与笔数 · 表格视图/导出/全屏）\n  svg role=group（网格 · 零线 · 点）\n  读数区（选中那一笔）· 赢亏平均偏移\n  来源行',
  keys: [
    ['Tab', '进图'],
    ['← →', '沿横轴走到上一个 / 下一个点'],
    ['Home / End', '到最左 / 最右的点'],
    ['Esc', '取消选中'],
  ],
  guidance: {
    aliases: ['MAE MFE chart', 'Excursion scatter', 'Trade excursion', 'Strategy Performance Report excursions'],
    use: ['判断止损放得对不对：看亏单的最大浮亏（MAE）分布。', '判断止盈放得对不对：看亏单曾经有多大浮盈（MFE）。'],
    avoid: ['看盈亏分布用 distribution-bars。', '没有逐笔 MAE / MFE（要逐笔行情）时别传，件不会替你算。'],
    a11y: [
      '图头有「表格视图」，同一份数据写成表。',
      '赢是圆、亏是方，不只靠颜色；读数区写数字。',
      '图可聚焦，← → 沿横轴走点，Esc 取消。',
    ],
  },
} satisfies DocPage
