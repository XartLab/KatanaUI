// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2630,
  id: 'expandable-cards',
  group: 'layout',
  cardHeight: 250,
  title: 'ExpandableCards 展开卡片',
  summary:
    '横排卡片，点一张它横向撑开、露出右边的详情，其余保持窄卡，再点收回。并排比较几个版本或方案（策略 v1 到 v4）。',
  exports: ['ExpandableCards'],
  propParts: [{ part: 'ExpandableCards' }],
  states: [
    '全部收起：窄卡，只有标题与一行摘要。',
    '展开一张：宽度弹开，详情带模糊淡入；点别的卡自动换开。',
    '卡多了：横向滚动，点中的卡滚到中间。',
  ],
  donts: ['不要放超过一屏的详情：详情区自己滚，但长内容应另开页面。', '不要放必须同时看见的内容：同时只展开一张。'],
  composition:
    'ExpandableCards\n  div role=group\n    motion.div（一张卡）\n      h3 > button（标题，整张卡面可点）\n      face\n      detail（展开时）',
  keys: [],
  guidance: {
    aliases: ['Accordion cards', 'Expanding cards'],
    use: ['并排比较几个版本或方案：窄卡看摘要，展开一张看详情。'],
    avoid: ['要同时看见几张的详情，用表格或并排的卡。', '线性的版本回看，用 time-machine-stack。'],
    a11y: [
      '每张卡的标题是 button，带 aria-expanded；整张卡面靠 ::after 覆盖层可点，不嵌套按钮。',
      '外层 role=group，名字 label 必填。',
    ],
  },
} satisfies DocPage
