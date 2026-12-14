// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2660,
  id: 'expandable-navbar',
  group: 'layout',
  cardHeight: 230,
  title: 'ExpandableNavbar 可展开导航条',
  summary:
    '一排入口，悬停或点击一个，条的下沿长出一块面板把条撑高；在入口间移动时面板按方向横向交叉淡入，高度跟着内容变。',
  exports: ['ExpandableNavbar'],
  propParts: [{ part: 'ExpandableNavbar' }],
  states: [
    '关闭：一排入口。',
    '打开：面板高度用弹簧撑开。',
    '换入口：面板按方向横向交叉淡入，高度过渡到新内容。',
    'Esc、点外面、焦点移出：收起；指针离开延迟 closeDelay 收起。',
  ],
  donts: ['不要在面板里放要填写的表单：指针离开会收起。', '入口多到一行放不下时不要用它。'],
  composition:
    'ExpandableNavbar\n  nav\n    ul > li > button（入口）\n    motion.div（高度）\n      role=region（面板）',
  keys: [
    ['Tab', '在入口间走'],
    ['Enter / Space', '开合面板'],
    ['Esc', '收起'],
  ],
} satisfies DocPage
