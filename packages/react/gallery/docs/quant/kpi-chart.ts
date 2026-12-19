// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1830,
  id: 'kpi-chart',
  group: 'quant',
  cardHeight: 380,
  title: 'KpiChart KPI 图',
  summary:
    '大号当前值、较上期的变化（涨跌色），下面几条线并看（权益、回撤、夏普）：图例、首中末三处横轴字、提示窗跟着指针或方向键走，写这一点每条线的真值。两种纵轴：shared 同一单位共用一根轴（有刻度）；normalized 各自按最低到最高压到同一高度（单位不同的线并看，不画刻度）。扫读用 useScrubber，比例尺用 series-geometry，提示窗是 LcdTooltip，不另写一套（#1917 的分工）。线 2px 不填面、不用涨跌色。没有数据时盖一块空态（emptyText）。图表契约（#282）：三种状态 loading / empty / error、外框变矮按档让位、提示窗的行来自 tooltip-rows。功能参照 affectUI 的 KPI Chart（affectui.com/components/kpi-chart，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；normalized 纵轴是我们加的。演示数据是固定种子合成的。',
  exports: ['KpiChart', 'axisIndexes', 'kpiRange', 'normalizeValues'],
  propParts: [
    {
      part: 'KpiChart',
      note: '图是 role=slider，aria-valuetext 写这一点每条线的值；index 可受控（几张图共用一个扫读点）。',
    },
    { part: 'axisIndexes', note: '纯函数：横轴写字的点（首、中、末）。' },
    { part: 'kpiRange', note: '纯函数：纵轴区间，normalized 固定 0..1。' },
    { part: 'normalizeValues', note: '纯函数：一条线压到 0..1，平线放中间，缺的点是 NaN。' },
  ],
  states: [
    '图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧盖 emptyText。外框尺寸三种状态都不变。',
    '提示框（#288）：tooltipMode="nearest" 只给离指针最近的那条（normalized 各按自己的纵轴比距离），shared（默认）给全部；缺数据按 gaps 画，被缺口隔开的单个点补圆点。',
    '纵轴单位（#288）：series.unit 第一种在左轴、第二种在右轴（右侧也留 56px，两根轴顶上各写单位），第三种起不画、开发时 console.warn 一次；都不写单位时不变。dataviz.md §1 写「不做双 Y 轴」，与契约表冲突，待用户定。',
    '联动（#288）：给 times（与点一一对应的毫秒）和 linkGroup；别的图在走时这张画线、圆点跟到那一刻，左上角写读数，不出浮窗。',
    '静止：标记点在 defaultIndex（不给是最后一点）。',
    '扫读：十字线加 LCD 提示窗；靠右半边时提示窗翻到左边。',
    'shared：有网格与纵轴刻度；normalized：没有刻度，左侧留白收窄。',
    '缺的点：线断开，提示窗写「–」。',
    '加载（loading）：网格照画、不画线，超过 200ms 才出加载标记，数据更早到就不闪；空与出错（error，带重试钮）盖在绘图区上，外框尺寸不变。没有数据：标题 emptyText 加一行 emptyDescription。',
    'height="fill"（外框定高）：< 160px 不画图例，< 50px 只画线与数据（不画头、轴）；legend 给了就换成共用图例（点隐去、Alt 加点只看一项、超过七条折进「其他」）。',
  ],
  donts: [
    '不要超过六条线：拆成小多图（SmallMultiples）。',
    '不要拿 normalized 比两条线谁高：高低只是各自的相对位置，看提示窗里的真值。',
    '不要画几百个点的长序列：用 BrushChart 或权益曲线（带刷选）。',
  ],
  composition:
    'KpiChart\n  头（标题 · 当前值 · 变化）\n  图例\n  slider（svg 网格与线 · 纵轴刻度 · 标记点 · 十字线 · LcdTooltip）\n  横轴（首中末）\n  页脚',
  keys: [
    ['← →', '上一点 / 下一点'],
    ['Shift + ← →', '一次三点'],
    ['Home / End', '第一点 / 最后一点'],
    ['Esc', '清掉扫读点'],
  ],
  guidance: {
    aliases: ['KPI Chart', 'Metric chart', 'Multi-line chart', '指标并看', '多线图'],
    use: [
      '一个大号读数加几条线并看：权益、回撤、夏普。',
      '单位相同的线用 shared；单位不同用 normalized，提示窗写真值。',
      '几张图共用一个扫读点时，上层持有 index 并传 onIndexChange。',
    ],
    avoid: ['几百个点的长序列用 BrushChart 或权益曲线。', '超过六条线拆成 SmallMultiples。'],
    a11y: [
      '图是 role=slider：←→ 走点，aria-valuetext 写这一点每条线的值。',
      '图例与刻度对读屏隐藏，信息都在 valuetext 与提示窗里。',
      '焦点离开图时清掉扫读点。',
    ],
  },
} satisfies DocPage
