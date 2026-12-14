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
} satisfies DocPage
