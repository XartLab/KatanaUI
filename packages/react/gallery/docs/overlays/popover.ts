// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 110,
  id: 'popover',
  group: 'overlays',
  cardHeight: 234,
  title: 'Popover 弹层',
  summary:
    '点触发器打开的一块浮层，跟菜单同一块材质；三种皮肤：panel（带内边的面板）、menu（菜单容器）、bare（只给定位）。',
  exports: [
    'Popover',
    'PopoverAnchor',
    'PopoverClose',
    'PopoverContent',
    'PopoverDescription',
    'PopoverHeader',
    'PopoverTitle',
    'PopoverTrigger',
    'useHoverOpen',
  ],
  propParts: [
    { part: 'Popover', note: '其余属性透传给 Radix Popover.Root。' },
    { part: 'PopoverContent', note: '其余属性透传给 Radix Popover.Content。' },
    {
      part: 'PopoverTrigger / PopoverAnchor / PopoverClose',
      symbol: 'PopoverTrigger',
      note: '透传 Radix 同名部件；Anchor 用来把弹层定位在触发器以外的元素上。',
    },
    {
      part: 'PopoverHeader / PopoverTitle / PopoverDescription',
      symbol: 'PopoverHeader',
      note: '面板里的标题区，纯排版。',
    },
    {
      part: 'useHoverOpen',
      note: 'Radix 没有悬停打开，这个钩子补上：返回 open、setOpen 与挂在触发器和内容上的 hover 事件。',
    },
  ],
  states: ['收起；打开后焦点落进去，Esc 收起并还回焦点。', '三种皮肤：panel、menu、bare。'],
  donts: [
    '不要在弹层里再开弹层。',
    '只读的说明用 Tooltip 或 HoverCard，不要用 Popover。',
    '要打断用户、必须裁决的事用 Dialog。',
  ],
  composition:
    'Popover\n  PopoverTrigger\n  PopoverContent\n    PopoverHeader\n      PopoverTitle\n      PopoverDescription\n    PopoverClose',
  keys: [
    ['Enter / Space', '在触发器上打开'],
    ['Tab', '焦点在弹层里循环'],
    ['Esc', '收起，焦点回触发器'],
  ],
} satisfies DocPage
