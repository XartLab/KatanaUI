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
  guidance: {
    aliases: ['Popup', 'Dropdown panel', 'Floating panel', 'Flyout'],
    use: ['点开一小块可操作的内容（筛选项、设置）。', '菜单、选择器等需要同一块材质的浮层底座。'],
    avoid: [
      '只读的补充说明用 tooltip 或 hover-card。',
      '要打断用户裁决用 dialog 或 alert-dialog。',
      '一串命令用 dropdown-menu。',
    ],
    a11y: [
      'UI SDK Popover（渲染在浏览器顶层，不进 Portal），内容是 role=dialog，打开后焦点进入，关闭还给触发器；对外仍是 Radix 的写法（asChild、onOpenAutoFocus、onEscapeKeyDown、onPointerDownOutside 等）。',
      '用 PopoverTitle 给它名字。',
      '点外面或按 Esc 收起。',
      '离触发器 8px、离视窗四边 ≥ 16px；放不下先翻转、再平移、再限高内部滚动，被截断的一边渐隐；触发器滚进吸顶栏下面时同步隐藏（浮层避让，见「设计决策 · 浮层避让」）。',
    ],
  },
} satisfies DocPage
