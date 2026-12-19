// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 20,
  id: 'input',
  group: 'forms',
  cardHeight: 62,
  title: 'Input 输入框',
  summary:
    '单行文本框：30 高（sm 26 高），4% 白底 8% 白边；聚焦边变亮，禁用降到 45%。可选 floatingLabel：标签从框里升到框上。',
  exports: ['Input', 'inputVariants'],
  propParts: [
    {
      part: 'Input',
      note: '其余属性透传给原生 input；type 默认 text。caption / unit / align / wrapperClassName 见属性表与状态。',
    },
    { part: 'inputVariants', note: '返回类名的函数，给 textarea 等非 input 元素用。' },
  ],
  states: [
    '默认、有值、禁用。',
    '尺寸：md（默认，30 高）、sm（26 高，字 12）；旧名 size="default" 等于 md。',
    'aria-invalid 时边框变危险色。',
    '焦点：边框提亮（focus-ring）。',
    'caption / unit / align：框内左边的标签、右边的单位、值靠右（下单面板的数字框，#104）。外面一个有边有底的框，里面的 input 去掉自己的边与底；焦点、无效、禁用都画在外框上。caption 传字串就是这个输入框的 label，传节点（如填法下拉）原样画、读屏名自己给；wrapperClassName 调外框（如高度）。',
    'floatingLabel：标签静止时盖在框里，聚焦或有内容时缩小升到框上面一条 14px 的留白里（改自 SmoothUI float-input，MIT）。',
  ],
  donts: [
    '不要不带 label 就放出去。',
    '不要在占位符里放必须读的信息。',
    '用 floatingLabel 时 placeholder 不显示，提示写进标签或说明。',
  ],
  composition: 'Input',
  keys: [['Tab', '聚焦；聚焦时边框提亮']],
  guidance: {
    aliases: ['Text field', 'Input (Salt / Radix)', '文本框'],
    use: [
      '填代码、名称、备注这类单行文字。',
      '放进 Field 里，由 Field 接好标签与错误。',
      '尺寸 sm（26 高，字 12）与 md（30 高，默认）；旧名 size="default" 等于 md。底、边、聚焦边读 --k-editable-*（4% 白底、8% 白边、聚焦 22% 白边）。',
    ],
    avoid: ['只收数字、要步进或单位时用 NumberInput。', '收密钥用 PasswordInput。', '几行以上的文字不是这个件。'],
    a11y: [
      '原生 input，读屏名来自关联的 Label（Field 自动接）或自己传的 aria-label。',
      'aria-invalid 为真时边框变危险色，同时读屏读作「无效」。',
      '禁用走 disabled 属性；说明与错误通过 aria-describedby 读出。',
    ],
  },
} satisfies DocPage
