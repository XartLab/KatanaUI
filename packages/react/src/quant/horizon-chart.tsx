// SPDX-License-Identifier: MIT
// 地平线图：十几个品种的日内收益各叠成一条窄带，一屏看完。每一行把正负值折成几条叠起来的带（颜色越深值越大），正负用发散色 div-*（最外一档 -200，其余 -100；涨跌色只给右边的数字，不上面）。
// 功能参照 Arc 的 Horizon chart（uiarc.dev/components/charts，2026-11-14 读，只取功能），实现原创。
// 交互：所有行共用一个扫读位置（指针在任一行上移动，或键盘 ←→），每行画同一根竖线，右边一列写这一格各行的值（不选中时写最新值）；
//   指针所在的那一行另出 LCD 窗（dataviz §4，KatanaUI #165）：只给这一行，十几行各出一个会叠在一起；键盘扫读时右边一列与读数行就是读数，不出窗。
// 右上三件（dataviz §4：表格视图是无障碍兜底，必须有）：表格一行一个横轴位置、一列一行序列，同 QuantileLayers 的表。
// 不画末点：带是把值折成几层叠的，一个值没有单独的纵坐标可点；最新值写在右边一列。
// 契约接入 1（#288）：三种状态盖在行区上（没有行时留三行高的框）；提示框两种模式（tooltipMode：nearest 默认，只给指针所在那一行，同以前；shared 给这一格全部行）；
// 缺数据（values 里的 null：那一段带断开，右边一列写「—」）；十字线联动（linkGroup + times）：联动的一方不出窗，每行画线、右边一列与读数行就是那一刻的读数。
// 不接图例（每行自己写名字）与变矮三档（高度由行数定，外框不定高）。
import { useState } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { splitLabel } from '../lib/chart/chart-kit/chart-legend-model.ts'
import { tooltipRows, type TooltipMode } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import { horizonBands, horizonMax, HORIZON_BANDS } from './horizon-model.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { SeriesChartTable, type SeriesTableViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { areaPath, makePlot, pct, PLOT_W, type GapMode } from '../lib/chart/series-geometry.ts'

/** 一行：values 里的 null 是缺数据（那一段带断开）。 */
export type HorizonRow = { key: string; label: string; values: readonly (number | null)[] }

export type HorizonChartProps = SeriesTableViewProps &
  ChartStatusProps & {
    rows: readonly HorizonRow[]
    /** 整张图的读屏名。 */
    label: string
    /** 一个值写成什么字（右边一列）；正负号由调用方定。 */
    formatValue: (value: number) => string
    /** 第几个点写成什么（读数行）；不给就没有读数行。 */
    formatX?: (index: number) => string
    /** 几条带。 */
    bands?: number
    /** shared：所有行同一把满刻度（行与行可比）；row：每行各用自己的最大值（看形状）。 */
    scale?: 'shared' | 'row'
    /** 固定满刻度（给了就不按数据算）。 */
    max?: number
    /** 一行的高（px）。 */
    rowHeight?: number
    /** 提示窗：nearest（默认）只给指针所在的那一行；shared 给这一格的全部行。 */
    tooltipMode?: TooltipMode
    /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
    gaps?: GapMode
    /** 联动组：同组的图共用十字线时刻。要 times。 */
    linkGroup?: string | null
    /** 每一格的时刻（毫秒，升序，长度等于最长的一行）；联动要它。 */
    times?: readonly number[]
    className?: string
  }

const areaOf = (heights: readonly number[], height: number, missing: readonly boolean[], gaps?: GapMode): string => {
  if (!heights.some((h) => h > 0)) return ''
  // 只有一个点：这一格占满整行宽（同带的意思），画一块平的，不画成三角（#288 最坏情况里看到）。
  if (heights.length === 1) {
    const y = (height - heights[0]! * height).toFixed(2)
    return `M0,${y}L${PLOT_W},${y}L${PLOT_W},${height}L0,${height}Z`
  }
  // 有缺数据的行走 areaPath（按 gaps 断开）；没有的照旧手写（输出与以前逐字相同）。
  if (missing.some(Boolean)) {
    const plot = makePlot(heights.length, [0, 1], { height, exact: true, padTop: 0, padBottom: 0 })
    return areaPath(
      heights.map((h, i) => (missing[i] ? null : h)),
      plot,
      0,
      gaps,
    )
  }
  const plot = makePlot(heights.length, [0, 1], { height, exact: true, padTop: 0, padBottom: 0 })
  const top = heights.map(
    (h, i) => `${i === 0 ? 'M' : 'L'}${plot.xAt(i).toFixed(2)},${(height - h * height).toFixed(2)}`,
  )
  return `${top.join('')}L${PLOT_W},${height}L0,${height}Z`
}

