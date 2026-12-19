// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 370,
  id: 'change-text',
  group: 'quotes',
  cardHeight: 122,
  title: 'ChangeText 涨跌幅',
  summary:
    '百分数的涨跌幅文字，写成「+1.23%」；颜色只读 --pnl-up / --pnl-down，根上设 data-updown="cn" 就互换成红涨绿跌；零不着色。',
  exports: ['ChangeText'],
  propParts: [{ part: 'ChangeText', note: '其余属性透传给 span。四舍五入成 0 的小负数也按「平」处理，不带正负号。' }],
  states: [
    '涨：带 + 号，颜色取 pnl-up；跌：带 - 号，颜色取 pnl-down。',
    '平：舍入到 digits 位后是 0 就不带号、不着色，继承周围的字色。',
    '根元素设 data-updown="cn" 时 pnl-up 与 pnl-down 互换（红涨绿跌），件不用改。',
  ],
  donts: ['不要自己写 is-up、is-down 类去着色。', '不要把已经乘过 100 的值再乘一次。', '没有行情时不要传 0，写 — 。'],
  composition: 'ChangeText（内部：ToneText）',
  keys: [],
  guidance: {
    aliases: ['Change %', 'Chg%', 'Delta text', 'Price change'],
    use: [
      '行情表、自选列表里的涨跌幅列。',
      '盘中看板的指标旁标日内变化。',
      '实时更新的数传 flash：变大闪涨色、变小闪跌色；默认不闪，静态表格排序翻页不该闪。',
      '开了箭头时平也占着 ▲ 的位置（visibility: hidden），涨、平、跌之间切换宽度不变。',
    ],
    avoid: ['带币种的盈亏金额用 pnl-text。', '要画走势而不只是一个数时用 spark-tile。'],
    a11y: ['符号 + / - 写在字里，不只靠红绿区分。', '零不着色也不带号，读屏照读数字。'],
  },
} satisfies DocPage
