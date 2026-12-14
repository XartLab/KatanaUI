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
  guidance: {
    aliases: ['Market list', 'Market picker', 'Symbol browser', 'Markets panel', '市场', '品种列表', '行情列表'],
    use: [
      '要用户在一批品种里找一个、点了去看它：永续页的「市场」组件、侧边栏的品种选择；只读的概览用 QuoteTable。',
      '分类页签由调用方给，第一个常是「自选」：它就是一个普通分类，行是调用方按 favorite 筛出来的；页签不超过 10 个，多了横向滚动，不换行。',
      '列：星标 + 徽标 + 代码芯片 + 全称 | 最新价 | 24h 涨跌；只有价格与涨跌可排序，次序是升序、降序、回原顺序，三角画在当前列。',
      '搜索只在当前分类里找（代码、名称、keywords 里的别名，不分大小写）；排序与搜索词换分类时保留。',
      '星标常亮：未标描边、已标实心主文字色，点它不选品种。行高 32，跟 Watchlist 一样，面板里放得下 10 行以上。',
      '空态分两种：分类里本来没有行（自选还没标）写 labels.empty，要告诉用户怎么加；搜索没找到写 labels.noResults。',
    ],
    avoid: [
      '要几十列、虚拟滚动、列拖动时用 data-grid。',
      '只是一屏概览、不需要搜索与星标时用 quote-table。',
      '右侧常驻的自选栏（只有一个列表、有旗标）用 watchlist。',
    ],
    a11y: [
      '搜索框 type=search，读屏名取 labels.search；分类是 role=tablist，←→ 在页签间移动。',
      '列表是真表格（aria-label 取 labels.list），行首格是 th scope=row；当前排序列的 th 带 aria-sort，列头是按钮。',
      '星标是 aria-pressed 按钮，读屏名取 labels.favorite(row)（「自选 BTC-USDT」），状态不靠颜色，靠描边与实心；它的点击不冒泡到行。',
      '给了 onSelect 行可聚焦，Enter 选；焦点在星标上按 Enter 只切星标。',
      '空态是 role=status。价格闪色只是视觉，涨跌另有带 + / − 号的文字。',
    ],
  },
} satisfies DocPage
