// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3490,
  id: 'flow-race',
  group: 'cn',
  cardHeight: 420,
  title: 'FlowRace 板块资金多线图',
  summary:
    '每个板块一条分钟累计净流入线，横轴是 09:30–15:00 的时段轴（午休不占宽度，中间一条竖虚线标 11:30/13:00），0 轴一条虚线；右端按最新值从大到小排成一列标签（名次、名字、带正负号的万 / 亿），标签错开不重叠。线只用语义色调：最新值为正取涨色、为负取跌色（跟 data-updown），第一名的线粗一点；悬停或聚焦某一行标签，对应的线加粗、其余变淡。默认画前 8 名。序列由调用方给，取不到的点断线，不当 0。',
  exports: [
    'FlowRace',
    'flowX',
    'flowLines',
    'rankLines',
    'flowDomain',
    'flowPath',
    'flowY',
    'spreadFlowLabels',
    'FLOW_START',
    'FLOW_MINUTES',
  ],
  propParts: [
    { part: 'FlowRace', note: '渲染一个 section；右端排行是一个 ol，每行可聚焦。' },
    { part: 'FlowSeries', note: '一个板块：key、name 与分钟点 points（时刻与累计净流入，元）。' },
    {
      part: 'flowX(minutes)',
      note: '纯函数：时刻在 09:30–15:00 时段轴上的位置，0 到 1，午休不占宽度；09:30 前返回 null。',
    },
    { part: 'flowLines(series)', note: '纯函数：整理序列（丢掉写不对或早于 09:30 的点、排序、取最新值）。' },
    { part: 'rankLines(lines)', note: '纯函数：按最新值从大到小排名，取不到的排最后。' },
    { part: 'flowDomain(lines)', note: '纯函数：纵轴区间，含 0，上下各留一成。' },
    { part: 'flowPath(line, domain, width, height)', note: '纯函数：折线路径，取不到的点断开。' },
    { part: 'flowY(value, domain, height)', note: '纯函数：值落到纵轴的 y（上小下大）。' },
    {
      part: 'spreadFlowLabels(targets, gap, min, max)',
      note: '纯函数：把挤在一起的标签推开到至少 gap，次序不变，不出界。',
    },
    { part: 'FLOW_START / FLOW_MINUTES', note: '常量：09:30 与一天的 240 个交易分钟。' },
  ],
  states: [
    '默认：前 8 名各一条线，右端按最新值排名，标签自动错开。',
    '悬停或聚焦一行标签：对应的线加粗，其余退到 25%。',
    '最新值为负：线与数值取跌色；零或取不到取中性灰。',
    '某个点取不到：线在这里断开，不连过去也不当 0。',
    '没有序列：写一行空态文字。',
  ],
  donts: [
    '不要按时间比例拉开午休：横轴是 240 个交易分钟。',
    '不要传色值或给每条线单独上色：区分靠右端排行与粗细。',
    '不要在包里取数：累计净流入由调用方算好传。',
  ],
  composition:
    'FlowRace\n  线图 svg（0 轴 · 午休分界 · 每板块一条线）· 纵轴两端读数\n  右端排行 ol（名次 · 名字 · 最新值）\n  横轴 09:30 · 11:30/13:00 · 15:00',
  keys: [['Tab', '在右端排行的行之间移动，聚焦的那一行对应的线加粗']],
  guidance: {
    aliases: ['板块资金', '资金流向', 'Sector money flow', 'Flow race'],
    use: [
      '盘中看各板块分钟累计净流入的多线对比：横轴只有 09:30–15:00，午休不占宽度，右端按最新值排名。',
      '线只用涨跌色（正涨负跌）与粗细区分；悬停或聚焦右端一行，对应的线加粗。',
    ],
    avoid: ['一条净值曲线用 EquityCurve；板块热度矩阵用 ThemeHeatMatrix。'],
    a11y: [
      '线图是装饰性的 aria-hidden，同样的信息在右端排行里：每行可聚焦，读屏名写名次、板块名与最新值。',
      '正负靠带正负号的文字，不只靠颜色。',
    ],
  },
} satisfies DocPage
