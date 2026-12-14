// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1660,
  id: 'ridgeline',
  group: 'quant',
  cardHeight: 660,
  title: 'Ridgeline 山脊图',
  summary:
    '每组一条核密度曲线，上下叠着排，一眼比各组分布的位置、宽窄与形状（分位层、因子分组的收益分布）。带宽默认 Silverman 经验规则；给了基准线就画一条贯穿的虚线。分层是序数：线与点阵面取 seq 色阶（暗到亮），不用涨跌色。悬停或聚焦一条，其余变暗。功能参照 Arc Ridgeline，实现原创。',
  exports: ['Ridgeline', 'ridgelines', 'ridgeStats', 'silvermanBandwidth', 'gaussianKde'],
  props: [
    {
      part: 'Ridgeline',
      note: '文字全由 props 传：每一条的整句在 describe 里。图是一个 role=group，每条一个带整句名的 role=img。',
      rows: [
        { name: 'loading / error / emptyText', type: 'ChartStatusProps', desc: '三种状态（图表契约）。' },
        {
          name: 'groups',
          type: 'RidgeGroup[]',
          desc: '{ id, label, values: number[] }，从上到下排；不是有限数的值丢掉。',
        },
        { name: 'label', type: 'string', desc: '整张图的读屏名。' },
        {
          name: 'describe',
          type: '(group, stats) => string',
          desc: '一条的整句（读屏名与读数行）；stats 有 n、mean、median、min、max。',
        },
        { name: 'formatValue', type: '(value: number) => string', default: 'String', desc: '横轴刻度怎么写。' },
        {
          name: 'baseline',
          type: 'number',
          desc: '参照线的位置（如 0）；给了就画一条贯穿的虚线。',
        },
        { name: 'domain', type: '[number, number]', desc: '横轴范围；不给取全体数据加两头各 3 个带宽。' },
        { name: 'bandwidth', type: 'number', desc: '核密度的带宽；不给每组用 Silverman 规则。' },
        { name: 'rowHeight', type: 'number', default: '40', desc: '一行的高（viewBox 单位）。' },
        {
          name: 'overlap',
          type: 'number',
          default: '2',
          desc: '最高的山峰是一行高的几倍；大于 1 山脊叠进上一行。视觉取值，待定。',
        },
        { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
      ],
    },
    {
      part: 'ridgelines(groups, options) / silvermanBandwidth(values)',
      note: 'silvermanBandwidth 是 h = 0.9 · min(σ, IQR / 1.34) · n^(−1/5)（Silverman 1986 式 3.31）；少于两个数或全相等返回 null，ridgelines 用范围的 1/50 兜底（待定）。gaussianKde(values, xs, h) 是高斯核密度，积分为 1。',
      rows: [],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧照旧画空图。外框尺寸三种状态都不变。',
    '图表契约（#288）只接三种状态（没数据时留 160px 的框给盖层）；左侧组名放不下时中间截断、全名在 title。图例、提示框模式、变矮三档、缺数据、联动都不适用：直接写名、没有提示窗、按宽等比缩放、是分布不是时间序列。',
    '默认：每条是点阵纹理的面加顶线，中位数一根竖标；颜色按条的次序取 --k-heat-1 到 --k-heat-5（中性灰浓度）。',
    '给了 baseline：多一条贯穿的虚线；涨跌色不出现（也不跟 data-updown 变）。',
    '悬停或聚焦一条：其余变暗，读数行写这一条的整句。',
    '取不出带宽的组（少于两个数或全相等）画成一个窄峰。',
  ],
  donts: [
    '不要用它比样本很少的组：核密度在几个点上画出的形状不可信，describe 里把个数写出来。',
    '不要在数量级不同的组之间共用一条横轴：先标准化或分开画。',
    '不要拿颜色表达涨跌：颜色只是层的次序，中位数竖标与读数行写出了数值。',
  ],
  composition:
    'Ridgeline\n  svg role=group\n    g（刻度线与基准线）\n    g role=img（一条：标签 · 底线 · 填充 · 顶线 · 中位数竖标）\n  output（读数行）',
  keys: [
    ['↑ / ↓', '焦点在条间移动，到头不绕回'],
    ['Home / End', '跳到第一 / 最后一条'],
  ],
  guidance: {
    aliases: ['Joyplot', 'Ridge plot', 'Density stack', 'Distribution by group'],
    use: ['比较各因子分层或各策略收益的分布形状。', '研究时看分布位置与宽窄随分组的变化。'],
    avoid: ['样本很少的组用箱线或直接列数。', '比较随时间的变化用 quantile-layers。'],
    a11y: [
      '图是 role="img" 加读屏名，每条有整句读数。',
      '图头有「表格视图」。',
      '分层是序数色，中位数竖标与读数写出数值。',
    ],
  },
} satisfies DocPage
