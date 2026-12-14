// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1500,
  id: 'ticker-tape',
  group: 'quotes',
  cardHeight: 150,
  title: 'TickerTape 跑马灯',
  summary:
    '一排品种（徽标 + 代码 + 最新价 + 涨跌幅，可带走势）横向无缝循环滚动：同一排画两遍、CSS 动画平移 -50%，速度按每秒像素算（默认 40）。悬停、聚焦或按右端暂停钮停住；点一项联动。系统「减少动态效果」或 mode="static" 时不动、可横向滚动。布局照 TradingView Ticker Tape 小组件。',
  exports: ['TickerTape'],
  propParts: [
    {
      part: 'TickerTape',
      note: 'items 是 QuoteRow 加 logo / currency / series；价格文字由 formatPrice 写（可拿到这一项按品种定位数）。labels 必填：整条的读屏名、暂停与继续两种字，trend 给了才画走势。',
    },
  ],
  states: [
    '滚动（scroll）：整条匀速左移，循环接缝看不出；第二遍 aria-hidden + inert。',
    '停住：指针在条上、焦点在条里或按了暂停钮；暂停钮换成「继续」。',
    '静止（static，或系统减少动态效果）：只画一遍，没有暂停钮，条可以横向滚动（键盘可聚焦）。',
    '某项悬停：底色提到 surface-raised。价变了只闪变了的尾数（FlashPrice）。',
  ],
  donts: [
    '不要去掉暂停钮：自动动、超过 5 秒、跟别的内容并排就要能停（WCAG 2.2.2）。',
    '不要用颜色以外没有符号的方式表达涨跌：涨跌幅带 + / − 号。',
    '不要放几十项：一遍超过三四屏宽时用 Watchlist。',
  ],
  composition:
    'TickerTape（section）\n  滚动区\n    轨道（两遍）\n      项（button 或 span）：SymbolMark · 代码 · FlashPrice · 币种 · ChangeText · Sparkline\n  暂停 / 继续钮',
  keys: [
    ['Tab', '走到各项（只走第一遍）与暂停钮；焦点在条里时停住'],
    ['Enter / Space', '选这一项（给了 onSelect）；在暂停钮上切暂停 / 继续'],
    ['← / →', '静止时滚动区有焦点，横向滚'],
  ],
} satisfies DocPage
