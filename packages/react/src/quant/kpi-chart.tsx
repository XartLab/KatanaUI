// SPDX-License-Identifier: MIT
/**
 * KPI chart: a headline value with its change, and a multi-line chart whose tooltip follows the pointer or the arrow keys.
 * KPI 图（KATANAview #1908 第一批）：标题、大号当前值、较上期的变化（涨跌色），下面几条线并看（权益、回撤、夏普），图例、首中末三处横轴字、页脚一行。
 * 两种纵轴：shared 几条线同一单位共用一根轴（带刻度）；normalized 各自按自己的最低到最高压到同一高度（单位不同的线并看，不画刻度，提示窗写真值）。
 * 扫读用 useScrubber（指针跟手、←→ 一格、Shift 三格、Home / End、Esc 清掉），比例尺与路径用 series-geometry，提示窗是 chart-kit 的 LcdTooltip，
 * 不另写一套（#1917 定的分工）。图表契约（XartLab/KatanaUI#281 模块 A）：三种状态 loading / empty / error 盖在绘图区上（lib/chart/chart-kit/chart-state，外框尺寸不变），
 * height='fill' 时外框变矮按 use-chart-tier 分三档（< 160px 不画图例，< 50px 只画数据）；提示窗的行由 tooltip-rows 的 sharedRows 产出。功能参照 affectUI 的 KPI Chart（affectui.com/components/kpi-chart，2026-11-23 读，Pro 件，页上没写许可证：只读说明、实现原创）。
 * 跟它不同：加了 normalized 纵轴（它只适合同单位的线）；线 2px 不填面、不用涨跌色（dataviz.md）。没有数据时写 emptyText，不画样本。包里不带语言。
 * 契约接入 1（#288）：提示框两种模式（tooltipMode，默认 shared 不变）；缺数据（values 里的 null 按 gaps 画，单个点补圆点）；十字线联动（linkGroup + times，
 * 联动的一方在绘图区左上角写那一刻的读数、圆点跟着走，不出浮窗）；纵轴单位（series.unit：第一种左轴、第二种右轴、第三种起不画并在开发时警告，只在 shared 纵轴）。
 */
