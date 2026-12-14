// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1530,
  id: 'cross-rates',
  group: 'quotes',
  cardHeight: 300,
  title: 'CrossRates 交叉汇率矩阵',
  summary:
    '对 TradingView 的 Forex Cross Rates 与 Forex Heatmap 小组件（KatanaUI #147）：行是基准货币、列是计价货币，每格一对。rates 模式写汇率与下面一行涨跌幅；heatmap 模式按涨跌幅七档上色（与 Treemap 同一套色阶，跟涨跌配色走）、只写涨跌幅，一眼看哪种货币强、哪种弱。对角线画斜线底不写数，缺报价的对写「—」。悬停或聚焦一格，它的行头与列头加亮；方向键在格子间走，Enter 或点击回调这一对。',
  exports: ['CrossRates'],
  propParts: [
    {
      part: 'CrossRates',
      note: 'quotes 是 { base, quote, rate, changePct }（changePct 是百分数）；同一对给了几次取最后一次。汇率默认不小于 100 写两位、否则四位，别的位数给 formatRate。',
    },
  ],
  states: [
    'rates：汇率等宽右对齐，涨跌幅上涨跌色。',
    'heatmap：底色按 colorStep(changePct, limit) 七档，字按底色明暗选黑或白；没有报价的格用中性底。',
    '悬停或聚焦：这一格描一圈，行头与列头灰底加亮。',
    '没有货币：画 labels.empty。',
  ],
  donts: [
    '不要在件里算交叉汇率：每一对的 rate 与 changePct 由调用方给（各家报价口径不同）。',
    '不要只靠颜色读热力：格子里写着涨跌幅。',
    '货币多于十种左右时格子会挤，放进能横向滚动的容器（件本身 overflow-x: auto）。',
  ],
  composition:
    'CrossRates\n  table[role=grid]\n    thead：角 · th（计价货币）× n\n    tbody tr × n：th（基准货币）· td[role=gridcell] × n（汇率 · ChangeText | 涨跌幅）',
  keys: [
    ['← → ↑ ↓', '在格子间走一格（到边停住）'],
    ['Home / End', '到本行的头 / 尾'],
    ['Ctrl + Home / Ctrl + End', '到整张的第一格 / 最后一格'],
    ['Enter', '回调这一对（对角线与缺报价的格不回调）'],
  ],
} satisfies DocPage
