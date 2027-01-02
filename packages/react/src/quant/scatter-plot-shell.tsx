// SPDX-License-Identifier: MIT
// ConnectedScatter 与 ParamScatter 共用的二维散点框、坐标轴/网格、工具栏、表格视图、状态层、提示窗定位与分级响应外壳。
import { type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { frameAxisTitles, tierFrame } from '../lib/chart/chart-kit/chart-frame.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip, type LcdTooltipRow } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { chartTierParts, useChartTier, useElementSize, type ChartTier } from '../lib/chart/chart-kit/use-chart-tier.ts'
import type { ScatterFrame } from '../lib/chart/scatter-model.ts'
import type { ChartTableRow } from './interactive-svg-chart.tsx'

export const SCATTER_FRAME: ScatterFrame = { width: 640, height: 360, left: 52, top: 14, right: 18, bottom: 40 }

export function useScatterFrame(
  root: RefObject<HTMLElement | null>,
  plotRef: RefObject<HTMLDivElement | null>,
  fill: boolean,
) {
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const size = useElementSize(plotRef)
  const frame = tierFrame(SCATTER_FRAME, fill && size.width > 0 ? size : null, tier)
  return { tier, parts, frame }
}

type Tick = { value: number; at: number }

export type ScatterTooltipData = {
  x: number
  y: number
  title?: string
  rows: readonly LcdTooltipRow[]
}

export type ScatterPlotShellConfig = ChartViewProps &
  ChartStatusProps & {
    rootRef: RefObject<HTMLElement | null>
    plotRef: RefObject<HTMLDivElement | null>
    tier: ChartTier
    parts: ReturnType<typeof chartTierParts>
    frame: ScatterFrame
    fill: boolean
    ready: boolean
    state: ReturnType<typeof chartStatus>['state']
    tableView: boolean
    onTableView: (next: boolean) => void
    figureClass: string
    className?: string
    figureSlot: string
    dataRamp?: string
    tableSlot: string
    tableNumeric: readonly number[]
    tableRows: readonly ChartTableRow[]
    plotClass: string
    plotSlot: string
    svgClass: string
    label: string
    axes: { x: string; y: string }
    xTicks: readonly Tick[]
    yTicks: readonly Tick[]
    formatX: (value: number) => string
    formatY: (value: number) => string
    onKeyDown: (event: KeyboardEvent) => void
    onSvgLeave: () => void
    leaveEvent: 'mouse' | 'pointer'
    marks: ReactNode
    tooltip: ScatterTooltipData | null
    wrapPlot?: (plot: ReactNode) => ReactNode
    afterPlot?: ReactNode
  }

export function ScatterPlotShell({ config }: { config: ScatterPlotShellConfig }) {
  const {
    rootRef,
    plotRef,
    tier,
    parts,
    frame,
    fill,
    ready,
    state,
    tableView,
    onTableView,
    figureClass,
    className,
    figureSlot,
    dataRamp,
    tableSlot,
    tableNumeric,
    tableRows,
    plotClass,
    plotSlot,
    svgClass,
    label,
    axes,
    xTicks,
    yTicks,
    formatX,
    formatY,
    onKeyDown,
    onSvgLeave,
    leaveEvent,
    marks,
    tooltip,
    wrapPlot,
    afterPlot,
    actionLabels,
    tableLabel,
    tableHead,
    onExport,
    onFullscreen,
    onCopyImage,
    source,
    loading = false,
    loadingText,
    emptyText = '',
    emptyDescription,
    error,
  } = config
  const bottom = frame.height - frame.bottom
  const plot = (
    <div ref={plotRef} className={plotClass} data-slot={plotSlot} style={tableView ? { display: 'none' } : undefined}>
      <svg
        className={svgClass}
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
        onMouseLeave={leaveEvent === 'mouse' ? onSvgLeave : undefined}
        onPointerLeave={leaveEvent === 'pointer' ? onSvgLeave : undefined}
      >
        {parts.axes &&
          yTicks.map((tick) => (
            <g key={`y${tick.value}`} className="k-scatter-tick" data-axis="y">
              <line x1={frame.left} x2={frame.width - frame.right} y1={tick.at} y2={tick.at} />
              {ready && (
                <text x={frame.left - 8} y={tick.at} dy="0.35em" textAnchor="end">
                  {formatY(tick.value)}
                </text>
              )}
            </g>
          ))}
        {parts.axes &&
          xTicks.map((tick) => (
            <g key={`x${tick.value}`} className="k-scatter-tick" data-axis="x">
              <line x1={tick.at} x2={tick.at} y1={frame.top} y2={bottom} />
              {ready && (
                <text x={tick.at} y={bottom + 16} textAnchor="middle">
                  {formatX(tick.value)}
                </text>
              )}
            </g>
          ))}
        {frameAxisTitles(tier) && (
          <>
            <text
              className="k-scatter-axis"
              x={(frame.left + frame.width - frame.right) / 2}
              y={frame.height - 4}
              textAnchor="middle"
            >
              {axes.x}
            </text>
            <text className="k-scatter-axis" x={frame.left} y={frame.top - 2} textAnchor="start">
              {axes.y}
            </text>
          </>
        )}
        {marks}
      </svg>
      {tooltip && (
        <LcdTooltip
          style={{ left: `${(tooltip.x / frame.width) * 100}%`, top: `${(tooltip.y / frame.height) * 100}%` }}
          side={tooltip.x > frame.width / 2 ? 'left' : 'right'}
          title={tooltip.title}
          rows={tooltip.rows}
        />
      )}
      <ChartState
        tier={tier}
        {...{
          state,
          ...chartStatus({ loading, error, loadingText, emptyText, emptyDescription }, false).overlay,
        }}
      />
    </div>
  )

  return (
    <figure
      ref={rootRef}
      className={cn(figureClass, className)}
      data-slot={figureSlot}
      data-ramp={dataRamp}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {parts.actions && (
        <div className="k-dist-bar">
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={onTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
            onCopyImage={onCopyImage}
          />
        </div>
      )}
      {tableView && (
        <ChartTable slot={tableSlot} numeric={tableNumeric} label={tableLabel} head={tableHead} rows={tableRows} />
      )}
      {wrapPlot ? wrapPlot(plot) : plot}
      {afterPlot}
      {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
