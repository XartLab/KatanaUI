// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2550,
  id: 'menubar',
  group: 'overlays',
  cardHeight: 48,
  title: 'Menubar 菜单栏',
  summary:
    '一排顶层菜单（文件、视图、运行）：方向键在它们之间走，一个开着时划到别的自动换开；面板用下拉菜单同一套皮肤与入场。',
  exports: ['Menubar', 'MenubarContent', 'MenubarItem', 'MenubarMenu', 'MenubarSeparator', 'MenubarTrigger'],
  propParts: [
    { part: 'Menubar', note: '其余属性透传给 Radix Menubar.Root。' },
    {
      part: 'MenubarMenu / MenubarTrigger / MenubarContent',
      symbol: 'MenubarTrigger',
      note: '一个顶层菜单的入口与面板，透传 Radix 同名部件。',
    },
    {
      part: 'MenubarItem / MenubarSeparator',
      symbol: 'MenubarItem',
      note: '面板里的行与分隔线，透传 Radix 同名部件。',
    },
  ],
  states: [
    '关闭：只有触发器一排。',
    '打开：面板从触发处轻升；再划到旁边的触发器，直接换开。',
    '禁用的行不高亮、不可选。',
  ],
  donts: ['不要把它当应用导航：整页导航用 SideNav，带大块说明的顶栏用 NavigationMenu。', '不要嵌套超过两层。'],
  composition:
    'Menubar\n  MenubarMenu\n    MenubarTrigger\n    MenubarContent\n      MenubarItem\n      MenubarSeparator',
  keys: [
    ['← →', '在顶层菜单之间走'],
    ['↓ / Enter', '打开菜单'],
    ['Esc', '关闭'],
  ],
  guidance: {
    aliases: ['Menu bar', 'Application menu', 'File menu'],
    use: ['编辑器类界面顶上一排「文件、视图、运行」。'],
    avoid: ['整页导航用 side-nav，带大块说明的顶栏用 navigation-menu。', '上下文操作用 context-menu。'],
    a11y: ['基于 Radix Menubar：role=menubar，← → 在顶层菜单间走，↓ 或 Enter 打开，Esc 关闭并回到触发器。'],
  },
} satisfies DocPage
