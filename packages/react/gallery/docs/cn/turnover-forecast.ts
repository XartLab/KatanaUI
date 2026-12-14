// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3600,
  id: 'turnover-forecast',
  group: 'cn',
  cardHeight: 150,
  title: 'TurnoverForecast 预测成交读数',
  summary:
    '两市成交额今天对昨天同一时刻，外推全天：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面「较昨日同时刻 +12.3% · +1,234.56亿」（多涨色、少跌色）；右边预测全天与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天）；最下一行写用了哪种外推与截至时刻。口径（#434 定）：有昨日数时用同时刻比法（预测 = 昨日全天 × 今 ÷ 昨同刻，日内成交是 U 形，按同一时刻比早盘不会被放大）；没有时退到时间比法（今 ÷ 已走过的交易时间比例，早盘偏高，件上写明）；09:30 前没有预测，15:00 起预测就是今日成交。功能取自复盘吧看盘工作台首屏的「两市成交额 / 预测成交」（只看功能，它没写口径）。',
  exports: ['TurnoverForecast', 'turnoverForecast', 'sessionProgress'],
  propParts: [
    {
      part: 'TurnoverForecast',
      note: 'today、yesterdaySameTime、yesterdayTotal（元）、time（「10:42」）、minElapsed（时间比法至少走过几分钟，默认 5）。',
    },
    {
      part: 'TurnoverForecastPoint',
      note: 'series 每点给 time、today、forecast，可带 yesterdaySameTime 和 note。只读交易时段内快照，按时间排序，同刻取最后一条。昨日全天 yesterdayTotal 画成水平虚线。',
    },
    {
      part: 'turnoverForecast(input)',
      note: '纯函数：forecast、ratio（今 ÷ 昨同刻）、diff、method（sameTime / elapsed / closed）、progress。性质测试守着：同时刻比法对今日成交线性、比 = 1 时预测 = 昨日全天、预测不小于今日、收盘后预测 = 今日。',
    },
    { part: 'sessionProgress(time)', note: '纯函数：已走过的交易时间占全天的比例（午休不走）。' },
  ],
  states: [
    '传 series 后只读外部预测。空数组或预测缺失写 —，null 断线。拖动锁定时刻，追加数据仍停在原时刻。双击或点回到最新恢复跟随。',
    '没有昨日数：时间比法，脚注写「按时间比例外推（早盘偏高）」；不到 5 个交易分钟不外推。',
    '开盘前：没有预测，写「—」；比与差照算（昨同刻是 0 时比写「—」）。',
    '昨日同一时刻比昨日全天还大（数据错了）：不外推。',
    '今日取不到：全写「—」，脚注「暂无数据」。',
  ],
  donts: ['不要拿它预测个股成交：口径是两市合计的日内形状。', '不要给大数加滚动动效：行情面。'],
  composition:
    'TurnoverForecast\n  今日已成交（大数 · 较昨日同时刻 % 与差额）\n  预测全天（数 · 昨日全天 · 进度条）\n  脚注（外推方法 · 截至时刻）',
  keys: [
    ['← / →', '前后一个快照，按住 Shift 走三个'],
    ['Home', '最早快照'],
    ['End / Esc', '回到最新'],
  ],
  guidance: {
    aliases: ['预测成交', '两市成交额', '量能预测', 'Turnover forecast', 'Volume projection'],
    use: [
      '盘中看今天放量还是缩量：比昨天同一时刻多了多少，按这个比例全天大概多少。',
      '有外部预测就传 series，按 09:30 到 15:00 的分时轴拖动。读数、同刻差额和昨日全天比较一起回看。',
      '口径写在脚注里：有昨日同一时刻与昨日全天时用同时刻比法；没有时退到时间比法（早盘偏高）。调用方换文案时也要保留「用了哪种」。',
    ],
    avoid: ['个股的量比用 DataGrid 的列或 AuctionBarCell。', '不要把预测当成结论写进别处：它是外推。'],
    a11y: ['整块是 section（读屏名「两市成交额」），数都是文字；进度条 role="img"，读屏名「已成交占预测 46%」。'],
  },
} satisfies DocPage
