// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2850,
  id: 'ruler-slider',
  group: 'forms',
  cardHeight: 480,
  title: 'RulerSlider 单向刻度尺',
  summary:
    '只有一侧的量用的刻度尺：中间一根定位线，左右拖动刻度尺，从 min 到当前值的刻度都亮，上方的环从 12 点顺时针画到当前值占全程的比例。拿来调仓位比例、杠杆、数量占可用的百分比；手感照 ExposureSlider，点一下刻度就滑到那一格（交互照 TradingView 下单面板的数量滑块）。',
  exports: ['RulerSlider'],
  propParts: [
    {
      part: 'RulerSlider',
      note: 'role=slider：aria-valuenow 是当前值，aria-valuetext 是 format 的结果。受控 value 与 onValueChange；带数字的大刻度只标 majorEvery × step 整数倍上的值。',
    },
  ],
  states: [
    '拖动：刻度尺跟手，弹簧平滑，松手吸附。',
    '点按：挪不到 4px 算点，点的那一格滑到定位线下。',
    '键盘：← → 一格，Shift + ← → 与 PageUp / PageDown 一大格，Home / End 到两端。',
    '值在 min：环不画弧，数字用中性色。',
  ],
  donts: [
    '不要用于有正有负、中点是 0 的量：用 ExposureSlider。',
    '不要用来输入精确数字：刻度尺适合粗调，精确值用 NumberInput。',
  ],
  composition:
    'RulerSlider\n  div\n    div（环形读数）\n    div（role=slider）\n      motion.ul\n        Notch（大刻度带数字）',
  keys: [
    ['← → / ↑ ↓', '一格'],
    ['Shift + ← → / PageUp / PageDown', '一大格（majorEvery 格）'],
    ['Home / End', '到最小 / 最大'],
  ],
  guidance: {
    aliases: ['Ruler slider', 'Quantity slider', 'Tape measure', '单向刻度尺', '数量滑块'],
    use: ['下单面板里调数量占可用的百分比、仓位比例。', '调杠杆这类从 min 往上走的量，手感想要拨盘。'],
    avoid: [
      '有正有负、中点是 0 的量用 exposure-slider。',
      '表单里普通的单值与区间用 slider。',
      '要输入精确数字用 number-input。',
    ],
    a11y: [
      'role=slider，名字取 label，aria-valuemin / max / now 与 aria-valuetext（format 的结果）齐全。',
      '键盘 ← → 一格、Shift + ← → 或 PageUp / PageDown 一大格、Home / End 到两端。',
      '环形读数 aria-hidden，大刻度的数字在 role=slider 里面，读屏只读当前值。',
    ],
  },
} satisfies DocPage
