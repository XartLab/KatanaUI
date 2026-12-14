// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1750,
  id: 'comps-table',
  group: 'quant',
  cardHeight: 480,
  title: 'CompsTable 同业对比表',
  summary:
    '一行一家公司、一列一个指标的同业对比（KATANAview #2395）：本公司置顶、左侧一条竖线并写「本公司」，排序时不动；表尾中位数、均值两行（对全部行算原数）；每格按相对中位数好多少着强度底色，方向由指标的 better 定（PE 越低越好），没写方向的只写数不着色。指标分组用表上方的列集页签切换（估值 / 增长 / 盈利）。表本身是 DataGrid，页签是 ColumnSetTabs。功能参照 Koyfin Comps 与 Bloomberg RV。',
  exports: ['CompsTable'],
  props: [
    {
      part: 'CompsTable',
      note: '数与文字全由 props 传；颜色只由 token 给。',
      rows: [
        { name: 'rows', type: 'CompsRow[]', desc: 'id、symbol、name、subject（本公司）、values（指标 id → 数）。' },
        {
          name: 'metrics',
          type: 'CompsMetric[]',
          desc: 'id、label、sub（口径小字）、group、better（higher / lower）、format、width。',
        },
        { name: 'groups', type: '{ id, label }[]', desc: '列集页签；第一组默认选中。不给就一次显示全部列。' },
        {
          name: 'labels',
          type: 'CompsTableLabels',
          desc: '表名、公司列头、页签读屏名、中位数、均值、本公司、空态。',
        },
      ],
    },
  ],
  states: [
    '默认：第一组列，原次序，本公司在最上。',
    '按列排序：本公司仍在最上，其余按这一列，没数的排最后。',
    '缺数的格写「—」，不进中位数与均值。',
    '没写 better 的指标：只写数，不着色（字段语义推不出不自动给方向）。',
  ],
  donts: [
    '不要给本公司行换底色：底色留给好坏强度。',
    '不要猜指标的好坏方向。',
    '不要用表尾的中位数去算底色以外的东西：底色是相对中位数，表尾写的是原数。',
  ],
  composition:
    'CompsTable\n  列集页签（估值/增长/盈利）\n  DataGrid（公司列粘左 · 指标列 · 表尾中位数 / 均值）\n  来源行',
  keys: [
    ['Tab', '进页签、进表'],
    ['方向键', '在页签间、格间走'],
    ['Enter', '在列头上：排序'],
  ],
  guidance: {
    aliases: ['Comparable companies', 'Comps', 'Peer comparison', 'Relative valuation', 'RV'],
    use: ['把一家公司放进同业里比估值、增长、盈利。', '看本公司在哪几个指标上明显高于或低于同业中位数。'],
    avoid: ['一家公司多期比较用 statement-table。', '只想看同业的价格涨跌用 peer-cards。'],
    a11y: [
      '本公司行写「本公司」文字，不只靠竖线。',
      '底色是辅助：每格仍写原数；表尾中位数、均值是独立的行。',
      '列集页签是 tablist，键盘可走。',
    ],
  },
} satisfies DocPage
