// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2860,
  id: 'scrubber',
  group: 'forms',
  cardHeight: 380,
  title: 'Scrubber 擦洗条',
  summary:
    '一条带填充的擦洗控件：左边写名字，右边写读数，在条上按下并拖动就把值擦到那里，松手停住，值按步长吸附。拿来擦回测的回看时间点、拖下单数量、调价格偏移。把手平时小而淡，悬停、聚焦与拖动时变实。',
  exports: ['Scrubber', 'scrubSnap', 'scrubValueAt'],
  propParts: [
    {
      part: 'Scrubber',
      note: 'role=slider：名字取 label，aria-valuetext 是 format 的结果。受控 value 与 onValueChange；不给 value 就自己持有。',
    },
    { part: 'scrubSnap', note: '纯函数 (value, min, max, step)：夹进范围并吸附到步长。' },
    { part: 'scrubValueAt', note: '纯函数 (x, width, min, max, step)：条上的横坐标换成值；宽为 0 返回 null。' },
  ],
  states: [
    '静止：把手小而淡，填充到当前值。',
    '悬停或聚焦：把手变实放大。',
    '拖动：填充与把手跟手，没有过渡；松手停在吸附后的值。',
    '到两端：值夹在最小或最大，不越界。',
  ],
  donts: [
    '不要用来填表单里的必填数值：表单里的单值与区间用 Slider，精确数字用 NumberInput。',
    '不要不写读数格式：调用方用 format 给单位或日期，条里只有一个读数。',
  ],
  composition: 'Scrubber\n  div（role=slider）\n    填充 · 刻度点 · 把手\n    名字 · 读数',
  keys: [
    ['← → / ↑ ↓', '走一步'],
    ['Shift + 方向键 / PageUp / PageDown', '走十步'],
    ['Home / End', '到最小 / 最大'],
  ],
  guidance: {
    aliases: ['Scrub bar', 'Timeline scrubber', 'Drag to adjust', 'Value scrubber'],
    use: ['回测里擦洗回看的时间点。', '拖动调整下单数量、价格偏移这类一行里的单个量。'],
    avoid: [
      '表单里的单值与区间用 slider。',
      '要输入精确数字用 number-input。',
      '图上悬停选一格的读数用 use-scrubber 钩子。',
    ],
    a11y: [
      'role=slider，名字取 label，aria-valuetext 是 format 的结果。',
      '键盘 ← → 一步、Shift 或 PageUp / PageDown 十步、Home / End 到两端。',
    ],
  },
} satisfies DocPage
