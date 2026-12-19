// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1920,
  id: 'checkbox-group',
  group: 'forms',
  cardHeight: 150,
  title: 'CheckboxGroup 勾选组',
  summary: '一组勾选框，值是被选项的数组；带「全选」父项，部分选中时父项半选。改自 SmoothUI（MIT）。',
  exports: ['CheckboxGroup', 'CheckboxGroupItem'],
  propParts: [
    { part: 'CheckboxGroup', note: '其余属性透传给 div（role=group）；读屏名用 aria-label。' },
    { part: 'CheckboxGroupItem' },
  ],
  states: ['未选、已选、禁用项。', '父项：全未选、部分选中（半选）、全选。'],
  donts: ['只有一个勾选框不要包组。', '「全选」要把所有子项的值传给 allValues，组不会自己扫 children。'],
  composition: 'CheckboxGroup\n  CheckboxGroupItem（parent）\n  CheckboxGroupItem',
  keys: [
    ['Tab', '在每个勾选框间走'],
    ['Space', '翻转当前项；在父项上全选或清空'],
  ],
  guidance: {
    aliases: ['Checkbox group (Salt / MUI / Radix)', '复选框组', '全选'],
    use: ['筛选里选多个市场、板块，要一眼看全。', '要「全选」父项时，部分选中显示半选。'],
    avoid: ['选项很多或要搜索用 MultiSelect。', '单个确认项直接用 Checkbox。'],
    a11y: [
      '组 role=group，名字用 aria-label；每项是 Checkbox，文字用 label 关联，点文字也能勾。',
      '父项半选时 aria-checked=mixed，读屏读「部分选中」。',
    ],
  },
} satisfies DocPage
