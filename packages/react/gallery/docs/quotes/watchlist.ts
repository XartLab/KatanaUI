// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1550,
  id: 'watchlist',
  group: 'quotes',
  cardHeight: 380,
  title: 'Watchlist 自选列表',
  summary:
    '照 TradingView 右侧自选栏（2026-11-15 实测）：列 Symbol / Last / Chg / Chg%，行首小旗标与字母圆徽标；最新价变动时只有变了的尾数闪涨跌色、约 1 秒落回；点列头排序（升序、降序、回原顺序）。价格怎么写由 formatPrice 定，数与文字由调用方传。',
  exports: [
    'Watchlist',
    'changedTail',
    'nextSort',
    'sortRows',
    'plainPrice',
    'rowTone',
    'parseSymbolList',
    'formatSymbolList',
  ],
  props: [
    {
      part: 'Watchlist',
      rows: [
        {
          name: 'rows',
          type: 'WatchlistRow[]',
          desc: '统一行情行 QuoteRow { id, symbol, name?, last, change, changePct }（都是数）加 { flagged?, logoSrc?, volume? }；旧的 key / code 照认一个版本。',
        },
        {
          name: 'labels',
          type: 'WatchlistLabels',
          desc: '{ columns: { symbol, last, chg, chgPct, vol? }, list, empty, flag(row) }；给了 columns.vol 才画成交量列（可排序）。',
        },
        {
          name: 'formatPrice',
          type: '(n: number) => string',
          default: 'toFixed(2)',
          desc: '最新价与涨跌额怎么写；闪色按它写出来的文字比尾数。',
        },
        {
          name: 'locale / volumeUnit',
          type: 'string',
          default: "'en-US' / 无",
          desc: '成交量列（#92）：按 locale 缩写（en-US 是 K / M / B，zh-CN 是 万 / 亿），volumeUnit 写成 10px 次要色小字。',
        },
        { name: 'sort / onSortChange', type: 'WatchlistSort | null', desc: '排序（受控）；不给就自己记。' },
        { name: 'onSelect / onFlag', type: 'callbacks', desc: '点行（旧名 onRow）；点旗标（行 + 新状态）。' },
      ],
    },
    {
      part: 'QuoteRow · plainPrice · rowTone',
      note: '统一的行情行（2026-11-18）：Watchlist、QuoteTable、PeerCards、QuoteCard 都用 { id, symbol, name, last, change, changePct }，值是数，文字由 formatPrice 写；plainPrice 是不给 formatPrice 时的两位小数，rowTone(row) 由 change（再看 changePct）定涨跌。',
      rows: [],
    },
    { part: 'changedTail(prev, next)', note: '新旧价格文字从哪一位开始不同：返回 { head, tail }。', rows: [] },
    { part: 'nextSort / sortRows', note: '列头点击的循环与排序，纯函数。', rows: [] },
    {
      part: 'parseSymbolList(text) / formatSymbolList(entries)',
      note: '自选表的 .txt 导入导出（#22，照 TradingView 自选「上传 .txt：带交易所前缀、逗号分隔」，帮助中心 2026-11-23 读）：项是 EXCHANGE:SYMBOL（转大写，重复的只收一次），###节名 是分节（TradingView 导出文件的写法，页面没写，待核对）；逗号与换行都能分。认不出的项（没前缀、有空格）原样进 unknown，由调用方列给用户，不静默丢。',
      rows: [],
    },
  ],
  states: [
    '最新价变大：变了的尾数起闪涨色；变小闪跌色；约 1 秒落回原色。',
    '当前排序列的列头带 ▲ / ▼，th 的 aria-sort 跟着变。',
    '旗标：悬停才显示，标上的常亮；没有行画空态。',
  ],
  donts: [
    '不要给整个价格闪色：只有变了的尾数。',
    '不要放真实公司标志。',
    '不要传写好的价格字符串：行是数，位数交给 formatPrice。',
  ],
  composition:
    'Watchlist table\n  thead：列头按钮 × 4\n  tbody tr：旗标 · SymbolMark · 代码 | 最新价（尾数闪色）| 涨跌额 | 涨跌幅',
  keys: [['Tab / Enter', '列头排序、旗标']],
  guidance: {
    aliases: ['Symbol list', 'Quote list', 'Market watch', 'Portfolio table'],
    use: [
      '右侧自选栏，看一批品种的最新价与涨跌。',
      '要点列头排序、标旗。',
      '价格变了只有变了的尾数闪涨跌色，涨跌幅也闪；排序下价格变了行平滑换位，新加的行蓝线高亮 1.2 秒。',
      '行是统一行情行 { id, symbol, name, last, change, changePct }，跟 QuoteTable、PeerCards、QuoteCard 同一份数据。',
      '格内排版跟 DataGrid comfortable 同一份（#92）：代码是代码芯片（12px w600、面底、圆角 6、高 24）；行高照旧 32，面板密表不换行高。',
      '要看成交量就给 labels.columns.vol 与行的 volume：按 locale 缩写（en-US 是 K / M / B，zh-CN 是 万 / 亿），volumeUnit 写成 10px w500 次要色小字，列可排序。',
    ],
    avoid: ['需要几十列与大量行时用 data-grid。', '只要一屏概览用 quote-table。'],
    a11y: [
      '是真表格，列头是按钮，当前排序列 th 带 aria-sort。',
      '旗标是带 aria-pressed 的按钮。',
      '价格闪色只是视觉，不播报；涨跌另有文字列。',
    ],
  },
} satisfies DocPage
