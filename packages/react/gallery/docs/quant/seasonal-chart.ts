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
} satisfies DocPage
