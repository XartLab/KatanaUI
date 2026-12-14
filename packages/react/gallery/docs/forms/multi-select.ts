// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 40,
  id: 'multi-select',
  group: 'forms',
  cardHeight: 62,
  title: 'MultiSelect 多选下拉',
  summary: '触发器写已选项的名字，列表项前面一列勾；点一项只切这一项，列表不收。由 Popover 加勾选组出来。',
  exports: ['MultiSelect'],
  propParts: [
    {
      part: 'MultiSelect',
      note: '选项、已选值、文案全由调用方传；列表是 Radix Popover，点一项只切这一项、不收起。',
    },
  ],
  states: ['一个都没选：写 empty。', '已选若干：按选项的顺序写名字，separator 隔开。', '点一项只切这一项，列表不收。'],
  donts: [
    '不要在包里写死分隔符与空态文案，由调用方传。',
    '只能选一个时用 Select。',
    '已选很多时触发器会截断，选项多于十几项用可搜索的 Combobox（多选）。',
  ],
  composition: 'MultiSelect（内部：Popover + PopoverTrigger + PopoverContent，列表项为 role=option）',
  keys: [
    ['Enter / Space / ↓', '在触发器上打开；焦点落在第一个已选项'],
    ['↑ ↓', '在项之间走，首尾相接'],
    ['Home / End', '跳到首项、末项'],
    ['Space / Enter', '切换当前项'],
    ['打字', '跳到以它开头的项'],
    ['Esc', '收起，焦点回触发器'],
  ],
} satisfies DocPage
