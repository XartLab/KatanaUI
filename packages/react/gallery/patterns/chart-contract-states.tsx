// SPDX-License-Identifier: MIT
// 模式：图表契约（A：状态、图例、提示框、变矮）。XartLab/KatanaUI#281（总票）、#282（模块 A），用户 2026-12-02 定：做成一份图表共用契约，底座做好后各图分批接上。
// 取舍参照 Dynatrace Strato 的图表规范（developer.dynatrace.com/design/data-visualizations/charts/TimeseriesChart，2026-12-02 读）：只取「每张图都该有的那一层」怎么定，
// 不取它的组件、样子和代码；样子照 dataviz.md。这一页是 A 的四项；阈值、标注轨道、缺数据、十字线联动是模块 B，落地后补在同一页。
import { useRef, useState } from 'react'
import { Button, ToggleGroup, ToggleGroupItem } from '../../src'
import {
  ChartLegend,
  ChartLegendLayout,
  type ChartLegendPosition,
} from '../../src/lib/chart/chart-kit/chart-legend.tsx'
import { LcdTooltip } from '../../src/lib/chart/chart-kit/lcd-tooltip.tsx'
import { assignSeries } from '../../src/lib/chart/chart-kit/series-colors.ts'
import { tooltipRows, type TooltipMode, type TooltipSeries } from '../../src/lib/chart/chart-kit/tooltip-rows.ts'
import {
  CHART_TIER_COMPACT_MIN,
  CHART_TIER_FULL_MIN,
  useChartTier,
} from '../../src/lib/chart/chart-kit/use-chart-tier.ts'
import { CHART_LOADING_DELAY_MS } from '../../src/lib/chart/chart-kit/chart-state.tsx'
import { LEGEND_MAX_ITEMS } from '../../src/lib/chart/chart-kit/chart-legend-model.ts'
import { extent, linePath, makePlot, pct, PLOT_W } from '../../src/lib/chart/series-geometry.ts'
import { KpiChart, SeasonalChart } from '../../src/quant'
import { worstSeasonalYears, worstSeriesName, worstSeriesValues } from '../chart-worst-case'
import type { Pattern } from './types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKS = Array.from({ length: 26 }, (_, i) => `W${i + 1}`)
const KPI_SERIES = [
  { key: 'eq', label: '权益', values: worstSeriesValues(1, 26, 3)[0]! },
  { key: 'bm', label: '基准', values: worstSeriesValues(1, 26, 5)[0]! },
]
const SEASONAL_LABELS = {
  chart: '季节性图',
  legend: '年份',
  months: MONTHS,
  empty: '没有数据',
  other: (count: number) => `其他（${count}）`,
  hint: 'Alt 加点只看这一年',
}

const Cap = ({ children }: { children: string }) => <span className="gal-cap">{children}</span>

/** 三种状态：切换，或模拟一次请求（150ms 回来不出加载标记，800ms 回来才出）。 */
function StatesDemo() {
  const [phase, setPhase] = useState<'data' | 'loading' | 'empty' | 'error'>('data')
  const [retries, setRetries] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const simulate = (ms: number) => {
    clearTimeout(timer.current)
    setPhase('loading')
    timer.current = setTimeout(() => setPhase('data'), ms)
  }
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>状态</Cap>
        <ToggleGroup
          size="sm"
          aria-label="图的状态"
          value={phase}
          onValueChange={(value) => {
            if (!value) return
            clearTimeout(timer.current)
            setPhase(value as typeof phase)
          }}
        >
          <ToggleGroupItem value="data">有数据</ToggleGroupItem>
          <ToggleGroupItem value="loading">加载</ToggleGroupItem>
          <ToggleGroupItem value="empty">空</ToggleGroupItem>
          <ToggleGroupItem value="error">出错</ToggleGroupItem>
        </ToggleGroup>
        <Button size="sm" onClick={() => simulate(150)}>
          模拟 150ms 返回
        </Button>
        <Button size="sm" onClick={() => simulate(800)}>
          模拟 800ms 返回
        </Button>
      </div>
      <p className="gal-note">
        演示数据。150ms 回来：加载标记一次都不出现；800ms 回来：{CHART_LOADING_DELAY_MS}ms 时出现，数据到了再留够
        500ms。 重试已点 {retries} 次。
      </p>
      <div style={{ maxWidth: 520 }}>
        <KpiChart
          title="权益与基准（示例）"
          label="示例：三种状态"
          value="1.18M"
          delta={0.031}
          labels={WEEKS}
          series={phase === 'empty' ? [] : KPI_SERIES}
          loading={phase === 'loading'}
          loadingText="加载中"
          emptyText="还没有回测结果"
          emptyDescription="跑一次回测，这里会出现权益曲线"
          error={
            phase === 'error'
              ? {
                  title: '加载失败',
                  description: '行情服务没有回应',
                  detail: 'GET /api/equity 502 Bad Gateway',
                  retryLabel: '重试',
                  onRetry: () => {
                    setRetries((n) => n + 1)
                    simulate(400)
                  },
                }
              : undefined
          }
        />
      </div>
    </div>
  )
}

