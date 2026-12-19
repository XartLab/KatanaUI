// SPDX-License-Identifier: MIT
// 水下回撤图（#120，对照 MultiCharts 的 Strategy Performance Report 的 Drawdown 页）：权益距历史最高的回撤百分比随时间的面积图，
// 标出最大回撤段（前高到恢复的一段底色）、谷底读数与恢复时长。横轴是时间，定义域与刻度写法同 EquityCurve（xDomain / xTicks / formatTime），
// 两张图叠着放时左侧留白一致（--k-plot-gutter 56px），同一时刻落在同一列。面是点阵纹理（chart-kit 的 DotFill），不用实色。
// 数据由调用方给（drawdown 是小数，≤ 0）；包里不带语言，文字与数值格式都由调用方传。纯逻辑在 underwater-model.ts。
// 契约接入 1（#288）：三种状态（没点时给了 emptyText 才盖空态，否则照旧不画）；缺数据（drawdown 为 null，按 gaps 画；最大回撤段只在有数的点里找）；
// height='fill' 时按外框高度三档让位；联动的一方在左上角写那一刻的回撤。只有一条序列，提示框的两种模式结果相同，不另设。没有图例（只一条，标题行的色块就是）。
import { useRef, useState, type PointerEvent } from 'react'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { CrosshairReadout } from '../lib/chart/chart-kit/crosshair-readout.tsx'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../lib/chart/chart-kit/use-chart-tier.ts'
import { cn } from '../lib/cn.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { DotFill, useDotId } from '../lib/chart/chart-kit/dot-fill.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import { useChartCrosshair } from '../lib/chart/chart-kit/use-chart-crosshair.ts'
import { timeTickCount, useElementWidth } from '../lib/chart/chart-kit/use-element-width.ts'
import {
  areaPath,
  linePath,
  lonePath,
  niceTicks,
  pct,
  PLOT_W,
  type GapMode,
  type Plot,
} from '../lib/chart/series-geometry.ts'
import { defaultTimeTicks, timeX } from './equity-curve-model.ts'
import { maxDrawdownSegment } from './underwater-model.ts'
import { ariaNumber } from '../lib/aria-number.ts'

export type UnderwaterChartLabels = {
  /** 回撤的名字（图例、提示窗）。 */
  drawdown: string
  /** 「最大回撤」。 */
  maxDrawdown: string
  /** 「前高到谷底」。 */
  fall: string
  /** 「恢复」（谷底回到前高用了多久）。 */
  recovery: string
  /** 到末点还没回到前高时恢复一栏写什么，如「尚未恢复」。 */
  notRecovered: string
  /** 整段都没有回撤时写什么，如「没有回撤」。 */
  noDrawdown: string
}

/** 传给 `points` 的点：drawdown 为 null 是这一刻没数（按 gaps 画，默认断开）。UnderwaterPoint 仍可直接传。 */
export type UnderwaterInputPoint = { time: number; drawdown: number | null }

