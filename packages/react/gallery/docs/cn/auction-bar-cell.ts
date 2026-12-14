// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3540,
  id: 'auction-bar-cell',
  group: 'cn',
  cardHeight: 300,
  title: 'AuctionBarCell 竞价量比条',
  summary:
    '表格里的一格（放进 DataGrid 列的 cell）：一条细轨，实心段是今日竞价额，一根竖刻度是昨日同期竞价额（量比的分母，实心过了刻度就是比昨天多），轨下一条涨色细线是涨停委买额；右边写量比（两位小数，≥ 1 加亮）。09:25 撮合之前（09:15–09:25 是虚拟匹配）整格变淡、字写「未出结果」。满刻度 max 给一列共用的一把，行与行就能比长短；不给按这一格里最大的。功能参照开盘啦「竞价」与「竞价涨停委买」，条的画法是我们定的。',
  exports: ['AuctionBarCell', 'auctionRatio', 'auctionPending', 'auctionBarShares'],
  propParts: [
    { part: 'AuctionBarCell', note: '渲染一个 span（role=img，读屏名写全竞价额、昨日同期、量比与涨停委买）。' },
    { part: 'auctionRatio(amount, previous)', note: '纯函数：量比；昨日取不到或不是正数返回 null。排序用它。' },
    { part: 'auctionPending(time)', note: '纯函数：时刻早于 09:25 返回 true。' },
    {
      part: 'auctionBarShares(amount, previous, limitBid, max)',
      note: '纯函数：三段长度（0 到 1），取不到的是 null。',
    },
  ],
  states: [
    '结果出了：量比两位小数；≥ 1（比昨日同期多）加亮加粗。',
    '09:25 之前：整格变淡，字写「未出结果」，读屏名前面补一句。',
    '给了 limitBid：轨下画一条涨色细线（跟 data-updown）。',
    '昨日取不到：量比写「—」，不画刻度。',
  ],
  donts: [
    '不要一行一把满刻度去比行与行：一列传同一个 max。',
    '不要拿它画竞价价格：价格怎么走用 AuctionStep 或 DataGrid 的 auctionStep 列。',
    '不要在包里取竞价数据：金额由调用方给。',
  ],
  composition: 'AuctionBarCell\n  轨（今日竞价额实心段 · 昨日同期刻度 · 涨停委买细线）\n  量比读数 / 未出结果',
  keys: [],
  guidance: {
    aliases: ['竞价量比', '竞价额', '涨停委买', 'Auction volume ratio', 'Opening auction bar'],
    use: [
      '集合竞价榜的一列：看今日竞价额比昨日同期多多少、有没有涨停委买。',
      '放进 DataGrid 的 custom 列，一列传同一个 max，排序给 auctionRatio。',
    ],
    avoid: ['竞价价格的走势用 AuctionStep。', '不要一格一把刻度：行与行就没法比长短。'],
    a11y: [
      '整格是 role="img"，读屏名写全竞价额、昨日同期、量比与涨停委买；09:25 之前前面补「竞价未出结果」。',
      '量比是文字，不只靠条的长短；≥ 1 的加亮同时有数字。',
    ],
  },
} satisfies DocPage
