// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 90,
  id: 'slider',
  group: 'forms',
  cardHeight: 60,
  title: 'Slider 滑块',
  summary:
    '凹槽轨 + 点阵填充 + 圆把手；拖动跟手，松手 settle 弹簧吸附到步进，按住时把手放大到 1.12（改自 SmoothUI，MIT）；一个值或一段范围。',
  exports: ['Slider'],
  propParts: [{ part: 'Slider', note: '其余属性透传给 Radix Slider.Root。只做横向，受控。' }],
  states: ['单值、区间、禁用。', '键盘 ← → 走一格。', '按住或拖动：把手放大 1.12，松手弹回。'],
  donts: [
    '滑钮必须有 thumbLabels。',
    '要输入精确值（价格、数量）时旁边配 NumberInput，别只给滑杆。',
    '区间的两个把手不要叠在一起还用同一个名字，读屏分不清。',
  ],
  composition: 'Slider',
  keys: [
    ['← →', '走一个步进'],
    ['Home / End', '跳到最小、最大'],
    ['PageUp / PageDown', '走十个步进'],
  ],
  guidance: {
    aliases: ['Range slider', 'Slider (Salt / MUI / Radix)', '滑动条'],
    use: ['风险比例、仓位百分比这类有上下限的连续取值。', '区间（两个把手）：价格范围、止盈止损线。'],
    avoid: ['需要输入精确值用 NumberInput。', '要在全体分布上选区间用 RangeHistogramSlider。'],
    a11y: [
      'Radix Slider：每个把手 role=slider，带 aria-valuemin / max / now。',
      '读屏名来自 thumbLabels，每个把手各传一个（区间要分清「最小」「最大」）。',
      '禁用时把手读作「不可用」。',
    ],
  },
} satisfies DocPage
