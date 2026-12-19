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
  guidance: {
    aliases: ['Ticker tape', 'Marquee', 'Ticker bar', 'Scrolling ticker', '跑马灯', '行情条'],
    use: [
      '页顶或面板顶一条指数、主流币的行情：布局照 TradingView Ticker Tape 小组件（2026-11-18 在 Chrome 实测）——stacked 两行（上行徽标 18px + 代码 600 字重，下行价 + 币种小字 + 涨跌幅），右侧走势 64 × 28；项之间 1px 竖分隔线。',
      'inline：一行 32 高（徽标 代码 价 涨跌幅），放在状态栏、窄面板里。',
      '速度默认 40px/s（时长 = 一遍的宽度 / speed）；匀速线性，循环接缝看不出（同一排画两遍、平移 -50%）。',
      '停：指针停在条上（那一项底色提到 surface-raised，同 TV 悬停）、键盘焦点在条里、按右端 24px 宽的暂停钮。',
      '点一项联动（onSelect：开图、切品种）；给了 onSelect 每项是按钮。',
      'mode="static"：固定不滚（TV 的「滚动或固定」），超出部分横向滚动。',
      '待定：系统「减少动态效果」时这里不动（派发 #77 要求）；theme/motion.css 头部写着「产品不跟减少动态效果」，那条管的是进出场过渡，持续的跑马灯是否例外待用户定。',
    ],
    avoid: [
      '几十个品种、要排序比较的用 watchlist 或 quote-table。',
      '要用户盯住某个数的地方别用：滚走了就看不到，用 metric-card 或 quote-card。',
    ],
    a11y: [
      'section 带读屏名（labels.region）；第一遍是 list / listitem，第二遍 aria-hidden + inert，键盘与读屏只走一遍。',
      '暂停钮必有（WCAG 2.2.2），文字在「暂停 / 继续」间换，不加 aria-pressed；减少动态效果不代替它。',
      '涨跌幅带 + / − 号，不只靠颜色；价格只闪变了的尾数，一秒最多一次（不超 WCAG 2.3.1 的三次）。',
    ],
  },
} satisfies DocPage
