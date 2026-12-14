// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1460,
  id: 'quote-card',
  group: 'quotes',
  cardHeight: 300,
  title: 'QuoteCard 报价卡',
  summary:
    '一只品种一张卡：名字与代码、最新价（大）、涨跌与涨跌幅、可选的迷你图与底部一行；QuoteStrip 是一排小号的卡，放不下横向滚动。值是数（统一行情行的 last / change / changePct），整行 {...row} 直接摊进来，价格文字由 formatPrice 写。',
  exports: ['QuoteCard', 'QuoteStrip'],
  propParts: [
    {
      part: 'QuoteCard',
      note: '方向由 change 的正负定（没有 change 看 changePct，也可传 tone）；迷你图的读屏名在 labels.spark。旧的 price / percent 与字符串 change、sparkLabel 照认一个版本（@deprecated）。',
    },
    { part: 'QuoteStrip', note: 'items 是 QuoteCard 的属性加 id；每张卡用小号。' },
  ],
  states: [
    '默认：名字、价、涨跌；可带迷你图与底部一行。',
    '可点：整张卡是按钮，悬停提亮、按下下沉 2px（--press-sink）、键盘焦点有环。',
    '小号（QuoteStrip 里）：148 宽，放不下横向滚动。',
    '价格变了：闪一次涨跌色；迷你图新点追加时线平滑延伸。',
  ],
  donts: ['不要在卡里再放可点的子元素：给了 onSelect 整张卡已是按钮。', '不要把一排卡折行成网格：一排就是横向滚动。'],
  composition:
    'QuoteCard\n  span（名字 · 代码）\n  span（价）\n  span（三角 · 涨跌 · 涨跌幅）\n  Sparkline\n  span（footer）\nQuoteStrip\n  div role=list\n    div role=listitem\n      QuoteCard size=sm',
  keys: [['Tab / Enter', '有 onSelect 时到卡上、触发']],
} satisfies DocPage
