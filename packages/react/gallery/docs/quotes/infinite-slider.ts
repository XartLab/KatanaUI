// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2750,
  id: 'infinite-slider',
  group: 'quotes',
  cardHeight: 300,
  title: 'InfiniteSlider 行情跑马灯',
  summary:
    '无限滚动条，行情跑马灯（Ticker tape）的底座：内容复制一份首尾相接，匀速平移，没有接缝。速度按像素每秒，悬停可减速或停住，暂停与恢复都是平滑的变速，不跳。内容放 RollingText 价格与涨跌色，价格变了数字滚、整串闪一下。',
  exports: ['InfiniteSlider'],
  propParts: [
    {
      part: 'InfiniteSlider',
      note: '只给一份内容，件自己复制第二份；第二份 aria-hidden，读屏只读一遍。paused 是受控的，接 LiveToggle 或页面可见性。',
    },
  ],
  states: [
    '滚动：按 speed 像素每秒匀速，reverse 反向，direction=vertical 竖向。',
    '悬停：减速到 speedOnHover（0 就是停住），移开恢复，速度平滑趋近，不跳。',
    'paused：减速到停，恢复时从原位继续。',
  ],
  donts: [
    '不要在里面放要点击的小控件：它一直在动，目标不好点；要点的用 Watchlist 或 QuoteTable。',
    '不要用它承载唯一的重要信息：读屏用户读到的是静态的一份。',
    '速度别超过 100 像素每秒：读不清。',
  ],
  composition:
    'InfiniteSlider\n  div（role=group）\n    motion.div（轨）\n      div（第一份）\n      div（第二份，aria-hidden）',
  keys: [],
  guidance: {
    aliases: ['Ticker tape', 'Marquee', 'News ticker', 'Carousel'],
    use: ['顶栏或底栏一条滚动的行情跑马灯。', '竖向的滚动榜（direction=vertical）。'],
    avoid: ['要点击的行情用 watchlist 或 quote-table。', '读准数的用 lcd 或 price-tag。'],
    a11y: ['外层 role=group，读屏名由调用方传；复制出来的一份 aria-hidden，只读一遍。', '悬停可减速，paused 可停住。'],
  },
} satisfies DocPage