const LEGEND_LABELS = { group: '序列', other: (count: number) => `其他（${count}）`, hint: 'Alt 加点只看这一项' }

/** 图例：年份开关（季节性图）、位置与容器宽度、最坏情况（20 条、每条 40 个字）。 */
function LegendDemo() {
  const [position, setPosition] = useState<ChartLegendPosition>('auto')
  const [width, setWidth] = useState(640)
  const [hidden, setHidden] = useState<string[]>([])
  const years = worstSeasonalYears(10)
  const names = Array.from({ length: 20 }, (_, i) => worstSeriesName(i))
  const colors = assignSeries(names)
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>位置</Cap>
        <ToggleGroup
          size="sm"
          aria-label="图例位置"
          value={position}
          onValueChange={(value) => value && setPosition(value as ChartLegendPosition)}
        >
          <ToggleGroupItem value="auto">auto</ToggleGroupItem>
          <ToggleGroupItem value="right">right</ToggleGroupItem>
          <ToggleGroupItem value="bottom">bottom</ToggleGroupItem>
        </ToggleGroup>
        <Cap>容器宽</Cap>
        <ToggleGroup
          size="sm"
          aria-label="容器宽度"
          value={String(width)}
          onValueChange={(value) => value && setWidth(Number(value))}
        >
          <ToggleGroupItem value="360">360</ToggleGroupItem>
          <ToggleGroupItem value="640">640</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p className="gal-note">
        演示数据：十年的季节性走势。点一年隐去或显出；Alt 加点只看这一年（再 Alt 加点全部回来）；别的年份的颜色不变；第
        8 年起折进「其他」。
      </p>
      <div style={{ width, maxWidth: '100%' }} data-testid="legend-seasonal">
        <SeasonalChart years={years} labels={SEASONAL_LABELS} legendPosition={position} height={180} />
      </div>
      <p className="gal-note">最坏情况：20 条序列、每条名字 40 个字。</p>
      <div style={{ width, maxWidth: '100%' }} data-testid="legend-worst">
        <ChartLegendLayout
          position={position}
          legend={
            <ChartLegend
              items={names.map((name) => ({ key: name, label: name, color: colors[name]! }))}
              hidden={hidden}
              onHiddenChange={setHidden}
              labels={LEGEND_LABELS}
            />
          }
        >
          <div
            style={{
              height: 120,
              border: '1px dashed var(--k-separable-tertiary-borderColor)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--k-content-secondary-foreground)',
            }}
          >
            绘图区
          </div>
        </ChartLegendLayout>
      </div>
    </div>
  )
}

const TIP_SERIES: TooltipSeries[] = [
  { key: 'a', label: '双均线', values: worstSeriesValues(1, 24, 21)[0]!, swatch: 'var(--series-1)' },
  { key: 'b', label: '突破', values: worstSeriesValues(1, 24, 22)[0]!, swatch: 'var(--series-2)' },
  { key: 'c', label: '均值回归', values: worstSeriesValues(1, 24, 23)[0]!, swatch: 'var(--series-3)' },
]
const TIP_HEIGHT = 150

