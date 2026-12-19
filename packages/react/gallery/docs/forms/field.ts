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
  guidance: {
    aliases: ['Form field', 'FormField (Salt)', 'FormControl (MUI)', '表单项'],
    use: [
      '把标签、控件、说明、错误排成一组并接好 ARIA。',
      '一组相关的字段用 FieldSet 加 FieldLegend 包起来。',
      '报错怎么出现（#352）：FieldError 一直写着（children 为空就是没错），默认 reserve="expand"——grid-template-rows 0fr → 1fr 撑开，展开 --dur-snappy（333ms 弹簧）、收起 --dur-exit（120ms），22px 的一行最快一帧约 3.4px；表单行挤、不想让下面动时用 reserve="line"：预留一行（min-height: 1lh），没错时 visibility: hidden，出错下面 0px 位移。',
    ],
    avoid: [
      '单独一个控件且标签已写在旁边时不必包。',
      '全局提示用 Alert，不用 FieldError。',
      '不写 {error && <FieldError/>}：条件挂载会在一帧里把下面推开 22px，也放不了收起动画。',
    ],
    a11y: [
      '点标签聚焦控件；控件用 useFieldControl 拿 id，与标签对上。',
      '说明与错误只在渲染后才写进控件的 aria-describedby，不会指向不存在的 id。',
      'invalid 时控件 aria-invalid，FieldError 里那段字才挂 role=alert 与 id，出现时读屏马上读；没错时整块 aria-hidden，收完 visibility: hidden。',
      'FieldSet / FieldGroup 是 role=group，组名取 FieldLegend。',
    ],
  },
} satisfies DocPage
