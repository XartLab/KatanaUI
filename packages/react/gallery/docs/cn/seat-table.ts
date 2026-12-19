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
  guidance: {
    aliases: ['龙虎榜', '席位', 'Dragon-tiger board', 'Seat table', '游资席位'],
    use: [
      '一只票上榜后看当日买入前五与卖出前五席位，游资标签（调用方给）一眼看出谁在做。',
      '席位清单与金额由调用方传，件按买入额 / 卖出额取前五、算净额与合计；一只票的上榜总览用 NetBuyBar。',
      '席位标签走 tags（席位名 → {label, kind}），类别是游资、机构、北向、量化、其他；表上方出现过的类别各一枚芯片，单选，再点取消（#435）。',
      '筛中某类：其余席位整行退成三级灰（--k-content-tertiary-foreground），不隐藏，名次、每侧合计与净额合计口径不变；表下多一行该类净额，同一席位两侧都上榜只算一次。',
      '同一份记录在买卖榜分别传入时，两份都给相同的 Seat.id，按首次出现的金额计算。未传 id 时只合并同一对象，同名机构分别计入。',
      '标签胶囊不带涨跌色：游资、量化、其他一级灰，机构、北向二级灰；涨跌色只给净额。昵称最宽 6em，超出省略，悬停看全名。',
    ],
    avoid: ['多只票上榜的横向对比用 NetBuyBar，不要摆多个 SeatTable。', '不要在包里维护游资名单：标签由调用方给。'],
    a11y: [
      '每侧是一张真表格（caption 用 aria-label），列头 scope=col，合计行 scope=row。',
      '净额的涨跌带正负号文字，不只靠颜色。',
      '没有席位时写一行 role="status" 的字。',
      '类别芯片是 ChipGroup（aria-pressed 开关，方向键在芯片间走），每枚带该类席位数。',
    ],
  },
} satisfies DocPage
