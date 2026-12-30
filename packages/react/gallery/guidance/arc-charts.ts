// SPDX-License-Identifier: MIT
// #543 三件通用图的「怎么用 / 无障碍」。
import type { GuidanceMap } from './types'

const arcCharts: GuidanceMap = {
  'line-chart': {
    aliases: ['Line chart', 'Multi-series line', 'Area chart', '折线图', '多序列走势'],
    use: [
      '几条同单位的走势放一起比：净值对基准、几只标的归一后的走势。',
      '基准、目标、上一期用 variant="dashed"；要强调的一条用 "area"（点阵面，不用实色）。',
      '没有数的点传 null：线断开，不当 0；要连过去传 gaps。',
      '横轴字全给，件按宽度自己挑：放不下就隔几个写一个，从最新一个往回数。',
      '折线的纵轴不强制从 0 起；柱状图总从 0 起。',
    ],
    avoid: [
      '要大号当前值与涨跌幅用 KpiChart。',
      '要刷选长历史用 BrushChart 或 EquityCurve。',
      '超过六条线拆成 SmallMultiples。',
    ],
    a11y: [
      '绘图区是 role=slider，aria-valuetext 写这一点每条线的数。',
      '虚线与面在颜色之外再分一次；图例里虚线的色块也是虚的。',
      '表格视图总在右上，给读屏与复制用。',
    ],
  },
  'bar-chart': {
    aliases: ['Bar chart', 'Column chart', 'Grouped bars', 'Histogram', '柱状图', '条形图'],
    use: [
      '一段日子里逐日比大小：成交额、每日盈亏；两三组并排比本周与上周。',
      '盈亏分布：把区间写进 x.labels，每根的色调用 tones 数组给。',
      '数本身有正负时传 tones="sign"；颜色是发散色，跟着红涨绿跌设置走。',
      'plot.average 给名字就画一条均值线，取第一组看得见的序列。',
    ],
    avoid: [
      '涨跌家数分档带汇总行用 DistributionBars。',
      '并排超过三组看不清，改用折线或表。',
      '看趋势、点又多时用 LineChart。',
    ],
    a11y: [
      '绘图区是 role=slider，←→ 逐根走，PageUp / PageDown 走七根。',
      '正负不只靠颜色：柱在零线上下两侧，提示窗写带符号的数。',
      '表格视图总在右上。',
    ],
  },
  'donut-chart': {
    aliases: ['Donut chart', 'Pie chart', 'Ring chart', '环形图', '饼图', '占比图'],
    use: [
      '几份占一个整体：持仓按行业、账户按币种。',
      '占比不到 4% 或排在第 6 份之后的折进「其他」；labels.other 不给就不折，图例长过环时在框里滚。',
      '点图例隐去一份，合计与占比按剩下的重算，其余不换色。',
      '环从旧位置走到新位置用 settle 曲线；选中的一份沿中线滑出 4px，用 snappy。',
    ],
    avoid: [
      '要比精确大小用 BarChart：角度比长度难读。',
      '有负数（空头）时别用：环只画正数，先取绝对值或分成两张。',
      '看占比随时间怎么变用折线。',
    ],
    a11y: [
      '环是 role=slider：方向键逐份走并绕回，aria-valuetext 写名字、数与占比；Enter 选中，Esc 清掉。',
      '图例是开关按钮，方向键在项之间走，读屏名带数与占比。',
      '表格视图把「其他」里的每一份都列出来。',
    ],
  },
}

export default arcCharts
