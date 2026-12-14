// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1560,
  id: 'market-browser',
  group: 'quotes',
  cardHeight: 430,
  title: 'MarketBrowser 市场浏览器',
  summary:
    '找品种的入口（照 OKX 永续页的「市场」组件，2026-11-26 实测）：一个搜索框、一排分类页签（自选 / 全部 / 主流币……由调用方给，每类带自己的行）、下面是当前分类的列表：星标、徽标、代码与全称、最新价、24h 涨跌。点价格或涨跌的列头排序（升、降、回原顺序）；点行回调 onSelect；点星标回调 onToggleFavorite，不触发 onSelect。搜索在当前分类里按代码、名称与别名找。表的版式、价格尾数闪色、列头排序都沿用 Watchlist，不另写一份；数据与文字全由调用方传，包里没有数据源。',
  exports: ['MarketBrowser', 'filterMarketRows'],
  propParts: [
    {
      part: 'MarketBrowser',
      note: 'categories 是 { id, label, rows }[]，「自选」页签就是调用方把 favorite 为真的行放进第一个分类；行是 QuoteRow 加 favorite / logoSrc / venue / assetClass / keywords。labels 必填。sort 与分类 value 可受控也可不受控。',
    },
    {
      part: 'filterMarketRows(rows, query)',
      symbol: 'filterMarketRows',
      note: '搜索用的纯函数：代码、名称、别名里含有搜索词（不分大小写）的行。',
    },
  ],
  states: [
    '当前排序列的列头带 ▲ / ▼，th 的 aria-sort 跟着变；换分类、改搜索词，排序保留。',
    '星标：没标是描边，标上是实心；常亮，不要等悬停。',
    '分类里没有行：写 labels.empty；有行但搜索没找到：写 labels.noResults。',
    '最新价与涨跌变了：只闪变了的尾数与涨跌格（同 Watchlist）。',
  ],
  donts: [
    '不要把「自选」做成包里的特殊页签：它就是第一个分类，行由调用方按 favorite 筛。',
    '不要传写好的价格字符串：行是数，位数交给 formatPrice。',
    '不要在包里放数据源或默认分类：分类名由市场决定（永续、现货、股票各不相同）。',
  ],
  composition:
    'MarketBrowser\n  Input（搜索）\n  Tabs · TabsList line（分类，放不下横向滚）\n  table（k-watch）：列头按钮 × 2\n    tr：星标按钮 · SymbolMark · CodeChip · 全称 | FlashPrice | ChangeText',
  keys: [
    ['Tab', '搜索框、分类页签、列头、各行、各行的星标，依次走'],
    ['← →', '在分类页签间移动'],
    ['Enter', '在行上选品种；在列头上排序；在星标上切星标'],
  ],
} satisfies DocPage
