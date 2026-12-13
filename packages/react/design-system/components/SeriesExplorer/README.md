# SeriesExplorer

盈亏探索积木：一排 KPI 瓦片（SparkTile），点一张展开成下面的图面板；面板顶上是指标页签、区间切换、对比上一期、右上三件，图是该指标的序列（柱或线），下面是刷选条；顶行可以对账（期初到期末、差额、灯加词），页脚来源行。交互参照 Arc 的 Metric explorer，样子与内容照设计稿 IntradayPnL、PnLLedger、EquityCurve 三张卡。

## Provide

`*` marks a required prop.

### SeriesExplorer

序列、区间、指标、明细表的列都由调用方传，包里没有文案。点按时间从旧到新，at 是毫秒时间戳（UTC）；区间是最近 N 个日历月。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `regimes.backdrop` | `boolean` | — | #433：同一份段满高铺在线后面当背景色带（12% 不透明，不接指针），时间轴下的带与图例照旧；情绪档位用 levelSegments(分数, 时间) 与 sentimentLevelStates(档名) 生成。 |
| `loading / error / emptyText / emptyDescription` | `ChartStatusProps` | — | 三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。 |
| `gaps` | `'break' \| 'connect' \| { maxGap }` | `'break'` | 线的缺值（values 里没有这个键）怎么画。 |
| `linkGroup` | `string \| null` | — | 联动组：同组的图共用十字线时刻（points 的 at）。 |
| `annotations` | `Omit<AnnotationTrackProps, "domain">` | — | 横轴下的标注轨道，domain 按窗口自动给。 |
| `kpis[].thresholds` | `ChartThresholdSpec[]` | — | 参考线、目标区间（不撑纵轴；limit 才撑）。 |
| `points` | `{ at, values, closed? }[]` | — | 每个点一个时间戳与各序列的值（指标用到的、不画的值——权益、出入金——也放在这里）。closed 是休市：图上画灰色竖带，时间轴不压缩。 |
| `series` | `{ key, label, kind: "bar" \| "line", color?, cost? }[]` | — | bar 柱；line 折线（2px，不填面，不用涨跌色）。颜色按在完整列表里的次序取 series-1..7，筛选不重新上色；cost 是成本类（费税），柱用 ink-100 不着色。 |
| `kpis` | `{ key, label, series, reduce, format, lowerIsBetter?, limit? }[]` | — | 每个指标一张瓦片、一个页签。limit 是限额线：图上红虚线、瓦片上琥珀虚线；lowerIsBetter 用灰色迷你线。 |
| `ranges / defaultRange` | `{ key, label, months: number \| null }[]` | — | 区间按钮；months 是最近几个日历月，null 是全部；默认选最后一个。 |
| `reconcile` | `{ net, equity, cashflow?, openingEquity, format }` | — | 对账：期末 − 期初 应等于 Σ净盈亏 + 出入金；对得上亮 ok 灯，否则 warn 灯并写差额。三个键指向 points 里的序列。 |
| `columns / labels` | `object` | — | 明细表的列（表格视图里）；所有说明文字（读屏名、开关字、来源行、对账的词、右上三件的名字、刷选条手柄名）。 |
| `formatAt / formatValue / formatChange` | `functions` | — | 时间（ISO 次序）、图上的数、相对上一期的变化各写成什么。 |
| `onExport / onFullscreen / defaultMetric` | `callbacks / string \| null` | — | 导出与全屏回调不给就不画按钮；初始展开哪个指标，null 是收起。 |
| `chartHeight` | `number` | `220` | 图高（px）。 |
| `regimes` | `Omit<RegimeStripProps, "scale">` | — | 市场状态带：画在时间轴下，跟序列共用横轴与十字线，悬停框多一行当前所处的状态。段是左闭右开 [from, to)，单位同 points 的 at；不给就没有这一块。十字线按 14px 的带画，所以不要传 title（它会把带挤下去一行）。 |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SeriesExplorer, type SeriesPoint } from '@katana-ui/react/blocks'

