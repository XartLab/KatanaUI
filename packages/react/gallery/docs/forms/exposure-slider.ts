// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2840,
  id: 'exposure-slider',
  group: 'forms',
  cardHeight: 300,
  title: 'ExposureSlider 双向刻度尺',
  summary:
    '刻度尺式的双向调节：中间一根定位线，左右拖动刻度尺，对准的刻度亮起，上方的环形读数左半圆表示负、右半圆表示正。拿来调净敞口、仓位偏移、杠杆这类中点是 0 的量；松手吸附到刻度。tone=pnl 时正负按涨跌色着色。',
  exports: ['ExposureSlider'],
  propParts: [
    {
      part: 'ExposureSlider',
      note: 'role=slider：aria-valuenow 是当前值，aria-valuetext 是 format 的结果。受控 value 与 onValueChange。',
    },
  ],
  states: [
    '拖动：刻度尺跟手，弹簧平滑，松手吸附。',
    '键盘：← → 一格，PageUp / PageDown 十格，Home / End 到两端。',
    '值为 0：环不画弧，数字用中性色。',
  ],
  donts: ['不要用来输入精确数字：刻度尺适合粗调，精确值用 NumberInput。', '不要用于只有正数的量：用 RulerSlider。'],
  composition: 'ExposureSlider\n  div\n    div（环形读数）\n    div（role=slider）\n      motion.ul\n        Notch',
  keys: [
    ['← → / ↑ ↓', '一格'],
    ['PageUp / PageDown', '十格'],
    ['Home / End', '到最小 / 最大'],
  ],
  guidance: {
    aliases: ['Dial', 'Bipolar slider', 'Tape measure'],
    use: ['调净敞口、仓位偏移、杠杆这类有正有负的量。', '手感想要拨盘。'],
    avoid: ['只有一侧的量（仓位比例、杠杆、数量占可用）用 ruler-slider。', '要输入精确数字用 number-input。'],
    a11y: [
      'role=slider，aria-valuemin / max / now 与 aria-valuetext 齐全。',
      '键盘 ← → 一格、PageUp / PageDown 十格、Home / End 到两端。',
    ],
  },
} satisfies DocPage
