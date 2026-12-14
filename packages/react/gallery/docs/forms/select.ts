// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 30,
  id: 'select',
  group: 'forms',
  cardHeight: 234,
  title: 'Select 下拉',
  summary: '单选下拉：触发器 30 高，列表贴在触发器下面（不盖住当前项），当前项加粗。',
  exports: [
    'Select',
    'SelectArrow',
    'SelectContent',
    'SelectItem',
    'SelectTrigger',
    'SelectValue',
    'selectItemClass',
    'selectTriggerVariants',
  ],
  propParts: [
    { part: 'Select', note: '其余属性透传给 Radix Select.Root。' },
    { part: 'SelectTrigger', note: '其余属性透传给 Radix Select.Trigger。没有可见文字时要给 aria-label。' },
    { part: 'SelectValue', note: '其余属性透传给 Radix Select.Value。' },
    { part: 'SelectItem', note: '其余属性透传给 Radix Select.Item。' },
    { part: 'SelectContent', note: '其余属性透传给 Radix Select.Content。位置固定在触发器下方，偏移 2px。' },
    { part: 'SelectArrow', note: '触发器右边的小箭头，自己拼触发器时用。' },
    {
      part: 'selectTriggerVariants / selectItemClass',
      symbol: 'selectTriggerVariants',
      note: '触发器与列表项的类名，MultiSelect 与应用里别的下拉用它们跟单选下拉长一个样。',
    },
  ],
  states: ['默认、已选、未选（占位）、禁用。', '展开：列表项左侧留一列放勾；当前项加粗。'],
  donts: [
    '不要把可以直接点的两三个选项藏进下拉。',
    '选项多到要找（十几项以上）用 Combobox，能搜。',
    '要选多个用 MultiSelect，不要拿单选下拉连选几次。',
  ],
  composition: 'Select\n  SelectTrigger\n    SelectValue\n    SelectArrow\n  SelectContent\n    SelectItem',
  keys: [
    ['Enter / Space / ↓', '在触发器上打开列表'],
    ['↑ ↓', '在项之间走'],
    ['Enter', '选中并收起'],
    ['Esc', '收起，焦点回触发器'],
    ['打字', '跳到以它开头的项'],
  ],
} satisfies DocPage
