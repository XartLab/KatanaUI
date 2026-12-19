// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1600,
  id: 'rating-panel',
  group: 'quotes',
  cardHeight: 230,
  title: 'RatingPanel 技术评级三联',
  summary:
    '摆动指标、汇总、均线三个评级仪表并排（每个就是一个 RatingGauge，分界与指针照 rating-gauge-model），汇总居中放大；上方是调用方给的周期切换（如 1m、5m、15m、1h、4h、1D、1W、1M），每个仪表下写卖出 / 中性 / 买入的个数；悬停或 Tab 到一个仪表，名字那一行换成读数（带正负号两位小数的分数与档位词）。版式照 TradingView 品种页 Technicals 顶部的三个仪表，只取布局与交互；颜色走 Graphite 涨跌色与中性灰，不用 TradingView 蓝。只画不算：分数、个数、档位名都由调用方传。要明细表与枢轴点用 TechnicalRating。',
  exports: ['RatingPanel'],
  propParts: [
    {
      part: 'RatingPanel',
      note: 'gauges 从左到右，通常三个；primary 指定放大哪一个（默认中间）；timeframes / value / onValueChange 是受控的周期切换，不给 timeframes 就没有这一条；footer 放调用方写的一句（如免责）。',
    },
    {
      part: 'RatingPanelGauge',
      note: '一个仪表：{ key, label, score（−1 到 +1）, counts: { sell, neutral, buy } }。',
    },
    {
      part: 'RatingPanelLabels',
      note: '五档名（从卖到买）、卖出 / 中性 / 买入三个字、整件与周期切换的读屏名；包里不带语言。',
    },
  ],
  states: [
    '默认：三个仪表底边对齐，汇总那个宽 1.35 倍、档位词用标题字号，两侧用数据字号。',
    '悬停或键盘聚焦一个仪表：底色提亮一档（--k-container-tertiary-background），名字那一行换成读数胶囊，按 snappy 弹簧（333ms）淡入；聚焦时另画 2px 焦点环。',
    '档位偏卖（前两档）档位词与读数走跌色，偏买（后两档）走涨色，中性不上色；卖出个数走跌色、买入个数走涨色。',
    '分数越界夹到 ±1；不是有限数按中性画，读数写「—」。',
    '容器窄于 320px：汇总独占一行，另两个并排在下。',
  ],
  donts: [
    '不要在包里算评级：分数与个数由调用方算好传来。',
    '不要只靠读数传达结论：档位词与个数一直在，读数只补分数。',
    '要指标明细表、枢轴点用 technical-rating，不要在这件旁边自己拼。',
  ],
  composition:
    'RatingPanel role=group\n  ToggleGroup（周期，可选）\n  div role=meter tabindex=0 × 3\n    span（名字）\n    RatingGauge（五段弧 · 指针 · 档位词 · 卖出 / 中性 / 买入个数）\n    span（读数，aria-hidden）\n  div（footer，可选）',
  keys: [
    ['Tab', '走过周期切换与三个仪表；聚焦的仪表出读数'],
    ['← / →', '在周期之间移动焦点，Enter / 空格选中'],
  ],
  guidance: {
    aliases: [
      'Technical analysis widget',
      'Technicals gauges',
      'Rating summary',
      'Oscillators / Summary / Moving averages',
    ],
    use: [
      '侧栏、报价头下面要一眼看三组评级（摆动指标、汇总、均线）的地方；要明细表与枢轴点用 technical-rating。',
      '周期由调用方给（1m、5m、15m、1h、4h、1D、1W、1M 这类），切周期后调用方换一组新的分数与个数传进来。',
      '汇总默认放中间、宽 1.35 倍；顺序照 TradingView：左摆动指标、中汇总、右均线。',
      '读数（分数）只在悬停或聚焦时出现，盖在仪表名那一行上，不挤动版面；平时只看档位词与个数。',
      '容器窄于 320px 时汇总独占一行、两个小仪表并排在下，侧栏放得下。',
    ],
    avoid: [
      '只有一个分数用 rating-gauge。',
      '只写评级文字用 rating-text。',
      '不要拿 TradingView 蓝或橙色给仪表上色：两端是涨跌色，中段中性灰。',
    ],
    a11y: [
      '每个仪表是 role=meter、tabindex=0：读屏名取 label，aria-valuetext 是「档位, 分数; 卖出 n, 中性 n, 买入 n」整句。',
      '浮出的读数胶囊 aria-hidden，内容与 aria-valuetext 相同，不重复读。',
      '周期切换是分段控件（ToggleGroup），读屏名取 labels.timeframe，方向键在周期间移动。',
      '偏卖偏买不只靠颜色：档位词与卖出 / 买入个数都是文字。',
    ],
  },
} satisfies DocPage
