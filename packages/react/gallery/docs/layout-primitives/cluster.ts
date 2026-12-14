// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3670,
  id: 'cluster',
  group: 'layout-primitives',
  cardHeight: 200,
  title: 'Cluster 横排换行',
  summary:
    '横排，放不下就换行，行与行、块与块用同一个间距。align 管同一行里上下对齐（居中、基线……），justify 管左右分布（靠左、居中、靠右、两端）。什么时候用：一排标签、一排按钮、一排筛选芯片、标题加读数。只管位置与间距。',
  exports: ['Cluster'],
  propParts: [{ part: 'Cluster', note: '其余属性透传给渲染出的元素。' }],
  states: [
    '默认：间距 space-3，纵向居中，靠左。',
    'justify 为 between 时首尾贴边、中间均分（两个子节点就是左右各一个）。',
  ],
  donts: ['不要用它做整页的栅格：等宽的格用 Grid。', '不要给它加边框或底色。'],
  composition: 'Cluster\n  任意子节点',
  keys: [],
} satisfies DocPage
