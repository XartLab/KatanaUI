// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3470,
  id: 'auction-step',
  group: 'cn',
  cardHeight: 360,
  title: 'AuctionStep 集合竞价台阶',
  summary:
    '09:15–09:25 集合竞价的撮合价画成台阶（价格在两个时刻之间不变，到下一个时刻才跳），台阶下是匹配量柱；09:20 起不可撤单画一条竖的虚分界，昨收给了就画横的虚参考线，台阶按最新撮合价对昨收着涨跌色（跟 data-updown，没有昨收不着色）；上方读数是最新撮合价、相对昨收的涨跌幅与匹配量。横轴只有这十分钟。同一套台阶还有迷你版 AuctionStepSpark，DataGrid 的 auctionStep 列类型用它（可按相对昨收的涨跌幅排序）。点由调用方给，不带行情。',
  exports: [
    'AuctionStep',
    'AuctionStepSpark',
    'sampleSteps',
    'auctionSteps',
    'auctionSummary',
    'auctionX',
    'priceDomain',
    'stepPath',
    'volumeBars',
    'AUCTION_FROM',
    'AUCTION_TO',
    'AUCTION_CANCEL_CUTOFF',
  ],
  propParts: [
    { part: 'AuctionStep', note: '渲染一个 figure（role=img），不透传别的属性。' },
    {
      part: 'AuctionStepSpark',
      note: '迷你台阶：一个 16px 高的 svg，只画线；画不出时写「—」。逐笔数据按像素采样（sampleSteps，#434）。',
    },
    {
      part: 'sampleSteps(steps, columns)',
      note: '纯函数：每个横向像素留首、最低、最高、末四个点（按次序去重），首末点与全局极值都在；点数不多于 2 × 列数时原样返回。性质测试守着。',
    },
    { part: 'AuctionPoint', note: '一个竞价点：time、price、可选 volume；价取不到的点丢掉。' },
    { part: 'auctionSteps(points)', note: '纯函数：丢掉不在 09:15–09:25、价取不到的点，按时刻排序。' },
    {
      part: 'auctionSummary(steps, prevClose)',
      note: '纯函数：最新价、相对昨收的涨跌幅、匹配量与方向；没有昨收方向是 flat。',
    },
    { part: 'stepPath(steps, domain, width, height)', note: '纯函数：台阶折线路径（先横后竖，没有斜线）。' },
    { part: 'volumeBars(steps)', note: '纯函数：量柱的位置、宽度与按最大量归一的高度。' },
    { part: 'priceDomain(steps, prevClose)', note: '纯函数：价格区间，含昨收，上下各留一成。' },
    { part: 'auctionX(minutes)', note: '纯函数：时刻在这十分钟里的位置，0 到 1。' },
    {
      part: 'AUCTION_FROM / AUCTION_TO / AUCTION_CANCEL_CUTOFF',
      note: '常量：09:15、09:25、09:20（自 0 点起的分钟数）。',
    },
  ],
  states: [
    '有昨收：画参考线，读数带涨跌幅，台阶与读数按涨跌着色。',
    '没有昨收：不画参考线，涨跌幅写「—」，线用中性灰。',
    '只有一个点：画一小段横线，免得整条线消失。',
    '一个点都没有：写一行空态文字。',
    '匹配量取不到：对应的量柱不画，读数写「—」。',
  ],
  donts: [
    '不要把盘中分时点塞进来：不在 09:15–09:25 的点会被丢掉。',
    '不要在包里取行情：点由调用方给。',
    '不要传色值：线色只看最新价对昨收的方向。',
  ],
  composition:
    'AuctionStep\n  figure[role=img]\n    读数（撮合价 · 涨跌幅 · 匹配量）\n    svg（昨收线 · 09:20 分界 · 量柱 · 台阶线）\n    横轴两端 09:15 · 09:25',
  keys: [],
  guidance: {
    aliases: ['集合竞价', '竞价台阶', 'Opening auction', 'Call auction chart'],
    use: [
      '看 09:15–09:25 的撮合价怎么一步步走到开盘价，09:20 后不可撤单的分界一眼可见。',
      '表格里用 DataGrid 的 auctionStep 列类型画迷你台阶，可按相对昨收的涨跌幅排序。',
    ],
    avoid: ['盘中分时走势用 EquityCurve 或 Sparkline，竞价件只认 09:15–09:25。'],
    a11y: [
      '整张图是 role="img"，读屏名里写最新撮合价；读数（撮合价、涨跌幅、匹配量）是文字。',
      '涨跌除了颜色还有带正负号的涨跌幅文字；没有昨收就不着色。',
    ],
  },
} satisfies DocPage
