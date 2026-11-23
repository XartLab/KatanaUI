// SPDX-License-Identifier: MIT
// 季节性图（#147，对照 TradingView 小组件 Seasonals：只取给用户看什么、怎么点，不嵌、不抄代码）：各年同期叠在一张图上，
// 横轴是一年里的位置（366 格日历，月份标在每月正中，月初画竖网格），纵轴是相对年初基准的涨跌幅；今年一条加粗、用主墨色，压在最上面，
// 末端一个点旁标今年至今的涨跌幅；往年用 series-1..7（从最近一年起分配，第 8 年起折进 series-other 灰），细线。
// 顶上一排图例是按钮，一年一个，点了开关那一年（aria-pressed），关掉的年份不参与纵轴范围；读数用 SeriesExplorer 那套（useScrubber、十字线、LCD 读数）。
// 键位：← → 一天，Shift 三天，PageUp / PageDown 上一个 / 下一个月初，Home / End 年头年尾，Esc 清除；没选中时第一下落在今年最后一个点。
// 文字与数的写法全由 props 传，包里不带语言与数据源。
import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { useScrubber } from '../lib/use-scrubber.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { EndMarker } from '../lib/chart/chart-kit/end-marker.tsx'
import { LcdTooltip, type LcdTooltipRow } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { makePlot, pct, PLOT_W, type Plot } from '../lib/chart/series-geometry.ts'
import {
  changeAt,
  MONTH_START,
  monthClose,
  monthStep,
  SEASON_DAYS,
  seasonExtent,
  seasonLines,
  type SeasonalYear,
  type SeasonLine,
} from './seasonal-chart-model.ts'

/** 今年那条线的颜色：主墨色（Graphite 下近白），不用信号色。 */
const CURRENT_COLOR = 'var(--k-content-primary-foreground)'

export type SeasonalChartLabels = {
  /** Accessible name of the plot (role=slider), for example "Seasonality, change from the start of the year". */
  chart: string
  /** Accessible name of the legend group whose buttons switch years on and off. */
  legend: string
  /** Twelve month names, January first: the x axis and the table rows. */
  months: readonly string[]
  /** Head of the first table column (the month). */
  month: string
  /** Text shown when no year has data. */
  empty: string
}

export type SeasonalChartProps = Omit<ChartViewProps, 'tableHead'> & {
  /** Years from oldest to newest; each point is a calendar slot and a price, the chart works out the change. */
  years: readonly SeasonalYear[]
  /** All text: accessible names, month names, table head, empty state. */
  labels: SeasonalChartLabels
  /** How to write a calendar slot in the readout (slotDate gives the month and date). */
  formatDay: (day: number) => string
  /** How to write a change in percent (1.5 is 1.5%) in the readout, legend, end label and table. */
  formatChange: (change: number) => string
  /** How to write the y-axis ticks; formatChange when omitted. */
  formatAxis?: (change: number) => string
  /** Key of the year drawn bold as this year; the last year when omitted. */
  current?: string
  /** Keys of the years switched off (controlled). */
  hidden?: readonly string[]
  /** Keys of the years switched off at first (uncontrolled). */
  defaultHidden?: readonly string[]
  /** Called with the new list of switched-off keys when a legend button is pressed. */
  onHiddenChange?: (hidden: string[]) => void
  /** Height of the plot in px. */
  chartHeight?: number
  /** Small tag at the top right, for example "Demo data". */
  badge?: string
  /** Extra class name on the root. */
  className?: string
}

/** 一年的折线：按格从早到晚连起来，位数与 linePath 一样。只有一个点时只有 M，画不出线（读数里照样有它）。 */
const pathOf = (line: SeasonLine, plot: Plot) =>
  line.points
    .map((point, i) => `${i === 0 ? 'M' : 'L'}${plot.xAt(point.day).toFixed(2)},${plot.yAt(point.change).toFixed(2)}`)
    .join('')

const colorStyle = (color: string, extra?: CSSProperties) => ({ '--k-sc-color': color, ...extra }) as CSSProperties

