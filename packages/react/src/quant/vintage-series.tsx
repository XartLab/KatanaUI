// SPDX-License-Identifier: MIT
import { useRef, useState } from 'react'
import { cn } from '../lib/cn.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { LcdTooltip, type LcdTooltipRow } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { linePath, makePlot, pct, PLOT_W } from '../lib/chart/series-geometry.ts'
import {
  knownValue,
  normalizeVintages,
  revisionStats,
  vintageExtent,
  type VintageObservation,
} from './vintage-series-model.ts'
import { ariaNumber } from '../lib/aria-number.ts'

// 按发布时间画的宏观序列（point-in-time，框架第十节：别把后来修订的数当成当时已知）。横轴是统计期，一条线是「当时已知值」
// （默认每期的首次发布值；给 asOf 就是截至那一刻已知的最后一次发布），一条是「最新修订值」；每次发布画一个点，同一期的几个点之间连一条细竖线，
// 线的长短就是修订幅度；下面一条小图画每期修订了多少（最新 − 首次，涨跌发散阶，没修订过的期不画）。
// 坐标、网格、十字线与 LCD 读数复用 SeriesExplorer 的那套（series-geometry、chart-kit、useScrubber，键位同它：←→ 逐点，Shift 三点，Home / End，Esc 清除）。
// 颜色：当时已知 ink-100 实线，最新修订 chart-bench 虚线（事后才看得到的数，灰虚线），都不用橙与蓝。文字全由 props 传。
// 契约接入 1（#288）：三种状态盖在主图上（没有数据时盖 labels.empty，外框照画，不再缩成一行字）；chartHeight='fill' 时按外框高度三档让位
// （矮档不画切换钮、读数、修订小图与图例，最矮只画两条线）；十字线联动（linkGroup，按统计期 period 的时刻对齐；联动的一方在左上角写两个值）。
// 不接：提示框两种模式（提示窗列的是这一期的历次发布，不是几条序列）、共用图例（三选一的切换钮就是图例）、缺数据画法（每期至少有一次发布；asOf 之前没发布的期本来就断开）。

/** 发布点超过这么多期就不画点（只留线与修订竖线）：点是 HTML 叠层，太密也看不清；视觉取值，待定。 */
const DOTS_UP_TO = 72
const X_TICKS = 5
const STRIP_H = 64

export type VintageMode = 'known' | 'latest' | 'both'

export type VintageSeriesLabels = {
  /** 图的读屏名。 */
  chart: string
  /** 切换三个选项那一组的读屏名与各选项的字。 */
  mode: string
  known: string
  latest: string
  both: string
  /** 修订幅度小图的名字（也是读屏名）。 */
  revisions: string
  /** 读数里「累计修订」那一行的名字。 */
  revision: string
  /** 给了 asOf、这一期当时还没发布时，读数里写什么。 */
  notYet: string
  /** 顶上四个读数的名字。 */
  stats: { revised: string; meanAbs: string; bias: string; largest: string }
  /** 没有数据时写的字。 */
  empty: string
}

export type VintageSeriesProps = ChartViewProps &
  Omit<ChartStatusProps, 'emptyText'> & {
    observations: readonly VintageObservation[]
    labels: VintageSeriesLabels
    /** 统计期写成什么（横轴、读数标题、表格第一列）。 */
    formatPeriod: (period: number) => string
    /** 发布时刻写成什么。 */
    formatAt: (at: number) => string
    formatValue: (value: number) => string
    /** 变化与修订写成什么（带正负号）。 */
    formatDelta: (delta: number) => string
    /** 「当时已知」取截至这一刻的最后一次发布；不给取每期首次发布值。 */
    asOf?: number
    defaultMode?: VintageMode
    /** 主图高（px）；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
    chartHeight?: number | 'fill'
    /** 联动组：同组的图共用十字线时刻（按 period 对齐）。 */
    linkGroup?: string | null
    /** 右上小标，例「演示数据」。 */
    badge?: string
    className?: string
  }

