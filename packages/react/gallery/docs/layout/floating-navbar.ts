// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2650,
  id: 'floating-navbar',
  group: 'layout',
  cardHeight: 230,
  title: 'FloatingNavbar 悬浮导航条',
  summary:
    '一条胶囊浮在内容上，当前项的底块用弹簧滑到点中的项；往下滚时条淡出上移让路，往回滚立即出现，滚过 120px 后收紧。研究报告、长文档的页内跳转用。',
  exports: ['FloatingNavbar'],
  propParts: [{ part: 'FloatingNavbar' }],
  states: [
    '静止：胶囊在顶（或底）部居中。',
    '往下滚：淡出上移，不接收指针。',
    '往回滚：立即出现。',
    '滚过 120px：内边距收紧。',
  ],
  donts: ['不要当整个应用的导航：那是 SideNav。', '不要在没有滚动的页面里设 hideOnScroll：它没有可隐藏的时机。'],
  composition: 'FloatingNavbar\n  motion.nav\n    logo\n    ul > li > a / button（含滑动底块）\n    actions',
  keys: [],
} satisfies DocPage