export type UnderwaterChartProps = ChartViewProps &
  ChartStatusProps & {
    points: readonly UnderwaterInputPoint[]
    /** 标题：一行只写名字。 */
    title: string
    /** 整张图的读屏名。 */
    label: string
    /** 横轴定义域 [起, 止]（毫秒）；与 EquityCurve 画同一段时间时两边用同一对值（或同一组点的首末时刻）。不给就取 points 的首末点。 */
    xDomain?: readonly [number, number]
    /** 横轴刻度：写法同 EquityCurve；不给就在定义域里均分 5 个，用 formatTime 写。 */
    xTicks?: (start: number, end: number) => readonly { time: number; label: string }[]
    formatTime: (time: number) => string
    /** 回撤的写法：参数是小数（-0.12），如「-12.0%」。纵轴刻度、读数、提示窗都用它。 */
    formatPercent: (value: number) => string
    /** 时长的写法：参数是毫秒，如「12 天」。 */
    formatDuration: (ms: number) => string
    labels: UnderwaterChartLabels
    /** 联动组（lib/link-group）：同组的图（如同一张时间轴上的 EquityCurve）共用十字线时刻，指针在一张上走，另一张同一时刻画线；null 或不给是不联动。 */
    linkGroup?: string | null
    /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
    gaps?: GapMode
    /** 绘图区高度（px），默认 120；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
    height?: number | 'fill'
    className?: string
  }

const HEIGHT = 120
const PAD = { top: 8, bottom: 8 }

export function UnderwaterChart({
  points,
  title,
  label,
  xDomain,
  xTicks,
  formatTime,
  formatPercent,
  formatDuration,
  labels,
  linkGroup = null,
  gaps,
  height = HEIGHT,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  actionLabels,
  tableLabel,
  tableHead,
  source,
  onExport,
  onFullscreen,
  onCopyImage,
  className,
}: UnderwaterChartProps) {
  const root = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(mainRef)
  const plotWidth = useElementWidth(mainRef)
  const H = fill ? (measured > 0 ? measured : HEIGHT) : height
  const [table, setTable] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const dotId = useDotId('uw')
  const start = xDomain?.[0] ?? points[0]?.time ?? 0
  const end = xDomain?.[1] ?? points[points.length - 1]?.time ?? 0
  // 定义域比点窄时（和只画一段的权益曲线对齐）只画落在里面的点；最大回撤也只在这一段里找。
  const shown = xDomain === undefined ? points : points.filter((p) => p.time >= start && p.time <= end)
  const count = shown.length
  const {
    scrub,
    time: crossTime,
    linked,
    linkedIndex,
  } = useChartCrosshair({
    group: linkGroup,
    times: shown.map((p) => p.time),
    index: hover,
    onIndexChange: setHover,
  })
  // 有数的点（最大回撤段只在这些点里找，下标换回 shown 的下标）。
  const clean = shown.flatMap((p, i) => (p.drawdown === null ? [] : [{ time: p.time, drawdown: p.drawdown, at: i }]))
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, clean.length > 0)
  if (status.bare) return null
  const ready = status.ready

  const cleanSegment = ready ? maxDrawdownSegment(clean) : null
  const segment = cleanSegment && {
    ...cleanSegment,
    peakIndex: clean[cleanSegment.peakIndex]!.at,
    troughIndex: clean[cleanSegment.troughIndex]!.at,
    endIndex: clean[cleanSegment.endIndex]!.at,
    recoveryIndex: cleanSegment.recoveryIndex === null ? null : clean[cleanSegment.recoveryIndex]!.at,
  }
  const deepest = Math.min(0, ...clean.map((p) => p.drawdown))
  const nice = niceTicks(deepest, 0, fill ? chartTickCount(H) : 4)
  const low = Math.min(nice.domain[0], deepest)
  const top = parts.axes ? PAD.top : 2
  const bottom = H - (parts.axes ? PAD.bottom : 2)
  // 0 在最上，往下越深；全是 0 时区间退化，画一条平线。
  const yAt = (value: number) => (low === 0 ? top : top + (value / low) * (bottom - top))
  const xAt = (index: number) => timeX(shown[index]!.time, start, end)
  const plot: Plot = {
    count,
    domain: [low, 0],
    xAt,
    yAt,
    step: PLOT_W,
    ticks: nice.ticks.filter((tick) => tick <= 0 && tick >= low).map((value) => ({ value, y: yAt(value) })),
  }
  // 路径用 series-geometry：不带 null 时与以前手写的那串逐字相同（同样 toFixed(2)、同样闭合到 0 线）。
  const values = shown.map((p) => p.drawdown)
  const line = ready ? linePath(values, plot, gaps) : ''
  const lone = ready ? lonePath(values, plot, gaps) : ''
  const area = !ready || deepest === 0 ? '' : areaPath(values, plot, 0, gaps)
  const ticks = (xTicks ?? ((a, b) => defaultTimeTicks(a, b, timeTickCount(plotWidth), formatTime)))(start, end)
  const active = ready ? scrub.index : null
  const lastKnown = clean.at(-1)?.at ?? count - 1
  const marked = shown[active ?? lastKnown] ?? { time: start, drawdown: null }
  const ddText = (value: number | null) => (value === null ? '—' : formatPercent(value))

  // 悬停取横向最近的点（点不等距，不能按格数换算）。
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!(box.width > 0)) return
    const at = ((event.clientX - box.left) / box.width) * PLOT_W
    let nearest = 0
    for (let index = 1; index < count; index++)
      if (Math.abs(xAt(index) - at) <= Math.abs(xAt(nearest) - at)) nearest = index
    if (ready) scrub.set(nearest)
  }
  const segLeft = segment ? xAt(segment.peakIndex) : 0
  const segRight = segment ? xAt(segment.endIndex) : 0

  return (
    <figure
      ref={root}
      className={cn('k-uw', className)}
      data-slot="underwater-chart"
      data-state={status.state ?? undefined}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {tier !== 'minimal' && (
        <div className="k-uw-head">
          <h4 className="k-uw-title">{title}</h4>
          <span className="k-uw-key" aria-hidden="true">
            <i className="k-uw-key-dd" />
            {labels.drawdown}
          </span>
          {ready && (
            <output className="k-uw-facts" data-slot="underwater-facts">
              {segment ? (
                <>
                  <span data-fact="depth">
                    {labels.maxDrawdown} {formatPercent(segment.depth)}
                  </span>
                  <span data-fact="fall">
                    {labels.fall} {formatDuration(segment.fallMs)}
                  </span>
                  <span data-fact="recovery" data-open={segment.recoveryMs === null ? '' : undefined}>
                    {labels.recovery}{' '}
                    {segment.recoveryMs === null ? labels.notRecovered : formatDuration(segment.recoveryMs)}
                  </span>
                </>
              ) : (
                labels.noDrawdown
              )}
            </output>
          )}
          {parts.actions && ready && (
            <ChartActions
              labels={actionLabels}
              tableView={table}
              onTableView={setTable}
              onExport={onExport}
              onFullscreen={onFullscreen}
              onCopyImage={onCopyImage}
            />
          )}
        </div>
      )}
      {table && parts.actions && ready ? (
        <ChartTable
          slot="underwater-table"
          numeric={[1]}
          label={tableLabel}
          head={tableHead}
          rows={shown.map((p, i) => ({
            key: `${p.time}-${i}`,
            cells: [formatTime(p.time), ddText(p.drawdown)],
          }))}
        />
      ) : (
        <div className="k-uw-body" data-parts={parts.axes ? undefined : 'data-only'}>
          <div
            ref={mainRef}
            className="k-uw-main"
            style={fill ? undefined : { height: H }}
            aria-label={label}
            data-slot="underwater-main"
            {...(ready
              ? {
                  role: 'slider',
                  'aria-valuemin': 0,
                  'aria-valuemax': ariaNumber(count - 1),
                  'aria-valuenow': ariaNumber(active ?? lastKnown),
                  'aria-valuetext': `${formatTime(marked.time)}  ${ddText(marked.drawdown)}`,
                  tabIndex: 0,
                  onPointerMove: move,
                  onPointerLeave: scrub.pointer.onPointerLeave,
                  onKeyDown: scrub.keys.onKeyDown,
                  onBlur: scrub.keys.onBlur,
                }
              : {})}
          >
            <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <DotFill id={dotId} color="color-mix(in srgb, var(--pnl-down) 60%, transparent)" />
              </defs>
              {parts.axes && <PlotGrid plot={plot} />}
              {segment && (
                <rect
                  className="k-uw-seg"
                  data-slot="underwater-segment"
                  data-open={segment.recoveryIndex === null ? '' : undefined}
                  x={segLeft}
                  y={0}
                  width={Math.max(1, segRight - segLeft)}
                  height={H}
                />
              )}
              {parts.axes && <line className="k-ck-grid k-uw-zero" x1={0} x2={PLOT_W} y1={top} y2={top} />}
              {area && <path className="k-uw-area" data-slot="underwater-area" d={area} fill={`url(#${dotId})`} />}
              {area && <path className="k-uw-line" d={line} />}
              {area && lone && (
                <path className="k-uw-line" data-slot="underwater-lone" d={lone} strokeLinecap="round" />
              )}
            </svg>
            {parts.axes && ready && <PlotYAxis plot={plot} format={formatPercent} />}
            {segment && parts.axes && (
              <span
                className="k-uw-trough"
                data-slot="underwater-trough"
                style={{ left: pct(xAt(segment.troughIndex)), top: Math.round(yAt(segment.depth)) }}
              >
                <i />
                <b>{formatPercent(segment.depth)}</b>
              </span>
            )}
            {active === null && linked && crossTime !== null && crossTime >= start && crossTime <= end && (
              <span
                className="k-plot-cross"
                data-slot="underwater-cross"
                data-linked=""
                style={{ left: pct(timeX(crossTime, start, end)) }}
              />
            )}
            {active === null && linked && linkedIndex !== null && parts.axes && (
              <CrosshairReadout
                title={formatTime(shown[linkedIndex]!.time)}
                rows={[{ key: 'dd', label: labels.drawdown, value: ddText(shown[linkedIndex]!.drawdown) }]}
                ticks={plot.ticks.map((tick) => tick.y)}
                plotHeight={H}
              />
            )}
            {active !== null && (
              <>
                <span className="k-plot-cross" data-slot="underwater-cross" style={{ left: pct(xAt(active)) }} />
                <LcdTooltip
                  style={{ left: pct(xAt(active)), top: 0 }}
                  side={active > count / 2 ? 'left' : 'right'}
                  title={formatTime(marked.time)}
                  rows={[{ key: 'dd', label: labels.drawdown, value: ddText(marked.drawdown) }]}
                />
              </>
            )}
            <ChartState state={status.covered ? status.state : null} tier={tier} {...status.overlay} />
          </div>
          {parts.axes && ready && (
            <div className="k-plot-xaxis k-uw-xaxis" aria-hidden="true">
              {ticks.map((tick, index) => (
                <span
                  key={tick.time}
                  style={{ left: pct(timeX(tick.time, start, end)) }}
                  data-align={index === 0 ? 'start' : index === ticks.length - 1 ? 'end' : 'mid'}
                >
                  {tick.label}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {source !== undefined && tier !== 'minimal' && (
        <figcaption className="k-dist-source" data-slot="underwater-source">
          {source}
        </figcaption>
      )}
    </figure>
  )
}
