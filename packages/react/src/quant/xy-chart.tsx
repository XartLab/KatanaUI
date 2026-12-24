// SPDX-License-Identifier: MIT
// LineChart 与 BarChart 共用的外壳（#543）：图例、均值线、表格视图、三种状态、变矮三档，不对外导出件。功能与键位改自 Arc 的 line-chart、bar-chart
// （github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，main @ f2e04c3 与 v1 @ 25d6972，见 NOTICE 第 12 条）；
// 绘图区是 KpiChart 的那一份（xy-plot.tsx），图例、提示窗、阈值、三种状态、变矮三档、联动照图表契约（#281）用 chart-kit。
// 跟 Arc 不同：缺数断开、不当 0；折线不强制从 0 起，柱总从 0 起；读数在提示窗里；高频刷新的面，不加生长与变形动效；至少留一条序列。
import { useRef, useState, type ReactNode } from 'react'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import type { ChartLegendLabels, ChartLegendPosition } from '../lib/chart/chart-kit/chart-legend.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { SeriesChartTable, type SeriesTableViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import type { ChartThresholdSpec } from '../lib/chart/chart-kit/chart-threshold-model.ts'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import type { TooltipMode } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { chartTierParts, useChartTier } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { unitAxes, warnDroppedUnits, type GapMode } from '../lib/chart/series-geometry.ts'
import { useHeldHeight } from '../lib/chart/chart-kit/use-held-height.ts'
import { cn } from '../lib/cn.ts'
import { hasKpiData, kpiCount } from './kpi-chart-model.ts'
import { meanOf, type XySeries } from './xy-model.ts'
import { PlotWithLegend, StaticLegend, XyPlot } from './xy-plot.tsx'

/** The x axis and the point being read. */
export type XyAxis = {
  /** One short label per point; as many as fit are written, counted back from the latest. An empty string stays blank. */
  labels: readonly string[]
  /** Longer names for the tooltip and screen readers; falls back to labels. */
  titles?: readonly string[]
  /** One time (ms) per point, ascending; needed for linkGroup. */
  times?: readonly number[]
  /** Charts in the same link group share the crosshair time. */
  linkGroup?: string | null
  /** Controlled point index; null when nothing is marked. */
  index?: number | null
  /** Called when the marked point changes (pointer, keys, Esc). */
  onIndexChange?: (index: number | null) => void
}

/** Plot area options shared by LineChart and BarChart. */
export type XyPlotOptions = {
  /** Plot height in pixels (default 160), or 'fill' to take the height of the container and drop parts as it gets short. */
  height?: number | 'fill'
  /** How values are written; a series' own format wins in the tooltip. */
  format?: (value: number) => string
  /** shared (default) lists every series at the point; nearest only the one closest to the pointer. */
  tooltip?: TooltipMode
  /** Point and range thresholds from the chart contract, such as a target; values are in the unit of the left axis. */
  thresholds?: readonly ChartThresholdSpec[]
  /** Name of a mean line across the first visible series, on that series' own axis, such as "Mean"; omit for no line. */
  average?: string
}

export type LinePlotOptions = XyPlotOptions & {
  /** How missing values (null) are drawn: 'break' (default), 'connect' or { maxGap: n }. */
  gaps?: GapMode
}

/** The shared interactive legend. */
export type XyLegend = {
  /** Texts, written by the caller. */
  labels: ChartLegendLabels
  /** auto (default) puts it on the right when wide enough and below when narrow. */
  position?: ChartLegendPosition
  /** Controlled hidden series keys. */
  hidden?: readonly string[]
  /** Series hidden at first (uncontrolled). */
  defaultHidden?: readonly string[]
  /** Called with the new hidden keys; at least one series always stays. */
  onHiddenChange?: (hidden: string[]) => void
}

