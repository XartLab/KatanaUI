// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1930,
  id: 'input-group',
  group: 'forms',
  cardHeight: 150,
  title: 'InputGroup 输入框组',
  summary:
    '一个外框包住输入框与前后附件（图标、币种、单位、按钮），里面的 Input 去掉自己的边与底；焦点环画在外框里。改自 SmoothUI（MIT）。',
  exports: ['InputGroup', 'InputGroupAddon', 'InputGroupText'],
  propParts: [
    { part: 'InputGroup', note: '其余属性透传给 div（role=group）。' },
    { part: 'InputGroupAddon', note: '其余属性透传给 div。' },
    { part: 'InputGroupText', note: '其余属性透传给 span。' },
  ],
  states: ['默认、聚焦（外框边提亮并画焦点环）、禁用、里面的 Input aria-invalid（外框变危险色）。'],
  donts: ['附件里的按钮必须有 aria-label。', '只要一个单位后缀的数字框用 NumberInput 的 unit。'],
  composition: 'InputGroup\n  InputGroupAddon（start）\n    InputGroupText\n  Input\n  InputGroupAddon（end）',
  keys: [['Tab', '聚焦输入框，再到附件里的按钮']],
  guidance: {
    aliases: ['Input group (Salt / Bootstrap)', 'Input with addon', '输入框附件'],
    use: ['限价、数量这类带币种符号、单位、「全仓」按钮的输入。', '前后要放图标时。'],
    avoid: ['只要一个单位后缀的数字框用 NumberInput。', '附件多到比输入框还宽时拆成两行。'],
    a11y: [
      '外框 role=group；里面的 Input 照常带 aria-label 或 Label。',
      '附件里的图标 aria-hidden，按钮必须传 aria-label。',
      '焦点环与无效边框画在外框上，状态仍由里面输入框的 aria-invalid 传达。',
    ],
  },
} satisfies DocPage
