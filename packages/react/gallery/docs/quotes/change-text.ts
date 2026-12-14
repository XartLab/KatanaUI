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
} satisfies DocPage
