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
  CHART_TICKS_2_BELOW,
  CHART_TICKS_3_BELOW,
  CHART_TIER_COMPACT_MIN,
  CHART_TIER_FULL_MIN,
  CHART_TIER_HYSTERESIS,
  useChartTier,
} from '../../src/lib/chart/chart-kit/use-chart-tier.ts'
import { STEP_LABELS_MIN_WIDTH } from '../../src/lib/chart/chart-kit/chart-scale-legend.tsx'
import { CHART_LOADING_DELAY_MS } from '../../src/lib/chart/chart-kit/chart-state.tsx'
import {
  LEGEND_LONG_PRESS_MS,
  LEGEND_MAX_ITEMS,
  LEGEND_RIGHT_MIN_PX,
  LEGEND_RIGHT_MIN_WIDTH,
} from '../../src/lib/chart/chart-kit/chart-legend-model.ts'
import { extent, linePath, makePlot, pct, PLOT_W } from '../../src/lib/chart/series-geometry.ts'
import { KpiChart, SeasonalChart } from '../../src/quant'
import { TIME_TICK_GAP_PX, TIME_TICK_LABEL_PX, TIME_TICK_PX } from '../../src/lib/chart/chart-kit/use-element-width.ts'
import { SLOPE_MIN_SPAN } from '../../src/quant/slope-model.ts'
import { underwater } from '../pages/chart-adopt-ts.tsx'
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
  hint: 'Alt 加点或长按只看这一年',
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

const LEGEND_LABELS = { group: '序列', other: (count: number) => `其他（${count}）`, hint: 'Alt 加点或长按只看这一项' }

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
        演示数据：十年的季节性走势。点一年隐去或显出；Alt
        加点（触屏上长按）只看这一年（再来一次全部回来）；别的年份的颜色不变；第 8
        年起折进「其他」，点「其他」展开逐年操作，再点收回。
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

/** 真实面板宽度：240 最小面板、360 侧栏、480、680 半屏、1280 整屏。#289 用它校图例切右侧的宽度与右侧最小宽。 */
const PANEL_WIDTHS = [240, 360, 480, 680, 1280] as const
/** 外框高度：刻度数的两个分界（90、140）落在哪。外框减去横轴一行（约 20px）就是绘图区。 */
const PANEL_HEIGHTS = [100, 130, 160, 200] as const

