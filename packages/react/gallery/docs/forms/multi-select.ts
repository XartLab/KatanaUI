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
  guidance: {
    aliases: ['Multi-select dropdown', 'MultiSelect (Salt)', 'Autocomplete multiple (MUI)'],
    use: ['筛选器里选多个市场、板块、标签。', '选项在十来个以内，不需要搜索。'],
    avoid: [
      '只选一个用 Select。',
      '选项几十个以上并要搜索用 Combobox（多选模式）。',
      '选项很少且想一眼看全用 ChipGroup。',
    ],
    a11y: [
      '触发器 role=combobox，带 aria-expanded 与 aria-haspopup=listbox。',
      '弹层 role=listbox 且 aria-multiselectable，每项 role=option、aria-selected 表示是否已选。',
      '读屏名取 label 属性，同时给触发器与列表。',
    ],
  },
} satisfies DocPage