export type XyChartProps<S, P> = {
  /** Accessible name of the chart. */
  label: string
  /** X axis: labels, times, link group and the controlled point. */
  x: XyAxis
  /** Series in drawing order; null values are missing, not zero. */
  series: readonly S[]
  /** Plot height, value format, tooltip mode, thresholds and mean line. */
  plot?: P
  /** Interactive legend; without it several series are listed statically. */
  legend?: XyLegend
  /** Loading, empty and error states. */
  status?: ChartStatusProps
  /** Table view (always present), export, full screen and source line. */
  view: SeriesTableViewProps
  /** Extra class name on the root. */
  className?: string
}

const NONE: readonly string[] = []

export function XyChart({
  slot,
  page,
  label,
  x,
  series,
  plot = {},
  legend,
  status: statusProps = {},
  view,
  className,
}: XyChartProps<XySeries, LinePlotOptions> & { slot: string; page: number }): ReactNode {
  const root = useRef<HTMLElement>(null)
  const { height = 160, format = String, average } = plot
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const [ownHidden, setOwnHidden] = useState<readonly string[]>(legend?.defaultHidden ?? NONE)
  const [tableView, setTableView] = useState(false)
  const axes = unitAxes(series)
  warnDroppedUnits(slot, axes.dropped)
  const usable = axes.dropped.length > 0 ? series.filter((line) => !axes.dropped.includes(line.key)) : series
  const hidden = legend ? (legend.hidden ?? ownHidden) : NONE
  const drawn = usable.filter((line) => !hidden.includes(line.key))
  const colors = assignSeries(series.map((line) => line.key))
  const count = kpiCount(series)
  const status = chartStatus(statusProps, hasKpiData(drawn))
  const mean = average === undefined || !drawn[0] ? null : meanOf(drawn[0].values)
  const table = tableView && parts.actions && status.ready
  const held = useHeldHeight(root, status.ready)

  const body = (
    <XyPlot
      slot="xy"
      label={label}
      series={drawn}
      count={count}
      axes={axes}
      colors={colors}
      labels={x.labels}
      titles={x.titles}
      format={format}
      gaps={plot.gaps}
      tooltipMode={plot.tooltip}
      thresholds={plot.thresholds}
      mean={mean === null ? undefined : { value: mean, label: `${average} ${(drawn[0]!.format ?? format)(mean)}` }}
      ticks="fit"
      cursor={{ ...x, page }}
      height={height}
      tier={tier}
      state={status.state}
      overlay={status.overlay}
    />
  )

  return (
    <figure
      ref={root}
      className={cn('k-kpi k-xy', className)}
      data-slot={slot}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      data-state={status.state ?? undefined}
      aria-busy={statusProps.loading || undefined}
      style={fill ? undefined : { minHeight: held }}
    >
      {parts.actions && (
        <div className="k-dist-bar">
          {!legend && usable.length > 1 && <StaticLegend series={usable} colors={colors} />}
          <ChartActions
            labels={view.actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={view.onExport}
            onFullscreen={view.onFullscreen}
            onCopyImage={view.onCopyImage}
          />
        </div>
      )}
      {table ? (
        <SeriesChartTable
          slot={`${slot}-table`}
          label={view.tableLabel}
          xHead={view.tableXHead}
          formatX={(index) => x.titles?.[index] ?? x.labels[index] ?? String(index + 1)}
          columns={usable.map((line) => ({
            key: line.key,
            label: line.label,
            values: line.values.map((value) => value ?? Number.NaN),
            format: line.format ?? format,
          }))}
        />
      ) : (
        <PlotWithLegend
          series={usable}
          colors={colors}
          labels={legend?.labels}
          position={legend?.position}
          hidden={hidden}
          onHiddenChange={(next) => {
            setOwnHidden(next)
            legend?.onHiddenChange?.(next)
          }}
          fill={fill}
          tier={tier}
        >
          {body}
        </PlotWithLegend>
      )}
      {view.source !== undefined && tier !== 'minimal' && (
        <figcaption className="k-dist-source">{view.source}</figcaption>
      )}
    </figure>
  )
}
