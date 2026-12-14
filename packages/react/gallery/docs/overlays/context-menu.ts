// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 150,
  id: 'context-menu',
  group: 'overlays',
  cardHeight: 322,
  title: 'ContextMenu 右键菜单',
  summary: '在区域上右键打开，行与皮肤同下拉菜单；Esc 只关最里面一层。',
  exports: [
    'ContextMenu',
    'ContextMenuCheckboxItem',
    'ContextMenuContent',
    'ContextMenuGroup',
    'ContextMenuItem',
    'ContextMenuLabel',
    'ContextMenuPortal',
    'ContextMenuRadioGroup',
    'ContextMenuRadioItem',
    'ContextMenuSeparator',
    'ContextMenuShortcut',
    'ContextMenuSub',
    'ContextMenuSubContent',
    'ContextMenuSubTrigger',
    'ContextMenuTrigger',
  ],
  propParts: [
    {
      part: 'ContextMenu / ContextMenuTrigger / ContextMenuContent',
      symbol: 'ContextMenu',
      note: '其余属性透传给 Radix ContextMenu 的同名部件。触发器常用 asChild 套在要响应右键的元素上。',
    },
    { part: 'ContextMenuItem', note: '其余属性透传给 Radix ContextMenu.Item。' },
    { part: '其余部件', note: '与 DropdownMenu 的同名部件一一对应，属性也相同。' },
  ],
  states: ['行：默认、悬停、禁用、危险。', '勾选行左侧占一列放勾。'],
  donts: ['菜单项不超过一屏，更长的换命令面板。', '常用动作也要有按钮入口，不只放在右键里。'],
  composition:
    'ContextMenu\n  ContextMenuTrigger\n  ContextMenuContent\n    ContextMenuLabel\n    ContextMenuItem（含 ContextMenuShortcut）\n    ContextMenuSeparator\n    ContextMenuCheckboxItem\n    ContextMenuSub\n      ContextMenuSubTrigger\n      ContextMenuSubContent',
  keys: [
    ['右键', '在触发区域上打开'],
    ['↑ ↓', '在项之间走'],
    ['→ / ←', '开、关二级菜单'],
    ['Esc', '只关最里面一层；再按关整个菜单'],
  ],
} satisfies DocPage
