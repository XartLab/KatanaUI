// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 200,
  id: 'lcd',
  group: 'readouts',
  cardHeight: 270,
  title: 'Lcd 读数窗',
  summary: '点阵小标签在上、LCD 数字在中、一行灰色小字在下的读数窗；没有数据显示「—」。',
  exports: ['Lcd'],
  propParts: [
    {
      part: 'Lcd',
      note: '数字由调用方格式化好传字符串，件不算；变了闪一下涨跌色（ReadoutFlash）。fill 撑满格子（KPI 行），inline 标签与数字同一行。',
    },
  ],
  states: [
    '有值：标签在上、数字在中、小字在下。',
    '没有数据：数字位置写「—」，不写 0。',
    'tone：neutral 不着色；ok、warn、danger 取 --k-status-*；up、down、flat 取 --k-tone-*（跟 data-updown 换红绿）；accent 是当前关注。',
  ],
  donts: ['不要在没有数据时写 0。', '不要在件里写死币种与位数，由调用方传。'],
  composition: 'Lcd',
  keys: [],
  guidance: {
    aliases: ['Stat', 'Metric', 'Readout', 'Display value'],
    use: [
      '面板顶部的一个关键读数（净值、持仓数）。',
      '需要标签、数值、注释三层的小读数窗。',
      '数字变大闪涨色、变小闪跌色，约 600ms，同一处 1 秒内最多一次。',
    ],
    avoid: ['带涨跌与迷你图的读数用 metric-card。', '行内的价格用 price-tag。'],
    a11y: ['是普通文本，标签、数字、小字按 DOM 顺序读出。', '没有数据时读到「—」，不会读成 0。'],
  },
} satisfies DocPage
