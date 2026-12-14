// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 670,
  id: 'field',
  group: 'forms',
  cardHeight: 326,
  title: 'Field 表单字段',
  summary:
    '标签加控件加说明加错误排成一组，并把它们的 ARIA 关联好：标签点一下聚焦控件，说明与错误进控件的 aria-describedby，出错时 aria-invalid、错误条 role=alert。可选 shakeOnInvalid：变成无效的那一刻整组抖一下（改自 SmoothUI form，MIT）。',
  exports: [
    'Field',
    'FieldContent',
    'FieldDescription',
    'FieldError',
    'FieldGroup',
    'FieldLabel',
    'FieldLegend',
    'FieldSeparator',
    'FieldSet',
    'Label',
    'useFieldControl',
  ],
  propParts: [
    {
      part: 'Field',
      note: '其余属性透传给 div。控件调 useFieldControl() 拿 { id, aria-describedby, aria-invalid, disabled } 展开到自己身上。',
    },
    {
      part: 'FieldError',
      note: '一直写着，Field 的 invalid 为真且 children 非空才算有错；reserve：expand（默认，0fr → 1fr 撑开）或 line（预留一行）。',
    },
    { part: 'Label', note: '其余属性透传给 UI SDK Label。不在 Field 里单独用也行。' },
    {
      part: 'FieldLabel / FieldDescription / FieldContent / FieldGroup / FieldSet / FieldLegend / FieldSeparator',
      symbol: 'FieldLabel',
    },
  ],
  states: [
    '默认：标签、控件、说明。',
    'invalid：标签变危险色、控件 aria-invalid、FieldError 撑开（或在预留的那行显示）并进 aria-describedby。',
    'disabled：控件禁用，标签降到禁用样式。',
  ],
  donts: [
    '不要在 Field 外面调用 useFieldControl 还指望有关联。',
    '不要只靠红色表示出错，要写错误文字。',
    '不要把标签藏起来，要隐藏用 sr-only。',
  ],
  composition:
    'FieldSet\n  FieldLegend\n  FieldGroup\n    Field\n      FieldLabel（或 FieldContent 里 FieldLabel + FieldDescription）\n      控件（useFieldControl）\n      FieldDescription\n      FieldError\n    FieldSeparator',
  keys: [['Tab', '控件按自己的方式走；点标签聚焦控件']],
} satisfies DocPage
