// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 610,
  id: 'command',
  group: 'overlays',
  cardHeight: 375,
  title: 'Command 命令面板',
  summary:
    '一个输入框加一串过滤出来的行：焦点一直在输入框里，↑↓ 移动高亮，回车选中。底座是 cmdk（过滤、键盘、分组）；自己排名的传 shouldFilter={false}。',
  exports: [
    'Command',
    'CommandDialog',
    'CommandEmpty',
    'CommandGroup',
    'CommandInput',
    'CommandItem',
    'CommandList',
    'CommandSeparator',
    'CommandShortcut',
  ],
  propParts: [
    { part: 'Command', note: '其余属性透传给 cmdk 的 Command（shouldFilter、filter、loop、value、onValueChange）。' },
    { part: 'CommandItem', note: '其余属性透传给 cmdk 的 Item。aria-selected 说的是当前高亮，不是已选。' },
    { part: 'CommandDialog', note: '其余属性透传给 Dialog。' },
    {
      part: 'CommandInput / CommandList / CommandEmpty / CommandGroup / CommandSeparator / CommandShortcut',
      symbol: 'CommandInput',
    },
  ],
  states: [
    '有输入：按行的 value 与 keywords 过滤；没有匹配显示 CommandEmpty。',
    '高亮行 data-selected，aria-selected 说的是高亮不是已选。',
    'shouldFilter=false：由调用方自己排名，行序照传入的。',
  ],
  donts: [
    '不要不传 label 或标题，输入框需要可访问名。',
    '不要拿它当长表单的下拉，用 Combobox 或 Select。',
    '不要在包里写占位与空态文字，由调用方传。',
  ],
  composition:
    'Command\n  CommandInput\n  CommandList\n    CommandEmpty\n    CommandGroup\n      CommandItem\n        CommandShortcut\n    CommandSeparator',
  keys: [
    ['↑ ↓', '移动高亮（首尾相接）'],
    ['Home / End', '跳到首项、末项'],
    ['Enter', '执行高亮的那一行'],
    ['打字', '过滤；没有匹配显示 CommandEmpty'],
    ['Esc', '（在 CommandDialog 里）关闭，焦点回打开前拿着它的元素'],
  ],
} satisfies DocPage
