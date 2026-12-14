// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3560,
  id: 'intraday-series',
  group: 'cn',
  cardHeight: 360,
  title: 'IntradaySeries 盘中分钟线',
  summary:
    'A 股交易时段的分钟序列图（#260）：时间轴 09:30–15:00（集合竞价 09:15–09:25 可选，auction），午休 11:30–13:00 压成一道细缝，不按分钟占宽；多条序列共用 X 轴，单位不同的放左右两轴；每条折线可叠「昨日同时段」同色虚线；十字光标（移动鼠标，或聚焦后 ← → 一格、Shift 三格、Home / End、Esc）一次读出全部序列在这一分钟的值；缺分钟留空，线不连过去。序列可选折线或柱（量能，轴自动包进 0）。时段边界与分钟换算复用 cn/session，不另写。数据与文字都由调用方给：包里不带数据源、不带交易日历，默认文案是英文。用在：市场温度、炸板率、涨跌家数趋势、昨日涨停 / 连板 / 破板的分时表现与量能。',
  exports: [
    'IntradaySeries',
    'defaultIntradayLabels',
    'INTRADAY_SEAM',
    'intradayX',
    'intradayPoints',
    'intradayRuns',
    'intradayTicks',
  ],
  propParts: [
    {
      part: 'IntradaySeries',
      note: 'series 是 IntradaySeriesItem[]：{ key, name, points: { time: "09:31", value }[], previous?, axis?: left | right, kind?: line | bar, format? }。',
    },
    {
      part: 'intradayX(minutes, { auction })',
      note: '纯函数：时刻（自 0 点起的分钟数）在轴上的位置 0–1；缝里的时刻贴到前一段末尾，不在轴上返回 null。',
    },
    {
      part: 'intradayRuns(points, gapMinutes)',
      note: '纯函数：折线分段；值取不到或隔了超过 gapMinutes 个交易分钟（默认 1）就断开。',
    },
    {
      part: 'intradayPoints / intradayTicks / INTRADAY_SEAM',
      note: '整理序列、轴下刻度，以及缝宽常量（占整条轴的 1.2%，待定：没有出处，按约 700px 宽时 8px 取）。',
    },
  ],
  states: [
    '缺分钟：两点之间隔了超过 gapMinutes 个交易分钟（默认 1，缺一分钟就留空）、或值是 null，线在这里断开；午休前后相邻两分钟（11:30、13:01）不算缺。5 分钟线给 gapMinutes=5。',
    '午休缝：轴上 11:30 与 13:00 之间一道固定宽的浅色窄带（画竞价时 09:25 与 09:30 之间也有一道），刻度写成一个「11:30/13:00」。',
    '昨日同时段：同色虚线、淡一档，只有折线有；十字光标窗里多一行「xx · 昨日同时段」。',
    '单位不同：axis: "right" 的序列用右轴（刻度字在绘图区右边的留白里），左右轴各自取整刻度；网格画左轴的（没有左轴画右轴的）。',
    '柱（kind: "bar"）：从 0 画起，轴包进 0；一分钟一根 3 单位宽（viewBox）的柱。',
    '十字光标：落在全部序列出现过的分钟上（鼠标取最近的一分钟）；窗里每条序列一行，缺的写「—」。',
    '没有数据（没有序列，或每条都没有有限值）：写 empty 的字，不画样本。',
  ],
  donts: [
    '不要把午休的 90 分钟按钟点占宽：这是一道缝，交易分钟才占宽。',
    '不要用涨跌色画线：线是名字（series-1..7），不是涨跌；要读涨跌看数。',
    '不要拿它画日线以上的序列：日序列图用 SeriesExplorer、BrushChart 一类。',
    '不要在包里取分钟线或判断开市日：数据与交易日历由调用方给。',
  ],
  composition:
    'IntradaySeries\n  图例（钥匙 · 名字 · 最新值 · 昨日虚线钥匙）\n  绘图区（svg：网格 · 缝 · 折线 / 柱 / 昨日虚线；左轴字 · 右轴字 · 十字线 · LCD 悬停窗）\n  时间轴（09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00）',
  keys: [
    ['← / →', '十字光标走一分钟（没选中时先落到最新一分钟）'],
    ['Shift + ← / →', '一次三格'],
    ['Home / End', '到最早 / 最晚一分钟'],
    ['Esc', '清掉十字光标'],
  ],
  guidance: {
    aliases: ['分时图', '盘中走势', '分钟线', 'Intraday chart', 'Minute series'],
    use: [
      '盘中看一天里某个指标怎么走：涨停数、炸板率、涨跌家数、成交额；多条一起看，单位不同分左右轴。',
      '叠「昨日同时段」虚线对照今天快了还是慢了；量能用柱（kind: bar）。',
      '一分钟线缺一分钟就留空；5 分钟线给 gapMinutes=5，不然每个点都是孤点。',
    ],
    avoid: [
      '日以上的序列用 SeriesExplorer 或 BrushChart。',
      '单只股票的价格分时（带均价线、成交量副图）不是它的活：它不带均价线与昨收基线。',
      '不要塞超过 7 条序列：颜色只有 series-1..7，再多的折进「其他」或拆成小多图。',
    ],
    a11y: [
      '绘图区是 role="group"，读屏名是整句加各序列最新值；聚焦后 ← → 逐分钟走，Esc 清掉，移走焦点也清掉。',
      '十字光标的值同时写进一个 aria-live="polite" 的区域，读屏随光标读出这一分钟的全部序列。',
      '序列靠图例里的名字与最新值区分，不只靠颜色；昨日虚线的钥匙带读屏名。',
      '图上的数字（轴、悬停窗）等宽数字，不抖。',
    ],
  },
} satisfies DocPage
