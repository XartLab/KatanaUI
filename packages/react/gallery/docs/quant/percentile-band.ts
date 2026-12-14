// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3640,
  id: 'percentile-band',
  group: 'quant',
  cardHeight: 480,
  title: 'PercentileBand 分位带',
  summary:
    '一条序列叠上它自己的历史分位带（#260）：曲线背后铺历史分位带（默认 20 / 50 / 80 分位，percentiles 可配）：带是中性前景色的浓度，由低到高越来越深，不用涨跌色（估值高低不是涨跌，也不是好坏）；分位线是细虚线（中位线实线），右边标「分位 · 估值」；当前点（最后一个有值的点）标「估值 · P分位」；移动鼠标或聚焦后 ← → 逐点读（时间、估值、这个值在整段历史里的分位）。分位的口径：按传进来的整段历史算（含当前点，线性插值），不是滚动窗口，也不剔除极端值；要看近五年就只传近五年。缺值（null）断线，不当 0，也不进分位；亏损的市盈率没有意义，调用方给 null。用在：A / 港 / 美股指数与品种的估值历史，也可以是价差、比率这类任意序列。跟 ValuationBand 估值带的区别：ValuationBand 画价格线、背后是按 PE / PB 倍数折出来的价格带（multiples）；PercentileBand 画序列本身、背后是这条序列自己的历史分位（points）。',
  exports: ['PercentileBand', 'defaultPercentileBandLabels', 'percentileLevels', 'percentileRank'],
  propParts: [
    {
      part: 'PercentileBand',
      note: 'points 是 { time, value }[]（旧在前），value 为 null 是缺值；percentiles 默认 [20, 50, 80]。',
    },
    {
      part: 'percentileLevels(points, percentiles)',
      note: '纯函数：各分位线的 { p, value }（线性插值，只收 0–100 之间的有限数、升序去重）。',
    },
    {
      part: 'percentileRank(points, value)',
      note: '纯函数：一个值在历史里的分位名次 0–100：历史里不大于它的点占的百分比（含自己）。',
    },
  ],
  states: [
    '分位带：n 条分位线隔出 n + 1 块，由低到高越来越深；区间上下沿取整成好看的刻度。',
    '当前点：最后一个有值的点，标强调色圆点与「值 · P分位」；在图右半边时标在点左边。',
    '十字光标：悬停窗写时间、值与分位名次；落在缺值点上写「—」。',
    '缺值：线在缺值处断开；缺值不进分位，也不当 0。',
    '没有数据（没有有限值）：写 empty 的字，不画样本。',
  ],
  donts: [
    '不要用涨跌色或红绿给高低上色：高估值不是涨，也不是坏。',
    '不要在包里取历史数据：数据由调用方给；窗口（近 3 年、5 年、10 年）也由调用方截。',
    '不要把分位当成预测：它只说当前值在这段历史里的位置。',
  ],
  composition:
    'PercentileBand\n  绘图区（svg：分位带 · 网格 · 分位线 · 序列曲线；左轴字 · 右侧分位标注 · 当前点 · 十字线 · LCD 悬停窗）\n  时间轴（首 · 中 · 末）',
  keys: [
    ['← / →', '十字光标走一个点（没选中时先落到最新一个点）'],
    ['Shift + ← / →', '一次三个点'],
    ['Home / End', '到第一个 / 最后一个点'],
    ['Esc', '清掉十字光标'],
  ],
  guidance: {
    aliases: ['历史分位', '估值分位', '市盈率分位', 'Percentile band', 'Valuation percentile'],
    use: [
      '看一条序列现在处在自己历史的什么位置，典型是指数或品种的市盈率、市净率：当前点标「值 · P分位」。',
      '跟 ValuationBand 的区别：要在价格线背后画 PE / PB 倍数折算的价格带用 ValuationBand；要看序列本身在自己历史里的分位用 PercentileBand。',
      '要换口径就换传进来的历史：近 5 年、10 年各传各的；分位按整段历史算。',
      '分位线可配（percentiles），比如 10 / 50 / 90。',
    ],
    avoid: [
      '不要拿它预测涨跌：分位只说位置，不说方向。',
      '亏损的市盈率没有意义：给 null，不要给负数或 0，不然带与分位都会被拉歪。',
      '价格走势用 SeriesExplorer、BrushChart 或行情卡，不是它。',
    ],
    a11y: [
      '绘图区是 role="group"，读屏名是整句加一句当前读数（「当前 18.4 倍，处在历史 37 分位」，文案由 labels.summary 写）。',
      '聚焦后 ← → 逐点读（时间、值、分位），读出的内容同时写进 aria-live="polite"；Esc 或移走焦点清掉。',
      '带的深浅不是唯一信息：分位线旁写着「分位 · 值」，当前点旁写着分位数字。',
    ],
  },
} satisfies DocPage
