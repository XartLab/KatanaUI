// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2560,
  id: 'navigation-menu',
  group: 'layout',
  cardHeight: 210,
  title: 'NavigationMenu 导航菜单',
  summary: '顶栏上一排带下拉面板的入口：面板共用一个视口，在入口之间划动时按方向滑入滑出，宽高平滑过渡。',
  exports: [
    'NavigationMenu',
    'NavigationMenuContent',
    'NavigationMenuItem',
    'NavigationMenuLink',
    'NavigationMenuList',
    'NavigationMenuTrigger',
    'navigationMenuTriggerClass',
  ],
  propParts: [
    { part: 'NavigationMenu', note: '其余属性透传给 Radix NavigationMenu.Root；视口内建。' },
    {
      part: 'NavigationMenuList / NavigationMenuItem',
      symbol: 'NavigationMenuList',
      note: '入口的列表与单项，透传 Radix 同名部件。',
    },
    {
      part: 'NavigationMenuTrigger / NavigationMenuContent / NavigationMenuLink',
      symbol: 'NavigationMenuTrigger',
      note: '入口按钮（带箭头）、面板内容与面板里的链接，透传 Radix 同名部件。',
    },
    { part: 'navigationMenuTriggerClass', note: '入口按钮的类名，给要做成链接外观的单项（没有面板的入口）用。' },
  ],
  states: ['关闭：一排入口。', '打开：面板在视口里长出来；换入口时按方向横向滑入。', '当前链接（data-active）有底色。'],
  donts: ['不要在面板里放要操作的表单：面板随指针离开会收起。', '入口只有一两个并且没有面板时不要用它，直接放链接。'],
  composition:
    'NavigationMenu\n  NavigationMenuList\n    NavigationMenuItem\n      NavigationMenuTrigger\n      NavigationMenuContent\n        NavigationMenuLink',
  keys: [
    ['← →', '在入口之间走'],
    ['↓ / Enter', '打开面板'],
    ['Esc', '关闭'],
  ],
  guidance: {
    aliases: ['Mega menu', 'Nav menu', 'Top navigation'],
    use: ['顶栏上几个入口，每个展开一个带说明或分组的面板。'],
    avoid: [
      '入口只是链接、没有面板，直接放链接（用 navigationMenuTriggerClass 做同样外观）。',
      '要把条撑高、面板长在条里，用 expandable-navbar。',
    ],
    a11y: [
      '基于 Radix NavigationMenu：nav + 列表，触发器带 aria-expanded；← → 在入口间走，Esc 关闭。',
      '面板里的链接是真正的 a，当前页写 data-active。',
    ],
  },
} satisfies DocPage
