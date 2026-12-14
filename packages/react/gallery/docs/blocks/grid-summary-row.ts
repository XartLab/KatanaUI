// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1020,
  id: 'grid-summary-row',
  group: 'blocks',
  cardHeight: 300,
  title: 'GridSummaryRow 表尾合计',
  summary:
    'DataGrid 的 summary 属性：表尾一到几行合计 / 均值 / 中位数，按列配聚合（sum、avg、min、max、median、count 或自己的函数），对全部行算；跟表同一份列宽与固定列，横向滚动跟着走、纵向粘在底边。字照列类型写，跟上面的行对得齐。',
  exports: ['GridSummaryRow', 'aggregateValues', 'summaryCells'],
  propParts: [
    {
      part: 'DataGrid summary: GridSummary[]',
      symbol: 'GridSummary',
      note: '每行 { id, label, columns: { 列 id: 聚合 | { aggregate, text? } } }；label（合计、均值）写在第一个没配聚合的列，都配了就挂在行的读屏名上。',
    },
    {
      part: 'aggregateValues(aggregate, values, rows?)',
      note: '一组数的聚合：空的是 null（count 是 0）；median 取中间两个的平均。',
    },
    {
      part: 'summaryCells(columns, rows, summary, env?)',
      note: '一行汇总各列的值与字（纯函数）：数值类照原类型写（价格按精度、盈亏带符号与方向），count 与非数值列按整数写；精度随行变的列取第一行的。',
    },
    {
      part: 'GridSummaryRow',
      note: 'DataGrid 内部画汇总行的件（列模板、固定列、aria-rowindex 由表给）；一般经 DataGrid 的 summary 用，不单摆。',
    },
  ],
  states: [
    '有汇总：表尾一组 rowgroup，上面一道分隔线、底色 surface-raised、600 字重；行名次要文字色。',
    '固定列：汇总行的固定格同样粘在左边。',
    '没有有效值：sum / avg 这类写 —，count 写 0。',
    '看得见的列都没配聚合的汇总行不画。',
  ],
  donts: ['不要对涨跌幅、价格求和：用 avg 或 median。', '不要只汇总看得见的行：汇总对全部行算（虚拟滚动只画几十行）。'],
  composition:
    'DataGrid\n  表头\n  行\n  GridSummaryRow × n（rowgroup，粘在底边）\n    行名格 · 聚合格（ToneText 或字）',
  keys: [],
} satisfies DocPage
