// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1760,
  id: 'valuation-band',
  group: 'quant',
  cardHeight: 420,
  title: 'ValuationBand 估值带',
  summary:
    '价格线叠估值分位带（PE / PB Band，KATANAview #2395）：每条带 = 当期每股盈利 × 历史分位倍数（默认 10 / 25 / 50 / 75 / 90），最外两档之间一层很淡的面不盖住价格线；带线是中性灰浓度，越近中位越亮，价格线 2px 主墨色；右上读出当前分位与当前倍数。负倍数（亏损期）不进分布，那一段带线断开。坐标、十字线、LCD 读数与表格视图同 QuantileLayers。参照理杏仁、Wind 的 PE Band（只取画法）。',
  exports: ['ValuationBand'],
  props: [
    {
      part: 'ValuationBand',
      note: '数与文字全由 props 传；颜色只用语义 token，不用涨跌色。',
      rows: [
        { name: 'prices', type: '(number | null)[]', desc: '价格序列。' },
        { name: 'multiples', type: '(number | null)[]', desc: '与 prices 同长的估值倍数；负数与空不进分布。' },
        {
          name: 'quantiles',
          type: 'number[]',
          default: '[0.1, 0.25, 0.5, 0.75, 0.9]',
          desc: '分位档（0..1，从低到高）。',
        },
        { name: 'formatPrice / formatMultiple / formatX', type: 'function', desc: '价格、倍数、横轴的写法。' },
        { name: 'labels', type: 'ValuationBandLabels', desc: '读屏名、图右上三件、表头、带名、当前分位、空态。' },
        { name: 'title / source', type: 'ReactNode', desc: '标题与来源行。' },
      ],
    },
  ],
  states: [
    '默认：价格线、五条带、淡面，右上当前分位。',
    '扫读：十字线与 LCD 读数列价格、倍数与各带的价位。',
    '亏损期：带线断开，价格线照画。',
    '没有可用倍数：空态一行字，不画图。',
    '表格视图：同一份数写成表。',
  ],
  donts: ['不要用涨跌色画带：带只表示估值档位，不是涨跌。', '不要把负倍数算进分位。', '不要让面盖住价格线。'],
  composition:
    'ValuationBand\n  头（标题 · 当前分位读数 · 图右上三件）\n  图（淡面 · 带线 · 价格线 · 尾标）\n  表格视图 · 来源行',
  keys: [
    ['Tab', '进图'],
    ['← →', '逐点扫读'],
    ['Shift + ← →', '跳三点'],
    ['Esc', '清除扫读点'],
  ],
  guidance: {
    aliases: ['PE band', 'PB band', 'Valuation band', 'Historical multiple band'],
    use: ['看当前价格在历史估值区间里的位置。', '看历史上价格在哪个估值档位附近反转。'],
    avoid: [
      '估值倍数本身的走势用 series-explorer。',
      '多家公司比当前估值用 comps-table。',
      '要看估值倍数（或任意序列）本身在自己历史里的分位，用 PercentileBand：它画序列本身、背后是自身历史分位；本件画价格线、背后是 PE / PB 倍数折出来的价格带。',
    ],
    a11y: [
      '图是 slider，← → 扫读，读数里写价格、倍数与各带价位。',
      '当前分位写成文字（「当前分位 P63」），不只靠位置。',
      '图右上有「表格视图」。',
    ],
  },
} satisfies DocPage