export function VintageSeries({
  observations,
  labels,
  formatPeriod,
  formatAt,
  formatValue,
  formatDelta,
  asOf,
  defaultMode = 'both',
  chartHeight = 220,
  badge,
  linkGroup = null,
  loading,
  loadingText,
  emptyDescription,
  error,
  className,
  actionLabels,
  tableLabel,
  tableHead,
  source,
  onExport,
  onFullscreen,
  onCopyImage,
}: VintageSeriesProps) {
  const [mode, setMode] = useState<VintageMode>(defaultMode)
  const [tableView, setTableView] = useState(false)
  const root = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const fill = chartHeight === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(mainRef)
  const H = fill ? (measured > 0 ? measured : 120) : chartHeight
  const rows = normalizeVintages(observations)
  const count = rows.length
  const { scrub, linked, linkedIndex } = useChartCrosshair({
    group: linkGroup,
    times: rows.map((row) => row.period),
    mode: 'point',
  })
  const status = chartStatus({ loading, loadingText, emptyText: labels.empty, emptyDescription, error }, count > 0)
  const active = status.ready ? scrub.index : null

  if (!status.ready) {
    // 加载、出错、没数据：外框与网格照画，状态盖在主图上。
    const frame = makePlot(2, [0, 1], { height: H, tickCount: fill ? chartTickCount(H) : 4 })
    return (
      <figure
        ref={root}
        className={cn('k-vs', className)}
        data-slot="vintage-series"
        data-empty={status.state === 'empty' ? 'true' : undefined}
        data-state={status.state ?? undefined}
        data-tier={tier}
        data-fill={fill ? '' : undefined}
        aria-busy={loading || undefined}
      >
        <div className="k-vs-body">
          <div className="k-vs-plots">
            <div ref={mainRef} className="k-vs-main" style={fill ? undefined : { height: H }} data-slot="vintage-main">
              <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                {parts.axes && <PlotGrid plot={frame} />}
              </svg>
              <ChartState state={status.state} tier={tier} {...status.overlay} />
            </div>
          </div>
        </div>
        {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
      </figure>
    )
  }

  const knownSteps = rows.map((row) => knownValue(row, asOf))
  const known = knownSteps.map((step) => step?.value ?? Number.NaN)
  const latest = rows.map((row) => row.latest.value)
  const stats = revisionStats(rows)
  const plot = makePlot(count, vintageExtent(rows), {
    height: H,
    tickCount: fill ? chartTickCount(H) : 4,
    ...(parts.axes ? {} : { padTop: 2, padBottom: 2 }),
  })
  const revisions = rows.map((row) => row.revision)
  const revExtent = revisions.reduce<[number, number]>(
    (acc, value) => (value === null ? acc : [Math.min(acc[0], value), Math.max(acc[1], value)]),
    [0, 0],
  )
  const strip = makePlot(count, revExtent, { height: STRIP_H, band: true, tickCount: 3, padTop: 6, padBottom: 6 })
  const showKnown = mode !== 'latest'
  const showLatest = mode !== 'known'
  const dots = count <= DOTS_UP_TO
  const xTicks = Math.min(X_TICKS, count)
  const activeRow = active === null ? null : rows[active]!
  // 柱宽是一格的六成，最宽 60（viewBox 单位，约 6%）：只有一两期时不画成一整块（#288 最坏情况里看到）。
  const barW = Math.min(strip.step * 0.6, 60)

  const tip = (): { title: string; rows: LcdTooltipRow[] } | null => {
    if (activeRow === null) return null
    const lines: LcdTooltipRow[] = activeRow.steps.map((step, i) => ({
      key: `s${i}`,
      label: step.note === undefined ? formatAt(step.at) : `${formatAt(step.at)} · ${step.note}`,
      value: `${formatValue(step.value)}${step.delta === null ? '' : ` (${formatDelta(step.delta)})`}`,
    }))
    if (asOf !== undefined && knownSteps[active!] === null)
      lines.unshift({ key: 'not', label: labels.known, value: labels.notYet })
    if (activeRow.revision !== null)
      lines.push({ key: 'rev', label: labels.revision, value: formatDelta(activeRow.revision) })
    return { title: formatPeriod(activeRow.period), rows: lines }
  }
  const tooltip = tip()

  return (
    <figure
      ref={root}
      className={cn('k-vs', className)}
      data-slot="vintage-series"
      data-mode={mode}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
    >
      {parts.actions && (
        <div className="k-vs-bar">
          <ToggleGroup
            size="sm"
            aria-label={labels.mode}
            value={mode}
            onValueChange={(next) => {
              if (next === 'known' || next === 'latest' || next === 'both') setMode(next)
            }}
          >
            <ToggleGroupItem value="known">{labels.known}</ToggleGroupItem>
            <ToggleGroupItem value="latest">{labels.latest}</ToggleGroupItem>
            <ToggleGroupItem value="both">{labels.both}</ToggleGroupItem>
          </ToggleGroup>
          {badge === undefined ? null : <span className="k-vs-badge">{badge}</span>}
          <ChartActions
            labels={actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={onExport}
            onFullscreen={onFullscreen}
            onCopyImage={onCopyImage}
          />
        </div>
      )}
      {parts.legend && (
        <dl className="k-vs-stats" data-slot="vintage-stats">
          <div data-metric="revised">
            <dt>{labels.stats.revised}</dt>
            <dd>
              {stats.revised} / {count}
            </dd>
          </div>
          <div data-metric="meanAbs">
            <dt>{labels.stats.meanAbs}</dt>
            <dd>{stats.meanAbs === null ? '—' : formatValue(stats.meanAbs)}</dd>
          </div>
          <div data-metric="bias">
            <dt>{labels.stats.bias}</dt>
            <dd>{stats.bias === null ? '—' : formatDelta(stats.bias)}</dd>
          </div>
          <div data-metric="largest">
            <dt>{labels.stats.largest}</dt>
            <dd>
              {stats.largest === null
                ? '—'
                : `${formatPeriod(stats.largest.period)} ${formatDelta(stats.largest.revision)}`}
            </dd>
          </div>
        </dl>
      )}
      {tableView && parts.actions && (
        <ChartTable
          slot="vintage-series-table"
          numeric={[2, 3, 4]}
          label={tableLabel}
          head={tableHead}
          rows={rows.flatMap((row) =>
            row.steps.map((step, i) => ({
              key: `${row.period}-${i}`,
              cells: [
                formatPeriod(row.period),
                formatAt(step.at),
                formatValue(step.value),
                step.delta === null ? '—' : formatDelta(step.delta),
                i === 0 ? '—' : formatDelta(step.value - row.first.value),
              ],
            })),
          )}
        />
      )}
      <div hidden={tableView && parts.actions} className="k-vs-body" data-parts={parts.axes ? undefined : 'data-only'}>
        <div
          className="k-vs-plots"
          role="slider"
          aria-label={labels.chart}
          aria-valuemin={0}
          aria-valuemax={ariaNumber(Math.max(0, count - 1))}
          aria-valuenow={ariaNumber(active ?? count - 1)}
          aria-valuetext={(() => {
            const row = rows[active ?? count - 1]!
            const step = knownSteps[active ?? count - 1]
            return `${formatPeriod(row.period)}  ${labels.known} ${step ? formatValue(step.value) : labels.notYet}  ${labels.latest} ${formatValue(row.latest.value)}`
          })()}
          data-slot="vintage-chart"
          {...scrub.props}
        >
          <div ref={mainRef} className="k-vs-main" style={fill ? undefined : { height: H }} data-slot="vintage-main">
            <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              {parts.axes && <PlotGrid plot={plot} />}
              {showKnown &&
                showLatest &&
                rows.map((row, i) =>
                  row.revision === null ? null : (
                    <line
                      key={row.period}
                      className="k-vs-span"
                      data-slot="vintage-span"
                      x1={plot.xAt(i)}
                      x2={plot.xAt(i)}
                      y1={plot.yAt(row.first.value)}
                      y2={plot.yAt(row.latest.value)}
                    />
                  ),
                )}
              {showLatest && <path className="k-vs-latest" data-slot="vintage-latest" d={linePath(latest, plot)} />}
              {showKnown && <path className="k-vs-known" data-slot="vintage-known" d={linePath(known, plot)} />}
            </svg>
            {parts.axes && <PlotYAxis plot={plot} format={formatValue} />}
            {active === null && linked && linkedIndex !== null && parts.axes && (
              <>
                <span
                  className="k-plot-cross"
                  data-slot="vintage-cross"
                  data-linked=""
                  style={{ left: pct(plot.xAt(linkedIndex)) }}
                />
                <CrosshairReadout
                  title={formatPeriod(rows[linkedIndex]!.period)}
                  rows={[
                    ...(showKnown
                      ? [
                          {
                            key: 'known',
                            label: labels.known,
                            value: knownSteps[linkedIndex]
                              ? formatValue(knownSteps[linkedIndex]!.value)
                              : labels.notYet,
                          },
                        ]
                      : []),
                    ...(showLatest
                      ? [{ key: 'latest', label: labels.latest, value: formatValue(rows[linkedIndex]!.latest.value) }]
                      : []),
                  ]}
                  ticks={parts.axes ? plot.ticks.map((tick) => tick.y) : undefined}
                  plotHeight={H}
                />
              </>
            )}
            {dots &&
              parts.axes &&
              rows.map((row, i) =>
                row.steps.map((step, s) => {
                  const last = s === row.steps.length - 1
                  const knownStep = knownSteps[i]
                  const isKnown = knownStep !== null && knownStep!.at === step.at && knownStep!.value === step.value
                  const role = isKnown ? 'known' : last ? 'latest' : 'mid'
                  if (role === 'known' ? !showKnown : role === 'latest' ? !showLatest : !(showKnown && showLatest))
                    return null
                  return (
                    <i
                      key={`${row.period}-${s}`}
                      className="k-vs-dot"
                      data-slot="vintage-release"
                      data-role={role}
                      data-active={active === i ? 'true' : undefined}
                      style={{ left: pct(plot.xAt(i)), top: plot.yAt(step.value) }}
                    />
                  )
                }),
              )}
            {active !== null && tooltip !== null && (
              <>
                <span className="k-plot-cross" data-slot="vintage-cross" style={{ left: pct(plot.xAt(active)) }} />
                <LcdTooltip
                  className="k-vs-tip"
                  style={{ left: pct(plot.xAt(active)), top: 0 }}
                  side={active > count / 2 ? 'left' : 'right'}
                  title={tooltip.title}
                  rows={tooltip.rows}
                />
              </>
            )}
          </div>
          {parts.legend && (
            <div className="k-vs-strip" style={{ height: STRIP_H }} data-slot="vintage-revisions">
              <svg viewBox={`0 0 ${PLOT_W} ${STRIP_H}`} preserveAspectRatio="none" aria-hidden="true">
                <line className="k-plot-zero" x1={0} x2={PLOT_W} y1={strip.yAt(0)} y2={strip.yAt(0)} />
                {rows.map((row, i) => {
                  if (row.revision === null || row.revision === 0) return null
                  const y0 = strip.yAt(0)
                  const y1 = strip.yAt(row.revision)
                  return (
                    <rect
                      key={row.period}
                      className="k-vs-rev"
                      data-slot="vintage-rev"
                      data-tone={row.revision > 0 ? 'up' : 'down'}
                      data-active={active === i ? 'true' : undefined}
                      x={strip.xAt(i) - barW / 2}
                      y={Math.min(y0, y1)}
                      width={barW}
                      height={Math.max(0.5, Math.abs(y1 - y0))}
                    />
                  )
                })}
              </svg>
              <span className="k-vs-strip-title">{labels.revisions}</span>
              {active !== null && <span className="k-plot-cross" style={{ left: pct(plot.xAt(active)) }} />}
            </div>
          )}
        </div>
        {parts.axes && (
          <div className="k-plot-xaxis k-vs-xaxis" aria-hidden="true">
            {Array.from({ length: xTicks }, (_, i) => {
              const at = xTicks === 1 ? 0 : Math.round((i / (xTicks - 1)) * (count - 1))
              return (
                <span
                  key={at}
                  style={{ left: pct(plot.xAt(at)) }}
                  data-align={i === 0 ? 'start' : i === xTicks - 1 ? 'end' : 'mid'}
                >
                  {formatPeriod(rows[at]!.period)}
                </span>
              )
            })}
          </div>
        )}
        {parts.legend && (
          <div className="k-vs-legend" data-slot="vintage-legend">
            <span className="k-vs-key" data-role="known" hidden={!showKnown}>
              <i aria-hidden="true" />
              {labels.known}
            </span>
            <span className="k-vs-key" data-role="latest" hidden={!showLatest}>
              <i aria-hidden="true" />
              {labels.latest}
            </span>
          </div>
        )}
      </div>
      {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