export function HorizonChart({
  rows,
  label,
  formatValue,
  formatX,
  bands = HORIZON_BANDS,
  scale = 'shared',
  max,
  rowHeight = 24,
  tooltipMode = 'nearest',
  gaps,
  linkGroup = null,
  times,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  actionLabels,
  tableLabel,
  tableXHead,
  source,
  onExport,
  onFullscreen,
  className,
}: HorizonChartProps) {
  const count = rows.reduce((n, row) => Math.max(n, row.values.length), 0)
  const [index, setIndex] = useState<number | null>(null)
  const [hoverRow, setHoverRow] = useState<string | null>(null)
  const [tableView, setTableView] = useState(false)
  const linkTimes = times !== undefined && times.length === count ? times : null
  const { scrub, linkedIndex } = useChartCrosshair({
    group: linkTimes ? linkGroup : null,
    times: linkTimes ?? Array.from({ length: count }, (_, i) => i),
    index,
    onIndexChange: setIndex,
  })
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    rows.some((row) => row.values.some((value) => value !== null && Number.isFinite(value))),
  )
  // 没数据又没给 emptyText（老调用）：照旧画一张空图，不盖状态、不返回 null。
  const ready = status.ready || status.bare
  const shared = max ?? horizonMax(rows.map((row) => row.values))
  const active = ready ? scrub.index : null
  // 读数的格：自己在走取自己的，别的图在走取联动的那一格（只画线与右边一列，不出窗）。
  const shown = active ?? (ready ? linkedIndex : null)
  const crossX = shown === null ? 0 : makePlot(count, [0, 1], { height: 1, exact: true }).xAt(shown)
  const valueText = (value: number | null | undefined) =>
    value === undefined || value === null || !Number.isFinite(value) ? '—' : formatValue(value)

  return (
    <figure
      className={cn('k-hz', className)}
      data-slot="horizon-chart"
      aria-label={label}
      data-state={status.state ?? undefined}
      aria-busy={loading || undefined}
    >
      <div className="k-dist-bar">
        {ready && (
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
          />
        )}
      </div>
      {tableView && ready && (
        <SeriesChartTable
          slot="horizon-table"
          label={tableLabel}
          xHead={tableXHead}
          formatX={formatX}
          columns={rows.map((row) => ({
            key: row.key,
            label: row.label,
            values: row.values.map((value) => value ?? Number.NaN),
            format: formatValue,
          }))}
        />
      )}
      <div
        className="k-hz-rows"
        role="group"
        aria-label={label}
        hidden={tableView && ready}
        data-empty={rows.length === 0 ? '' : undefined}
        style={rows.length === 0 ? { minHeight: Math.max(120, rowHeight * 3) } : undefined}
        {...(ready ? scrub.keys : {})}
      >
        {rows.map((row) => {
          const ceiling = scale === 'row' ? (max ?? horizonMax([row.values])) : shared
          const heights = horizonBands(ready ? row.values : [], ceiling, bands)
          const missing = row.values.map((value) => value === null || !Number.isFinite(value))
          const at = shown === null ? row.values.length - 1 : shown
          const value = ready ? row.values[at] : undefined
          return (
            <div key={row.key} className="k-hz-row" data-slot="horizon-row" data-row={row.key}>
              <span className="k-hz-label" title={row.label}>
                {(() => {
                  // 中间截断（同共用图例）：名字常只在末尾不同（版本号、周期），保留末尾几个字。
                  const { head, tail } = splitLabel(row.label)
                  return (
                    <>
                      <span className="k-hz-label-head">{head}</span>
                      {tail === '' ? null : <span className="k-hz-label-tail">{tail}</span>}
                    </>
                  )
                })()}
              </span>
              <div
                className="k-hz-plot"
                style={{ height: rowHeight }}
                {...(ready ? scrub.pointer : {})}
                onPointerEnter={() => setHoverRow(row.key)}
                onPointerLeave={() => {
                  scrub.pointer.onPointerLeave()
                  setHoverRow(null)
                }}
              >
                <svg viewBox={`0 0 ${PLOT_W} ${rowHeight}`} preserveAspectRatio="none" aria-hidden="true">
                  {heights.positive.map((band, k) => (
                    <path
                      key={`p${k}`}
                      className="k-hz-band"
                      data-slot="horizon-band"
                      data-sign="up"
                      data-band={k}
                      data-outer={k === bands - 1 ? 'true' : undefined}
                      style={{ fillOpacity: (k + 1) / bands }}
                      d={areaOf(band, rowHeight, missing, gaps)}
                    />
                  ))}
                  {heights.negative.map((band, k) => (
                    <path
                      key={`n${k}`}
                      className="k-hz-band"
                      data-slot="horizon-band"
                      data-sign="down"
                      data-band={k}
                      data-outer={k === bands - 1 ? 'true' : undefined}
                      style={{ fillOpacity: (k + 1) / bands }}
                      d={areaOf(band, rowHeight, missing, gaps)}
                    />
                  ))}
                </svg>
                {shown !== null && count > 1 && (
                  <span
                    className="k-plot-cross"
                    data-slot="horizon-cross"
                    data-linked={active === null ? '' : undefined}
                    style={{ left: pct(crossX) }}
                  />
                )}
                {active !== null &&
                  hoverRow === row.key &&
                  (tooltipMode === 'shared' || (value !== undefined && value !== null && Number.isFinite(value))) && (
                    <LcdTooltip
                      style={{ left: pct(crossX), top: 0 }}
                      side={active > (count - 1) / 2 ? 'left' : 'right'}
                      title={formatX?.(active)}
                      rows={
                        tooltipMode === 'shared'
                          ? tooltipRows(
                              'shared',
                              rows.map((r) => ({ key: r.key, label: r.label, values: r.values })),
                              active,
                              0,
                              { format: formatValue, missing: '—' },
                            )
                          : [{ key: row.key, label: row.label, value: valueText(value) }]
                      }
                    />
                  )}
              </div>
              <span
                className="k-hz-value"
                data-slot="horizon-value"
                data-tone={
                  value === undefined || value === null || !Number.isFinite(value) || value === 0
                    ? 'flat'
                    : value > 0
                      ? 'up'
                      : 'down'
                }
              >
                {valueText(value)}
              </span>
            </div>
          )
        })}
        <ChartState state={status.covered ? status.state : null} {...status.overlay} />
      </div>
      {formatX && (
        <div className="k-plot-readout" data-slot="horizon-readout" aria-live="polite" hidden={tableView && ready}>
          {shown !== null ? formatX(shown) : null}
        </div>
      )}
      {source === undefined ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
