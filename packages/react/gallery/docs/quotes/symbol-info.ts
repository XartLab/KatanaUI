// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1510,
  id: 'symbol-info',
  group: 'quotes',
  cardHeight: 230,
  title: 'SymbolInfo 品种报价头',
  summary:
    '一只品种的报价头（对 TradingView 的 Symbol Info 小组件，KatanaUI #147）：徽标、代码、名称与交易所、市场状态灯；大号最新价加单位、带符号的涨跌额与涨跌幅；下面一排区间条（常是当日与 52 周，标记指着最新价，TradingView 右栏的三角画法）。值是数，价格文字由 formatPrice 写，交易所、状态、区间标题都由调用方传。TradingView 页面没写这个小组件有哪些栏，排布照它的品种页页头，待核对。',
  exports: ['SymbolInfo'],
  propParts: [
    {
      part: 'SymbolInfo',
      note: 'ranges 是 { id, title, low, high }，标记都指着 last；status 是 { tone, label }（开市 ok、盘前盘后 warn、休市 off）。',
    },
  ],
  states: [
    '涨 / 跌 / 平：涨跌额与涨跌幅上涨跌色并带三角，方向由 change 定（没有 change 看 changePct）。',
    'live：价格变了用 RollingText 滚动，涨跌幅闪一次涨跌色。',
    '给了 status：右上角一盏状态灯加文字。',
    '给了 ranges：每个区间一条 RangeBar（role=meter），最新价在区间外时标记贴边。',
    '名称或交易所过长：省略号截断。',
  ],
  donts: [
    '不要传写好的价格字符串：传数与 formatPrice，品种精度由调用方定。',
    '不要只靠颜色表达涨跌：涨跌额带符号与三角。',
    '不要在包里写交易所名与状态词：由调用方按界面语言传。',
  ],
  composition:
    'SymbolInfo section[aria-label]\n  div（SymbolMark · 代码 / 名称 · 交易所 · Led 状态）\n  div（价 RollingText · 单位 · ToneText 涨跌额 · ChangeText 涨跌幅）\n  div（RangeBar × n）\n  p（footer）',
  keys: [],
} satisfies DocPage
