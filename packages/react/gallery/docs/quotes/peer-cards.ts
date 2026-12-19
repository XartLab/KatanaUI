// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1480,
  id: 'peer-cards',
  group: 'quotes',
  cardHeight: 230,
  title: 'PeerCards 同业卡',
  summary:
    '照 TradingView 品种页的 Peers（2026-11-15 实测）：横向卡片带，左右翻页箭头（到头变灰）；每卡一个字母圆徽标、代码、名称（过长截断）、右上「+」、价格（带单位小字）与涨跌幅（涨跌色）；右上角整组一个「Select to compare」按钮。数、价格与文字都由调用方传，不放真实公司标志。',
  exports: ['PeerCards'],
  props: [
    {
      part: 'PeerCards',
      rows: [
        {
          name: 'items',
          type: 'PeerItem[]',
          desc: '统一行情行的字段：{ id, symbol, name, last（数）, changePct（百分数）, unit?, logoSrc? }；旧的 { key, code, price 字符串, change } 照认一个版本。',
        },
        {
          name: 'formatPrice',
          type: '(n: number) => string',
          default: 'toFixed(2)',
          desc: '价格怎么写（品种精度由调用方定）。',
        },
        {
          name: 'labels',
          type: 'PeerCardsLabels',
          desc: '{ list, prev, next, compare, add(item) }：读屏名与按钮字。',
        },
        { name: 'onSelect / onAdd / onCompare', type: 'callbacks', desc: '点卡、点「+」、点「Select to compare」。' },
      ],
    },
  ],
  states: ['滚到最左：上一页箭头 disabled；滚到最右：下一页箭头 disabled。', '名称过长：省略号，悬停看全名。'],
  donts: ['不要把「+」塞进卡的按钮里：它是卡旁边另一个按钮。', '不要放真实公司标志。'],
  composition:
    'PeerCards\n  按钮组（compare · prev · next）\n  div role=list\n    div role=listitem（button 卡 · button +）',
  keys: [['Tab / Enter', '卡、「+」、箭头、对比按钮']],
  guidance: {
    aliases: ['Related symbols', 'Carousel', 'Comparison cards', 'Similar stocks'],
    use: ['品种页底部列出同业，点一张跳转。', '让人把几只放进对比。'],
    avoid: ['要完整表格用 quote-table 或 data-grid。', '只有两三张时直接平铺，不用翻页。'],
    a11y: [
      '卡片带是 role=list，每张 role=listitem。',
      '「+」是卡旁边独立的按钮，有自己的读屏名。',
      '翻页箭头到头会禁用。',
    ],
  },
} satisfies DocPage
