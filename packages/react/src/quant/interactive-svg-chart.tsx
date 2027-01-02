// SPDX-License-Identifier: MIT
// Ridgeline 与 SlopeChart 共用的图框外壳与纵向键盘漫游钩子（图动作、表格视图、三态遮罩、SVG 画布、读数行、来源注）。
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { useChartTarget } from './chart-target.ts'

export type ChartTableRow = {
  key: string
  cells: readonly ReactNode[]
}

export function useVerticalChartRoving<T extends { id: string }>(items: readonly T[], order?: readonly number[]) {
  const [hover, setHover] = useChartTarget(items)
  const [focus, setFocus] = useChartTarget(items)
  const [tab, setTab] = useChartTarget(items)
  const refs = useRef<(SVGGElement | null)[]>([])
  const active = hover ?? focus
  const stop = tab ?? (order ? (order[0] ?? 0) : 0)
  const onKey = (event: KeyboardEvent) => {
    let next: number | undefined
    if (order) {
      const at = order.indexOf(stop)
      next =
        event.key === 'ArrowDown'
          ? order[Math.min(order.length - 1, at + 1)]
          : event.key === 'ArrowUp'
            ? order[Math.max(0, at - 1)]
            : event.key === 'Home'
              ? order[0]
              : event.key === 'End'
                ? order.at(-1)
                : undefined
    } else {
      const last = items.length - 1
      next =
        event.key === 'ArrowDown'
          ? Math.min(last, stop + 1)
          : event.key === 'ArrowUp'
            ? Math.max(0, stop - 1)
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? last
                : undefined
    }
    if (next === undefined) return
    event.preventDefault()
    setTab(next)
    refs.current[next]?.focus()
  }
  const setRef = (index: number, node: SVGGElement | null) => {
    refs.current[index] = node
  }
  return { hover, setHover, focus, setFocus, setTab, setRef, active, stop, onKey }
}

export type VerticalChartRoving = ReturnType<typeof useVerticalChartRoving>

export type InteractiveSvgChartConfig = ChartViewProps &
  ChartStatusProps & {
    hasData: boolean
    figureClass: string
    className?: string
    slot: string
    label: string
    tableSlot: string
    tableNumeric?: readonly number[]
    tableRows: readonly ChartTableRow[]
    svgClass: string
    viewBox: string
    onKeyDown: (event: KeyboardEvent) => void
    onMouseLeave: () => void
    readoutClass: string
    readout: ReactNode
  }

export function InteractiveSvgChart({ config, children }: { config: InteractiveSvgChartConfig; children: ReactNode }) {
  const {
    hasData,
    figureClass,
    className,
    slot,
    label,
    tableSlot,
    tableNumeric,
    tableRows,
    svgClass,
    viewBox,
    onKeyDown,
    onMouseLeave,
    readoutClass,
    readout,
    actionLabels,
    tableLabel,
    tableHead,
    onExport,
    onFullscreen,
    onCopyImage,
    source,
    loading,
    loadingText,
    emptyText,
    emptyDescription,
    error,
  } = config
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, hasData)
  const [tableView, setTableView] = useState(false)
  const figCls = `${figureClass}${className ? ` ${className}` : ''}`

  if (!status.ready && status.covered)
    return (
      <figure
        className={figCls}
        data-slot={slot}
        data-state={status.state ?? undefined}
        aria-busy={loading || undefined}
      >
        <div className="k-chart-frame" aria-label={label} role="group">
          <ChartState state={status.state} {...status.overlay} />
        </div>
      </figure>
    )

  return (
    <figure className={figCls} data-slot={slot}>
      <div className="k-dist-bar">
        <ChartActions
          labels={actionLabels}
          tableView={tableView}
          onTableView={setTableView}
          onExport={onExport}
          onFullscreen={onFullscreen}
          onCopyImage={onCopyImage}
        />
      </div>
      {tableView && (
        <ChartTable slot={tableSlot} numeric={tableNumeric} label={tableLabel} head={tableHead} rows={tableRows} />
      )}
      <svg
        style={tableView ? { display: 'none' } : undefined}
        className={svgClass}
        viewBox={viewBox}
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
        onMouseLeave={onMouseLeave}
      >
        {children}
      </svg>
      <output className={readoutClass} hidden={tableView}>
        {readout}
      </output>
      {source === undefined ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}

export function SvgRovingGroup({
  roving,
  index,
  id,
  className,
  tone,
  label,
  onSelect,
  children,
}: {
  roving: VerticalChartRoving
  index: number
  id: string
  className: string
  tone?: string
  label: string
  onSelect?: () => void
  children: ReactNode
}) {
  return (
    <g
      ref={(node) => {
        roving.setRef(index, node)
      }}
      className={className}
      data-id={id}
      data-tone={tone}
      data-dim={roving.active !== null && roving.active !== index ? 'true' : 'false'}
      role="img"
      aria-label={label}
      tabIndex={index === roving.stop ? 0 : -1}
      onMouseEnter={() => roving.setHover(index)}
      onFocus={() => {
        roving.setFocus(index)
        roving.setTab(index)
      }}
      onBlur={() => roving.setFocus(null)}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (event) => {
              if (event.key === 'Enter') onSelect()
            }
          : undefined
      }
    >
      {children}
    </g>
  )
}
