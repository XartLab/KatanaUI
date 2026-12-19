// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3660,
  id: 'stack',
  group: 'layout-primitives',
  cardHeight: 220,
  title: 'Stack 竖排',
  summary:
    '竖排：子节点自上而下，之间留同一个间距。间距只收间距刻度名（space-1、space-3 …），不收数字。只管位置与间距，不画边框、不带底色。模式借自 Every Layout 的 Stack，代码自己写。什么时候用：一个面板里的几块、表单的几行、一列读数。',
  exports: ['Stack'],
  propParts: [{ part: 'Stack', note: '其余属性（className、style、aria-*）透传给渲染出的元素。' }],
  states: ['默认：间距 space-3（12px）。', 'as 换成 ul、ol、section 等语义元素。'],
  donts: ['不要给它加边框或底色：它只管位置与间距。', '不要传数字间距：只收刻度名。'],
  composition: 'Stack\n  任意子节点',
  keys: [],
} satisfies DocPage
