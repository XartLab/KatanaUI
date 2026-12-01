// SPDX-License-Identifier: MIT
/**
 * KPI chart: a headline value with its change, and a multi-line chart whose tooltip follows the pointer or the arrow keys.
 * KPI 图（KATANAview #1908 第一批）：标题、大号当前值、较上期的变化（涨跌色），下面几条线并看（权益、回撤、夏普），图例、首中末三处横轴字、页脚一行。
 * 两种纵轴：shared 几条线同一单位共用一根轴（带刻度）；normalized 各自按自己的最低到最高压到同一高度（单位不同的线并看，不画刻度，提示窗写真值）。
 * 扫读用 useScrubber（指针跟手、←→ 一格、Shift 三格、Home / End、Esc 清掉），比例尺与路径用 series-geometry，提示窗是 chart-kit 的 LcdTooltip，
 * 不另写一套（#1917 定的分工）。图表契约（XartLab/KatanaUI#281 模块 A）：三种状态 loading / empty / error 盖在绘图区上（lib/chart/chart-kit/chart-state，外框尺寸不变），
 * height='fill' 时外框变矮按 use-chart-tier 分三档（< 160px 不画图例，< 50px 只画数据）；提示窗的行由 tooltip-rows 的 sharedRows 产出。功能参照 affectUI 的 KPI Chart（affectui.com/components/kpi-chart，2026-11-23 读，Pro 件，页上没写许可证：只读说明、实现原创）。
 * 跟它不同：加了 normalized 纵轴（它只适合同单位的线）；线 2px 不填面、不用涨跌色（dataviz.md）。没有数据时写 emptyText，不画样本。包里不带语言。
 */
import { useRef, useState } from 'react'
import { cn } from '../lib/cn.ts'
import { useScrubber } from '../lib/use-scrubber.ts'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import {
  ChartLegend,
  ChartLegendLayout,
  type ChartLegendLabels,
  type ChartLegendPosition,
} from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState, type ChartStateKind } from '../lib/chart/chart-kit/chart-state.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { sharedRows } from '../lib/chart/chart-kit/tooltip-rows.ts'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { linePath, makePlot, pct, PLOT_W } from '../lib/chart/series-geometry.ts'
import type { Tone } from '../lib/tone.ts'
import {
  axisIndexes,
  hasKpiData,
  kpiCount,
  kpiRange,
  plotValues,
  type KpiScale,
  type KpiSeries,
} from './kpi-chart-model.ts'

export type KpiChartProps = {
  /** Card title. */
  title: string
  /** Accessible name of the chart. */
  label: string
  /** Headline value, already formatted. */
  value?: string
  /** Change against the previous period as a fraction (0.12 is +12%); omit to hide. */
  delta?: number | null
  /** How the change is written; defaults to a signed percent with one decimal. */
  formatDelta?: (delta: number) => string
  /** One label per point (dates); the axis writes the first, middle and last. */
  labels: readonly string[]
  /** Longer per-point headers for the tooltip; falls back to labels. */
  tooltipLabels?: readonly string[]
  /** Lines, about six at most. */
  series: readonly KpiSeries[]
  /** shared (default): one y axis; normalized: each line scaled to its own range, no y ticks. */
  scale?: KpiScale
  /** How values are written on the axis and in the tooltip; a line's own format wins in the tooltip. */
  format?: (value: number) => string
  /** Controlled point index; null when nothing is marked. */
  index?: number | null
  /** Called when the marked point changes (pointer, arrows, Esc). */
  onIndexChange?: (index: number | null) => void
  /** Point marked while nobody scrubs; defaults to the last point. */
  defaultIndex?: number
  /** Title of the empty state, shown over the plot when there is nothing to draw. */
  emptyText: string
  /** Second line of the empty state. */
  emptyDescription?: string
  /**
   * Loading: the grid stays, no line is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it.
   * Set aria-busy on the figure at once.
   */
  loading?: boolean
  /** Text next to the loading marker; the marker alone when omitted. */
  loadingText?: string
  /** Error: title, description, optional raw error and a retry button (shown when both retryLabel and onRetry are given). It wins over loading and empty. */
  error?: { title: string; description?: string; detail?: string; retryLabel?: string; onRetry?: () => void }
  /**
   * Opt in to the shared interactive legend (click hides a line, Alt plus click shows only one, more than seven fold into "Other", long names are cut in the middle).
   * Without it the line names are listed statically as before. The texts are written by the caller.
   */
  legend?: ChartLegendLabels
  /** Where the shared legend goes: auto (default) puts it on the right when the chart is wide enough and below when narrow. */
  legendPosition?: ChartLegendPosition
  /** Footer line, such as the source. */
  footer?: string
  /** Plot height in pixels, or 'fill' to take the height of the container (give the container a definite height). */
  height?: number | 'fill'
  /** Extra class name on the root. */
  className?: string
}

