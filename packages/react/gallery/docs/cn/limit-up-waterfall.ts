// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3580,
  id: 'limit-up-waterfall',
  group: 'cn',
  cardHeight: 300,
  title: 'LimitUpWaterfall 涨停瀑布图',
  summary:
    '按分钟累计涨停家数（含炸板回落）：横轴 09:30–15:00（午休压成一道缝，同 IntradaySeries），每个有事件的分钟一根浮柱——从上一分钟的在板家数起，封板往上加（涨色），炸板往下落（跌色）——台阶线连着每分钟收尾时的在板家数，给了 now 一直画到现在。每只票一个状态机：重复的封板、没封过的炸板不计，在板数永远 ≥ 0；09:30 前的竞价封板并进 09:30，午休里的时刻并进 11:30，时刻写错或不在交易时间内的丢掉并在读数行报数。跟 LimitUpTimeline 联动：activeMinute（自 0 点起的分钟数）两边共用，悬停或聚焦后 ← → 走桶会回调。图表契约：加载 / 空 / 出错盖在绘图区上，变矮三档（compact 藏图例、minimal 再藏轴与读数），图例三项可点显隐。功能取自复盘吧看盘工作台的涨停瀑布图（只看功能，#434），样子是我们的。',
  exports: ['LimitUpWaterfall', 'limitUpWaterfall', 'waterfallBucketOf', 'waterfallLevelPath', 'nearestBucket'],
  propParts: [
    {
      part: 'LimitUpWaterfall',
      note: 'events 是 { code, time, kind: seal | break }[]（回封写 seal），次序随意；另有图表契约的 loading / emptyText / error。',
    },
    {
      part: 'limitUpWaterfall(events)',
      note: '纯函数：桶（before / sealed / broken / after / top）、收尾在板数、峰值、计入与不计的次数。性质测试守着逐桶守恒（after = before + 封 − 炸，下一桶接上一桶）与收尾 = 独立数出的在板票数。',
    },
    { part: 'waterfallBucketOf(minutes)', note: '纯函数：时刻归到哪一桶；LimitUpTimeline 的联动高亮也用它。' },
  ],
  states: [
    '悬停一桶：画一根十字竖线，下面一行读数「10:14 封板 +3 炸板 −1 在板 28」；同一分钟在 LimitUpTimeline 里的站点描边。',
    '空列表：盖空态（默认文字「暂无涨停」，emptyText 可换）；出错盖出错，不画柱。',
    '丢掉的事件（时刻写错、早于 09:15、晚于 15:00）：读数行右边写「n 条事件时刻取不到，没上轴」。',
    '变矮：外框 < 160px 藏图例，< 50px 只剩柱与台阶线。',
  ],
  donts: [
    '不要把它当成封板时刻的列表：每只票在哪一分钟封的看 LimitUpTimeline。',
    '不要给柱子加进场动画：盘中一分钟来几次新事件。',
    '不要在包里取涨停池：事件由调用方从自己的涨停池里拿。',
  ],
  composition:
    'LimitUpWaterfall\n  标题行（标题 · 汇总 · 图例）\n  绘图区（网格 · 午休缝 · 封板柱 / 炸板柱 · 在板台阶线 · 十字竖线 · 纵轴字）\n  时间轴\n  读数行',
  keys: [
    ['← / →', '走到前一桶 / 后一桶（没选中时先落到最晚一桶）'],
    ['Shift + ← / →', '一次三桶'],
    ['Home / End', '最早 / 最晚一桶'],
    ['Esc', '清掉'],
  ],
  guidance: {
    aliases: ['涨停瀑布', '涨停累计', '封板炸板', 'Limit-up waterfall'],
    use: [
      '盘中看涨停是怎么一分钟一分钟堆起来、又在哪一分钟成片炸开的：浮柱从上一分钟的在板家数起，封板往上、炸板往下。',
      '跟涨停时间线放在一起，activeMinute 交给上层持有：悬停瀑布的一根柱，时间线里同一分钟的站点就亮，反过来也一样。',
      '事件由调用方从涨停池拿：首封、炸板、回封各一条（回封写 seal）。',
    ],
    avoid: [
      '看每只票几点封板用 LimitUpTimeline；看连板梯队用 LimitLadder。',
      '日以上的涨停家数走势用 IntradaySeries 或日序列图。',
    ],
    a11y: [
      '绘图区可聚焦（Tab 停一次），← → 一桶、Shift 三桶、Home / End、Esc；读屏名随选中的桶改成整句。',
      '下面一行读数是可见文字（output），不靠悬停窗。',
      '封板 / 炸板 / 在板三项在图例里能点显隐，键盘可达。',
    ],
  },
} satisfies DocPage
