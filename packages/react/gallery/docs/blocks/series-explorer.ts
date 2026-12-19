// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 920,
  id: 'series-explorer',
  group: 'blocks',
  cardHeight: 1100,
  title: 'SeriesExplorer 序列探索',
  summary:
    '盈亏探索积木：一排 KPI 瓦片（SparkTile），点一张展开成下面的图面板；面板顶上是指标页签、区间切换、对比上一期、右上三件，图是该指标的序列（柱或线），下面是刷选条；顶行可以对账（期初到期末、差额、灯加词），页脚来源行。交互参照 Arc 的 Metric explorer，样子与内容照设计稿 IntradayPnL、PnLLedger、EquityCurve 三张卡。',
  exports: ['SeriesExplorer'],
  props: [
    {
      part: 'SeriesExplorer',
      note: '序列、区间、指标、明细表的列都由调用方传，包里没有文案。点按时间从旧到新，at 是毫秒时间戳（UTC）；区间是最近 N 个日历月。',
      rows: [
        {
          name: 'regimes.backdrop',
          type: 'boolean',
          desc: '#433：同一份段满高铺在线后面当背景色带（12% 不透明，不接指针），时间轴下的带与图例照旧；情绪档位用 levelSegments(分数, 时间) 与 sentimentLevelStates(档名) 生成。',
        },
        {
          name: 'loading / error / emptyText / emptyDescription',
          type: 'ChartStatusProps',
          desc: '三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。',
        },
        {
          name: 'gaps',
          type: "'break' | 'connect' | { maxGap }",
          default: "'break'",
          desc: '线的缺值（values 里没有这个键）怎么画。',
        },
        { name: 'linkGroup', type: 'string | null', desc: '联动组：同组的图共用十字线时刻（points 的 at）。' },
        {
          name: 'annotations',
          type: 'Omit<AnnotationTrackProps, "domain">',
          desc: '横轴下的标注轨道，domain 按窗口自动给。',
        },
        {
          name: 'kpis[].thresholds',
          type: 'ChartThresholdSpec[]',
          desc: '参考线、目标区间（不撑纵轴；limit 才撑）。',
        },
        {
          name: 'points',
          type: '{ at, values, closed? }[]',
          desc: '每个点一个时间戳与各序列的值（指标用到的、不画的值——权益、出入金——也放在这里）。closed 是休市：图上画灰色竖带，时间轴不压缩。',
        },
        {
          name: 'series',
          type: '{ key, label, kind: "bar" | "line", color?, cost? }[]',
          desc: 'bar 柱；line 折线（2px，不填面，不用涨跌色）。颜色按在完整列表里的次序取 series-1..7，筛选不重新上色；cost 是成本类（费税），柱用 ink-100 不着色。',
        },
        {
          name: 'kpis',
          type: '{ key, label, series, reduce, format, lowerIsBetter?, limit? }[]',
          desc: '每个指标一张瓦片、一个页签。limit 是限额线：图上红虚线、瓦片上琥珀虚线；lowerIsBetter 用灰色迷你线。',
        },
        {
          name: 'ranges / defaultRange',
          type: '{ key, label, months: number | null }[]',
          desc: '区间按钮；months 是最近几个日历月，null 是全部；默认选最后一个。',
        },
        {
          name: 'reconcile',
          type: '{ net, equity, cashflow?, openingEquity, format }',
          desc: '对账：期末 − 期初 应等于 Σ净盈亏 + 出入金；对得上亮 ok 灯，否则 warn 灯并写差额。三个键指向 points 里的序列。',
        },
        {
          name: 'columns / labels',
          type: 'object',
          desc: '明细表的列（表格视图里）；所有说明文字（读屏名、开关字、来源行、对账的词、右上三件的名字、刷选条手柄名）。',
        },
        {
          name: 'formatAt / formatValue / formatChange',
          type: 'functions',
          desc: '时间（ISO 次序）、图上的数、相对上一期的变化各写成什么。',
        },
        {
          name: 'onExport / onFullscreen / defaultMetric',
          type: 'callbacks / string | null',
          desc: '导出与全屏回调不给就不画按钮；初始展开哪个指标，null 是收起。',
        },
        { name: 'chartHeight', type: 'number', default: '220', desc: '图高（px）。' },
        {
          name: 'regimes',
          type: 'Omit<RegimeStripProps, "scale">',
          desc: '市场状态带：画在时间轴下，跟序列共用横轴与十字线，悬停框多一行当前所处的状态。段是左闭右开 [from, to)，单位同 points 的 at；不给就没有这一块。十字线按 14px 的带画，所以不要传 title（它会把带挤下去一行）。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#291）三种状态：加载、空（给了 emptyText）、出错时只留一块同高的图框，网格照画，瓦片、页签、刷选条要靠数据算，不画；不给 emptyText 时没点照旧写 labels.empty。',
    '缺数据：points 里某点的 values 没有这个键就是没数，线按 gaps 断开或连上、孤点补圆点，柱那一格空着。kpis[].thresholds 是参考线或目标区间（不撑纵轴），跟 limit（限额，纵轴包进来）是两回事。annotations 挂在横轴下、状态带上面，首末各外扩半格对齐柱心。',
    'linkGroup：同组的图共用十字线时刻（points 的 at），联动的一方画线并在左上角写那一刻的值。横轴字按图宽每 130px 一个（2 到 5 个）。一次只看一个指标，不设图例与提示框模式；图定高（chartHeight），变矮三档不适用。',
    '默认：展开第一个指标，最后一个区间，对比关。',
    '点瓦片：展开那个指标的面板；再点同一张收起；Esc 先清扫读点、再收起。',
    '切指标或区间：线平滑变形（Chromium），页签高亮滑过去。',
    '拖刷选条：窗口改了，区间按钮都不亮；点区间按钮回到那个区间。',
    '对比上一期：窗口前面够长才可开，画同一序列的上一期（灰色虚线，按下标对齐）；不够长开关禁用。',
    '对账对不上：灯转琥珀，差额写在后面。',
    '表格视图：右上角第一个按钮切到明细表（键盘可达）。',
    '给了 regimes：图和时间轴下多一条状态带与图例，状态段与图里的一格一点对齐；悬停某点时带上也有十字线，悬停框多一行当前状态。',
  ],
  donts: [
    '不要在包里算盈亏：已实现、手续费、净值都由调用方在 points 里给好。',
    '不要给线填面或用涨跌色：涨跌色只上数字（明细表的盈亏列、瓦片的变化行）。',
    '不要给费税着色：成本不是亏损，柱用 ink-100。',
    '不要用它画不按时间排的数据：点必须按时间从旧到新。',
    '上一期没有或为 0 时变化写破折号，不要自己补一个百分比。',
  ],
  composition:
    'SeriesExplorer\n  对账顶行（LCD：期初 → 期末 · 差额 · 灯 + 词）\n  SparkTile × n\n  面板（页签 · 区间 · 对比 · ChartActions）\n    图（div[role=slider]：svg 柱或线 · 休市带 · 限额线 · 末点 · LCD tooltip）或 表格视图\n    BrushStrip\n  来源行',
  keys: [
    ['← →', '页签上：切指标；图上：扫读前后一点（没选中时先落到最新一点）'],
    ['Shift + ← →', '图上一次三点'],
    ['Home / End', '页签：第一个 / 最后一个指标；图：第一点 / 最后一点'],
    ['Esc', '先清扫读点，再收起面板'],
    ['Enter / Space', '瓦片：展开或收起'],
  ],
  guidance: {
    aliases: ['Time series explorer', 'Metric explorer', 'Chart with range selector', 'Performance chart'],
    use: [
      '一组指标各有一条时间序列，点开一个看细节。',
      '要在同一窗口里切区间、对比上一期、对账。',
      '标题下的元信息行（名 · RUN 编号 · 区间 · 币种）用点阵字 --font-dot（Doto + 方舟像素子集），像仪器铭牌；读数、事件、标注用 --font-num（2026-11-18）。',
    ],
    avoid: ['只看一条线，用 equity-curve。', '要在时间窗上画选区，用 brush-chart。'],
    a11y: [
      '图上是 role=slider，aria-valuetext 念「日期 值」，读屏名取自 labels.chart。',
      '指标瓦片是按钮，展开状态用 aria-expanded。',
      '明细表是 role=region 且可聚焦，读屏名取自 labels.table；表是整页表的一套数（.k-table-comfortable：行 40、表头 48、正文 14px，#92），可视高 328（表头加 7 行）。',
      '右上角第一个按钮切到明细表，图里的数在表里都有。',
    ],
  },
} satisfies DocPage