export function SeasonalChart({
  years,
  labels,
  formatDay,
  formatChange,
  formatAxis = formatChange,
  current,
  hidden,
  defaultHidden = [],
  onHiddenChange,
  chartHeight = 240,
  badge,
  className,
  actionLabels,
  tableLabel,
  source,
  onExport,
  onFullscreen,
}: SeasonalChartProps) {
  const [innerHidden, setInnerHidden] = useState<readonly string[]>(defaultHidden)
  const [tableView, setTableView] = useState(false)
  const scrub = useScrubber({ count: SEASON_DAYS, mode: 'point' })
  const lines = seasonLines(years)

  if (lines.length === 0)
    return (
      <div className={cn('k-sc', className)} data-slot="seasonal-chart" data-empty="true">
        <p className="k-sc-empty">{labels.empty}</p>
      </div>
    )

  const off = new Set(hidden ?? innerHidden)
  const currentLine = lines.find((line) => line.key === current) ?? lines[lines.length - 1]!
  const isCurrent = (line: SeasonLine) => line.key === currentLine.key
  const past = lines.filter((line) => !isCurrent(line))
  // 往年从最近一年起取 series-1..7（给完整列表：关掉某年不重新上色），今年是主墨色。
  const colors: Record<string, string> = {
    ...assignSeries(past.map((line) => line.key).reverse()),
    [currentLine.key]: CURRENT_COLOR,
  }
  // 图例、读数、表格的次序：今年在前，往年从近到远。
  const ordered = [currentLine, ...past.toReversed()]
  const visible = ordered.filter((line) => !off.has(line.key))
  const plot = makePlot(SEASON_DAYS, seasonExtent(visible.length ? visible : lines), { height: chartHeight })
  // 往年最后一个交易日之后沿用到年底；今年没到的日子不读。
  const valueAt = (line: SeasonLine, day: number) => changeAt(line, day, !isCurrent(line))
  const lastPoint = currentLine.points[currentLine.points.length - 1]!
  const anchor = lastPoint.day
  const active = scrub.index
  const readDay = active ?? anchor
  const reading = visible.map((line) => ({ line, value: valueAt(line, readDay) }))
  const written = (value: number | null) => (value === null ? '—' : formatChange(value))

  const toggle = (key: string) => {
    const next = off.has(key) ? [...off].filter((item) => item !== key) : [...off, key]
    if (hidden === undefined) setInnerHidden(next)
    onHiddenChange?.(next)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault()
      scrub.set(monthStep(readDay, event.key === 'PageUp' ? -1 : 1))
      return
    }
    // 没选中时第一下落在今年最后一个点（共用的扫读落在最后一格，季节图的「最新」是今天在年里的位置）。
    if (active === null && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      scrub.set(anchor)
      return
    }
    scrub.keys.onKeyDown(event)
  }
  const tooltipRows: LcdTooltipRow[] = reading.map(({ line, value }) => ({
    key: line.key,
    label: line.label,
    value: written(value),
    swatch: colors[line.key],
  }))
  // 往年先画（远的在下），今年最后画，压在最上面。
  const drawOrder = [...visible.filter((line) => !isCurrent(line)).toReversed(), ...visible.filter(isCurrent)]

  return (
    <figure className={cn('k-sc', className)} data-slot="seasonal-chart">
      <div className="k-sc-bar">
        <div className="k-sc-legend" role="group" aria-label={labels.legend} data-slot="seasonal-legend">
          {ordered.map((line) => {
            const last = line.points[line.points.length - 1]!
            return (
              <button
                key={line.key}
                type="button"
                className="k-sc-key"
                data-slot="seasonal-key"
                data-year={line.key}
                data-current={isCurrent(line) ? 'true' : undefined}
                aria-pressed={!off.has(line.key)}
                style={colorStyle(colors[line.key]!)}
                onClick={() => toggle(line.key)}
              >
                <i aria-hidden="true" />
                <span className="k-sc-key-name">{line.label}</span>
                <span className="k-sc-key-value">{formatChange(last.change)}</span>
              </button>
            )
          })}
        </div>
        {badge === undefined ? null : <span className="k-sc-badge">{badge}</span>}
        <ChartActions
          labels={actionLabels}
          tableView={tableView}
          onTableView={setTableView}
          onExport={onExport}
          onFullscreen={onFullscreen}
        />
      </div>
      {tableView && (
        <ChartTable
          slot="seasonal-chart-table"
          numeric={ordered.map((_, i) => i + 1)}
          label={tableLabel}
          head={[labels.month, ...ordered.map((line) => line.label)]}
          rows={MONTH_START.map((_, month) => ({
            key: String(month),
            cells: [
              labels.months[month] ?? String(month + 1),
              ...ordered.map((line) => written(monthClose(line, month))),
            ],
          }))}
        />
      )}
      <div hidden={tableView} className="k-sc-body">
        <div
          className="k-sc-plot"
          role="slider"
          aria-label={labels.chart}
          aria-valuemin={0}
          aria-valuemax={SEASON_DAYS - 1}
          aria-valuenow={readDay}
          aria-valuetext={[
            formatDay(readDay),
            ...reading.map(({ line, value }) => `${line.label} ${written(value)}`),
          ].join('  ')}
          data-slot="seasonal-plot"
          tabIndex={0}
          onPointerMove={scrub.pointer.onPointerMove}
          onPointerLeave={scrub.pointer.onPointerLeave}
          onKeyDown={onKeyDown}
          onBlur={scrub.keys.onBlur}
        >
          <div className="k-sc-main" style={{ height: chartHeight }} data-slot="seasonal-main">
            <svg viewBox={`0 0 ${PLOT_W} ${chartHeight}`} preserveAspectRatio="none" aria-hidden="true">
              <PlotGrid plot={plot} />
              {MONTH_START.slice(1).map((start) => (
                <line
                  key={start}
                  className="k-ck-grid"
                  data-slot="seasonal-month-grid"
                  x1={plot.xAt(start)}
                  x2={plot.xAt(start)}
                  y1={0}
                  y2={chartHeight}
                />
              ))}
              <line className="k-plot-zero" x1={0} x2={PLOT_W} y1={plot.yAt(0)} y2={plot.yAt(0)} />
              {drawOrder.map((line) => (
                <path
                  key={line.key}
                  className="k-sc-line"
                  data-slot="seasonal-line"
                  data-year={line.key}
                  data-current={isCurrent(line) ? 'true' : undefined}
                  style={colorStyle(colors[line.key]!)}
                  d={pathOf(line, plot)}
                />
              ))}
            </svg>
            <PlotYAxis plot={plot} format={formatAxis} />
            {active === null && !off.has(currentLine.key) && (
              <EndMarker
                x={plot.xAt(anchor)}
                y={plot.yAt(lastPoint.change)}
                side={anchor > SEASON_DAYS / 2 ? 'left' : 'right'}
                value={formatChange(lastPoint.change)}
              />
            )}
            {active !== null && (
              <>
                <span className="k-plot-cross" data-slot="seasonal-cross" style={{ left: pct(plot.xAt(active)) }} />
                {reading.map(({ line, value }) =>
                  value === null ? null : (
                    <i
                      key={line.key}
                      className="k-sc-dot"
                      data-slot="seasonal-dot"
                      data-current={isCurrent(line) ? 'true' : undefined}
                      style={colorStyle(colors[line.key]!, { left: pct(plot.xAt(active)), top: plot.yAt(value) })}
                    />
                  ),
                )}
                <LcdTooltip
                  className="k-sc-tip"
                  style={{ left: pct(plot.xAt(active)), top: 0 }}
                  side={active > SEASON_DAYS / 2 ? 'left' : 'right'}
                  title={formatDay(active)}
                  rows={tooltipRows}
                />
              </>
            )}
          </div>
        </div>
        <div className="k-plot-xaxis k-sc-xaxis" aria-hidden="true">
          {MONTH_START.map((start, month) => (
            <span
              key={start}
              style={{ left: pct(plot.xAt((start + (MONTH_START[month + 1] ?? SEASON_DAYS)) / 2)) }}
              data-align="mid"
              data-odd={month % 2 === 1 ? 'true' : undefined}
            >
              {labels.months[month]}
            </span>
          ))}
        </div>
      </div>
      {source === undefined ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
