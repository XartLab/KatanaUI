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
  guidance: {
    aliases: ['Right-click menu', 'Shortcut menu', 'Popup menu', 'Contextual menu'],
    use: [
      '图表、行等区域上的二级动作。',
      '给高级用户的快捷入口。',
      '二级菜单的悬停时间与安全三角同 dropdown-menu 一份（menu-parts 共用）。',
    ],
    avoid: ['唯一入口不要放右键里，同样的动作要有按钮。', '项很多用 command。', '按钮触发用 dropdown-menu。'],
    a11y: [
      'Radix 菜单：role=menu，项同下拉菜单。',
      '可由菜单键或 Shift+F10 在焦点处打开。',
      '关闭后焦点回到打开前的位置。',
    ],
  },
} satisfies DocPage
