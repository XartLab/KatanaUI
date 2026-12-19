// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 130,
  id: 'alert-dialog',
  group: 'overlays',
  cardHeight: 334,
  title: 'AlertDialog 确认对话框',
  summary:
    '要用户明确选一个才关的对话框：平仓、撤单、删除这类不能撤回的事。点背板不关，打开时焦点落在「取消」，Esc 关掉（不点任何钮）；样子同 Dialog，Console 下边粗一档。',
  exports: [
    'AlertDialog',
    'AlertDialogAction',
    'AlertDialogBody',
    'AlertDialogCancel',
    'AlertDialogContent',
    'AlertDialogDescription',
    'AlertDialogFooter',
    'AlertDialogHeader',
    'AlertDialogOverlay',
    'AlertDialogPortal',
    'AlertDialogTitle',
    'AlertDialogTrigger',
  ],
  propParts: [
    { part: 'AlertDialog', note: '其余属性透传给 Radix AlertDialog.Root。' },
    {
      part: 'AlertDialogContent',
      note: 'size：default 560 宽（同 Dialog）、sm 320 宽（一句话说得清的确认）。其余属性透传给 Radix AlertDialog.Content。',
    },
    {
      part: 'AlertDialogAction',
      note: 'variant：primary（默认）、danger（不能撤回的）、default。画成 Button，点了关闭。',
    },
    {
      part: 'AlertDialogCancel',
      note: '画成 Button；打开时焦点在它上面。Esc 关掉但不点它，取消要做的事写在 AlertDialog 的 onOpenChange 里。',
    },
    {
      part: 'AlertDialogHeader / AlertDialogBody / AlertDialogFooter',
      symbol: 'AlertDialogHeader',
      note: '标题栏（50 高）、正文、按钮栏，纯排版，同 Dialog。',
    },
    {
      part: 'AlertDialogTrigger / AlertDialogTitle / AlertDialogDescription / AlertDialogPortal / AlertDialogOverlay',
      symbol: 'AlertDialogTrigger',
      note: '透传 Radix 同名部件。',
    },
  ],
  states: [
    '收起；打开后焦点落在「取消」，圈在对话框里；关闭后焦点回触发器，没有触发器时回到打开前的元素。',
    '打开：同 Dialog 的底、阴影与升起动效；Console 下边换成粗一档的分隔色（--k-separable-bold-borderColor），Graphite 下同其它浮层是玻璃边。',
    '点背板不关：只有「取消」「确认」与 Esc 能关。',
  ],
  donts: [
    '能撤回的操作不要用确认对话框，直接做并给撤销。',
    '按钮写动作本身（「平仓」「删除」），不要写「确定」「是」。',
    '要填表、要多步的用 Dialog。',
  ],
  composition:
    'AlertDialog\n  AlertDialogTrigger\n  AlertDialogContent\n    AlertDialogHeader\n      AlertDialogTitle\n    AlertDialogBody\n      AlertDialogDescription\n    AlertDialogFooter\n      AlertDialogCancel\n      AlertDialogAction',
  keys: [
    ['Esc', '关闭（不点任何钮，只触发 onOpenChange(false)），焦点回到打开前的元素'],
    ['Tab / Shift+Tab', '焦点在「取消」与「确认」之间循环，不出去'],
    ['Enter / Space', '按下拿着焦点的钮'],
  ],
  guidance: {
    aliases: ['Alert dialog', 'Confirm dialog', 'Confirmation', 'Destructive confirm'],
    use: ['平仓、撤单、删除这类不能撤回的事，做之前要用户明确选一个。', '一句话说得清的用 size="sm"。'],
    avoid: ['能撤回的直接做并给撤销。', '要填表、多步的用 dialog。', '按钮不要写「确定」「是」，写动作本身。'],
    a11y: [
      'UI SDK AlertDialog，role=alertdialog、aria-modal，名字取 AlertDialogTitle，说明取 AlertDialogDescription。',
      '打开时焦点落在 AlertDialogCancel；点背板不关，只有取消、确认与 Esc 能关。',
      'Esc 只触发 onOpenChange(false)，不点取消钮：取消要做的事写在 onOpenChange 里，不要只写在取消钮的 onClick 里。',
    ],
  },
} satisfies DocPage
