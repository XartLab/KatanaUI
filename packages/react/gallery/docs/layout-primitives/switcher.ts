// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3690,
  id: 'switcher',
  group: 'layout-primitives',
  cardHeight: 360,
  title: 'Switcher 并排或竖排',
  summary:
    '一行放几块；容器窄于 threshold（px）时整体变成竖排，不是一块一块地往下掉：要么全在一行，要么全竖着。靠的是容器宽度，不是视口宽度，所以放在窄边栏里也对。什么时候用：两三张并列的卡、一对图表。预览里的框右下角能拖宽窄。',
  exports: ['Switcher'],
  propParts: [{ part: 'Switcher', note: '其余属性透传给渲染出的元素。' }],
  states: [
    '容器宽于 threshold：子节点平分一行。',
    '容器窄于 threshold：子节点各占一行，上下叠。',
    '默认 threshold 480px：待定的起始值，看 KATANAview 样板时量。',
  ],
  donts: ['不要拿它做块数很多的网格：多了用 Grid。', '不要把 threshold 当视口断点：它量的是容器。'],
  composition: 'Switcher\n  两个或更多子节点',
  keys: [],
} satisfies DocPage
