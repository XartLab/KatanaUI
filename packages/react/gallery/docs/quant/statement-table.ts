// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1740,
  id: 'statement-table',
  group: 'quant',
  cardHeight: 560,
  title: 'StatementTable 财务报表表',
  summary:
    '三张报表的科目 × 期间表（KATANAview #2395）：科目成树，层级靠缩进与字重（小计加粗、合计上方一条细线），父科目能折叠；期间从早到晚做列，容器放不下时先收起最早的几期、最新一期最后收；工具条切原值 / 同比 / 环比，给了频率就再切季 / 年 / TTM（数据由调用方换，件不聚合）。更正过的格右上一个中性小点，悬停写第几版。表本身是 DataGrid：科目列粘左，复制与导出是原数。功能参照 TradingView 品种页 Financials 与 Koyfin FA。',
  exports: ['StatementTable'],
  props: [
    {
      part: 'StatementTable',
      note: '件只认科目的 parent 与 kind，不认科目名；数与文字全由 props 传。',
      rows: [
        {
          name: 'items',
          type: 'StatementItem[]',
          desc: '科目：id、label、parent（父科目 id）、kind（line / subtotal / total）。次序就是显示次序。',
        },
        { name: 'periods', type: '{ id, label }[]', desc: '期间，从早到晚；id 是 values 里的键。' },
        {
          name: 'values',
          type: 'Record<科目, Record<期间, number | null | { value, revision, note }>>',
          desc: 'revision > 1 的格画更正标记。缺的格写「—」。',
        },
        { name: 'periodsPerYear', type: 'number', default: '4', desc: '同比往前比几列：季报 4、年报 1。' },
        {
          name: 'formatValue',
          type: '(value, item) => string',
          default: 'compact',
          desc: '原值的写法（亿、万由调用方定）。',
        },
        {
          name: 'mode / onModeChange',
          type: "'value' | 'yoy' | 'qoq'",
          default: 'value',
          desc: '口径；不给受控用内部状态。',
        },
        {
          name: 'frequencies / frequency / onFrequencyChange',
          type: '{ id, label }[]',
          desc: '频率开关（季 / 年 / TTM）；给了才画，换数据由调用方做。',
        },
        { name: 'defaultCollapsed', type: 'string[]', desc: '一开始收起的科目 id。' },
        { name: 'labels', type: 'StatementTableLabels', desc: '表名、列头、开关、折叠钮读屏名、更正提示、空态。' },
      ],
    },
  ],
  states: [
    '默认：原值，全部展开。',
    '同比 / 环比：格里写带符号的百分比，涨跌色只给变化率；分母为 0、缺数或前面没有可比期写「—」。',
    '收起父科目：子科目不显示，导出的是看得见的行（跟 DataGrid 一致）。',
    '更正过的格：右上 4px 中性小点，悬停写第几版与说明（更正是事实，不是错误，不用警示色）。',
    '没有科目：空态一行字。',
  ],
  donts: [
    '不要画格子线：块与块之间靠细线和留白。',
    '不要用框表示层级：缩进与字重就够。',
    '不要在件里算 TTM 或年报：频率开关只发回调，数据由调用方换。',
    '不要把更正标成红色或警示色。',
  ],
  composition: 'StatementTable\n  工具条（原值/同比/环比 · 季/年/TTM）\n  DataGrid（科目列粘左 · 期间列）\n  来源行',
  keys: [
    ['Tab', '进表；折叠钮可聚焦'],
    ['Enter / Space', '在折叠钮上：展开或收起'],
    ['方向键', '在格间走（DataGrid）'],
  ],
  guidance: {
    aliases: ['Financial statements', 'Income statement', 'Fundamentals table', 'FA'],
    use: ['看一家公司三张报表的科目在各期的值与变化率。', '查某一期的数有没有更正过。'],
    avoid: ['几家公司横向比用 comps-table。', '只看一两个指标的走势用 series-explorer 或 sparkline。'],
    a11y: [
      '表按 treegrid 读：行带 aria-level，父科目行带 aria-expanded；科目格是 rowheader。',
      '折叠钮是 button，读屏名写「收起 / 展开 + 科目名」。',
      '更正标记有读屏名（第几版），不只靠一个小点。',
    ],
  },
} satisfies DocPage
