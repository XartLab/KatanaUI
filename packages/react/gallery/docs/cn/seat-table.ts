// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3460,
  id: 'seat-table',
  group: 'cn',
  cardHeight: 420,
  title: 'SeatTable 龙虎榜席位',
  summary:
    '一只票上榜当日的买入前五与卖出前五席位，左右并排（容器窄于 560px 上下排）：每行名次、席位名、游资标签（调用方给）、买入额、卖出额、净额（万 / 亿写法，净额正涨负跌跟 data-updown），每侧一行合计，表下一行写买入合计与卖出合计之差。席位清单与金额由调用方给，件只按买入额 / 卖出额取前几名（默认 5）、算净额与合计；取不到写「—」，不写 0。多只票上榜的横向总览用 NetBuyBar。',
  exports: [
    'SeatTable',
    'rankSeats',
    'seatNet',
    'seatTotal',
    'amountTone',
    'seatTagOf',
    'seatTagKinds',
    'seatKindNet',
    'SEAT_TAG_KINDS',
  ],
  propParts: [
    { part: 'SeatTable', note: '渲染一个 section，每侧一张 table；不透传别的属性。' },
    { part: 'Seat', note: '一个席位：name、可选 tag（游资标签）、buy 与 sell（元，取不到是 null）。' },
    {
      part: 'rankSeats(seats, side, limit)',
      note: '纯函数：按一侧金额取前 limit 个，取不到的排最后，同额保持传入次序。',
    },
    { part: 'seatNet(seat)', note: '纯函数：买入 − 卖出；任一方取不到是 null。' },
    { part: 'seatTotal(seats, field)', note: '纯函数：一列的合计，只加有的，全取不到是 null。' },
    { part: 'amountTone(value)', note: '纯函数：正 up、负 down、零或取不到 flat。' },
    {
      part: 'seatTagOf(seat, tags)',
      note: '纯函数（#435）：席位的标签，表里优先，其次席位自带的 tag 当游资；都没有 null。',
    },
    { part: 'seatTagKinds(seats, tags)', note: '按固定次序列出类别与席位数。相同 id 或未传 id 的同一对象只计一次。' },
    { part: 'seatKindNet(seats, kind, tags)', note: '纯函数：某类席位去重后净额之和，全取不到 null。' },
    { part: 'SEAT_TAG_KINDS', note: '类别的固定次序：游资、机构、北向、量化、其他。' },
  ],
  states: [
    '默认：买入前五、卖出前五各一张表，买入侧突出买入列，卖出侧突出卖出列；净额正涨负跌。',
    '席位多于 limit：只留金额最大的前几个；少于就有几个画几个。',
    '金额取不到：写「—」，净额也写「—」（不拿 0 凑）。',
    '没有任何席位：写一行空态文字，不画表。',
  ],
  donts: [
    '不要在包里维护游资名单或席位别名：标签由调用方给。',
    '不要传色值：净额的涨跌只靠语义色调。',
    '不要用它做多只票的总览：用 NetBuyBar。',
  ],
  composition:
    'SeatTable\n  买入侧 section\n    h4 · table（名次 | 席位名 + 标签 | 买入 | 卖出 | 净额）· 合计行\n  卖出侧 section（同上）\n  买入合计与卖出合计之差',
  keys: [],
} satisfies DocPage
