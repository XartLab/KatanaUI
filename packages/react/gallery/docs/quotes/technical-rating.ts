// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 490,
  id: 'technical-rating',
  group: 'quotes',
  cardHeight: 780,
  title: 'TechnicalRating 技术评级仪表（跨市场共用）',
  summary:
    '照 TradingView 技术页（2026-11-15 实测）：顶上十个时间周期（选中是灰底胶囊），三个半圆仪表（振荡指标、总评、均线，总评居中放大；弧两端取涨跌色、中段灰；刻度字只写中间三档），指针按 −1…1 的分数转到所在档（分界 −0.5、−0.1、0.1、0.5），下面是档名大字、圆角三列「卖 / 中性 / 买」计数框与指标总数；再下面每组一张并排明细表（名称、读数、结论文字上色，标题带「›」），最底下是整宽的 Pivots 表（R3…S3 × Classic、Fibonacci、Camarilla、Woodie、DM，缺值「—」）。组件只画不算：分数、个数、读数与结论都由调用方传；档名、列名、免责一句也由调用方传，件只留位置。颜色走涨跌语义色与中性灰，不用橙色。放在 PanelFrame 里用。',
  exports: ['TechnicalRating'],
  props: [
    {
      part: 'TechnicalRating',
      rows: [
        {
          name: 'groups',
          type: 'RatingGroup[]',
          desc: '{ key, label, value（−1…1）, counts: { sell, neutral, buy } }；通常三组。空数组画空态。',
        },
        {
          name: 'rows',
          type: 'RatingRow[]',
          desc: '指标明细：{ key, name, group?（对 groups 的 key，按组分节）, reading?（写好的文字，没有写「—」）, verdict }；不给就只画仪表。',
        },
        {
          name: 'labels',
          type: 'TechnicalRatingLabels',
          desc: '五档名（从卖到买）、卖 / 中性 / 买、指标总数文字、列名、周期控件与整件的读屏名、空态文字。',
        },
        {
          name: 'primary',
          type: 'string',
          desc: '放大居中的那一组的 key；不给取中间那一组。窄于 440px 时它独占一行。',
        },
        {
          name: 'timeframes / value / onValueChange',
          type: 'TechnicalRatingTimeframe[] / string / (value) => void',
          desc: '时间周期分段控件的选项、当前值与回调（旧名 timeframe / onTimeframeChange）；不给 timeframes 就没有这一条。切周期后传新的 groups 与 rows。',
        },
        { name: 'disclaimer', type: 'ReactNode', desc: '免责一句，画在仪表与明细之间；不给就不画。' },
        {
          name: 'pivots',
          type: 'PivotTable',
          desc: '{ title, columns: string[], rows: { key, label, values: (string | null)[] }[] }；整宽的枢轴点表，放在明细表下面；值由调用方算好，缺的传 null 画「—」。不给就不画。',
        },
      ],
    },
  ],
  states: [
    '档：分数小于 −0.5 强卖，−0.5 到 −0.1 卖，−0.1 到 0.1 中性，0.1 到 0.5 买，大于 0.5 强买；正好落在 ±0.1 算中性，落在 ±0.5 算卖 / 买。分数 −1 指针在最左，1 在最右，0 竖直。',
    '所在档的弧全亮，其余弧 30% 不透明；指针与亮档用 gentle 弹簧过渡。总评只写中间三档的刻度字（两端靠弧色与大字），小仪表不画刻度字。弧：两端涨跌色，中段灰。',
    '明细行悬停整行提亮；结论是纯文字上色，不带底色（买取涨色、卖取跌色、中性灰），涨跌色跟 data-updown。',
  ],
  donts: [
    '不要把评级当买卖建议；免责一句由调用方写，别删这个位置。',
    '不要在件里算评级或写死中文；分数、个数、文字都由调用方传。',
    '没有数据时传空数组，件画空态，不要放样本读数。',
  ],
  composition:
    'TechnicalRating（group）\n  时间周期（分段控件）\n  仪表（figure ×3）：组名 | 半圆五档弧 + 刻度字 + 指针 | 档名 | 三列计数框（卖 / 中性 / 买）| 共 n 项指标\n  免责一句\n  明细表（每组一张 section）：标题 › | 列头 | 行（指标 | 读数 | 结论）\n  Pivots 表（section）：列头 | 行（R3…S3）',
  keys: [['Tab', '依次到周期控件的按钮（← → 在其中移动，Space / Enter 选）']],
  guidance: {
    aliases: ['Technicals', 'Technical Analysis gauge', 'Summary gauge', 'Technical Ratings'],
    use: [
      '看一只票在各时间周期的技术面总评。',
      '单品种详情页里并列振荡指标与均线的结论。',
      '评级变了闪：总评档位升了闪涨色、降了闪跌色，买 / 卖个数与明细里的单项结论变了同理（卖的个数变多算偏空）。',
    ],
    avoid: ['只要一个评级标签时用 rating-text。', '它是读数不是买卖信号，下单前走 consensus-block。'],
    a11y: [
      '仪表有读屏名，档名、买 / 中性 / 卖计数都是文字。',
      '明细表是真 table，带 aria-label；结论文字上色，不靠色块。',
    ],
  },
} satisfies DocPage