/** 提示框的两种模式：在图上移动指针，切换 nearest 与 shared。 */
function TooltipDemo() {
  const [mode, setMode] = useState<TooltipMode>('nearest')
  const [at, setAt] = useState<{ index: number; y: number } | null>(null)
  const all = TIP_SERIES.flatMap((line) => line.values)
  const plot = makePlot(24, extent(all.filter((v): v is number => typeof v === 'number')), { height: TIP_HEIGHT })
  const rows = at
    ? tooltipRows(mode, TIP_SERIES, at.index, at.y, { format: (v) => v.toFixed(2), yOf: (_line, v) => plot.yAt(v) })
    : []
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>模式</Cap>
        <ToggleGroup
          size="sm"
          aria-label="提示框模式"
          value={mode}
          onValueChange={(value) => value && setMode(value as TooltipMode)}
        >
          <ToggleGroupItem value="nearest">nearest</ToggleGroupItem>
          <ToggleGroupItem value="shared">shared</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <p className="gal-note">
        演示数据。在图上移动指针：nearest 只列离指针最近的一条，shared 列出同一时刻的三条，次序同图例。
      </p>
      <div
        data-testid="tooltip-demo"
        style={{ position: 'relative', maxWidth: 520, height: TIP_HEIGHT }}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const index = Math.round(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * 23)
          setAt({ index, y: event.clientY - box.top })
        }}
        onPointerLeave={() => setAt(null)}
      >
        <svg
          viewBox={`0 0 ${PLOT_W} ${TIP_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
        >
          {TIP_SERIES.map((line) => (
            <path
              key={line.key}
              d={linePath(
                line.values.map((v) => v ?? Number.NaN),
                plot,
              )}
              fill="none"
              stroke={line.swatch}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {at && (
          <>
            <span className="k-plot-cross" style={{ left: pct(plot.xAt(at.index)) }} />
            <LcdTooltip
              style={{ left: pct(plot.xAt(at.index)), top: 0 }}
              side={at.index > 12 ? 'left' : 'right'}
              title={`第 ${at.index + 1} 周`}
              rows={rows}
            />
          </>
        )}
      </div>
    </div>
  )
}

const HEIGHTS = [300, 160, 100, 50, 40] as const

/** 变矮：拖右下角，或点高度；看图例、轴、标题怎么让位。 */
function TierDemo() {
  const [height, setHeight] = useState<number>(300)
  const box = useRef<HTMLDivElement>(null)
  const tier = useChartTier(box)
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>外框高度</Cap>
        <ToggleGroup
          size="sm"
          aria-label="外框高度"
          value={String(height)}
          onValueChange={(value) => value && setHeight(Number(value))}
        >
          {HEIGHTS.map((h) => (
            <ToggleGroupItem key={h} value={String(h)}>
              {h}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="gal-note" data-testid="tier-readout">
          当前档：{tier}
        </span>
      </div>
      <p className="gal-note">
        演示数据。拖框的右下角也行。≥{CHART_TIER_FULL_MIN}：全画；{CHART_TIER_COMPACT_MIN}–{CHART_TIER_FULL_MIN}
        ：没有图例；&lt;
        {CHART_TIER_COMPACT_MIN}：只剩线。
      </p>
      <div
        ref={box}
        data-testid="tier-box"
        style={{
          width: 560,
          maxWidth: '100%',
          height,
          minHeight: 30,
          overflow: 'hidden',
          resize: 'vertical',
          border: '1px solid var(--k-separable-tertiary-borderColor)',
        }}
      >
        <SeasonalChart
          years={worstSeasonalYears(4, 2022)}
          labels={SEASONAL_LABELS}
          height="fill"
          legendPosition="bottom"
        />
      </div>
    </div>
  )
}

function Demo() {
  return (
    <div className="gal-stack" style={{ width: '100%', gap: 28 }}>
      <section className="gal-stack" style={{ width: '100%' }}>
        <h3>状态</h3>
        <StatesDemo />
      </section>
      <section className="gal-stack" style={{ width: '100%' }}>
        <h3>图例</h3>
        <LegendDemo />
      </section>
      <section className="gal-stack" style={{ width: '100%' }}>
        <h3>提示框</h3>
        <TooltipDemo />
      </section>
      <section className="gal-stack" style={{ width: '100%' }}>
        <h3>变矮</h3>
        <TierDemo />
      </section>
    </div>
  )
}

const pattern: Pattern = {
  id: 'chart-contract-states',
  title: '图表契约：状态、图例、提示框、变矮',
  summary:
    '每张图都该有的那一层：加载、空、出错三种状态，一个共用图例，两种提示框模式，变矮时让位的三档。底座在 lib/chart/chart-kit，样子照数据可视化规则；各图分批接上。',
  Demo,
  use: [
    '新做或改一张图：先过这一页，状态、图例、提示框、变矮都用底座里的共用件，不再各写一份',
    '图会被放进可拖拽的面板、表格单元格、小多图：它们的高度不固定，要靠变矮三档保证放得下',
  ],
  avoid: [
    '图例要给分层这种序数（颜色是顺序色阶）：用色条，不用图例',
    '热力图、矩阵这类没有「一条序列」的图：不画序列图例，提示框只用逐格的 LcdTooltip（本页的 nearest / shared 对序列图）',
  ],
  parts: [
    { page: 'kpi-chart', role: '三种状态的示例：loading、empty、error 盖在绘图区上，外框尺寸不变' },
    { page: 'seasonal-chart', role: '共用图例与变矮三档的示例：height="fill" 时外框定高，图例、轴按档让位' },
    { page: 'lcd', role: '提示框的样子：仍是 LcdTooltip，本页只定行从哪来、次序怎么排' },
    {
      page: 'equity-curve',
      role: '接入 1（#288）：三种状态、共用图例、提示框两种模式、变矮三档都接了，最坏情况示例在它的页',
    },
    {
      page: 'depth-chart',
      role: '接入 3（#291）：三种状态与变矮三档（height="fill"），8 位小数的币价、一千档的最坏情况',
    },
    { page: 'small-multiples', role: '接入 3（#291）：状态盖在整个阵列上，名字中间截断，20 张 *ST 长名的最坏情况' },
  ],
  rules: [
    '三种状态都盖在绘图区上（absolute 铺满），不改图的外框尺寸，所以从有数据变成出错，页面不跳。',
    `加载：轴与网格照画，数据区不画假数据（loading 时不传序列线）；超过 ${CHART_LOADING_DELAY_MS}ms 才显示加载标记（lib/delayed-flag），数据更早到就从不出现，出现了至少留 500ms。`,
    '加载时给图的根设 aria-busy：标记 200ms 后才出，读屏不能等到那时才知道在加载。',
    '空：一行标题加一行说明，文字由调用方给（包里不带语言）；盖在照画的网格上，不画样本数据。',
    '出错：标题、说明、重试钮（要同时给 retryLabel 与 onRetry），可带原始错误（最多两行，悬停出全文，可选中复制）；出错盖住加载与空。',
    '图例是一个共用件（ChartLegend）：每项是带 aria-pressed 的按钮，Tab 可达，Enter 与空格切换；读屏名始终是全名。',
    '点一项显隐；Alt 加点（键盘上 Alt 加 Enter，Alt 加空格被系统窗口菜单占用所以不接）只看这一项，再 Alt 加点一次全部回来；序列要求至少留一条的图，在 onHiddenChange 里拒绝就行（季节性图至少留一年）。',
    '隐藏后其余序列不重新上色：颜色由调用方按完整列表用 assignSeries 分配，图例只收 color（照 dataviz.md §2）。',
    `超过 ${LEGEND_MAX_ITEMS} 条折进「其他」：前 7 条各占一项，其余合成一个按钮（色用 series-other，名字由 labels.other 给，悬停列出被折的名字）；不给 labels.other 就不折。`,
    '名字过长中间截断（头收缩带省略号，保留末尾 8 个字形），因为序列名常只在末尾（版本号、周期）不同；真被截断时悬停与聚焦出全文（lib/truncation-title 的判断）。中间截断是 Dynatrace 图例的默认做法。',
    '位置 auto：图例容器 ≥ 480px 放右侧、窄了移到下方，也可指定 right 或 bottom；右侧最多占 25% 宽（Dynatrace 的默认占比）、不少于 180px。480px 与 180px 没有出处，待定。纯 CSS 容器查询，拖宽拖窄不抖。',
    '提示框两种模式，样子仍是 LcdTooltip：nearest 只给离指针最近的一条（距离相等取次序在前的），shared 给同一时刻的全部序列；行的次序等于序列画的次序（Dynatrace TimeseriesChart：single 与 shared，次序同图）。',
    '被图例隐去的序列不进提示框，也不参与 nearest 的比较；这一时刻没有值的序列在 shared 里写「–」，在 nearest 里不参与。',
    `变矮按外框高度分三档：≥ ${CHART_TIER_FULL_MIN}px 全画；${CHART_TIER_COMPACT_MIN}–${CHART_TIER_FULL_MIN}px 不画标注轨道、图例、右上角按钮，轴照画；< ${CHART_TIER_COMPACT_MIN}px 只画数据（不画轴与网格）。`,
    `两个数取自 Dynatrace TimeseriesChart / XYChart 页（2026-12-02 读）：≥ 160 画图区、轴与标注，≥ 50 隐去标注，< 50 只画图区。那一页没写图例与右上角按钮，「跟标注轨道一起让位」是我们定的。`,
    '三档只对外框定高、图填满它的用法生效（height="fill"）；给了固定的绘图区高度，外框是图自己撑出来的，一律全画。',
    '量的是调用方定高的外框，不是绘图区（绘图区的高度随图例和轴出没而变，量它会自己改自己的档）；往矮走照阈值，往高走要多越过 4px，外框卡在阈值上也不来回翻。4px 没有出处，待定。',
    '纵轴刻度数随绘图区高度减少：< 90px 画 2 个，< 140px 画 3 个，否则 4 个，免得矮图的刻度字叠在一起；90 与 140 没有出处，待定。',
    '最坏情况都要放得下：20 条序列、每条名字 40 个字时图例只剩 8 个按钮且不撑破容器；全空、单个点时状态盖在网格上，外框不变（组件截图里有）。',
    '接入（#288，时间序列类十个件）：各图的状态 props 一样（loading、loadingText、emptyText、emptyDescription、error），谁盖着绘图区一样（出错 > 加载 > 没数据，lib/chart/chart-kit/chart-status）；没给 emptyText 的老调用没数据时照旧（不画或画空框），给了才盖空态。',
    '没有定高外框的图（山脊图、斜率图按宽度等比缩放）加载、空、出错时留一块 160px 高的框给盖层居中，上下各一条网格色细线。',
    '提示框模式的默认值不改老样子：本来列全部序列的图默认 shared（KpiChart、SeasonalChart、EquityCurve、QuantileLayers），地平线图本来只给指针那一行，默认 nearest；只有一条序列的图（水下回撤、刷选图）两种模式结果一样，不设。',
    '变矮三档在接入时按各图补齐让位的东西：右上按钮之外，概览刷选条、下区回撤（EquityCurve）、切换钮与读数格（VintageSeries）、层按钮与结论行（QuantileLayers）都跟图例一起在 < 160px 让位；纵轴刻度数只在 height="fill" 时随高度减少，固定高度的老调用刻度数不变。',
    '名字过长：SVG 里的名字（山脊图组名、斜率图两侧、分层图线尾）与地平线图行名也照图例做中间截断，保留末尾 8 个字、全名在 title；分层图线尾三个标签按 y 排开，末值相同时不叠字。',
    '接入 3（#291，blocks 里的十四个件）：不是「绘图区」的件也接同一套状态 props：瀑布、归因清单盖在树或清单上（约三到五行高的框），仪表盖在整行上，可用条、状态带盖在条上（一行的矮档），桑基图换成同宽高比的框；资金费率只盖历史小图，上面三个读数照常。',
    '盖层不一定按外框高度取档：小图（资金费率 56px）矮于 90px 就只写一行标题与行内重试钮（标题、说明加重试钮约 80px），90 是估的，待定。',
    '轴字留白按最长的刻度字加宽（#291，深度图、衍生品卡）：默认 56 / 48px，量上亿、8 位小数的币价放不下就加宽，不截字；横轴字按图宽放（深度图按最长价格字，盈亏探索每 130px 一个），2 到 5 个。',
    '柱很多时不留缝（#291）：衍生品卡超过 200 根、可用条超过 150 格时柱或格之间不留缝（上千根时每根不到一像素，留缝会出摩尔纹或撑出容器）。',
    '名字中间截断也用在小图阵列的标题（末尾留 4 个字）：同一阵列里的名字常只在末尾不同。链路瀑布的 span 名、归因清单的名字截断时悬停出全名。',
    '待定（用户来定）：480px、180px、4px 三个数，以及刻度数随高度的 90 / 140 两个分界；Alt 加点之外是否要给触屏一个「只看这一项」的入口；折叠项的「其他」要不要点开展开。',
  ],
  source: {
    label: 'Dynatrace Strato · TimeseriesChart（2026-12-02 读）',
    href: 'https://developer.dynatrace.com/design/data-visualizations/charts/TimeseriesChart/',
  },
}
export default pattern
