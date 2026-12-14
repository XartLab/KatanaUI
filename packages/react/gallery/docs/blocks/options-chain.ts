// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3790,
  id: 'options-chain',
  group: 'blocks',
  cardHeight: 520,
  title: 'OptionsChain 期权 T 型报价',
  summary:
    '账户四件之一（#104）：行权价居中，左认购右认沽；每翼的列可配（买价、卖价、最新、IV、Delta、持仓量），认购翼镜像排，第一个字段两翼都贴着行权价；离标的价最近的行权价是平值行，整行加亮并标「平值」，认购在平值之下、认沽在平值之上是实值区，铺淡底；上方是到期日切换（选项由调用方传，rows 由调用方换）；点任一格回调 onQuoteSelect(strike, side, field)。认购认沽靠位置区分，不用涨跌色。',
  exports: ['OptionsChain', 'atmStrike', 'isItm', 'sortedRows', 'wingFields'],
  propParts: [
    { part: 'OptionsChain', note: '行 OptionRow 与每侧 OptionQuote 见类型；iv 是百分数。' },
    { part: 'atmStrike', note: '纯函数：离标的价最近的行权价，一样近取低的。' },
    { part: 'isItm', note: '纯函数：实值判定。' },
    { part: 'sortedRows', note: '纯函数：按行权价从低到高排，不改输入。' },
    { part: 'wingFields', note: '纯函数：一翼的列次序，认购翼镜像。' },
  ],
  states: [
    '平值行：整行加亮并写「平值」；标的价变了平值跟着换。',
    '实值区：认购在平值之下、认沽在平值之上的格子铺淡底。',
    '没有值的格子写「—」，点了不发回调。',
    '没有行时写 labels.empty。',
  ],
  donts: ['不要在件里定价：IV、Delta、买卖价都由调用方给。', '不要用涨跌色区分认购认沽：靠左右位置与表头。'],
  composition: 'OptionsChain\n  到期日切换 + 标的价\n  grid\n    表头\n    行 × n：认购格 | 行权价 | 认沽格',
  keys: [
    ['↑ ↓ ← →', '在格子间移动'],
    ['Enter / Space', '选中当前格'],
  ],
  guidance: {
    aliases: ['Option chain', 'T-quote', 'T 型报价', '期权链'],
    use: [
      '同一到期日的认购认沽并排报价。',
      '每翼的列用 fields 配，认购翼自动镜像。',
      '点格回调 onQuoteSelect(strike, side, field)，用于下单面板预填。',
    ],
    avoid: ['不要在件里定价，IV 与 Delta 由调用方给。', '不要用涨跌色区分认购认沽，靠左右位置。'],
    a11y: [
      'role=grid，单一 Tab 停靠点，方向键移动。',
      '每格读屏名带行权价、认购或认沽与字段名。',
      '平值行有「平值」文字，实值区不只靠底色。',
    ],
  },
} satisfies DocPage
