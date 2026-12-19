// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3700,
  id: 'grid',
  group: 'layout-primitives',
  cardHeight: 410,
  title: 'Grid 等宽格',
  summary:
    '等宽格：每格至少 min 宽（默认 240，照 KATANAview 的「面板最小 240」），放得下几列就几列；最后一行不够也保持同宽。容器比一格还窄时一列、不溢出。什么时候用：一排题材卡、一组指标卡。预览里的框右下角能拖宽窄。',
  exports: ['Grid'],
  propParts: [{ part: 'Grid', note: '其余属性透传给渲染出的元素。' }],
  states: ['宽的时候多列，窄的时候少列，最窄一列。', '格数不是列数的整数倍：最后一行靠左，格宽不变。'],
  donts: ['不要拿它做表格：对齐靠列的是 DataGrid。', '不要给格子写死宽度：宽度由 min 与容器定。'],
  composition: 'Grid\n  任意子节点（一个一格）',
  keys: [],
} satisfies DocPage
