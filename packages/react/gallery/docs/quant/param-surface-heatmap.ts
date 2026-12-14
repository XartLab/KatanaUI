// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1770,
  id: 'param-surface-heatmap',
  group: 'quant',
  cardHeight: 900,
  title: 'ParamSurfaceHeatmap 参数曲面热力图',
  summary:
    '优化结果的参数平面：两个参数为横纵轴、目标值（可切）为色，悬停或聚焦一格，右侧读数区列出这一格全部参数与全部指标；最优格加琥珀环，周围一圈用细框标出，并算最优格邻域的均值、方差与保留率（邻均值 ÷ 最优值）——孤峰过拟合一眼能看出来（调用方给 spikeBelow 就标「孤峰」）。参数多于两个时选两轴，其余固定为切片，每个一个下拉。ParamScatter 是自由散点（点没有网格邻接关系、没有切片与邻域），这里要的是格子邻接，所以新做一件；最优与色阶的做法与它一致（暗灰到亮灰、跨 0 用涨跌发散色）。',
  exports: ['ParamSurfaceHeatmap', 'sliceGrid', 'bestCell', 'surfaceNeighborhood', 'isSpike', 'resolveSlice'],
  props: [
    {
      part: 'ParamSurfaceHeatmap',
      note: '数据（每组参数的各项指标）由调用方给，件不算优化。轴、目标值、切片都可受控。',
      rows: [
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'points',
          type: 'SurfacePoint[]',
          desc: '{ id, params: {key: 数}, metrics: {key: 数 | null} }；没跑出结果的指标传 null。',
        },
        { name: 'params', type: '{ key, name, format? }[]', desc: '参数表：可选做轴的、切片的都在这里。' },
        {
          name: 'metrics',
          type: '{ key, name, format, goal, formatSpread? }[]',
          desc: '指标表：goal 决定最优格与色阶方向（max 越大越好、min 越小越好）。',
        },
        {
          name: 'axes / onAxesChange',
          type: '[xKey, yKey]',
          desc: '两根轴的参数；选到另一根轴在用的参数时两轴对调。',
        },
        { name: 'metric / onMetricChange', type: 'string', desc: '当前目标值的 key。' },
        {
          name: 'slice / onSliceChange',
          type: 'Record<string, number>',
          desc: '其余参数固定在哪；不给各取第一个取值。',
        },
        { name: 'radius', type: 'number', default: '1', desc: '邻域半径（格）：1 即八邻。' },
        {
          name: 'spikeBelow',
          type: 'number',
          desc: '保留率低于它标「孤峰」；不给就不判，只显示数（阈值是策略判断，件里不写死）。',
        },
        {
          name: 'formatRatio / labels',
          type: 'function / ParamSurfaceLabels',
          desc: '保留率的写法；轴名、读数区各项、空态的文字。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在格子区的位置上；色条换成共用色标图例，跨 0 时写 −上限 · 0 · +上限（跟着色一致），越小越好的指标两端对调；只有一格时只写一个数；列多于 12 时横轴隔列写。',
    '默认：前两个参数为轴，第一个指标为色；最优格琥珀环，它的邻格细琥珀框。',
    '悬停、聚焦或点一格（再点取消）：读数区列这格全部参数与指标；没选时读数区看最优格。',
    '右下「最优格的邻域」：邻格数、邻域均值、邻域方差、保留率；保留率低于 spikeBelow 标「孤峰」。',
    '格子多于 14 列时只留颜色不写字；没有结果的格是空心框。',
  ],
  donts: [
    '不要只看最优值：旁边的邻域稳定度才说明它是平台还是孤峰。',
    '不要在件里写死孤峰阈值：由调用方按策略定。',
    '不要在这里跑优化：件只画结果。',
  ],
  composition:
    'ParamSurfaceHeatmap\n  头（横轴 · 纵轴 · 目标值开关 · 各切片下拉）\n  网格 role=grid（行头 · 格 role=gridcell · 横轴刻度）· 色条\n  读数区（这一格全部参数与指标）· 最优格的邻域\n  来源行',
  keys: [
    ['Tab', '进图，停在一格上'],
    ['方向键', '走格（到头不绕回）'],
    ['Home / End', '到行首 / 行尾'],
    ['Enter / 空格', '钉住或取消当前格'],
    ['Esc', '取消钉住'],
  ],
  guidance: {
    aliases: ['Optimization heatmap', 'Parameter surface', '2D parameter sweep', 'Strategy optimization report'],
    use: ['看两个参数下目标值的形状：平台还是孤峰。', '参数多于两个时选两轴、固定其余。'],
    avoid: ['点不在规则网格上、或没有邻接关系用 param-scatter。', '格子超过几百个先聚合再画。'],
    a11y: [
      '网格是 role=grid，每格读屏名写两个参数、目标值与「最优」。',
      '方向键走格，Enter 钉住；最优格琥珀环加「最优」字，孤峰有文字标记。',
      '读数区列出该格全部指标，不只靠颜色。',
    ],
  },
} satisfies DocPage
