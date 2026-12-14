// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1700,
  id: 'connected-scatter',
  group: 'quant',
  cardHeight: 1146,
  title: 'ConnectedScatter 连线散点图',
  summary:
    '每个点是一个时刻的 (x, y)，按时间顺序连成轨迹，看一个对象在两个量之间怎么走（如策略的波动 vs 收益按月的路径、风格漂移）。时间方向不单靠颜色：起点空心圈、终点强调色实心圈加箭头、中间的点按时间取 seq 色阶（越晚越亮）。多条轨迹各取 series 色板的一个色。功能参照 Arc Connected scatter，实现原创。',
  exports: ['ConnectedScatter', 'scatterLayout'],
  props: [
    {
      part: 'ConnectedScatter',
      note: '文字全由 props 传：每个点的整句在 point.label 里，轴名在 axes。图是一个 role=group，每条轨迹一个 role=group，每个点一个带整句名的 role=img。',
      rows: [
        {
          name: 'legend / legendPosition / defaultHidden',
          type: 'ChartLegendLabels · auto | right | bottom · string[]',
          desc: '给了 legend 用共用图例（不给照旧一排静态名字）；位置 auto 时容器 ≥ 560px 放右侧。',
        },
        { name: 'emptyText', type: 'string', desc: '空状态的标题（没有一条有点的轨迹）。' },
        { name: 'height', type: "'fill'", desc: '填满外框，按像素画、变矮分三档；不给照旧 16:9。' },
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'series',
          type: 'ScatterSeries[]',
          desc: '{ id, label, points: { x, y, label }[] }；点按时间从早到晚排。',
        },
        { name: 'label', type: 'string', desc: '整张图的读屏名。' },
        { name: 'axes', type: '{ x: string; y: string }', desc: '两根轴的名字。' },
        { name: 'formatX / formatY', type: '(value: number) => string', default: 'String', desc: '刻度怎么写。' },
        { name: 'xDomain / yDomain', type: '[number, number]', desc: '轴范围；不给取全体数据放宽 5%。' },
        { name: 'idle', type: 'ReactNode', desc: '没有悬停也没有聚焦时读数行写什么。' },
      ],
    },
    {
      part: 'scatterLayout(series, frame, options)',
      note: '点到像素的纯函数：返回刻度位置、每个点的像素坐标与终点箭头的三个顶点。',
      rows: [],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（emptyText）盖在绘图区上，轴与网格照画、不写刻度字；给了 legend 用共用图例（点一条隐去、Alt 加点或长按只看它、第 8 条起折进可点开的「其他」，颜色不变）；悬停或聚焦一个点出 LcdTooltip；height="fill" 时按像素画、分三档（< 160 不画图例与右上角按钮、轴名，< 50 只画点与线）。',
    '起点空心圈、中间小点、终点大实心圈加箭头；中间的点取 --k-heat-1 到 --k-heat-5（按时间分档），终点用强调色加辉光。',
    '悬停或聚焦一个点：该点描白边，别的轨迹变暗，读数行写这个点的整句。',
    '单点的轨迹只画一个点，没有连线与箭头。',
  ],
  donts: [
    '不要在没有时间顺序的数据上用它：连线表示先后。',
    '不要放太多条轨迹：第 8 条起都是 series-other 的灰（折进图例的「其他」），轨迹交叠时看不清。',
    '不要只靠颜色认哪条是哪条：图例与每个点的整句里都写了名字。',
  ],
  composition:
    'ConnectedScatter\n  svg role=group\n    g（刻度线与轴名）\n    g role=group（一条轨迹：折线 · 终点箭头 · 各点 circle role=img）\n  ul（图例）\n  output（读数行）',
  keys: [
    ['← / →', '沿时间在同一条轨迹的点上走，到头不绕回'],
    ['↑ / ↓', '去上一条 / 下一条轨迹的同一位置（不够长落在最后一个点）'],
    ['Home / End', '去这条轨迹的第一个 / 最后一个点'],
  ],
  guidance: {
    aliases: ['Connected scatterplot', 'Trajectory plot', 'Path plot', 'Style drift chart'],
    use: ['看策略的波动与收益按月的路径。', '风格漂移、因子暴露随时间的移动。'],
    avoid: ['两个量没有先后顺序用 param-scatter。', '只看一个量随时间的变化用折线。'],
    a11y: [
      '图头有「表格视图」。',
      '方向不靠颜色：起点空心圈，终点实心圈加箭头。',
      '每个点有整句读数，图例与读数里都有轨迹名。',
    ],
  },
} satisfies DocPage