export function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 随机游走：从 start 起 count 个点，每步 ±step 内。 */

export function walk(seed: number, count: number, start = 100, step = 2): number[] {
  const next = seeded(seed)
  const out = [start]
  for (let i = 1; i < count; i++) out.push(+(out[i - 1]! + (next() - 0.5) * 2 * step).toFixed(2))
  return out
}

const SX_MONTHS = 24

const SX_OPENING = 50_000

const sxPoints = (deposit: number): SeriesPoint[] => {
  let equity = SX_OPENING
  return Array.from({ length: SX_MONTHS }, (_, m) => {
    const closed = m === 9
    const realized = closed ? 0 : Math.round(2400 * Math.sin(m / 2.5) + 400 + 60 * m)
    const fee = closed ? 0 : -(120 + 10 * (m % 5))
    const funding = closed ? 0 : m % 3 === 0 ? -60 : 45
    const net = realized + fee + funding
    equity += net + (m === 18 ? deposit : 0)
    return { at: Date.UTC(2025, m, 1), closed, values: { realized, fee, funding, net, equity } }
  })
}

export const SX_POINTS = sxPoints(0)

const SX_POINTS_UNRECORDED = sxPoints(500)

const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toLocaleString('en-US')}`

const monthText = (at: number) => new Date(at).toISOString().slice(0, 7)

export const SX_PROPS = {
  series: [
    { key: 'realized', label: '已实现', kind: 'bar' },
    { key: 'fee', label: '费税', kind: 'bar', cost: true },
    { key: 'funding', label: '资金费', kind: 'bar' },
    { key: 'net', label: '净盈亏', kind: 'line' },
  ],
  ranges: [
    { key: '3m', label: '3M', months: 3 },
    { key: '6m', label: '6M', months: 6 },
    { key: '12m', label: '12M', months: 12 },
    { key: 'all', label: '全部', months: null },
  ],
  kpis: [
    { key: 'net', label: '净盈亏', series: 'net', reduce: 'sum', format: signed, limit: -1500 },
    { key: 'realized', label: '已实现', series: 'realized', reduce: 'sum', format: signed },
    { key: 'fee', label: '费税', series: 'fee', reduce: 'sum', format: signed, lowerIsBetter: true },
  ],
  columns: [
    {
      key: 'realized',
      label: '已实现',
      text: (p: SeriesPoint) => signed(p.values.realized!),
      tone: (p: SeriesPoint) => p.values.realized ?? null,
    },
    { key: 'fee', label: '费税', text: (p: SeriesPoint) => signed(p.values.fee!) },
    {
      key: 'funding',
      label: '资金费',
      text: (p: SeriesPoint) => signed(p.values.funding!),
      tone: (p: SeriesPoint) => p.values.funding ?? null,
    },
    {
      key: 'net',
      label: '净盈亏',
      text: (p: SeriesPoint) => signed(p.values.net!),
      tone: (p: SeriesPoint) => p.values.net ?? null,
    },
  ],
  labels: {
    chart: 'P&L EXPLORER',
    ranges: '区间',
    metrics: '指标',
    compare: '对比上一期',
    previous: '上一期',
    table: '示例盈亏明细',
    time: '月份',
    empty: '没有数据',
    spark: (metric: string) => `${metric}走势（演示）`,
    limit: '月亏损限额',
    source: 'SOURCE / 演示数据（固定种子合成）· 2026-12 收盘',
    actions: { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
    brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
    reconcile: { open: '期初', close: '期末', diff: '差额', ok: '对账一致', warn: '对账有差', unit: 'CNY' },
  },
  meta: '盈亏探索（演示）· RUN 2C91 · 2025-01 → 2026-12 · CNY',
  events: [
    { at: Date.UTC(2025, 5, 1), label: '费率上调' },
    { at: Date.UTC(2026, 1, 1), label: '换仓' },
    { at: Date.UTC(2026, 7, 1), label: '限额调整' },
  ],
  formatAt: monthText,
  formatValue: (v: number) => v.toLocaleString('en-US'),
  formatChange: (r: number) => `${r > 0 ? '+' : ''}${(r * 100).toFixed(1)}%`,
  reconcile: {
    net: 'net',
    equity: 'equity',
    openingEquity: SX_OPENING,
    format: (v: number) => v.toLocaleString('en-US'),
  },
} as const

export function SeriesExplorerUsage() {
  return (
    <>
      <div className="gal-wide" data-gallery-explorer="ok" style={{ maxWidth: 760 }}>
        <SeriesExplorer {...SX_PROPS} points={SX_POINTS} onExport={() => {}} />
      </div>
      <div className="gal-wide" data-gallery-explorer="mismatch" style={{ maxWidth: 760 }}>
        <SeriesExplorer {...SX_PROPS} points={SX_POINTS_UNRECORDED} defaultMetric={null} />
      </div>
    </>
  )
}
```

