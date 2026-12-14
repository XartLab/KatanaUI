// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1890,
  id: 'textarea',
  group: 'forms',
  cardHeight: 150,
  title: 'Textarea 多行输入',
  summary:
    '多行文本框：与 Input 同一套皮肤（4% 白底 7% 白边，聚焦边提亮），默认三行高，竖向可拖。改自 SmoothUI（MIT）。',
  exports: ['Textarea'],
  propParts: [{ part: 'Textarea', note: '其余属性透传给原生 textarea。' }],
  states: ['默认、有值、禁用。', 'aria-invalid 时边框变危险色。', '焦点：边框提亮，焦点环画在里面。'],
  donts: ['单行文字用 Input。', '不要不带 label 就放出去。'],
  composition: 'Textarea',
  keys: [['Tab', '聚焦；聚焦时边框提亮']],
  guidance: {
    aliases: ['Textarea (Salt / MUI / Radix)', 'Multiline text field', '多行文本框', '备注框'],
    use: ['下单备注、策略说明、决策理由这类几行的文字。', '放进 Field 里，由 Field 接好标签与错误。'],
    avoid: ['单行文字用 Input。', '要代码高亮或富文本不是这个件。'],
    a11y: [
      '原生 textarea，读屏名来自关联的 Label 或 aria-label。',
      'aria-invalid 为真时边框变危险色，同时读屏读作「无效」。',
    ],
  },
} satisfies DocPage
