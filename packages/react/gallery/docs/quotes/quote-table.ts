// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1630,
  id: 'quote-table',
  group: 'quotes',
  cardHeight: 250,
  title: 'QuoteTable 分组页签行情表',
  summary:
    '上面一排页签（指数、自选、热门……），下面是当前这组的行情表：名称与代码、迷你图、最新价、涨跌幅。由 Tabs 与 Sparkline 组出来；行就是 Watchlist 的行（统一行情行加 spark），值是数，价格文字由 formatPrice 写。',
  exports: ['QuoteTable', 'CodeChip', 'CodeName', 'UnitValue', 'CompactValue'],
  propParts: [
    {
      part: 'CodeChip · CodeName · UnitValue · CompactValue',
      note: '表格格内排版的共用件（#92，DataGrid、QuoteTable、Watchlist、LimitLadder、EventCalendar 同一份）：CodeChip 代码芯片（12px w600、面底、圆角 6、高 24）；CodeName 芯片后的全称；UnitValue 数后的单位小字（10px w500 次要色，空一格）；CompactValue 按 locale 缩写（en-US 是 K/M/B/T 两位小数；zh-CN ≥1 亿写 x.xx 亿，1 万–1 亿写千分位整数「8,800 万」，去掉 .00）。',
    },
    {
      part: 'QuoteTable',
      note: '页签值可受控（value / onValueChange）也可不受控（defaultValue，默认第一组）。文字在 labels（{ list, columns, empty }）；点行 onSelect。行有 symbol 与 name 时代码画成芯片、后跟全称（#92）；labels.columns.volume 给了才画成交量列，行的 volume 按 locale 缩写（K / M / B ↔ 万 / 亿），volumeUnit 写成单位小字。旧的 label / columns / empty / onRow 与字符串行（price / percent / tone）照认一个版本（@deprecated）。',
    },
  ],
  states: [
    '默认：第一组页签选中，下面是该组行情表。',
    '最新价变了：只闪变了的尾数（与 Watchlist 同一个 FlashPrice）；涨跌幅变了整格闪涨跌色。',
    '行可点：悬停提亮，键盘 Tab 到行、Enter 触发。',
    '空组：写调用方给的说明，不画表头。',
    '没有迷你图数据的行：走势列留空。',
  ],
  donts: ['不要在包里写死列名与空态文案，由调用方传。', '不要把几十个品种塞进一组不分页：这是总览，不是完整自选表。'],
  composition:
    'QuoteTable\n  Tabs\n    TabsList > TabsTrigger（一组一个）\n    TabsContent\n      table（表头 · 行：代码芯片 + 名称 · Sparkline · 价 · 涨跌幅 · 成交量（可选））',
  keys: [
    ['← →', '在页签间移动（UI SDK Tabs）'],
    ['Tab / Enter', '到可点的行、触发'],
  ],
  guidance: {
    aliases: ['Market table', 'Tabbed list', 'Index table', 'Quote list'],
    use: [
      '首页总览：指数、自选、热门分组一屏看。',
      '行可点进入品种。',
      '行与 Watchlist 同一个模型（数 + formatPrice）：最新价变了只闪变了的尾数，涨跌幅变了整格闪，调用方重排行时行平滑换位，新加的行蓝线高亮 1.2 秒。',
      '行有 symbol 与 name 时，名称格是代码芯片加全称（#92，跟 DataGrid 的 [chip, name] 同一份）；只有一个名字时照写纯字。行高照旧（迷你图 22 加上下 6）。',
      '成交量列可选：给 labels.columns.volume 才画，行的 volume 按 locale 缩写（K / M / B ↔ 万 / 亿），volumeUnit 是单位小字。',
    ],
    avoid: ['要排序、筛选、很多行用 data-grid 或 watchlist。', '只有一组时不用页签，直接用 quote-card 的一排。'],
    a11y: [
      '分组页签底座是 UI SDK Tabs（role=tablist），内容是 role=tabpanel。',
      '表头用 th，可点的行可聚焦。',
      '迷你图读屏名由调用方传。',
    ],
  },
} satisfies DocPage
