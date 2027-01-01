// SPDX-License-Identifier: MIT
// 概览刷选条加主图联动：下面一条整段序列的概览，上面套一个可拖的窗口，主图只画窗口里的那一段。
// 功能参照 Arc 的 Brush chart 与 Window range（uiarc.dev/components/charts，2026-11-14 读，只取功能），实现原创；外观照我们的 token。
// 交互（照 TradingView 底部的时间范围滑条与 Observable 的 brush 的惯例，Arc 的页面没写键位）：
//   拖窗口中间平移、拖两端缩放、点窗口外的地方把窗口移到那里居中；三处都是 role="slider"，←→ 一点、Shift+←→ 三点、Home / End 到头尾。
//   主图上指针或 ←→ 扫读，十字线与读数跟着走（useScrubber）。
// 右上三件（dataviz §4：表格视图是无障碍兜底，必须有，KatanaUI #165）：表格写窗口里的那一段（一行一个点：横轴、值），概览条照旧在下面可拖。
// 契约接入 1（#288）：三种状态（loading / error / 没有有数的点时给了 emptyText 盖空态）；缺数据（values 里的 null 按 gaps 画，主图与概览条同一画法）；
// height='fill' 时按外框高度三档让位（矮档不画右上按钮与概览条，最矮只画线）；十字线联动（linkGroup + times，联动的一方在左上角写读数）。
// 只有一条序列：提示框两种模式结果相同，不另设；没有图例。
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { SCRUB_BIG_STEP } from '../lib/use-scrubber.ts'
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
import {
  BRUSH_MIN_SPAN,
  brushIndexAt,
  centerWindow,
  clampWindow,
  moveWindow,
  resizeWindow,
  zoomWindow,
  type BrushWindow,
} from '../lib/chart/brush-model.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { DotFill, useDotId } from '../lib/chart/chart-kit/dot-fill.tsx'
import { EndMarker, endLabelLift } from '../lib/chart/chart-kit/end-marker.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { PlotGrid, PlotYAxis } from '../lib/chart/chart-kit/plot-axes.tsx'
import {
  areaPath,
  extent,
  linePath,
  lonePath,
  makePlot,
  pct,
  PLOT_W,
  type GapMode,
  type SeriesValue,
} from '../lib/chart/series-geometry.ts'
import { ariaNumber } from '../lib/aria-number.ts'

const finiteOnly = (values: readonly SeriesValue[]): number[] =>
  values.filter((value): value is number => value !== null && Number.isFinite(value))

export type BrushLabels = {
  /** 窗口左端手柄的读屏名。 */
  start: string
  /** 窗口右端手柄的读屏名。 */
  end: string
  /** 窗口整体（平移）的读屏名。 */
  window: string
}

export type BrushStripProps = {
  /** null 是缺数据（按 gaps 画）。 */
  values: readonly SeriesValue[]
  /** 当前窗口 [起, 止)（受控）。 */
  value?: BrushWindow
  onValueChange?: (window: BrushWindow) => void
  /** @deprecated 用 `value`（G5 统一受控值的名字）；下一个版本删。 */
  window?: BrushWindow
  /** @deprecated 用 `onValueChange`；下一个版本删。 */
  onWindowChange?: (window: BrushWindow) => void
  formatX: (index: number) => string
  labels: BrushLabels
  minSpan?: number
  height?: number
  /** 缺数据怎么画（同主图）。 */
  gaps?: GapMode
  className?: string
}

type Drag = { mode: 'move' | 'start' | 'end'; x: number; width: number; from: BrushWindow }