## States

- 图表契约（#291）三种状态：加载、空（给了 emptyText）、出错时只留一块同高的图框，网格照画，瓦片、页签、刷选条要靠数据算，不画；不给 emptyText 时没点照旧写 labels.empty。
- 缺数据：points 里某点的 values 没有这个键就是没数，线按 gaps 断开或连上、孤点补圆点，柱那一格空着。kpis[].thresholds 是参考线或目标区间（不撑纵轴），跟 limit（限额，纵轴包进来）是两回事。annotations 挂在横轴下、状态带上面，首末各外扩半格对齐柱心。
- linkGroup：同组的图共用十字线时刻（points 的 at），联动的一方画线并在左上角写那一刻的值。横轴字按图宽每 130px 一个（2 到 5 个）。一次只看一个指标，不设图例与提示框模式；图定高（chartHeight），变矮三档不适用。
- 默认：展开第一个指标，最后一个区间，对比关。
- 点瓦片：展开那个指标的面板；再点同一张收起；Esc 先清扫读点、再收起。
- 切指标或区间：线平滑变形（Chromium），页签高亮滑过去。
- 拖刷选条：窗口改了，区间按钮都不亮；点区间按钮回到那个区间。
- 对比上一期：窗口前面够长才可开，画同一序列的上一期（灰色虚线，按下标对齐）；不够长开关禁用。
- 对账对不上：灯转琥珀，差额写在后面。
- 表格视图：右上角第一个按钮切到明细表（键盘可达）。
- 给了 regimes：图和时间轴下多一条状态带与图例，状态段与图里的一格一点对齐；悬停某点时带上也有十字线，悬停框多一行当前状态。

## Don't

- 不要在包里算盈亏：已实现、手续费、净值都由调用方在 points 里给好。
- 不要给线填面或用涨跌色：涨跌色只上数字（明细表的盈亏列、瓦片的变化行）。
- 不要给费税着色：成本不是亏损，柱用 ink-100。
- 不要用它画不按时间排的数据：点必须按时间从旧到新。
- 上一期没有或为 0 时变化写破折号，不要自己补一个百分比。

## Composition

```
SeriesExplorer
  对账顶行（LCD：期初 → 期末 · 差额 · 灯 + 词）
  SparkTile × n
  面板（页签 · 区间 · 对比 · ChartActions）
    图（div[role=slider]：svg 柱或线 · 休市带 · 限额线 · 末点 · LCD tooltip）或 表格视图
    BrushStrip
  来源行
```

## Keyboard

- `← →`：页签上：切指标；图上：扫读前后一点（没选中时先落到最新一点）
- `Shift + ← →`：图上一次三点
- `Home / End`：页签：第一个 / 最后一个指标；图：第一点 / 最后一点
- `Esc`：先清扫读点，再收起面板
- `Enter / Space`：瓦片：展开或收起
