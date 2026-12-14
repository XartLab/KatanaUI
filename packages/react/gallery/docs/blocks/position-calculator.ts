// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2000,
  id: 'position-calculator',
  group: 'blocks',
  cardHeight: 330,
  title: 'PositionCalculator 仓位计算器',
  summary:
    '简化的计算器：方向、开仓价、平仓价、数量、杠杆五个输入，答三件事——平在这个价赚或亏多少（含开平手续费，另给保证金回报率）、预估强平价、保本价。打开时由调用方带入当前价格、杠杆、数量与费率，不用从头手填。PositionCalculator 是弹窗，PositionCalculatorPanel 是可内嵌的主体。',
  exports: ['PositionCalculator', 'PositionCalculatorPanel'],
  propParts: [{ part: 'PositionCalculatorPanel' }, { part: 'PositionCalculator' }],
  states: [
    '没填平仓价：盈亏与回报率写「—」，强平价与保本价照算。',
    '没给 maintenanceMarginRate，或多头不加杠杆：强平价写「—」。',
  ],
  donts: ['不要拿它下单，它只算数；下单用 OrderTicket。', '强平价是近似，标着「预估」。'],
  composition:
    'PositionCalculator\n  Dialog · DialogHeader · DialogTitle\n  PositionCalculatorPanel\n    SideSwitch · 开仓价 · 平仓价 · 数量 · 杠杆\n    读数（dl）',
  keys: [
    ['Tab', '方向、开仓价、平仓价、数量、杠杆，依次走'],
    ['Esc', '关掉弹窗'],
  ],
  guidance: {
    aliases: ['PnL calculator', 'Futures calculator', '计算器', '合约计算器'],
    use: [
      '只答三件事：赚或亏多少、强平价在哪、保本价多少；比 OKX 的计算器少，输入由调用方带入当前值。',
      '保本价含开平两笔费：多头 P(1+开)/(1−平)，空头 P(1−开)/(1+平)。',
      '强平价是逐仓近似：多头 P(1−1/L)/(1−m−f)，空头 P(1+1/L)/(1+m+f)，m 是维持保证金率、f 是平仓费率。',
    ],
    avoid: ['要在下单时看这些数，直接看 OrderTicket 的读数区，不必开弹窗。'],
    a11y: ['读数区 aria-live=polite；弹窗关上时焦点回到打开它的按钮（Dialog 的行为）。'],
  },
} satisfies DocPage
