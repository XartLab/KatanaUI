// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 580,
  id: 'sheet',
  group: 'overlays',
  cardHeight: 62,
  title: 'Sheet 抽屉',
  summary:
    '贴着窗口一边滑出来的面板，行为同对话框（Radix Dialog）：Esc 关、焦点锁在里面、点背板关、关了焦点回打开前拿着它的元素。左右宽 360，上下最高半屏。',
  exports: [
    'Sheet',
    'SheetBody',
    'SheetClose',
    'SheetContent',
    'SheetDescription',
    'SheetFooter',
    'SheetHeader',
    'SheetOverlay',
    'SheetPortal',
    'SheetTitle',
    'SheetTrigger',
    'sheetVariants',
  ],
  propParts: [
    { part: 'Sheet', note: '其余属性透传给 Radix Dialog.Root。' },
    {
      part: 'SheetContent',
      note: '其余属性透传给 Radix Dialog.Content。要有 SheetTitle（读屏靠它报名字），不想显示就加 sr-only。',
    },
    { part: 'SheetHeader / SheetBody / SheetFooter / SheetTitle / SheetDescription', symbol: 'SheetHeader' },
  ],
  states: [
    '关闭、打开：从所在边滑入滑出，遮罩淡入淡出。',
    'side：right、left 宽 360，top、bottom 最高半屏。',
    '焦点锁在里面，关了回到打开前拿着焦点的元素。',
  ],
  donts: ['不要拿它当确认框，要用户裁决的事用 Dialog。', '不要不带标题与说明，读屏要用。', '不要在抽屉里再开抽屉。'],
  composition:
    'Sheet\n  SheetTrigger\n  SheetContent\n    SheetHeader\n      SheetTitle\n      SheetDescription\n    SheetBody\n    SheetFooter\n      SheetClose',
  keys: [
    ['Tab', '焦点在抽屉里走一圈，不会出去'],
    ['Esc', '关闭，焦点回触发器'],
  ],
  guidance: {
    aliases: ['Drawer', 'Side panel', 'Slide-over', 'Offcanvas'],
    use: ['从边上滑出的详情、设置或筛选面板。', '需要看着主页面又要操作的内容。'],
    avoid: [
      '要用户裁决的事用 dialog 或 alert-dialog。',
      '一小块内容用 popover。',
      '常驻的侧栏用 side-nav 或 splitter。',
    ],
    a11y: [
      'UI SDK Dialog，role=dialog，名字取 SheetTitle，说明取 SheetDescription，必须带。',
      '焦点锁在里面，关闭回到触发器。',
      '关闭钮的读屏名由 closeLabel 传。',
    ],
  },
} satisfies DocPage