function PanelsDemo() {
  const years = worstSeasonalYears(10)
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <p className="gal-note">
        演示数据：十年的季节性走势，图例 auto，放进五种真实面板宽度里。图例在 {LEGEND_RIGHT_MIN_WIDTH}px
        起放右侧，右侧至少 {LEGEND_RIGHT_MIN_PX}px 宽。
      </p>
      <div style={{ display: 'grid', gap: 12, width: '100%', overflowX: 'auto' }} data-testid="panel-widths">
        {PANEL_WIDTHS.map((width) => (
          <div key={width} className="gal-stack" style={{ gap: 4 }}>
            <Cap>{`${width}px`}</Cap>
            <div
              style={{ width, flex: 'none', border: '1px solid var(--k-separable-tertiary-borderColor)' }}
              data-panel-width={width}
            >
              <SeasonalChart years={years} labels={SEASONAL_LABELS} height={160} />
            </div>
          </div>
        ))}
      </div>
      <p className="gal-note">
        横轴日期刻度（水下回撤，#294 校）：相邻刻度至少隔 {TIME_TICK_PX}px（一个日期字 {TIME_TICK_LABEL_PX}px × 1.5 加{' '}
        {TIME_TICK_GAP_PX}px 间隔），240 / 360 / 480 / 680 起各 2 / 3 / 4 / 5 个。
      </p>
      <div style={{ display: 'grid', gap: 12, width: '100%', overflowX: 'auto' }} data-testid="panel-xticks">
        {PANEL_WIDTHS.map((width) => (
          <div key={width} className="gal-stack" style={{ gap: 4 }}>
            <Cap>{`${width}px`}</Cap>
            <div style={{ width, flex: 'none', border: '1px solid var(--k-separable-tertiary-borderColor)' }}>
              {underwater({ height: 120 })}
            </div>
          </div>
        ))}
      </div>
      <p className="gal-note">外框高度与纵轴刻度数（360 宽、height=&quot;fill&quot;）：</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }} data-testid="panel-heights">
        {PANEL_HEIGHTS.map((height) => (
          <div key={height} className="gal-stack" style={{ gap: 4 }}>
            <Cap>{`${height}px`}</Cap>
            <div style={{ width: 360, height, border: '1px solid var(--k-separable-tertiary-borderColor)' }}>
              <KpiChart
                title="权益"
                label={`示例：外框 ${height}px`}
                labels={WEEKS}
                series={KPI_SERIES}
                emptyText="没有数据"
                height="fill"
              />
            </div>
          </div>
        ))}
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
        <h3>真实面板宽度与高度</h3>
        <PanelsDemo />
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
    '每张图都该有的那一层：加载、空、出错三种状态，一个共用图例与一个色标图例，两种提示框模式，变矮时让位的三档。底座在 lib/chart/chart-kit，样子照数据可视化规则；各图分批接上（接入 2 #289：散点、分布、热力、矩阵类）。',
  Demo,
  use: [
    '新做或改一张图：先过这一页，状态、图例、提示框、变矮都用底座里的共用件，不再各写一份',
    '图会被放进可拖拽的面板、表格单元格、小多图：它们的高度不固定，要靠变矮三档保证放得下',
  ],
  avoid: [
    '图例要给分层这种序数（颜色是顺序色阶）：用色标图例（ChartScaleLegend），不用序列图例',
    '热力图、矩阵这类没有「一条序列」的图：不画序列图例，用色标图例；提示框只用逐格的读数（本页的 nearest / shared 对序列图）',
  ],
  parts: [
    { page: 'kpi-chart', role: '三种状态的示例：loading、empty、error 盖在绘图区上，外框尺寸不变' },
    { page: 'seasonal-chart', role: '共用图例与变矮三档的示例：height="fill" 时外框定高，图例、轴按档让位' },
    { page: 'lcd', role: '提示框的样子：仍是 LcdTooltip，本页只定行从哪来、次序怎么排' },
    {
      page: 'connected-scatter',
      role: '散点接契约的示例：共用图例（「其他」点开）、逐点提示框、height="fill" 时按像素画的三档',
    },
    { page: 'market-heatmap', role: '色标图例的示例：七档、可点可预览、窄面板只留两端与中点的数' },
    { page: 'param-surface-heatmap', role: '连续色标的示例：跨 0 时 −上限 · 0 · +上限，单个格只写一个数' },
    {
      page: 'equity-curve',
      role: '接入 1（#288）：三种状态、共用图例、提示框两种模式、变矮三档都接了，最坏情况示例在它的页',
    },
    {
      page: 'sparkline',
      role: '接入 4（#294）：小图的三种状态（size="mini"）、缺数据三种画法、最坏情况（8 位小数、一万个点）',
    },
    { page: 'treemap', role: '接入 4（#294）：三种状态盖在格子区上，悬停出 LcdTooltip' },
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
    `触屏上「只看这一项」是长按：按住 ${LEGEND_LONG_PRESS_MS}ms 不动（Android 与 iOS 的默认长按时长），手指移动超过 10px 作废；只认 touch 与 pen，鼠标仍是 Alt 加点；长按后跟来的那次点击不再切显隐，也不弹系统的长按菜单。按住期间不画进度、不加动效。`,
    '隐藏后其余序列不重新上色：颜色由调用方按完整列表用 assignSeries 分配，图例只收 color（照 dataviz.md §2）。',
    `超过 ${LEGEND_MAX_ITEMS} 条折进「其他」：前 7 条各占一项，其余合成一个按钮（色用 series-other，名字由 labels.other 给，悬停列出被折的名字）；不给 labels.other 就不折。`,
    '「其他」是展开钮（aria-expanded，名字后一个小箭头）：点开后被折的每一条接在它后面，各自能显隐、Alt 加点、长按，右侧竖排时缩进 12px；再点「其他」收回，收回不改显隐。展开收回不加动效（一天点几十次的开关）。外框定高时图例自己滚：放下方最多占一半高，放右侧最多占满高。',
    '名字过长中间截断（头收缩带省略号，保留末尾 8 个字形），因为序列名常只在末尾（版本号、周期）不同；真被截断时悬停与聚焦出全文（lib/truncation-title 的判断）。中间截断是 Dynatrace 图例的默认做法。',
    `位置 auto：图例容器 ≥ ${LEGEND_RIGHT_MIN_WIDTH}px 放右侧、窄了移到下方，也可指定 right 或 bottom；右侧最多占 25% 宽（Dynatrace 的默认占比）、不少于 ${LEGEND_RIGHT_MIN_PX}px。纯 CSS 容器查询，拖宽拖窄不抖。`,
    `${LEGEND_RIGHT_MIN_WIDTH} 与 ${LEGEND_RIGHT_MIN_PX} 是 #289 在本页「真实面板宽度」里按 240 / 360 / 480 / 680 / 1280 五种面板看过定的：右侧 ${LEGEND_RIGHT_MIN_PX}px 放得下色块、末尾 8 个字形与前面十来个字，只差末尾的名字分得开；绘图区要放下十二个月份字（约 336px），336 + ${LEGEND_RIGHT_MIN_PX} + 8 ≈ 524，取 ${LEGEND_RIGHT_MIN_WIDTH}。原来的 480 在长名字下只给绘图区留 292px，月份字挤在一起（跟以前的规则不同：480 → 560）。`,
    '图例在右侧时，图那一格从 0 起分宽度、图例那一格不收缩（宽由名字定，到 max(25%, 180px) 为止截断）：以前两格都按内容宽分，宽 100% 的图把图例挤成 40px 一条（#288 发现，#289 在底座里根治，各图不再自己绕）。',
    '提示框两种模式，样子仍是 LcdTooltip：nearest 只给离指针最近的一条（距离相等取次序在前的），shared 给同一时刻的全部序列；行的次序等于序列画的次序（Dynatrace TimeseriesChart：single 与 shared，次序同图）。',
    '被图例隐去的序列不进提示框，也不参与 nearest 的比较；这一时刻没有值的序列在 shared 里写「–」，在 nearest 里不参与。',
    `变矮按外框高度分三档：≥ ${CHART_TIER_FULL_MIN}px 全画；${CHART_TIER_COMPACT_MIN}–${CHART_TIER_FULL_MIN}px 不画标注轨道、图例、右上角按钮，轴照画；< ${CHART_TIER_COMPACT_MIN}px 只画数据（不画轴与网格）。`,
    `两个数取自 Dynatrace TimeseriesChart / XYChart 页（2026-12-02 读）：≥ 160 画图区、轴与标注，≥ 50 隐去标注，< 50 只画图区。那一页没写图例与右上角按钮，「跟标注轨道一起让位」是我们定的。`,
    '三档只对外框定高、图填满它的用法生效（height="fill"）；给了固定的绘图区高度，外框是图自己撑出来的，一律全画。',
    `量的是调用方定高的外框，不是绘图区（绘图区的高度随图例和轴出没而变，量它会自己改自己的档）；往矮走照阈值，往高走要多越过 ${CHART_TIER_HYSTERESIS}px，外框卡在阈值上也不来回翻。${CHART_TIER_HYSTERESIS}px 盖住缩放 125% / 150% 下的亚像素取整与 1–2px 的边框出没，又小到拖外框时察觉不到；外框是调用方定的，滚动条出没不改它，不必按滚动条宽留（#289 在变矮示例里拖过 160 与 50 附近，没有来回翻）。`,
    `纵轴刻度数随绘图区高度减少：< ${CHART_TICKS_2_BELOW}px 画 2 个，< ${CHART_TICKS_3_BELOW}px 画 3 个，否则 4 个。这是给 niceTicks 的目标数，它把步长取整到 1 / 2 / 5 时实际最多「目标 × 1.5 + 1」个；刻度字 16px 再隔 8px 才不糊，每个目标刻度要约 36px，所以 3 个要 108、4 个要 144，取整到 ${CHART_TICKS_2_BELOW} 与 ${CHART_TICKS_3_BELOW}（#289 在本页「外框高度」里看过：原来的 90 / 140 在 130px 外框里出了 5 个相距 14px 的刻度字；跟以前的规则不同）。`,
    '定宽高比的 SVG 图（散点一族）：老用法固定 viewBox 按宽度等比缩放、不分档；height="fill" 时改成按量到的像素宽高画（字不再跟着缩放），compact 档不画两根轴的名字、上下边距收到 8 / 22px 只留刻度字，minimal 档四边留 4px 只画点；横轴刻度约每 90px 一个。',
    '状态层按自己（绘图区）的高度少写几样，跟变矮三档同一个顺序：矮于 128px 不写原始错误，矮于 72px 再不写说明；这样固定高的柱区（96px 的分布柱）出错时重试钮也不压到轴上。',
    '没数据时（加载、空、出错）不画图例、读数行与「跳到最优」这类只对数据有意义的东西；轴与网格照画，刻度字不写（没有数据就没有刻度值）。加载与出错时判定类的件（稳健性门）不写结论。',
    `色标图例是一个共用件（ChartScaleLegend）：热力图、矩阵与按值着色的散点读颜色都用它。顺序色（大小，暗到亮）与发散色（正负，中点 0）两种；连续渐变一根或分档色块一排；两端与中点的数一定写，发散的中点就是 0，两端相同（单个格）只在中间写一次。数不截断：色条与刻度在同一个网格里，数长了色条跟着变宽。`,
    `分档色标给了逐档的数（市场热力图的七档）时，色标自己宽 ≥ ${STEP_LABELS_MIN_WIDTH}px 逐档写，窄了只留两端与中点三个（240px 面板里七个「+2.5%」挤成一串）。分档可点（给了 onToggle）：每档是 aria-pressed 的按钮，点了隐去这一档的格子（色块淡到 25%、数加删除线），悬停或聚焦预览。`,
    '色标两端的数要跟着色一致：参数曲面跨 0 时按 |值| 的上限对称着色，两端写 −上限 · 0 · +上限（以前写 min / max，对不上颜色）；越小越好的指标两端对调，色条始终左差右好。收益日历的换手视图用顺序灰（以前也画成发散色例，是错的）。',
    '最坏情况都要放得下：20 条序列、每条名字 40 个字时图例只剩 8 个按钮且不撑破容器；全空、单个点时状态盖在网格上，外框不变（组件截图里有）。',
    '列表与表格类的件（并行尝试、稳健性门、周期收益表、题材热度、日历）高度随行数走，不按外框分档；行的排布按件自己的宽度（容器查询），不看整页宽，放进 240px 的面板也不挤。',
    '接入（#288，时间序列类十个件）：各图的状态 props 一样（loading、loadingText、emptyText、emptyDescription、error），谁盖着绘图区一样（出错 > 加载 > 没数据，lib/chart/chart-kit/chart-status）；没给 emptyText 的老调用没数据时照旧（不画或画空框），给了才盖空态。',
    '没有定高外框的图（山脊图、斜率图按宽度等比缩放）加载、空、出错时留一块 160px 高的框给盖层居中，上下各一条网格色细线。',
    '提示框模式的默认值不改老样子：本来列全部序列的图默认 shared（KpiChart、SeasonalChart、EquityCurve、QuantileLayers），地平线图本来只给指针那一行，默认 nearest；只有一条序列的图（水下回撤、刷选图）两种模式结果一样，不设。',
    '变矮三档在接入时按各图补齐让位的东西：右上按钮之外，概览刷选条、下区回撤（EquityCurve）、切换钮与读数格（VintageSeries）、层按钮与结论行（QuantileLayers）都跟图例一起在 < 160px 让位；纵轴刻度数只在 height="fill" 时随高度减少，固定高度的老调用刻度数不变。',
    '名字过长：SVG 里的名字（山脊图组名、斜率图两侧、分层图线尾）与地平线图行名也照图例做中间截断，保留末尾 8 个字、全名在 title；分层图线尾三个标签按 y 排开，末值相同时不叠字。',
    // —— 接入 4（#294）新定的规则 ——
    '图例只有一种样子（#294 统一，跟以前的规则不同：以前共用图例的每项带 1px 边框）：不带边框，12×2 的线段或 8px 色块加名字，字是正文色（body），项与项之间约 16px。可开关的图例（ChartLegend、分层图的层按钮）只比标题行里的静态图例多两样：悬停出一层底色（只给有真指针的设备，120ms 渐变）与焦点环；按下不加缩放（一天点几十次的开关，点下去色块与字立刻变就是反馈）；隐去的项色块只留一圈框、字转次要色；锁定的层是常驻的选中底色。理由：dataviz.md「图表没有外边框」，一排带框的按钮在 7 条序列时成了一格格的表，比图还抢眼；静态与可开关并排时也不再是两种样子。',
    '图例放图下方时整组往左收 6px（按钮自己的内距），第一项的色块跟绘图区左缘对齐；放右侧时不收，跟绘图区隔 12px。',
    `横轴日期刻度的个数按绘图区宽度定（取代以前估的「每 130px 一个」）：一个「2026-01-28」在 num-sm 下量出来 55–57px，取 ${TIME_TICK_LABEL_PX}；头尾的刻度贴边对齐、中间的居中，最挤的是一个贴边一个居中，所以相邻两刻度至少隔 ${TIME_TICK_LABEL_PX} × 1.5 + ${TIME_TICK_GAP_PX} = ${TIME_TICK_PX}px，个数 = ⌊宽 ÷ ${TIME_TICK_PX}⌋ + 1，夹在 2 到 5。本页「真实面板宽度」里 240 / 360 / 480 / 680 宽的面板（绘图区约 184 / 304 / 424 / 624px）各 2 / 3 / 4 / 5 个；刻度字更长的图可以把自己的字宽传给 timeTickCount。`,
    '横轴刻度字是 num-sm（10px），跟纵轴刻度一样（dataviz.md §3）；以前没写字号，跟着外层继承成 13px 的正文字。头尾两个刻度贴边：头一个左缘对齐绘图区左缘，末一个右缘对齐右缘（以前 translate 与 transform 叠加，头一个伸出绘图区半个字、末一个压到前一个字上）。',
    '一排等距的类别刻度（季节性图的十二个月）放不下就隔几个写一个：每格宽要放下最长的那个字加 24px，隔的个数从 1、2、3、4、6、12 里取最小够用的（落在季度、半年上）。240–360px 宽时隔 2 到 3 个月写一个，不再叠字。',
    '末点数值不放在点的左边正中（会压在线的右端上）：看末点前 8 个点在它上面还是下面，线是涨上来的就放在点的上方，跌下来的放下方；离绘图区上下边不到 16px 就换到另一边。数值下面垫一层 85% 的面板色，压在面积或纹理上也读得清（权益曲线、刷选图）。',
    '联动读数（左上角那一行）不跟纵轴刻度字排在同一行：从顶上往下找第一段放得下一行（16px）的空当；刻度太密、哪段都放不下时放在头两个刻度的正中，跟哪个刻度字都不在同一条基线上。以前水下图的读数正好跟「0.0%」一行，读成一句话。',
    `斜率图的纵轴至少跨「最大绝对值 × ${SLOPE_MIN_SPAN}」：只有一项、或几项挤在一起时（10 → 10.7），斜线不再撑满整个高度看着像暴涨；值本来就散开的图不变。`,
    '小图的状态按小图的尺寸做（ChartState size="mini"）：迷你折线、KPI 瓦片这种 24–80px 高的走势，加载只是一个 8px 的转圈（字只给读屏，200ms 后才出），空是一行次要色小字，出错是一个图标、一行小字和只有图标的重试钮（20px 见方），说明与原始错误收进悬停提示；不画胶囊与内容框，框跟图一样高，表格行与卡片不跳。整张卡或整块瓦片是按钮时不再带重试钮（按钮里不放按钮）。',
    '行情类小图不接图例（一条线自己就说清了）；状态只盖走势那一块，代码、价格、涨跌幅照常显示。缺数据（停牌）默认断开，可选连过去或缺不超过 n 个才连（gaps，同时间序列图）；连过去的那段只是画线，悬停在缺的点上没有读数。',
    '读数类小件缺数时写「—」，不写 NaN、不画假的位置：区间条缺哪个数哪里写「—」、不画标记；评级仪表 score 为 null 时五段都淡显、不画指针与圆心，写调用方给的字（NaN 仍当中性，老行为，要「没有」请传 null）；进度条 share 是 NaN 当取不到、不画填充。',
    '列表类的件（连板天梯、步进窗口矩阵）出错、加载时列表的位置换成 160px 的框盖状态层（同山脊图），空照旧写自己的空文字。',
    '深度图的价位竖线（markers：强平价、挂单价，#295 留下的一项）：照瀑布的竖线阈值，1px 虚线、悬停那条变实线（接指针的是 9px 宽的透明条），颜色走 severity；字写在绘图区底边往上一行，不碰顶上的中间价字与右边留白里的纵轴字；两条线近到字会叠时后一个挪到上一行，最多三行；横轴范围外的不画线，在那一边边缘写带箭头的字（← 98.50、101.60 →）。',
    '接入 3（#291，blocks 里的十四个件）：不是「绘图区」的件也接同一套状态 props：瀑布、归因清单盖在树或清单上（约三到五行高的框），仪表盖在整行上，可用条、状态带盖在条上（一行的矮档），桑基图换成同宽高比的框；资金费率只盖历史小图，上面三个读数照常。',
    '盖层不一定按外框高度取档：小图（资金费率 56px）矮于 90px 就只写一行标题与行内重试钮（标题、说明加重试钮约 80px），90 是估的，待定。',
    '轴字留白按最长的刻度字加宽（#291，深度图、衍生品卡）：默认 56 / 48px，量上亿、8 位小数的币价放不下就加宽，不截字；横轴字按图宽放（深度图按最长价格字，盈亏探索走 timeTickCount，#294 校成相邻至少 114px），2 到 5 个。',
    '柱很多时不留缝（#291）：衍生品卡超过 200 根、可用条超过 150 格时柱或格之间不留缝（上千根时每根不到一像素，留缝会出摩尔纹或撑出容器）。',
    '名字中间截断也用在小图阵列的标题（末尾留 4 个字）：同一阵列里的名字常只在末尾不同。链路瀑布的 span 名、归因清单的名字截断时悬停出全名。',
  ],
  source: {
    label: 'Dynatrace Strato · TimeseriesChart（2026-12-02 读）',
    href: 'https://developer.dynatrace.com/design/data-visualizations/charts/TimeseriesChart/',
  },
}
export default pattern
