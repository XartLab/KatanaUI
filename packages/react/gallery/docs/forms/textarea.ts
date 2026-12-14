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
} satisfies DocPage
