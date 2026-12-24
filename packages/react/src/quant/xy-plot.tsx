// SPDX-License-Identifier: MIT
// 几条线或几组柱共用的绘图区：网格、纵轴刻度（一根或左右两根）、线、柱、阈值、标记点、十字线、提示窗、联动读数、横轴字、三种状态的盖层。
// 从 kpi-chart.tsx 抽出来（#543），KpiChart、LineChart、BarChart 共用；不对外导出。样式沿用 theme/kpi-chart.css 的 k-kpi-*，柱与虚线在 theme/xy-chart.css。
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ariaNumber } from '../lib/aria-number.ts'
import {
  ChartLegend,
  ChartLegendLayout,
  type ChartLegendLabels,
  type ChartLegendPosition,
} from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState, type ChartStateKind, type ChartStateProps } from '../lib/chart/chart-kit/chart-state.tsx'
import { layoutThresholds, type ChartThresholdSpec } from '../lib/chart/chart-kit/chart-threshold-model.ts'
import { ChartThresholdLabels, ChartThresholdMarks } from '../lib/chart/chart-kit/chart-threshold.tsx'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { DotFill, useDotId } from '../lib/chart/chart-kit/dot-fill.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { divColor } from '../lib/chart/chart-kit/series-colors.ts'
import { sharedRows, tooltipRows, type TooltipMode, type TooltipSeries } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import {
  chartTickCount,
  chartTierParts,
  useElementSize,
  type ChartTier,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import {
  areaPath,
  linePath,
  lonePath,
  makePlot,
  pct,
  PLOT_W,
  type GapMode,
  type Plot,
  type UnitAxes,
} from '../lib/chart/series-geometry.ts'
import { fontFor, measureNumeric } from '../lib/text-measure.ts'
import type { Tone } from '../lib/tone.ts'
import {
  axisIndexes,
  hasKpiData,
  kpiRange,
  normalizer,
  plotValues,
  type KpiScale,
  type KpiSeries,
} from './kpi-chart-model.ts'
import { barPaths, barRange, barSlot, fitAxisLabels, sameHeight, type XySeries } from './xy-model.ts'

/** 纵向留白：线不贴上下边（series-geometry 默认也是 8）。 */
const PAD = 8
/** 默认绘图区高度：照 underwater-chart 的 120 加一档，几条线叠着看要多一点高度。待定（没有实测依据）。 */
export const DEFAULT_PLOT_HEIGHT = 160

/** 左侧留白的默认宽（kpi-chart.css 的 --k-plot-gutter），与刻度字离绘图区的 8px 加 4px 余量。 */
const GUTTER = 56
const GUTTER_PAD = 12

export type XyCursor = {
  index?: number | null
  onIndexChange?: (index: number | null) => void
  defaultIndex?: number
  linkGroup?: string | null
  times?: readonly number[]
  /** 给了就认 ↑↓ 与 PageUp / PageDown，一页走这么多格。 */
  page?: number
}

export type XyPlotProps = {
  /** data-slot 的前缀。 */
  slot: string
  label: string
  /** 画出来的序列（隐去的已去掉）。 */
  series: readonly XySeries[]
  /** 按完整列表算的点数，隐去一条不改横轴。 */
  count: number
  axes: UnitAxes
  colors: Record<string, string>
  labels: readonly string[]
  titles?: readonly string[]
  scale?: KpiScale
  format: (value: number) => string
  gaps?: GapMode
  tooltipMode?: TooltipMode
  /** 按左轴的单位。 */
  thresholds?: readonly ChartThresholdSpec[]
  /** 第一条画出来的序列的均值线，跟着那条序列的轴。 */
  mean?: { value: number; label: string }
  /** ends：横轴只写首、中、末；fit：放得下几个写几个。 */
  ticks?: 'ends' | 'fit'
  cursor: XyCursor
  height: number | 'fill'
  tier: ChartTier
  state: ChartStateKind | null
  overlay: Omit<ChartStateProps, 'state' | 'tier' | 'className'>
}

export function XyPlot({
  slot,
  label,
  series: drawn,
  count,
  axes,
  colors,
  labels,
  titles,
  scale = 'shared',
  format,
  gaps,
  tooltipMode = 'shared',
  thresholds = [],
  mean,
  ticks = 'ends',
  cursor,
  height,
  tier,
  state,
  overlay,
}: XyPlotProps) {
  const mainRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const parts = chartTierParts(tier)
  const { width, height: measured } = useElementSize(mainRef)
  // 填满外框时绘图区高度靠量；还没量到用默认值，第一帧不会是 0。
  const plotHeight = fill ? (measured > 0 ? measured : DEFAULT_PLOT_HEIGHT) : height
  const [pointerY, setPointerY] = useState<number | null>(null)
  const bars = drawn.filter((line) => line.mark === 'bar')
  const lines = drawn.filter((line) => line.mark !== 'bar')
  const band = bars.length > 0
  const dual = axes.right !== null
  const { defaultIndex, times } = cursor
  const linkTimes = times !== undefined && times.length === count ? times : null
  const {
    scrub,
    time: crossTime,
    linked,
    linkedIndex,
  } = useChartCrosshair({
    group: linkTimes ? (cursor.linkGroup ?? null) : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
    mode: band ? 'band' : 'point',
    index: cursor.index,
    onIndexChange: cursor.onIndexChange,
    page: cursor.page,
  })
  const hasData = hasKpiData(drawn)
  const ready = state === null
  const pad = parts.axes ? PAD : 2
  const plotOf = (shown: readonly KpiSeries[]): Plot =>
    makePlot(count, band ? barRange(shown) : kpiRange(shown, scale), {
      height: plotHeight,
      padTop: pad,
      padBottom: pad,
      band,
      tickCount: chartTickCount(plotHeight),
      exact: scale === 'normalized',
    })
  const leftLines = dual ? drawn.filter((line) => axes.side.get(line.key) === 'left') : drawn
  const rightLines = dual ? drawn.filter((line) => axes.side.get(line.key) === 'right') : []
  // 左轴的序列全隐去时没有左轴：网格跟右轴走，不拿空的 0–1 充数。
  const leftGone = dual && leftLines.length === 0 && rightLines.length > 0
  const plot = plotOf(leftGone ? rightLines : leftLines)
  const rightPlot = dual ? plotOf(rightLines) : null
  const plotFor = (line: KpiSeries) => (rightPlot && axes.side.get(line.key) === 'right' ? rightPlot : plot)
  const active = scrub.index
  const lit = active ?? linkedIndex
  const marked =
    lit ?? (defaultIndex !== undefined && defaultIndex >= 0 && defaultIndex < count ? defaultIndex : count - 1)
  const valueOf = (line: KpiSeries, at: number) => {
    const raw = line.values[at]
    return typeof raw === 'number' && Number.isFinite(raw) ? (line.format ?? format)(raw) : '–'
  }
  const titleAt = (at: number) => titles?.[at] ?? labels[at] ?? ''
  const summary = (at: number) =>
    `${titleAt(at)}  ${drawn.map((line) => `${line.label} ${valueOf(line, at)}`).join('  ')}`

  const tipSeries: TooltipSeries[] = drawn.map((line) => ({
    key: line.key,
    label: line.label,
    values: line.values,
    swatch: line.tones === undefined ? (line.color ?? colors[line.key]) : undefined,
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
  const specs: ChartThresholdSpec[] = leftGone ? [] : [...thresholds]
  if (mean && drawn[0])
    specs.push({
      kind: 'point',
      key: '__mean',
      value: sameHeight(mean.value, plotFor(drawn[0]).domain, plot.domain),
      label: mean.label,
    })
  const marks = parts.annotations ? layoutThresholds(specs, plot, plotHeight) : []
  const textWidth = ticks === 'fit' && width > 0 ? axisTextWidth() : null
  // 纵轴字比默认留白宽（8 位小数的币价）时把留白撑开；横轴共用同一个变量，一起让。
  const gutter =
    textWidth && parts.axes && hasData && !leftGone
      ? Math.ceil(Math.max(0, ...plot.ticks.map((tick) => textWidth(leftFormat(tick.value))))) + GUTTER_PAD
      : 0
  const fitted =
    textWidth && parts.axes && hasData
      ? fitAxisLabels(labels.slice(0, count), (at) => (plot.xAt(at) / PLOT_W) * width, width, textWidth)
      : []

  return (
    <div
      className="k-kpi-body"
      style={gutter > GUTTER ? ({ '--k-plot-gutter': `${gutter}px` } as CSSProperties) : undefined}
      data-parts={parts.axes ? undefined : 'data-only'}
      data-axes={dual && parts.axes ? 'dual' : undefined}
    >
      <div
        ref={mainRef}
        className="k-kpi-main"
        style={fill ? undefined : { height: plotHeight }}
        data-slot={`${slot}-main`}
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
          {ready && bars.length > 0 && (
            <>
              {bars.map((bar, at) => (
                <Bars
                  key={bar.key}
                  slot={slot}
                  series={bar}
                  plot={plot}
                  place={barSlot(plot.step, at, bars.length, width)}
                  color={bar.color ?? colors[bar.key]!}
                  active={lit}
                />
              ))}
              <line className="k-plot-zero" x1={0} x2={PLOT_W} y1={plot.yAt(0)} y2={plot.yAt(0)} />
            </>
          )}
          {ready &&
            lines.map((line) => (
              <Line
                key={line.key}
                slot={slot}
                series={line}
                values={plotValues(line, scale)}
                plot={plotFor(line)}
                side={dual ? axes.side.get(line.key) : undefined}
                color={line.color ?? colors[line.key]!}
                gaps={gaps}
              />
            ))}
          {ready && marks.length > 0 && <ChartThresholdMarks items={marks} />}
        </svg>
        {parts.axes && hasData && !leftGone && scale === 'shared' && <PlotYAxis plot={plot} format={leftFormat} />}
        {parts.axes && hasData && rightPlot && rightLines.length > 0 && (
          <div className="k-kpi-raxis" aria-hidden="true">
            {rightPlot.ticks.map((tick) => (
              <span
                key={tick.value}
                className="k-kpi-rtick"
                data-slot={`${slot}-rtick`}
                style={{ top: Math.round(tick.y) }}
              >
                {rightFormat(tick.value)}
              </span>
            ))}
          </div>
        )}
        {parts.axes && hasData && dual && (
          <>
            {!leftGone && (
              <span className="k-kpi-unit" data-side="left" data-slot={`${slot}-unit`}>
                {axes.left}
              </span>
            )}
            <span className="k-kpi-unit" data-side="right" data-slot={`${slot}-unit`}>
              {axes.right}
            </span>
          </>
        )}
        {ready &&
          lines.map((line) => {
            const y = plotValues(line, scale)[marked]
            if (y === undefined || !Number.isFinite(y)) return null
            const at = plotFor(line)
            return (
              <i
                key={line.key}
                className="k-kpi-dot"
                data-slot={`${slot}-dot`}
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
            <span className="k-plot-cross" data-slot={`${slot}-cross`} style={{ left: pct(plot.xAt(active)) }} />
            <LcdTooltip
              style={{ left: pct(plot.xAt(active)), top: 0 }}
              side={active > count / 2 ? 'left' : 'right'}
              title={titleAt(active)}
              rows={tipRows(active)}
            />
          </>
        )}
        {ready && active === null && linked && crossTime !== null && linkedIndex !== null && (
          <>
            <span
              className="k-plot-cross"
              data-slot={`${slot}-cross`}
              data-linked=""
              style={{ left: pct(plot.xAt(linkedIndex)) }}
            />
            <CrosshairReadout
              title={titleAt(linkedIndex)}
              rows={sharedRows(tipSeries, linkedIndex, { format })}
              text={summary(linkedIndex)}
              ticks={parts.axes && scale === 'shared' ? plot.ticks.map((tick) => tick.y) : undefined}
              plotHeight={plotHeight}
            />
          </>
        )}
        {ready && marks.length > 0 && <ChartThresholdLabels items={marks} />}
        <ChartState state={state} tier={tier} {...overlay} />
      </div>
      {parts.axes && (hasData || ticks === 'fit') && (
        <div className="k-plot-xaxis k-kpi-xaxis" aria-hidden="true">
          {fitted.length > 0
            ? fitted.map(({ index, left }) => (
                <span key={index} style={{ left }} data-align="start">
                  {labels[index]}
                </span>
              ))
            : axisIndexes(count).map((at, i, all) => (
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
}

/** 轴字的宽：字号 10px（--text-num-sm），字体同 .k-plot-xaxis。 */
const axisTextWidth = () => {
  const font = fontFor(400, 10, '--font-num-small')
  return (text: string) => measureNumeric(text, font)
}

function Line({
  slot,
  series,
  values,
  plot,
  side,
  color,
  gaps,
}: {
  slot: string
  series: XySeries
  values: readonly number[]
  plot: Plot
  side?: 'left' | 'right'
  color: string
  gaps?: GapMode
}) {
  const dotId = useDotId('xy-area')
  const lone = lonePath(values, plot, gaps)
  const [low, high] = plot.domain
  // areaPath 只把 null 当缺口，NaN 会连过去，所以换回 null。
  const filled = series.mark === 'area' ? values.map((value) => (Number.isFinite(value) ? value : null)) : null
  return (
    <g style={{ stroke: color }}>
      {filled && (
        <>
          <defs>
            <DotFill id={dotId} color={`color-mix(in srgb, ${color} 25%, transparent)`} />
          </defs>
          <path
            data-slot={`${slot}-area`}
            stroke="none"
            fill={`url(#${dotId})`}
            d={areaPath(filled, plot, low <= 0 && high >= 0 ? 0 : low, gaps)}
          />
        </>
      )}
      <path
        className="k-kpi-line"
        data-slot={`${slot}-line`}
        data-key={series.key}
        data-side={side}
        data-dashed={series.mark === 'dashed' ? '' : undefined}
        d={linePath(values, plot, gaps)}
      />
      {lone && <path className="k-kpi-line" data-slot={`${slot}-lone`} d={lone} strokeLinecap="round" />}
    </g>
  )
}

const TONE_VALUE: Record<Tone, number> = { up: 1, down: -1, flat: 0 }

function Bars({
  slot,
  series,
  plot,
  place,
  color,
  active,
}: {
  slot: string
  series: XySeries
  plot: Plot
  place: { offset: number; size: number }
  color: string
  active: number | null
}) {
  const paint = (paths: Map<Tone | null, string>, part: string) =>
    [...paths].map(([tone, d]) => (
      <path
        key={`${part}${tone}`}
        className="k-xy-bars"
        data-slot={`${slot}-${part}`}
        data-key={series.key}
        data-tone={tone ?? undefined}
        fill={tone === null ? color : divColor(TONE_VALUE[tone], true)}
        d={d}
      />
    ))
  return (
    <>
      <g data-dim={active === null ? undefined : ''} className="k-xy-group">
        {paint(barPaths(series, plot, place), 'bars')}
      </g>
      {active === null ? null : paint(barPaths(series, plot, place, active), 'bar-active')}
    </>
  )
}

/** 没给共用图例的字时，只列名字的静态图例。 */
export function StaticLegend({ series, colors }: { series: readonly KpiSeries[]; colors: Record<string, string> }) {
  return (
    <ul className="k-kpi-legend" aria-hidden="true">
      {series.map((line) => (
        <li key={line.key}>
          <i style={{ background: line.color ?? colors[line.key] }} />
          {line.label}
        </li>
      ))}
    </ul>
  )
}

/** 绘图区外面套共用图例；没给图例的字就只有绘图区。至少留一条序列：全隐去就成了「没数据」。 */
export function PlotWithLegend({
  series,
  colors,
  labels,
  position,
  hidden,
  onHiddenChange,
  fill,
  tier,
  children,
}: {
  series: readonly XySeries[]
  colors: Record<string, string>
  labels?: ChartLegendLabels
  position?: ChartLegendPosition
  hidden: readonly string[]
  onHiddenChange: (hidden: string[]) => void
  fill: boolean
  tier: ChartTier
  children: ReactNode
}) {
  if (labels === undefined) return children
  return (
    <ChartLegendLayout
      position={position}
      fill={fill}
      legend={
        chartTierParts(tier).legend ? (
          <ChartLegend
            items={series.map((line) => ({
              key: line.key,
              label: line.label,
              color: line.color ?? colors[line.key]!,
              swatch: line.mark === 'bar' ? 'square' : line.mark === 'dashed' ? 'dash' : undefined,
            }))}
            hidden={hidden}
            onHiddenChange={(next) => {
              if (next.length < series.length) onHiddenChange(next)
            }}
            labels={labels}
          />
        ) : null
      }
    >
      {children}
    </ChartLegendLayout>
  )
}