import { useRef, useState, type PointerEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import {
  ChartLegend,
  ChartLegendLayout,
  type ChartLegendLabels,
  type ChartLegendPosition,
} from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState, type ChartStateKind } from '../lib/chart/chart-kit/chart-state.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { sharedRows, tooltipRows, type TooltipMode, type TooltipSeries } from '../lib/chart/chart-kit/tooltip-rows.ts'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import {
  linePath,
  lonePath,
  makePlot,
  pct,
  PLOT_W,
  unitAxes,
  warnDroppedUnits,
  type GapMode,
  type Plot,
} from '../lib/chart/series-geometry.ts'
import type { Tone } from '../lib/tone.ts'
import {
  axisIndexes,
  hasKpiData,
  kpiCount,
  kpiRange,
  normalizer,
  plotValues,
  type KpiScale,
  type KpiSeries,
} from './kpi-chart-model.ts'
import { ariaNumber } from '../lib/aria-number.ts'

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
  /** Tooltip rows: shared (default) lists every line at that point; nearest lists only the line closest to the pointer. */
  tooltipMode?: TooltipMode
  /** How missing values (null) are drawn: 'break' (default) leaves a gap, 'connect' joins across it, { maxGap: n } joins gaps of at most n points. */
  gaps?: GapMode
  /**
   * Link group (lib/link-group): charts in the same group share the crosshair time; the other charts draw the line and write the values at that time
   * in their top-left readout, without a tooltip. Needs times. null or omitted: not linked.
   */
  linkGroup?: string | null
  /** One time (ms) per point, ascending; needed for linkGroup. */
  times?: readonly number[]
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
  tooltipMode = 'shared',
  gaps,
  linkGroup = null,
  times,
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
  const [pointerY, setPointerY] = useState<number | null>(null)
  // 纵轴单位只在 shared 纵轴上分左右（normalized 本来就是为不同单位准备的，不画刻度）。按完整列表认单位，隐去一条线不让轴换边。
  const axes = unitAxes(scale === 'shared' ? series : [])
  warnDroppedUnits('KpiChart', axes.dropped)
  const usable = axes.dropped.length > 0 ? series.filter((line) => !axes.dropped.includes(line.key)) : series
  const dual = axes.right !== null
  // 共用图例开着时，被隐去的线不画、不进提示窗，纵轴也只按看得见的线算；颜色仍按完整列表分配，所以其余线不换色。
  const drawn = legendLabels ? usable.filter((line) => !hidden.includes(line.key)) : usable
  const count = kpiCount(series)
  const linkTimes = times !== undefined && times.length === count ? times : null
  const {
    scrub,
    time: crossTime,
    linked,
    linkedIndex,
  } = useChartCrosshair({
    group: linkTimes ? linkGroup : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
    index,
    onIndexChange,
  })
  const colors = assignSeries(series.map((line) => line.key))
  const hasData = hasKpiData(drawn)
  // 谁在盖着绘图区：出错 > 加载 > 没数据。加载与没数据时仍画网格，不画线、点与提示窗。
  const state: ChartStateKind | null = error ? 'error' : loading ? 'loading' : hasData ? null : 'empty'
  const ready = state === null
  const pad = parts.axes ? PAD : 2
  const plotOf = (lines: readonly KpiSeries[]): Plot =>
    makePlot(count, kpiRange(lines, scale), {
      height: plotHeight,
      padTop: pad,
      padBottom: pad,
      tickCount: chartTickCount(plotHeight),
      exact: scale === 'normalized',
    })
  const leftLines = dual ? drawn.filter((line) => axes.side.get(line.key) === 'left') : drawn
  const rightLines = dual ? drawn.filter((line) => axes.side.get(line.key) === 'right') : []
  const plot = plotOf(leftLines)
  const rightPlot = dual ? plotOf(rightLines) : null
  const plotFor = (line: KpiSeries) => (rightPlot && axes.side.get(line.key) === 'right' ? rightPlot : plot)
  const active = scrub.index
  const marked =
    active ??
    linkedIndex ??
    (defaultIndex !== undefined && defaultIndex >= 0 && defaultIndex < count ? defaultIndex : count - 1)
  const valueOf = (line: KpiSeries, at: number) => {
    const raw = line.values[at]
    return typeof raw === 'number' && Number.isFinite(raw) ? (line.format ?? format)(raw) : '–'
  }
  const header = (at: number) => tooltipLabels?.[at] ?? labels[at] ?? ''
  const summary = (at: number) =>
    `${header(at)}  ${drawn.map((line) => `${line.label} ${valueOf(line, at)}`).join('  ')}`

  const tipSeries: TooltipSeries[] = drawn.map((line) => ({
    key: line.key,
    label: line.label,
    values: line.values,
    swatch: line.color ?? colors[line.key],
    format: line.format,
  }))
  // nearest 比的是画布上的 y：每条线换到自己的纵轴（normalized 各按自己的最低到最高，双轴各按自己那边）再和指针比。
  const norms = new Map(drawn.map((line) => [line.key, normalizer(line.values)]))
  const yOf = (tip: TooltipSeries, value: number) => {
    const line = drawn.find((candidate) => candidate.key === tip.key)!
    return plotFor(line).yAt(scale === 'normalized' ? norms.get(line.key)!(value) : value)
  }
  const tipRows = (at: number) => tooltipRows(tooltipMode, tipSeries, at, pointerY ?? 0, { format, yOf })
  const leftFormat = (dual ? leftLines[0]?.format : undefined) ?? format
  const rightFormat = rightLines[0]?.format ?? format

  const stateProps =
    state === 'error'
      ? { ...error, title: error!.title }
      : state === 'loading'
        ? { title: loadingText }
        : { title: emptyText, description: emptyDescription }

  const body = (
    <div
      className="k-kpi-body"
      data-parts={parts.axes ? undefined : 'data-only'}
      data-axes={dual && parts.axes ? 'dual' : undefined}
    >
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
              'aria-valuemax': ariaNumber(Math.max(0, count - 1)),
              'aria-valuenow': ariaNumber(marked),
              'aria-valuetext': summary(marked),
              ...scrub.props,
              onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
                if (tooltipMode === 'nearest')
                  setPointerY(event.clientY - event.currentTarget.getBoundingClientRect().top)
                scrub.pointer.onPointerMove(event)
              },
            }
          : {})}
      >
        <svg viewBox={`0 0 ${PLOT_W} ${plotHeight}`} preserveAspectRatio="none" aria-hidden="true">
          {scale === 'shared' || !hasData ? parts.axes && <PlotGrid plot={plot} /> : null}
          {ready &&
            drawn.map((line) => {
              const values = plotValues(line, scale)
              const lone = lonePath(values, plotFor(line), gaps)
              return (
                <g key={line.key} style={{ stroke: line.color ?? colors[line.key] }}>
                  <path
                    className="k-kpi-line"
                    data-slot="kpi-line"
                    data-key={line.key}
                    data-side={dual ? axes.side.get(line.key) : undefined}
                    d={linePath(values, plotFor(line), gaps)}
                  />
                  {lone && <path className="k-kpi-line" data-slot="kpi-lone" d={lone} strokeLinecap="round" />}
                </g>
              )
            })}
        </svg>
        {parts.axes && hasData && scale === 'shared' && <PlotYAxis plot={plot} format={leftFormat} />}
        {parts.axes && hasData && rightPlot && rightLines.length > 0 && (
          <div className="k-kpi-raxis" aria-hidden="true">
            {rightPlot.ticks.map((tick) => (
              <span key={tick.value} className="k-kpi-rtick" data-slot="kpi-rtick" style={{ top: Math.round(tick.y) }}>
                {rightFormat(tick.value)}
              </span>
            ))}
          </div>
        )}
        {parts.axes && hasData && dual && (
          <>
            <span className="k-kpi-unit" data-side="left" data-slot="kpi-unit">
              {axes.left}
            </span>
            <span className="k-kpi-unit" data-side="right" data-slot="kpi-unit">
              {axes.right}
            </span>
          </>
        )}
        {ready &&
          drawn.map((line) => {
            const y = plotValues(line, scale)[marked]
            if (y === undefined || !Number.isFinite(y)) return null
            const at = plotFor(line)
            return (
              <i
                key={line.key}
                className="k-kpi-dot"
                data-slot="kpi-dot"
                style={{
                  left: pct(at.xAt(marked)),
                  top: Math.round(at.yAt(y)),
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
              rows={tipRows(active)}
            />
          </>
        )}
        {ready && active === null && linked && crossTime !== null && linkedIndex !== null && (
          <>
            <span
              className="k-plot-cross"
              data-slot="kpi-cross"
              data-linked=""
              style={{ left: pct(plot.xAt(linkedIndex)) }}
            />
            <CrosshairReadout
              title={header(linkedIndex)}
              rows={sharedRows(tipSeries, linkedIndex, { format })}
              text={summary(linkedIndex)}
              ticks={parts.axes && scale === 'shared' ? plot.ticks.map((tick) => tick.y) : undefined}
              plotHeight={plotHeight}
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
          {usable.map((line) => (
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
                items={usable.map((line) => ({
                  key: line.key,
                  label: line.label,
                  color: line.color ?? colors[line.key]!,
                }))}
                hidden={hidden}
                onHiddenChange={(next) => {
                  // 至少留一条线：全隐去就成了「没数据」。
                  if (next.length < usable.length) setHidden(next)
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
