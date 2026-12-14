// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 630,
  id: 'tag-combobox',
  group: 'forms',
  cardHeight: 120,
  title: 'TagCombobox 带标签的多选',
  summary:
    '字段本身是输入框：已选项以小标签排在框里（可换行、可带头像或图标、每个有 ×），光标跟在最后一个标签后面，打字就过滤，命中的字加强。列表每行主文字加可选第二行说明与前缀节点，已选行尾画勾；选或取消后列表不收、输入清空。输入框空着时退格第一次选中最后一个标签、第二次删掉；← → 在标签间移。弹层锚在整个字段上，标签多到换行字段长高时弹层跟着下移。交互参照 Jamie Merrill 的 Multi select combobox，只借交互，样子是我们的。',
  exports: ['TagCombobox'],
  propParts: [
    {
      part: 'TagCombobox',
      note: 'options 是 { id, label, description?, prefix?, keywords? }；value 受控（id 数组，标签按这个先后排）或 defaultValue 非受控；label 是输入框的读屏名。labels.remove、labels.empty 必填，toggle（右端箭头按钮的读屏名，不传就不画）、list、added、removed、picked 可选；播报走一个 aria-live=polite 的屏外区。defaultOpen、onOpenChange 管列表开关。',
    },
  ],
  states: [
    '空：显示占位，列表点字段才开。',
    '有标签：标签在框里换行排，输入框跟在最后；字段随之长高，弹层贴着字段下沿。',
    '过滤：只留含输入词（大小写与重音不分，空格分开的词都要命中）的行，命中的字加粗提亮；没有匹配写 labels.empty。',
    '高亮行：底色一档（--k-selectable-subtle-background-hover），键盘移动时滚进视野；已选行主文字加粗，行尾有勾。',
    '选中标签：退格或 ← → 选中的标签画一圈焦点色的环，再按退格或 Delete 删掉。',
    '禁用：整框半透明，标签的 × 与箭头也不能点。',
  ],
  donts: [
    '标签是用户自由打出来的文字（代码清单、关键词）时用 TagInput，不要用它。',
    '选一个值用 Combobox 或 Select。',
    '头像、图标放 prefix，不要把名字只放进图片里：prefix 对读屏是隐藏的，label 才是名字。',
  ],
  composition:
    'TagCombobox\n  PopoverAnchor → div.k-tagcb-box\n    span.k-tagcb-tag × n\n      span（prefix）\n      span（字）\n      button（×，不进 Tab 序列）\n    input（role=combobox）\n    button（箭头，不进 Tab 序列，可选）\n  PopoverContent\n    div.k-tagcb-list（role=listbox，aria-multiselectable）\n      div.k-tagcb-option × n（role=option）\n        span（prefix）· span（主文字）· span（说明）· span（勾）\n    div（没有匹配时，role=status）',
  keys: [
    ['点字段 / ↓ / 打字', '打开列表；光标在输入框里'],
    ['↑ ↓', '移动高亮（首尾相接）'],
    ['Enter', '切换高亮行：选中或取消，输入清空，列表不收'],
    ['Esc', '收起列表；列表已收时取消标签选中'],
    ['Backspace', '输入框空着：第一次选中最后一个标签，第二次删掉它'],
    ['← →', '在标签间移选中；→ 过了最后一个回到输入框'],
    ['Delete', '删除选中的标签'],
  ],
  guidance: {
    aliases: [
      'Multi select combobox',
      'Multiselect combo box (Salt)',
      'Tokenized combobox',
      'Chips autocomplete',
      '带标签的多选',
      '多选搜索框',
    ],
    use: [
      '从上十项的固定候选里挑多个，并且要一眼看见选了谁：评审人、策略类型、品种清单。',
      '候选行带头像、图标或一句角色说明时（prefix、description）。',
      '鼠标点 × 删标签时后面的标签与输入框走 layout 补位（snappy 弹簧）；Backspace 删的直接到位。',
    ],
    avoid: [
      '标签是用户自由打出来的字（代码清单、关键词）用 TagInput。',
      '只选一个值用 Combobox 或 Select；候选少于十来项用 MultiSelect 或 ChipGroup。',
      '候选要按市场、分组分段或带底栏的，先用 Combobox 的多选拼，这件不分组。',
    ],
    a11y: [
      '输入框是 combobox：aria-expanded 随列表开关，列表有行时 aria-controls 指向它，aria-activedescendant 指高亮行，焦点始终留在输入框。',
      '列表是 listbox（aria-multiselectable），行是 option；aria-selected 表示「已选」，不是高亮（跟 Combobox 的 cmdk 行相反，这里不用 cmdk）。',
      '输入框的读屏名取 label；列表的读屏名取 labels.list，不传就用 label。',
      '标签上的 × 与右端箭头是按钮，读屏名由 labels.remove(label)、labels.toggle 给；两者不进 Tab 序列，键盘走 Backspace、← →，按下不抢输入框焦点。',
      '选中、移除、选中标签都在一个 aria-live=polite 的屏外区播报（labels.added、removed、picked，可选）；没有匹配的提示是 role=status。',
      'prefix（头像、图标）对读屏隐藏：label 写全名字，别让名字只存在于图片里。',
      '弹层容器 role=presentation（不是 Radix 默认的无名 dialog），axe 在 Graphite 与 Console 下都无违规。',
    ],
  },
} satisfies DocPage
