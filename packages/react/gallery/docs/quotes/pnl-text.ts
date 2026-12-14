// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 500,
  id: 'pnl-text',
  group: 'quotes',
  cardHeight: 70,
  title: 'PnlText 盈亏',
  summary: '盈亏文字：字由调用方格式化好（币种、位数、符号都由调用方定），本件只按方向着色，颜色规则同 ChangeText。',
  exports: ['PnlText'],
  propParts: [{ part: 'PnlText', note: '其余属性透传给 span。' }],
  states: ['盈：pnl-up；亏：pnl-down；零或没有值：不着色。', '亏损额写成正数时传 tone="down"。'],
  donts: ['不要在件里拼币种与位数，由调用方传。', '不要用颜色以外没有符号或箭头的写法表达盈亏。'],
  composition: 'PnlText（内部：ToneText）',
  keys: [],
  guidance: {
    aliases: ['P&L', 'PnL cell', 'Profit/Loss text', 'Gain/Loss'],
    use: [
      '持仓、订单表里的浮动与已实现盈亏。',
      '账户摘要里的当日盈亏。',
      '实时更新的盈亏传 flash，按 value 的增减闪涨跌色；默认不闪。',
      '开了箭头时平也占着 ▲ 的位置（visibility: hidden），涨、平、跌之间切换宽度不变。',
    ],
    avoid: ['百分比涨跌幅用 change-text。', '格式化（币种、位数、符号）由调用方做，不要指望它格式化。'],
    a11y: ['符号由调用方写进字里，不只靠颜色。', '颜色跟 data-updown，红涨绿跌互换时文字不变。'],
  },
} satisfies DocPage
