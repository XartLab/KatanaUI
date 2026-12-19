// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1860,
  id: 'seasonal-chart',
  group: 'quant',
  cardHeight: 330,
  title: 'SeasonalChart 季节性图',
  summary:
    '对 TradingView 的 Seasonal Chart 小组件（KatanaUI #147；它的页面写「把各年的价格表现叠在一起的多年季节性图」）：横轴是 366 格日历（1 月 1 日到 12 月 31 日，同一个日期每年同一格），纵轴是相对年初基准（上一年最后一个收盘价）的涨跌幅，几年叠在一张图上看某段时间是不是年年涨或年年跌。最新的一年（或 highlight）2px，其余淡显；图例是图表契约的共用图例（lib/chart/chart-kit/chart-legend，#282）：一排年份开关（aria-pressed）隐去 / 显出一年，Alt 加点只看这一年，至少留一年，可受控（hidden / onHiddenChange），第八年起折进「其他」（给了 labels.other 才折），够宽放右侧、窄了在下方；height="fill" 时外框变矮按档让位；悬停或键盘走出 LCD 读数，列出这一天各年的涨跌幅；给了 actionLabels 右上有表格视图。数据先用 seasonalSeries 按年切好再传，件不取数据。',
  exports: ['SeasonalChart', 'seasonalSeries'],
  propParts: [
    {
      part: 'SeasonalChart',
      note: 'years 是 { year, points: { day, pct }[] }（day 是 366 格日历的格：0 是 1 月 1 日，59 是 2 月 29 日，60 是 3 月 1 日）；月份的字在 labels.months（12 个）。hidden / onHiddenChange 受控图例，不给是内部状态（defaultHidden）；actionLabels（加 tableLabel、labels.month、onExport、onFullscreen）给了才画右上的图操作。',
    },
    {
      part: 'seasonalSeries(points, offsetMs)',
      symbol: 'seasonalSeries',
      note: 'points 是从旧到新的 { time, value }；按 UTC 加 offsetMs（交易所时区，东八区给 8 × 3600000）切年；同一天取最后一个。基准是上一年最后一天的收盘，数据里没有上一年（或它是 0）时用这一年第一个价，基准是 0 时不要这一年（#147 起；之前一律用这一年第一个价）。',
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 labels.empty。外框尺寸三种状态都不变。',
    '图表契约（#288）：点的 pct 可为 null（按 gaps 画，单个点补 3px 圆点）；tooltipMode="nearest" 只列离指针最近的那一年。不接联动：横轴是一年里的第几天，不是时刻。',
    '默认：每年一条线，颜色按年份次序取 series-*，关掉一年不让其余换色；月初画淡虚线，跨过 0 画零线。',
    '关掉的年：开关淡显、色块变空心，线不画；最后一条线不让关。Alt 加点只看这一年，再 Alt 加点全部回来（键盘 Alt 加 Enter）。',
    'height="fill"（外框定高）：< 160px 不画图例与图操作，< 50px 只画线（不画轴与网格）；规则见模式页「图表契约」。',
    '悬停或聚焦后按方向键：竖线 + 读数（「月 日」与每年的涨跌幅）；PageUp / PageDown 跳月初；往年最后一个点之后沿用到年底，今年还没走到的日子写「—」。',
    '表格视图（右上按钮）：每月一行、每个看得见的年一列，写月末涨跌幅；图藏起来，图例照旧能开关年。',
    '没有至少两个点的年：画 labels.empty。',
  ],
  donts: [
    '不要把不同口径的数（价格、收益率）混进同一张图：先换成同一口径再切年。',
    '年份多于七个时第八个起都是「其他」色：只留最近几年。',
  ],
  composition:
    'SeasonalChart figure\n  div（ChartActions）\n  ChartLegendLayout\n    ChartTable（表格视图）\n    div[role=slider]（svg：网格 · 月初虚线 · 零线 · 线 × 年；纵轴刻度 · 十字线 · LcdTooltip）\n    div（月份刻度）\n    ChartLegend div[role=group]（button[aria-pressed] × 年：色块 · 年份，名字中间截断）\n  figcaption（来源）',
  keys: [
    ['← / →（图上）', '前一天 / 后一天，出读数；没选中时第一下落在今年最后一个点'],
    ['Shift + ← / →', '一次走三天'],
    ['PageUp / PageDown', '上一个 / 下一个月初'],
    ['Home / End', '到 1 月 1 日 / 12 月 31 日'],
    ['Esc', '清掉读数'],
    ['Tab / Enter / Space', '到年份开关、切换'],
  ],
  guidance: {
    aliases: ['Seasonals', 'Seasonal chart', 'Year-over-year overlay', '季节性'],
    use: [
      '看一个品种每年同一段时间通常怎么走、今年走到哪了：各年同期叠在一张图上。',
      '横轴是 366 格日历：1 月 1 日第 0 格，2 月 29 日第 59 格（平年空着），3 月 1 日总是第 60 格，12 月 31 日总是第 365 格，同一个日期每年同一格。',
      '纵轴是相对年初基准的涨跌幅：基准是上一年最后一个收盘价（年初至今的通常算法），数据里没有上一年才用这一年第一个价。',
      '#147 起基准由「这一年第一个价」改成「上一年最后一个收盘价」：同一份数据，有上一年的年份每个点的涨跌幅都会变（今年第一个点不再是 0）。',
      '最新一年（或 highlight 指定的年）2px 实线，其余年 1.25px、60% 不透明度；颜色按年份在完整列表里的次序取 series-*，关掉一年不让其余换色。',
      '图例是图表契约的共用图例：每个年份开关的名字写「年份 涨跌幅」，涨跌幅是这一年最后一个点（往年是全年，今年是至今）；关掉的年色块变空心，线不画，纵轴按剩下的年重算，最后一年关不掉；Alt 加点只看这一年。',
      '读数：往年最后一个点之后沿用到 12 月 31 日，今年过了最后一个点写「—」。',
      '给了 actionLabels 右上画共用的图操作；「表格视图」每月一行、每个看得见的年一列，写这个月最后一个点的涨跌幅，没到的月写「—」。',
      '图例状态要放在调用方（几张图同步、存进链接）时传 hidden 与 onHiddenChange；不传是内部状态，起始隐去用 defaultHidden。',
      '窄面板：图例照契约 auto 从右侧挪到下方，月份字放不下就隔几个写一个（按最长的月名量）；height="fill" 变矮时先收图例与图操作。',
    ],
    avoid: [
      '看一段连续的走势用 brush-chart 或 series-explorer，不要按年拆开。',
      '只有一两年数据时季节性没有意义，用普通折线。',
      '季节性是历史统计，不要写成预测或买卖建议。',
    ],
    a11y: [
      '图是 role="slider"：aria-valuenow 是第几格（0–365），aria-valuetext 写「月 日」和每一年的涨跌幅，没有数的年写「—」。',
      '键盘：← / → 一天，Shift 三天，PageUp / PageDown 上一个 / 下一个月初，Home / End 年头年尾，Esc 清掉；没选中时第一下 ← / → 落在今年最后一个点。',
      '年份开关用 aria-pressed 报开关，按钮名是「年份 涨跌幅」。',
      '加粗的年除了颜色还有线宽，各年靠图例与读数里的年份分辨，不只靠颜色。',
      '「表格视图」按钮用 aria-pressed 报开关；表是可聚焦的滚动区，读屏名是 tableLabel（没给用 labels.chart）。',
    ],
  },
} satisfies DocPage
