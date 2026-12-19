// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 830,
  id: 'equity-curve',
  group: 'quant',
  cardHeight: 460,
  title: 'EquityCurve 权益曲线',
  summary:
    '权益线加镜像回撤：上区 2px 权益线（series-1）、可选 1px 灰虚线基准，下区回撤面用点阵 / 斜线纹理，末点橙色旁标最终值；线性 / 对数纵轴、底下概览刷选条、表格视图。横轴按点的时刻摆。对设计稿的 EquityCurve 卡。',
  exports: ['EquityCurve'],
  props: [
    {
      part: 'EquityCurve',
      note: '包里不带语言：标题、图例、数值与时间的写法都由调用方传。外观读 CSS 变量，见 theme/chart-kit.css 开头。',
      rows: [
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约）；不给 emptyText 时没点照旧不画。',
        },
        {
          name: 'legend / legendPosition',
          type: 'ChartLegendLabels / auto | right | bottom',
          desc: '给了就用共用图例（可隐去基准、回撤）。',
        },
        {
          name: 'tooltipMode',
          type: "'shared' | 'nearest'",
          default: "'shared'",
          desc: 'nearest 只写权益与基准里离指针近的那条。',
        },
        {
          name: 'height',
          type: "number | 'fill'",
          default: '128',
          desc: '上区高度；fill 填满定高的外框并按三档让位。',
        },
        {
          name: 'annotations',
          type: 'Omit<AnnotationTrackProps, "domain">',
          desc: '事件轨道，放在回撤区与横轴之间；domain 按窗口自动给。',
        },
        {
          name: 'points',
          type: '{ time, equity, drawdown, title, equityText, drawdownText }[]',
          desc: '一点一笔；time 是毫秒时刻，横轴按它摆；文字已按币种位数格式化。',
        },
        { name: 'benchmark', type: '{ name, values }', desc: '与 points 一一对应的基准数值；不给就不画。' },
        { name: 'axis / formatTime', type: '(n) => string', desc: '纵轴刻度与基准读数、横轴默认刻度的写法。' },
        {
          name: 'xTicks',
          type: '(start, end) => { time, label }[]',
          desc: '宿主自己给整点 / 整日刻度（按显示时区）；不给就在窗口里均分 5 个。',
        },
        { name: 'labels', type: 'object', desc: '回撤、时刻列头、线性 / 对数、概览条三个手柄、右上三件的文字。' },
        {
          name: 'onValueChange',
          type: '(window) => void',
          desc: '拖概览条改窗口后回调，宿主可把别的表跟着筛。旧名 onWindowChange 留一个版本。',
        },
        { name: 'onExport / onFullscreen', type: '() => void', desc: '不给就不画那个按钮；表格视图总有。' },
      ],
    },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧什么都不画。外框尺寸三种状态都不变。',
    '图表契约（#288）：legend 给了文字就把头上的静态图例换成共用图例，可隐去基准与回撤（下区跟着收起），至少留一项；tooltipMode="nearest" 只在权益线与基准线里挑离指针近的那条，shared（默认）写权益、基准、回撤。',
    'height="fill" 时按外框高度三档：≥160 全画；50–160 不画图例、标注轨道、右上按钮、概览条与下区回撤；<50 只画权益线。纵轴刻度数随高度减少，横轴默认刻度按宽度每 130px 一个（2 到 5 个）。',
    '标注轨道（annotations）放在回撤区与横轴之间，轨名在左侧 56px 留白里；事件带 category 时按分类色 series-{i+1}（同「图上事件标记」），同一时刻不止一类时圆外一圈 series-other 细环。',
    '联动（linkGroup）：别的图在走时，这张在绘图区左上角写那一刻的权益、基准、回撤（一行，num-sm），不出浮窗。',
    '默认：全段，线性轴，末点标最终值。',
    '悬停或聚焦后 ←→：十字线与 LCD tooltip 写序号时刻、权益、基准、回撤。',
    '对数轴：权益与基准都大于 0 才能切；有 ≤ 0 的值时按钮禁用。',
    '没有回撤（一直创新高）：下区只留 0 线。',
  ],
  donts: ['不要把回撤画成实色面：用纹理。', '不要在线与面上用涨跌色：涨跌色只给文字。', '不要标除末点以外的数值。'],
  composition:
    'EquityCurve\n  头（标题 · 图例 · 线性/对数 · 表格视图/导出/全屏）\n  上区（网格 · 基准 · 权益线 · 末点 · 十字线与 LCD tooltip）\n  下区（镜像回撤纹理）\n  横轴 · 概览刷选条 · 来源行',
  keys: [
    ['← →', '在图上扫读一点（Shift 三点）'],
    ['Home / End', '扫读到头 / 尾'],
    ['Esc', '清除扫读点'],
  ],
  guidance: {
    aliases: ['Equity Curve', 'Cumulative P&L', 'Strategy Report', 'Drawdown chart'],
    use: [
      '回测结束后看权益线、基准与回撤。',
      '实盘监控账户权益与最大回撤。',
      '新点追加时权益线与基准线平滑延伸、末点闪一圈光晕；窗口停在最新点时跟着走，拖到别处就不动。',
    ],
    avoid: ['要看分层累计收益用 quantile-layers。', '多策略同图对比用 series-explorer。'],
    a11y: [
      '图头有「表格视图」，可切到逐点的表格读数。',
      '回撤用纹理区分，权益与基准线型不同，不靠颜色。',
      '概览窗口是 slider，有读屏名与 aria-valuenow。',
    ],
  },
} satisfies DocPage
