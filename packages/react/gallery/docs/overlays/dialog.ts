// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 120,
  id: 'dialog',
  group: 'overlays',
  cardHeight: 334,
  title: 'Dialog 对话框',
  summary: '模态对话框，560 宽，从下方升起。由代码打开（没有触发器）的对话框，关闭后焦点回到打开前的元素。',
  exports: [
    'Dialog',
    'DialogBody',
    'DialogClose',
    'DialogContent',
    'DialogDescription',
    'DialogFooter',
    'DialogHeader',
    'DialogOverlay',
    'DialogPortal',
    'DialogTitle',
    'DialogTrigger',
  ],
  propParts: [
    { part: 'Dialog', note: '其余属性透传给 Radix Dialog.Root。' },
    { part: 'DialogContent', note: '其余属性透传给 Radix Dialog.Content。' },
    { part: 'DialogTitle', note: '其余属性透传给 Radix Dialog.Title。' },
    {
      part: 'DialogHeader / DialogBody / DialogFooter',
      symbol: 'DialogHeader',
      note: '标题栏（50 高）、正文、按钮栏，纯排版。',
    },
    {
      part: 'DialogTrigger / DialogClose / DialogDescription / DialogPortal / DialogOverlay',
      symbol: 'DialogTrigger',
      note: '透传 Radix 同名部件。',
    },
  ],
  states: [
    '收起；打开后焦点圈在对话框里，Esc 关闭并还回焦点。',
    '打开：surface-raised 底、9% 白边（--k-overlay-dialog-borderColor）、--k-overlay-dialog-shadow，背后压一层遮罩。',
    '头脚：标题栏 50 高、按钮栏上下各一道 5% 白分隔（--k-separable-subtle-borderColor）；正文太长时只滚正文。',
    '确认类（.k-dlg.confirm）：边换成 line-200。',
  ],
  donts: ['不要用对话框放不重要的通知。', '对话框必须有标题。'],
  composition:
    'Dialog\n  DialogTrigger\n  DialogContent\n    DialogHeader\n      DialogTitle\n    DialogBody\n      DialogDescription\n    DialogFooter\n      DialogClose',
  keys: [
    ['Esc', '关闭，焦点回到打开前的元素'],
    ['Tab / Shift+Tab', '焦点在对话框里循环，不出去'],
  ],
  guidance: {
    aliases: ['Modal', 'Lightbox', 'Overlay'],
    use: ['需要用户填写或多步操作的事（改设置、填表）。', '必须打断当前操作时。'],
    avoid: [
      '不能撤回、只要选「做 / 不做」的确认用 alert-dialog。',
      '不需要打断的内容用 popover 或 sheet。',
      '只是通知用 toast 或 alert。',
    ],
    a11y: [
      'UI SDK Dialog（原生 <dialog>，开着时在顶层），role=dialog、aria-modal，名字取 DialogTitle，说明取 DialogDescription。',
      '焦点锁在里面，关闭后回到触发器，没有触发器（代码打开）回到打开前拿着焦点的元素。',
      '右上角关闭钮的读屏名由 closeLabel 传。',
      '上下左右各留 16px；标题栏与操作行固定，正文超长自己滚，滚进标题下面才出现标题底下的 1px 分隔线（浮层避让，照 vibedesign 026）。',
    ],
  },
} satisfies DocPage
