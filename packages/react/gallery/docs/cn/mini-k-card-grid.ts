// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3500,
  id: 'mini-k-card-grid',
  group: 'cn',
  cardHeight: 460,
  title: 'MiniKCardGrid 选股卡片网格',
  summary:
    '选股结果的卡片网格：一行 2 / 3 / 4 只（columns，默认 3；容器放不下时每张最少 140px，自动少排几列），每张卡是名称与代码、一个小 K 线（包里自带的轻量 SVG 蜡烛，实体加影线、涨红跌绿只用语义色调跟 data-updown）、最新价与涨跌幅。蜡烛、最新价、涨跌幅都由调用方给（涨跌幅不给就用最后两根收盘算，最新价不给取最后一根收盘），取不到写「—」；没有蜡烛写「暂无 K 线」。给了 onSelect 卡片是按钮。',
  exports: [
    'MiniKCardGrid',
    'MiniKline',
    'candleShapes',
    'candleDomain',
    'candleTone',
    'validCandles',
    'lastChange',
    'changeText',
    'gridColumns',
  ],
  propParts: [
    { part: 'MiniKCardGrid', note: '渲染一个 ul；每张卡一个 li。' },
    { part: 'MiniKline', note: '共用迷你 K 线。表格 custom 列用 inline 固定 18px 高。' },
    { part: 'MiniKItem', note: '一只票：code、name、candles（从旧到新），可选 price 与 change（百分数）。' },
    { part: 'Candle', note: '一根蜡烛含 open、high、low、close，可选 time、volume。hitTime 匹配 time。' },
    {
      part: 'candleShapes(candles, width, height, gap)',
      note: '纯函数：蜡烛排进框里的几何（影线、实体、方向）；一根不画返回 null。',
    },
    { part: 'candleDomain(candles)', note: '纯函数：价格区间，上下各留 6%。' },
    { part: 'candleTone(candle)', note: '纯函数：收高于开 up、低于开 down、相等 flat。' },
    { part: 'validCandles(candles)', note: '纯函数：丢掉有取不到的数、或最高价低于最低价的蜡烛。' },
    { part: 'lastChange(candles)', note: '纯函数：最后一根相对前一根收盘的涨跌幅（百分数）；不够两根是 null。' },
    { part: 'changeText(change)', note: '纯函数：「+3.21%」「-1.05%」；取不到写「—」。' },
    { part: 'gridColumns(columns)', note: '纯函数：只认 2、3、4，别的取最近的合法值。' },
  ],
  states: [
    '默认：一行 3 只；columns 取 2 或 4 改一行几只，窄容器自动少排几列。',
    '涨跌幅为正取涨色、为负取跌色（跟 data-updown），零或取不到是中性灰。',
    '没有蜡烛：卡里写「暂无 K 线」，价格与涨跌幅写「—」。',
    '给了 onSelect：卡片是按钮，可 Tab、Enter。',
    '没有票：写一行空态文字。',
  ],
  donts: [
    '均线和成交量默认关闭。短序列不补足均线窗口，缺量不补柱。',
    '不要传色值：蜡烛的涨跌只靠语义色调。',
    '不要在包里取行情：蜡烛由调用方给。',
  ],
  composition: 'MiniKCardGrid\n  ul\n    li · 卡（名称 · 代码 | 小 K 线 svg | 最新价 · 涨跌幅）',
  keys: [
    ['Tab', '到下一张卡（给了 onSelect 时）'],
    ['Enter / Space', '选中这张卡'],
  ],
} satisfies DocPage
