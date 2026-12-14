// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1450,
  id: 'price-tag',
  group: 'quotes',
  cardHeight: 48,
  title: 'PriceTag 行内价格标签',
  summary:
    '夹在一句话或一行里的「名字 价格 涨跌」，数字等宽对齐，涨跌带三角与颜色，跟着周围的字号走。值是数（last、changePct，跟统一行情行同名），价格文字由 formatPrice 写。',
  exports: ['PriceTag'],
  propParts: [
    {
      part: 'PriceTag',
      note: '方向由 changePct 的正负定（也可传 tone 盖过）；旧的 price / change 字符串照认一个版本（@deprecated）。不可交互，没有键盘操作。',
    },
  ],
  states: [
    '涨、跌：涨跌文字带三角与对应颜色。',
    '平：没有三角，用弱色。',
    '只有价格：不写名字与涨跌。',
    '价格变了：闪一次涨跌色（ReadoutFlash），约 1 秒落回。',
  ],
  donts: [
    '不要只靠颜色表达涨跌：三角与带符号的文字必须在。',
    '不要传写好的价格字符串：传数与 formatPrice，品种精度由调用方定。',
    '不要拿它当按钮：要可点用 QuoteCard 的 onSelect。',
  ],
  composition: 'PriceTag\n  span（名字）\n  span（价）\n  span（三角 · 涨跌）',
  keys: [],
} satisfies DocPage
