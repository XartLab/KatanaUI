// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 700,
  id: 'tag-input',
  group: 'forms',
  cardHeight: 240,
  title: 'TagInput 标签输入',
  summary:
    '在一个输入框里打字成标签：品种代码清单、策略标签、日志检索的关键词。Enter 或逗号收下，重复的（不分大小写）不收、已有的那个跳一下；光标在框头时退格先选中最后一个、再按才删；粘贴「600519, 000001」这类一串一次拆开。normalize 先整理（如转大写），validate 不过的不收、框下写原因，max 封顶。与 AnimatedTags 的分工：那个是在给定的一组里挑，这个是自由输入。改自 Arc tag-input（MIT）。',
  exports: ['TagInput'],
  propParts: [
    {
      part: 'TagInput',
      note: 'value 受控或 defaultValue 非受控；label 是输入框的读屏名（要可见标签就配 Field 与 id）。labels.remove、labels.duplicate 必填，其余播报可选；播报走一个 aria-live=polite 的屏外区。',
    },
  ],
  states: [
    '空：显示占位。',
    '有标签：标签在框里换行排，输入框跟在最后。',
    '选中：退格或方向键选中的标签画一圈焦点色的环，再按退格删掉。',
    '被拒：validate 或 max 拦下时框变红边、框下写原因，被拒的字留在框里好改。',
    '禁用：整框半透明，标签的 × 也不能点。',
  ],
  donts: [
    '选项是固定一组时不要用它：用 MultiSelect、ChipGroup 或 AnimatedTags。',
    '标签不是自由文字（要从品种库里选）时，用 Combobox 的多选，或者给 validate 查库。',
  ],
  composition:
    'TagInput\n  div.k-tagin-box\n    span.k-tagin-tag × n\n      span（字）\n      button（×，不进 Tab 序列）\n    input\n  p.k-tagin-error（被拒时）\n  span.sr-only（aria-live 播报）',
  keys: [
    ['Enter / ,', '收下草稿（逗号不进框；Enter 草稿空时交给表单）'],
    ['Backspace', '光标在框头：先选中最后一个标签，再按删除'],
    ['← →', '在标签间移选中；过了最后一个回到输入框'],
    ['Delete', '删除选中的标签'],
    ['Esc', '取消选中'],
  ],
  guidance: {
    aliases: ['Tag input', 'Tokenized input (Salt)', 'Chips input', '标签输入', '代码清单输入'],
    use: [
      '自由输入的一组短词：品种代码清单、策略标签、检索关键词。',
      '要粘一串代码进来一次拆开的地方。',
      '鼠标点 × 删标签时后面的标签与输入框走 layout 补位（snappy 弹簧）；Backspace 删的直接到位。',
    ],
    avoid: ['从固定一组里选用 MultiSelect、ChipGroup 或 AnimatedTags。', '只有一个值用 Input。'],
    a11y: [
      '输入框的读屏名取 label；被拒时 aria-invalid，并用 aria-describedby 指到框下的原因。',
      '加入、移除、重复、选中都在一个 aria-live=polite 的屏外区播报，文字由 labels 给。',
      '标签上的 × 不进 Tab 序列，键盘走退格选中再删；读屏的浏览模式仍能点到它（读屏名 labels.remove）。',
    ],
  },
} satisfies DocPage