/** 纵向留白：线不贴上下边（series-geometry 默认也是 8）。 */
const PAD = 8
/** 默认绘图区高度：照 underwater-chart 的 120 加一档，几条线叠着看要多一点高度。待定（没有实测依据）。 */
const DEFAULT_HEIGHT = 160

const defaultDelta = (delta: number) => `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta * 100).toFixed(1)}%`
const toneOf = (delta: number): Tone => (delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat')

export function KpiChart({
  title,
  label,
  value,
  delta,
  formatDelta = defaultDelta,
  labels,
  tooltipLabels,
  series,
  scale = 'shared',
  format = String,
  index,
  onIndexChange,
  defaultIndex,
  emptyText,
  emptyDescription,
  loading = false,
  loadingText = '',
  error,
  legend: legendLabels,
  legendPosition = 'auto',
  footer,
  height = DEFAULT_HEIGHT,
  className,
}: KpiChartProps) {
  const root = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  // 变矮三档只对「外框定高、图填满它」（height='fill'）生效；给了固定的绘图区高度，外框是图自己撑出来的，量它没有意义，一律全画（不改老调用的样子）。
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(mainRef)
  // 填满外框时绘图区高度靠量；还没量到用默认值，第一帧不会是 0。
  const plotHeight = fill ? (measured > 0 ? measured : DEFAULT_HEIGHT) : height
  const [hidden, setHidden] = useState<string[]>([])
  // 共用图例开着时，被隐去的线不画、不进提示窗，纵轴也只按看得见的线算；颜色仍按完整列表分配，所以其余线不换色。
  const drawn = legendLabels ? series.filter((line) => !hidden.includes(line.key)) : series
  const count = kpiCount(series)
  const scrub = useScrubber({ count, index, onIndexChange })
  const colors = assignSeries(series.map((line) => line.key))
  const hasData = hasKpiData(drawn)
  // 谁在盖着绘图区：出错 > 加载 > 没数据。加载与没数据时仍画网格，不画线、点与提示窗。
  const state: ChartStateKind | null = error ? 'error' : loading ? 'loading' : hasData ? null : 'empty'
  const ready = state === null
  const pad = parts.axes ? PAD : 2
  const plot = makePlot(count, kpiRange(drawn, scale), {
    height: plotHeight,
    padTop: pad,
    padBottom: pad,
    tickCount: chartTickCount(plotHeight),
    exact: scale === 'normalized',
  })
  const active = scrub.index
  const marked =
    active ?? (defaultIndex !== undefined && defaultIndex >= 0 && defaultIndex < count ? defaultIndex : count - 1)
  const valueOf = (line: KpiSeries, at: number) => {
    const raw = line.values[at]
    return typeof raw === 'number' && Number.isFinite(raw) ? (line.format ?? format)(raw) : '–'
  }
  const header = (at: number) => tooltipLabels?.[at] ?? labels[at] ?? ''
  const summary = (at: number) =>
    `${header(at)}  ${drawn.map((line) => `${line.label} ${valueOf(line, at)}`).join('  ')}`

  const stateProps =
    state === 'error'
      ? { ...error, title: error!.title }
      : state === 'loading'
        ? { title: loadingText }
        : { title: emptyText, description: emptyDescription }

  const body = (
    <div className="k-kpi-body" data-parts={parts.axes ? undefined : 'data-only'}>
      <div
        ref={mainRef}
        className="k-kpi-main"
        style={fill ? undefined : { height }}
        data-slot="kpi-main"
        data-state={state ?? undefined}
        {...(ready
          ? {
              role: 'slider',
              'aria-label': label,
              'aria-valuemin': 0,
              'aria-valuemax': Math.max(0, count - 1),
              'aria-valuenow': marked,
              'aria-valuetext': summary(marked),
              ...scrub.props,
            }
          : {})}
      >
        <svg viewBox={`0 0 ${PLOT_W} ${plotHeight}`} preserveAspectRatio="none" aria-hidden="true">
          {scale === 'shared' || !hasData ? parts.axes && <PlotGrid plot={plot} /> : null}
          {ready &&
            drawn.map((line) => (
              <path
                key={line.key}
                className="k-kpi-line"
                data-slot="kpi-line"
                data-key={line.key}
                d={linePath(plotValues(line, scale), plot)}
                style={{ stroke: line.color ?? colors[line.key] }}
              />
            ))}
        </svg>
        {parts.axes && hasData && scale === 'shared' && <PlotYAxis plot={plot} format={format} />}
        {ready &&
          drawn.map((line) => {
            const y = plotValues(line, scale)[marked]
            if (y === undefined || !Number.isFinite(y)) return null
            return (
              <i
                key={line.key}
                className="k-kpi-dot"
                data-slot="kpi-dot"
                style={{
                  left: pct(plot.xAt(marked)),
                  top: Math.round(plot.yAt(y)),
                  background: line.color ?? colors[line.key],
                }}
              />
            )
          })}
        {ready && active !== null && (
          <>
            <span className="k-plot-cross" data-slot="kpi-cross" style={{ left: pct(plot.xAt(active)) }} />
            <LcdTooltip
              style={{ left: pct(plot.xAt(active)), top: 0 }}
              side={active > count / 2 ? 'left' : 'right'}
              title={header(active)}
              rows={sharedRows(
                drawn.map((line) => ({
                  key: line.key,
                  label: line.label,
                  values: line.values,
                  swatch: line.color ?? colors[line.key],
                  format: line.format,
                })),
                active,
                { format },
              )}
            />
          </>
        )}
        <ChartState state={state} tier={tier} {...stateProps} />
      </div>
      {parts.axes && hasData && (
        <div className="k-plot-xaxis k-kpi-xaxis" aria-hidden="true">
          {axisIndexes(count).map((at, i, all) => (
            <span
              key={at}
              style={{ left: pct(plot.xAt(at)) }}
              data-align={i === 0 ? 'start' : i === all.length - 1 ? 'end' : 'mid'}
            >
              {labels[at] ?? ''}
            </span>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <figure
      ref={root}
      className={cn('k-kpi', className)}
      data-slot="kpi-chart"
      data-scale={scale}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {tier !== 'minimal' && (
        <div className="k-kpi-head">
          <span className="k-kpi-title">{title}</span>
          {value !== undefined && (
            <span className="k-kpi-value" data-slot="kpi-value">
              {value}
            </span>
          )}
          {typeof delta === 'number' && Number.isFinite(delta) && (
            <span className="k-kpi-delta" data-slot="kpi-delta" data-tone={toneOf(delta)}>
              {formatDelta(delta)}
            </span>
          )}
        </div>
      )}
      {parts.legend && !legendLabels && (
        <ul className="k-kpi-legend" aria-hidden="true">
          {series.map((line) => (
            <li key={line.key}>
              <i style={{ background: line.color ?? colors[line.key] }} />
              {line.label}
            </li>
          ))}
        </ul>
      )}
      {legendLabels ? (
        <ChartLegendLayout
          position={legendPosition}
          fill={fill}
          legend={
            parts.legend ? (
              <ChartLegend
                items={series.map((line) => ({
                  key: line.key,
                  label: line.label,
                  color: line.color ?? colors[line.key]!,
                }))}
                hidden={hidden}
                onHiddenChange={(next) => {
                  // 至少留一条线：全隐去就成了「没数据」。
                  if (next.length < series.length) setHidden(next)
                }}
                labels={legendLabels}
              />
            ) : null
          }
        >
          {body}
        </ChartLegendLayout>
      ) : (
        body
      )}
      {footer !== undefined && tier !== 'minimal' && <figcaption className="k-dist-source">{footer}</figcaption>}
    </figure>
  )
}
