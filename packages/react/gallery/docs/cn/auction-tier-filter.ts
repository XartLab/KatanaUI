// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3610,
  id: 'auction-tier-filter',
  group: 'cn',
  cardHeight: 380,
  title: 'AuctionTierFilter 竞价评分分档',
  summary:
    '竞价评分分档的药丸：一档一个（从高到低，常见五档），写档名与只数，前面一个强度格（几格亮就是第几档，最高档全亮），多选，点了按档筛竞价表；没落档的（未评分）给了 none 就多一个药丸。就是 ChipGroup（同一套按下态、方向键、超长截断），加了 lead。档名、下限、每行的分数都由调用方给，包里不带评分算法；分档与计数用纯函数 auctionTierOf / auctionTierCounts / filterByTier。竞价表本身是 DataGrid：auctionStep 列是迷你台阶（逐笔按像素采样，sampleSteps），点行看大图用 onOpen 加 renderSubRow 展开 AuctionStep。功能取自复盘吧「竞价牛」的信号分档与「全市场竞价强度」的竞价走势列（只看功能，#434）。',
  exports: [
    'AuctionTierFilter',
    'auctionTierOf',
    'auctionTierCounts',
    'filterByTier',
    'auctionTierLevel',
    'AUCTION_TIER_NONE',
  ],
  propParts: [
    {
      part: 'AuctionTierFilter',
      note: 'tiers（{ key, label, min }[]）、counts（每档只数）、none（未评分只数，可选）、value / onValueChange（受控）。',
    },
    {
      part: 'auctionTierOf(score, tiers)',
      note: '纯函数：从高到低找第一个 min ≤ 分数的档；分数取不到或比最低档还低是 null（不硬塞进最低档）。性质测试守着：落档唯一、单调、计数是一个划分。',
    },
    {
      part: 'auctionTierCounts / filterByTier',
      note: '纯函数：每档几只加没落档的；按选中的档筛（没选是全部），保持原次序。',
    },
  ],
  states: [
    '没选是全部；选了几档只留那几档的行；清除钮（「全部」）一次清空。',
    '档名超长：药丸最宽 16em，省略号截断，全名在 title 与读屏名里；只数不缩。',
    '某档 0 只：照样显示（写 0），可以选，选了表是空的。',
  ],
  donts: [
    '不要按档上红绿：分数高低不是涨跌，强度格只用明暗。',
    '不要在包里算竞价评分：口径由调用方定并写在自己的页上（复盘吧也写「规则评分 · 未历史校准」）。',
  ],
  composition: 'AuctionTierFilter（ChipGroup）\n  药丸 × 档数（强度格 · 档名 · 只数）\n  未评分（可选）\n  清除钮',
  keys: [
    ['← / →', '在药丸间走'],
    ['Enter / Space', '选中 / 取消这一档'],
  ],
  guidance: {
    aliases: ['竞价评分', '竞价分档', '竞价牛', '信号分档', 'Auction tiers'],
    use: [
      '竞价榜按评分分档筛：强信号先看，偏弱的收起来。档名、下限、分数都由调用方给，口径写在调用方自己的页上。',
      '竞价表里放 auctionStep 列看 09:15–09:25 的走势；点行用 DataGrid 的 onOpen 加 renderSubRow 展开 AuctionStep 大图，不另开弹窗。',
      '想按档分组而不是筛选，用 GroupedTable（groupBy 写 auctionTierOf）。',
    ],
    avoid: ['不要按档上红绿：分数不是涨跌。', '档位超过七档就不是药丸的活了，换成最低分滑块或排序。'],
    a11y: [
      '就是 ChipGroup：每个药丸是 aria-pressed 的开关，方向键在药丸间走，Tab 只停一个；强度格 aria-hidden，档位在名字里。',
    ],
  },
} satisfies DocPage
