// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1840,
  id: 'param-scatter',
  group: 'quant',
  cardHeight: 800,
  title: 'ParamScatter 参数优化散点图',
  summary:
    '参数扫描的结果图：两个参数为横纵轴，一个点是一组参数，颜色是目标值（夏普、净利润……），点选看这组参数的读数，最优点加琥珀环并有「跳到最优」。颜色：目标值跨过 0 用涨跌发散阶（中灰为中点，负跌色、正涨色），否则用暗灰到亮灰的单色阶，都不用橙与蓝。没有结果的点（如约束不成立）画空心灰点。TradingView 没有这张图，照通用的参数扫描做法；数据是固定种子合成的演示数据。',
  exports: ['ParamScatter', 'valueRange', 'resolveRamp', 'rampPosition', 'rampColor', 'bestIndex', 'moveParam'],
  props: [
    {
      part: 'ParamScatter',
      note: '文字全由 props 传。每个点是 role=button 的圆，读屏名是整句（两个参数、目标值，最优再加一句）；图右上有表格视图、导出、全屏三件（表格视图总有）。',
      rows: [
        { name: 'emptyText / height', type: "string · 'fill'", desc: '空状态的标题；填满外框、变矮分三档。' },
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'points',
          type: 'ParamPoint[]',
          desc: '{ id, x, y, value }；value 是目标值，没跑出结果传 null。',
        },
        { name: 'label', type: 'string', desc: '整张图的读屏名。' },
        { name: 'axes', type: '{ x: string; y: string }', desc: '两个参数的名字。' },
        { name: 'valueName', type: 'string', desc: '目标值叫什么（色条、读数）。' },
        {
          name: 'formatX / formatY / formatValue',
          type: '(value: number) => string',
          default: 'String',
          desc: '刻度与读数怎么写。',
        },
        {
          name: 'goal',
          type: "'max' | 'min'",
          default: 'max',
          desc: '目标值越大越好还是越小越好，决定哪个点是最优。',
        },
        {
          name: 'ramp',
          type: "'auto' | 'sequential' | 'diverging'",
          default: 'auto',
          desc: '色阶；auto 在目标值跨过 0 时用发散阶。',
        },
        {
          name: 'bestLabel / jumpLabel / noValue / idle',
          type: 'string | ReactNode',
          desc: '「最优」「跳到最优」「没有结果」与没选点时读数区的字。',
        },
        { name: 'selected / onSelect', type: 'string | null', desc: '选中点的 id；不给 selected 用内部状态。' },
        { name: 'extra', type: '(point) => ReactNode', desc: '选中后读数里多加什么（这组参数的其他指标）。' },
        {
          name: 'actionLabels / tableLabel / tableHead / source / onExport / onFullscreen',
          type: 'ChartViewProps',
          desc: '同其他图：三个图工具的名字、表格视图的读屏名与表头、来源一行、导出与全屏的回调。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（emptyText）盖在绘图区上；色条换成共用色标图例（两端与中点的数，发散时中点是 0）；悬停或聚焦一个点出 LcdTooltip；height="fill" 时分三档（< 160 不画色标、按钮与「跳到最优」，< 50 只画点）。',
    '点按目标值着色；最优点琥珀环，选中点白环加粗，悬停与聚焦描白边。',
    '点选后读数区写两个参数与目标值；选中的就是最优时再标「最优」。',
    '没有选点时读数区写 idle；没有有效的目标值时不画色条。',
  ],
  donts: [
    '不要只靠颜色分高低：读数区与表格视图里都有数。',
    '不要把它当时间序列用：连线与时间顺序用 ConnectedScatter。',
    '不要超过几千个点：每个点是一个 SVG 圆，更多的点请先在调用方聚合。',
  ],
  composition:
    'ParamScatter\n  图右上三件（表格视图 · 导出 · 全屏）\n  svg role=group\n    g（刻度线与轴名）\n    circle role=button × 点\n  色条（目标值名 · 最小值 · 渐变 · 最大值）\n  output（选中点的读数）\n  「跳到最优」按钮',
  keys: [
    ['Tab', '进图，停在一个点上'],
    ['方向键', '到该方向最近的点'],
    ['Home / End', '到最左 / 最右的点'],
    ['Enter / 空格', '选中当前点'],
    ['Esc', '取消选中'],
  ],
  guidance: {
    aliases: ['Parameter sweep', 'Optimization heatmap', 'Strategy Tester optimizer', 'Grid search plot'],
    use: ['回测参数扫描后找最优一组参数。', '看目标值在参数平面上是尖峰还是平台，判断是否过拟合。'],
    avoid: ['有时间顺序的轨迹用 connected-scatter。', '点超过几千个先聚合再画。'],
    a11y: [
      '图头有「表格视图」。',
      '点可聚焦，读数区写两个参数与目标值，不只靠颜色。',
      '最优点用琥珀环加「最优」字标出；无结果的点画空心灰点。',
    ],
  },
} satisfies DocPage
