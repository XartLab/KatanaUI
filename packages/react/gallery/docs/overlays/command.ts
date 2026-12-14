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
  guidance: {
    aliases: ['Command palette', 'Command menu', 'Spotlight', 'Quick switcher'],
    use: ['全局搜命令、跳页面、切品种。', '很长的可搜索列表。'],
    avoid: ['选一个表单值用 combobox 或 select。', '少量固定动作用 dropdown-menu。'],
    a11y: [
      '底座是 cmdk：输入框是 combobox，列表是 listbox，行是 option。',
      '名字取 Command 的 label，CommandDialog 取标题。',
      'aria-selected 表示高亮，不是已选。',
      '焦点始终留在输入框里。',
      'cmdk 在可用的行上也写 data-disabled="false"：行的禁用样式只认 data-disabled="true"（以前按属性存在判断，每行都被画成禁用、对比度 2.67:1，G1 修）。',
      '分隔线是 role="none" 的装饰线，不用 cmdk 的 Separator（它写死 role="separator"，listbox 里不许有，axe aria-required-children）；有搜索词时照样隐去，alwaysRender 留着。',
    ],
  },
} satisfies DocPage
