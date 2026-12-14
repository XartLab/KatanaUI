// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 310,
  id: 'number-input',
  group: 'forms',
  cardHeight: 301,
  title: 'NumberInput 数字框',
  summary: '一个框：值加可选的单位后缀，没有 −/+ 按钮；打字、方向键、按住左右拖三种改法，可选框内标签与算式输入。',
  exports: ['NumberInput'],
  propParts: [
    {
      part: 'NumberInput',
      note: '角色是 spinbutton，带当前值与范围；只在值合法时回调，回调的值一定在 min / max 之内。',
    },
  ],
  states: [
    '默认、聚焦、悬停、禁用、错误。',
    '可带单位后缀；打字、方向键、按住左右拖都能改值。',
    'expression 打开时，写 +10%、*2 这类算式；写到一半（如 +1）不会先被当成 1 写进去，回车才算。',
  ],
  donts: ['不要加 −/+ 按钮：这个框没有。', '单位、小数位由调用方传，件里不猜。'],
  composition: 'NumberInput\n  input[role=spinbutton]\n  span.k-unit（有 unit 时）',
  keys: [
    ['↑ ↓', '按步长加减；Shift 十档，Alt 精调'],
    ['PageUp / PageDown', '十档'],
    ['Ctrl + Home / End', '跳到 min / max'],
    ['Enter', 'expression 打开时按当前值算算式；否则收起正在打的字'],
    ['Esc', '放弃正在打的字'],
    ['拖动', '按住左右拖：向右变大；Shift 粗调、Alt 精调'],
  ],
  guidance: {
    aliases: ['Number field', 'NumberInput (Salt / MUI)', 'Spinbutton', '价格 / 数量输入'],
    use: [
      '下单面板的价格、数量、止损价。',
      '带单位的参数（%、手、点），要按住拖动微调。',
      '需要「+10%」「*2」这类算式输入。',
    ],
    avoid: ['固定几档的选择用 Select 或 ToggleGroup。', '要看分布再选区间用 RangeHistogramSlider。'],
    a11y: [
      '输入框 role=spinbutton，带 aria-valuenow / min / max。',
      '有单位时 aria-valuetext 读「数值 单位」。',
      '读屏名取 label 属性；框内标签只是视觉，aria-hidden。',
      '错误或算式写错时 aria-invalid 为真。',
    ],
  },
} satisfies DocPage