/** 只有概览条：SeriesExplorer 这类自己画主图的件用它。 */
export function BrushStrip({
  values,
  value,
  onValueChange,
  window: legacyWindow,
  onWindowChange: legacyChange,
  formatX,
  labels,
  minSpan = BRUSH_MIN_SPAN,
  height = 40,
  gaps,
  className,
}: BrushStripProps) {
  const count = values.length
  // 旧名 window / onWindowChange 映射到新名（@deprecated，留一个版本）。
  const window: BrushWindow = value ?? legacyWindow ?? [0, count]
  const onWindowChange = (next: BrushWindow) => (onValueChange ?? legacyChange)?.(next)
  const [drag, setDrag] = useState<Drag | null>(null)
  const plot = makePlot(count, extent(finiteOnly(values)), { height, padTop: 4, padBottom: 4, exact: true })
  const dotId = useDotId('brush-strip')
  const [start, end] = window

  const begin = (mode: Drag['mode']) => (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation()
    const strip = event.currentTarget.closest('[data-slot="brush-strip"]')!
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // 合成或已失效的 pointerId 不支持 capture，照常进入拖拽态
    }
    setDrag({ mode, x: event.clientX, width: strip.getBoundingClientRect().width, from: window })
  }
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!drag || !(drag.width > 0)) return
    const points = ((event.clientX - drag.x) / drag.width) * count
    const [from, to] = drag.from
    if (drag.mode === 'move') onWindowChange(moveWindow(drag.from, points, count))
    else if (drag.mode === 'start') onWindowChange(resizeWindow(drag.from, 'start', from + points, count, minSpan))
    else onWindowChange(resizeWindow(drag.from, 'end', to - 1 + points, count, minSpan))
  }
  const stop = () => setDrag(null)
  const restoreDrag = useEffectEvent((from: BrushWindow) => onWindowChange(from))
  // 拖拽中按 Esc 取消并回退到拖拽起点，避免误拖后手动寻回。
  useEffect(() => {
    if (!drag) return
    const onGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      restoreDrag(drag.from)
      setDrag(null)
    }
    globalThis.addEventListener('keydown', onGlobalKeyDown)
    return () => globalThis.removeEventListener('keydown', onGlobalKeyDown)
  }, [drag])
  const reset = () => {
    if (count > 0 && (start !== 0 || end !== count)) onWindowChange([0, count])
  }
  const key = (target: 'move' | 'start' | 'end') => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && drag) {
      event.preventDefault()
      event.stopPropagation()
      onWindowChange(drag.from)
      setDrag(null)
      return
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'r') {
      event.preventDefault()
      if (count > 0) onWindowChange([0, count])
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const unit = event.shiftKey ? SCRUB_BIG_STEP : 1
    const dir = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
    let next: BrushWindow | null = null
    if (target === 'move') {
      if (dir) next = moveWindow(window, dir * unit, count)
      else if (event.key === 'Home') next = moveWindow(window, -count, count)
      else if (event.key === 'End') next = moveWindow(window, count, count)
      else if (event.key === '+' || event.key === '=') next = zoomWindow(window, 0.8, count, minSpan)
      else if (event.key === '-' || event.key === '_') next = zoomWindow(window, 1.25, count, minSpan)
      else if (event.key === '0' && count > 0) next = [0, count]
    } else if (target === 'start') {
      if (dir) next = resizeWindow(window, 'start', start + dir * unit, count, minSpan)
      else if (event.key === 'Home') next = resizeWindow(window, 'start', 0, count, minSpan)
      else if (event.key === 'End') next = resizeWindow(window, 'start', end, count, minSpan)
    } else if (dir) next = resizeWindow(window, 'end', end - 1 + dir * unit, count, minSpan)
    else if (event.key === 'Home') next = resizeWindow(window, 'end', 0, count, minSpan)
    else if (event.key === 'End') next = resizeWindow(window, 'end', count, count, minSpan)
    if (!next) return
    event.preventDefault()
    onWindowChange(next)
  }
  const jump = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!(box.width > 0)) return
    const at = brushIndexAt((event.clientX - box.left) / box.width, count)
    onWindowChange(centerWindow(window, at, count))
  }
  const left = (start / count) * 100
  const width = ((end - start) / count) * 100

  return (
    <div
      className={cn('k-brush-strip', className)}
      data-slot="brush-strip"
      data-dragging={drag ? drag.mode : undefined}
      style={{ height }}
      onPointerDown={jump}
      onDoubleClick={reset}
    >
      <svg viewBox={`0 0 ${PLOT_W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <DotFill id={dotId} color="color-mix(in srgb, var(--k-content-primary-foreground) 45%, transparent)" />
        </defs>
        <path className="k-brush-strip-area" fill={`url(#${dotId})`} d={areaPath(values, plot, plot.domain[0], gaps)} />
        <path className="k-brush-strip-line" d={linePath(values, plot, gaps)} />
      </svg>
      <div className="k-brush-dim" style={{ left: 0, width: `${left}%` }} />
      <div className="k-brush-dim" style={{ left: `${left + width}%`, right: 0 }} />
      <div
        className="k-brush-window"
        data-slot="brush-window"
        role="slider"
        tabIndex={0}
        aria-label={labels.window}
        aria-valuemin={0}
        aria-valuemax={ariaNumber(Math.max(0, count - (end - start)))}
        aria-valuenow={ariaNumber(start)}
        aria-valuetext={`${formatX(start)} – ${formatX(end - 1)}`}
        style={{ left: `${left}%`, width: `${width}%` }}
        onPointerDown={begin('move')}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={key('move')}
      />
      <span
        className="k-brush-handle is-start"
        data-slot="brush-handle-start"
        role="slider"
        tabIndex={0}
        aria-label={labels.start}
        aria-valuemin={0}
        aria-valuemax={ariaNumber(end - minSpan)}
        aria-valuenow={ariaNumber(start)}
        aria-valuetext={formatX(start)}
        onPointerDown={begin('start')}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        style={{ left: `${left}%` }}
        onKeyDown={key('start')}
      />
      <span
        className="k-brush-handle is-end"
        data-slot="brush-handle-end"
        role="slider"
        tabIndex={0}
        aria-label={labels.end}
        aria-valuemin={ariaNumber(start + minSpan - 1)}
        aria-valuemax={ariaNumber(count - 1)}
        aria-valuenow={ariaNumber(end - 1)}
        aria-valuetext={formatX(end - 1)}
        onPointerDown={begin('end')}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        style={{ left: `${left + width}%` }}
        onKeyDown={key('end')}
      />
    </div>
  )
}

export type BrushChartProps = ChartViewProps &
  ChartStatusProps & {
    /** 整段序列，从旧到新；主图画窗口里的那段，概览条画全部。null 是缺数据（按 gaps 画）。 */
    values: readonly SeriesValue[]
    /** 整张图的读屏名。 */
    label: string
    /** 第几个点写成什么（时间轴刻度与读数都用它）；由调用方定格式。 */
    formatX: (index: number) => string
    formatValue: (value: number) => string
    labels: BrushLabels
    /** 受控窗口 [起, 止)；不给就自己管，起点是 defaultValue 或整段。 */
    value?: BrushWindow
    defaultValue?: BrushWindow
    onValueChange?: (window: BrushWindow) => void
    /** @deprecated 用 `value`（G5 统一受控值的名字）；下一个版本删。 */
    window?: BrushWindow
    /** @deprecated 用 `defaultValue`；下一个版本删。 */
    defaultWindow?: BrushWindow
    /** @deprecated 用 `onValueChange`；下一个版本删。 */
    onWindowChange?: (window: BrushWindow) => void
    minSpan?: number
    /** 主图高（px）；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
    height?: number | 'fill'
    /** 概览条高（px）。 */
    brushHeight?: number
    /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
    gaps?: GapMode
    /** 联动组：同组的图共用十字线时刻。要 times。 */
    linkGroup?: string | null
    /** 每个点的时刻（毫秒，升序，与 values 一样长）；联动要它。 */
    times?: readonly number[]
    className?: string
  }

const X_TICKS = 4

export function BrushChart({
  values,
  label,
  formatX,
  formatValue,
  labels,
  value: controlledValue,
  defaultValue,
  onValueChange,
  window: legacyWindow,
  defaultWindow,
  onWindowChange,
  minSpan = BRUSH_MIN_SPAN,
  height = 160,
  brushHeight = 40,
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
  tableHead,
  source,
  onExport,
  onFullscreen,
  onCopyImage,
  className,
}: BrushChartProps) {
  const count = values.length
  // 旧名 window / defaultWindow / onWindowChange 映射到新名（@deprecated，留一个版本）。
  const controlled = controlledValue ?? legacyWindow
  const [inner, setInner] = useState<BrushWindow | undefined>(defaultValue ?? defaultWindow)
  const window = clampWindow(controlled ?? inner ?? [0, count], count, minSpan)
  const change = (next: BrushWindow) => {
    const clamped = clampWindow(next, count, minSpan)
    if (controlled === undefined) setInner(clamped)
    ;(onValueChange ?? onWindowChange)?.(clamped)
  }
  const root = useRef<HTMLElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(mainRef)
  const H = fill ? (measured > 0 ? measured : 96) : height
  const slice = values.slice(window[0], window[1])
  const sliceTimes = times !== undefined && times.length === count ? times.slice(window[0], window[1]) : null
  const { scrub, linked, linkedIndex } = useChartCrosshair({
    group: sliceTimes ? linkGroup : null,
    times: sliceTimes ?? slice.map((_, i) => i),
  })
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    finiteOnly(values).length > 0,
  )
  // 没数据又没给 emptyText（老调用）：照旧画一张空图，不盖状态、不返回 null。
  const ready = status.ready || status.bare
  const pad = parts.axes ? 8 : 2
  const plot = makePlot(slice.length, ready ? extent(finiteOnly(slice)) : [0, 1], {
    height: H,
    padTop: pad,
    padBottom: pad,
    tickCount: fill ? chartTickCount(H) : 4,
  })
  const dotId = useDotId('brush-main')
  const active = ready ? scrub.index : null
  const at = (index: number) => slice[index] ?? null
  const value = active === null ? null : at(active)
  const lastTick = Math.max(0, slice.length - 1)
  const lastKnown = slice.findLastIndex((v) => v !== null && Number.isFinite(v))
  const xTicks = Math.min(X_TICKS, slice.length)
  const [tableView, setTableView] = useState(false)
  const valueText = (v: SeriesValue) => (v !== null && Number.isFinite(v) ? formatValue(v) : '—')
  const endIndex = active ?? lastKnown
  const endValue = endIndex >= 0 ? at(endIndex) : null

  return (
    <figure
      ref={root}
      className={cn('k-brush', className)}
      data-slot="brush-chart"
      aria-label={label}
      data-state={status.state ?? undefined}
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {parts.actions && ready && (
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
      )}
      {tableView && parts.actions && ready && (
        <ChartTable
          slot="brush-table"
          label={tableLabel}
          head={tableHead}
          numeric={[1]}
          rows={slice.map((v, i) => ({
            key: String(window[0] + i),
            cells: [formatX(window[0] + i), valueText(v)],
          }))}
        />
      )}
      <div
        ref={mainRef}
        className="k-brush-main"
        hidden={tableView && parts.actions && ready}
        style={fill ? undefined : { height: H }}
        data-slot="brush-main"
        data-parts={parts.axes ? undefined : 'data-only'}
        {...(ready ? scrub.props : {})}
        aria-label={label}
        role="group"
      >
        <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <DotFill id={dotId} color="var(--k-heat-3)" />
          </defs>
          {parts.axes && <PlotGrid plot={plot} />}
          {ready && (
            <>
              <path className="k-brush-area" fill={`url(#${dotId})`} d={areaPath(slice, plot, plot.domain[0], gaps)} />
              <path className="k-brush-line" data-slot="brush-line" d={linePath(slice, plot, gaps)} />
              {lonePath(slice, plot, gaps) && (
                <path
                  className="k-brush-line"
                  data-slot="brush-lone"
                  d={lonePath(slice, plot, gaps)}
                  strokeLinecap="round"
                />
              )}
            </>
          )}
        </svg>
        {parts.axes && ready && <PlotYAxis plot={plot} format={formatValue} />}
        {ready && endValue !== null && Number.isFinite(endValue) && (
          <EndMarker
            x={plot.xAt(endIndex)}
            y={plot.yAt(endValue)}
            value={active === null && parts.axes ? formatValue(endValue) : undefined}
            lift={endLabelLift(
              slice
                .slice(Math.max(0, endIndex - 8), endIndex + 1)
                .map((value) => plot.yAt(Number(value ?? Number.NaN))),
              H,
            )}
          />
        )}
        {active === null && linked && linkedIndex !== null && parts.axes && (
          <>
            <span
              className="k-plot-cross"
              data-slot="brush-cross"
              data-linked=""
              style={{ left: pct(plot.xAt(linkedIndex)) }}
            />
            <CrosshairReadout
              title={formatX(window[0] + linkedIndex)}
              rows={[{ key: 'v', label, value: valueText(at(linkedIndex)) }]}
              ticks={plot.ticks.map((tick) => tick.y)}
              plotHeight={H}
            />
          </>
        )}
        <ChartState state={status.covered ? status.state : null} tier={tier} {...status.overlay} />
        {active !== null && (
          <>
            <span className="k-plot-cross" data-slot="brush-cross" style={{ left: pct(plot.xAt(active)) }} />
            <LcdTooltip
              style={{ left: pct(plot.xAt(active)), top: 0 }}
              side="auto"
              title={formatX(window[0] + active)}
              rows={[{ key: 'v', label, value: valueText(value) }]}
            />
          </>
        )}
      </div>
      {parts.axes && ready && (
        <div className="k-plot-xaxis" aria-hidden="true" hidden={tableView && parts.actions}>
          {Array.from({ length: xTicks }, (_, i) => {
            const at = xTicks === 1 ? 0 : Math.round((i / (xTicks - 1)) * lastTick)
            return (
              <span
                key={at}
                style={{ left: pct(plot.xAt(at)) }}
                data-align={i === 0 ? 'start' : i === xTicks - 1 ? 'end' : 'mid'}
              >
                {formatX(window[0] + at)}
              </span>
            )
          })}
        </div>
      )}
      {parts.axes && ready && (
        <div
          className="k-plot-readout"
          data-slot="brush-readout"
          aria-live="polite"
          hidden={tableView && parts.actions}
        >
          {active !== null ? `${formatX(window[0] + active)}  ${valueText(value)}` : null}
        </div>
      )}
      {parts.actions && ready && (
        <BrushStrip
          values={values}
          value={window}
          onValueChange={change}
          formatX={formatX}
          labels={labels}
          minSpan={minSpan}
          height={brushHeight}
          gaps={gaps}
        />
      )}
      {source === undefined || tier === 'minimal' ? null : <p className="k-dist-source">{source}</p>}
    </figure>
  )
}
