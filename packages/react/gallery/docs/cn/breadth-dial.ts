// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3570,
  id: 'breadth-dial',
  group: 'cn',
  cardHeight: 170,
  title: 'BreadthDial 上涨占比表盘',
  summary:
    '上涨、平盘、下跌三段首尾相接铺满一个半圆（默认，96px 宽）或整环（shape="ring"，96px 见方），上涨从起点（半圆左端、整环正上方）开始，中间大数是上涨占比（一位小数）。弧 7px 平头，段间 1° 的缝从段里扣、不挪段的起止；上涨 --pnl-up、下跌 --pnl-down（跟 data-updown 换红绿），平盘中性色，底轨是轨道色。showCounts 在下面写三个家数（带色点）。MarketPulse 的表盘就是它。功能取自复盘吧看盘工作台首屏（只看功能，#434），样子是我们的。行情面：数变了直接画新弧，不加动效。',
  exports: ['BreadthDial', 'breadthSegments', 'breadthArc', 'breadthPoint', 'breadthPercent', 'BREADTH_ORDER'],
  propParts: [
    { part: 'BreadthDial', note: '渲染一个 div（role=img），读屏名是占比与三个家数。' },
    { part: 'BreadthCounts', note: '{ rising, flat, falling }：各自是数或 { value, reason }。' },
    {
      part: 'breadthSegments(counts)',
      note: '纯函数：三段的比例区间（首尾相接、铺满 [0,1]、长度正比于家数）与上涨占比；任何一个取不到、为负或总数为 0 → 没有段、占比 null。性质测试守着。',
    },
    {
      part: 'breadthArc(from, to, shape, gap)',
      note: '纯函数：一段弧的 path；段比两道缝还短就返回空串不画；整环满一圈拆成两个半弧。',
    },
  ],
  states: [
    '三段：家数为 0 的段不画（缝也不留）；只有一段时不扣缝，画满。',
    '取不到（任何一个家数是 null 或带原因）：只剩底轨，中间写「—」，悬停写原因。',
    'share 可以盖掉中间的数（比如调用方另有口径），三段照旧按家数画。',
  ],
  donts: [
    '不要拿它画别的占比（仓位、胜率）：三段的颜色是涨 / 平 / 跌。',
    '不要给弧加过渡动画：行情面一秒刷几次，弧跟着跳就是对的。',
    '不要在包里算家数：调用方给。',
  ],
  composition: 'BreadthDial\n  表盘（底轨 · 上涨 / 平盘 / 下跌三段 · 中间占比 · 说明）\n  三个家数（可选）',
  keys: [],
  guidance: {
    aliases: ['上涨占比', '涨跌比', '市场宽度表盘', 'Breadth dial', 'Advance decline gauge'],
    use: [
      '首屏一眼看今天是涨多还是跌多：三段长度正比于上涨、平盘、下跌家数，中间写上涨占比（一位小数）。',
      '放在 MarketPulse 里是半圆；单独放进看板格子可用整环（shape="ring"）并 showCounts 写出三个家数。',
      '几何：段首尾相接铺满一圈，段间 1° 的缝从段里扣，不挪段的起止（breadthSegments 的性质测试守着）。',
    ],
    avoid: ['十一档涨跌分布用 DistributionBars，这里只分三段。', '仓位、胜率这类占比不要借它的涨跌色。'],
    a11y: [
      'role="img"，读屏名是整句「上涨占比 23.8%，上涨 1,302 家，平盘 131 家，下跌 4,039 家」，取不到的写「—」。',
      '三段不只靠颜色：有 showCounts 时下面写字；没有时读屏名里有三个数。',
    ],
  },
} satisfies DocPage
