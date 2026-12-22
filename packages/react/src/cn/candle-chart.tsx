// SPDX-License-Identifier: MIT
/**
 * CandleChart: daily candles with moving averages, volume, the window's high / low marks and a hover readout.
 * 日 K 图（#536）：搬自 KATANAview #2986 的个股预览日 K（PreviewCandles）与 #2981 的自选日 K 小图（MiniDaily），两处合成一个件、两档：
 * - default：蜡烛（涨跌按收盘对开盘，一字板按前一根收盘）、均线（默认 5 / 10 / 20，series-2 / 5 / 4）、图上方一行 16px 写均线读数（悬停时写那一根的）、
 *   区间最高最低价标在那一根的影线端外、底下 22% 高是量柱；悬停或聚焦后 ← → 出竖线与读数框（日期、开高低收、相对前一根的涨跌幅、量），读数框跟光标换边。
 * - compact（表格行内）：只画蜡烛，不画均线、量柱、标注，不能悬停。
 * 蜡烛的纵轴映射复用 mini-k-model 的 candleShapes，几何在 candle-chart-model.ts（纯函数，整像素排）。根数多于放得下的只画最后一段（每根至少 3px），
 * 均线按全部历史算。按容器实际宽度出图（ResizeObserver），不拉伸 viewBox。文字都由调用方传；行情面不加装饰动效。
 * 口径对照 TSP（tick-stock-panel，MIT，读 2fcd397：AnalysisKChart / analysis-chart-model 的量柱按涨跌着色、一字板方向；只取口径，不取代码），见 NOTICE。
 */
import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { useElementWidth } from '../lib/chart/chart-kit/use-element-width.ts'
import { formatPercentChange, formatVolume } from '../lib/chart/format/index.ts'
import { cn } from '../lib/cn.ts'
import { useScrubber } from '../lib/use-scrubber.ts'
import {
  DEFAULT_AVERAGES,
  candleAt,
  candleChartShape,
  candleFrame,
  type CandleBar,
  type CandleVariant,
} from './candle-chart-model.ts'
import { priceDecimals, readoutRow, writePrice } from './intraday-chart-model.ts'

export type { CandleBar, CandleVariant } from './candle-chart-model.ts'

/** How numbers are written; every function has a plain default. */
export type CandleChartFormat = {
  /** Price text; defaults to formatPrice (up to 10 decimals). */
  price?: (value: number) => string
  /** Change against the previous close, given as a percentage; defaults to formatPercentChange. */
  percent?: (value: number) => string
  /** Volume text; defaults to formatVolume (K / M / B). */
  volume?: (value: number) => string
  /** Date text of a candle's time; defaults to String(time). */
  date?: (time: string | number) => string
}

/** Texts of CandleChart; the package ships none. */
export type CandleChartLabels = {
  /** Accessible name of the chart, a full sentence. */
  chart: string
  /** Readout row name of the opening price. */
  open: string
  /** Readout row name of the highest price. */
  high: string
  /** Readout row name of the lowest price. */
  low: string
  /** Readout row name of the closing price and its change. */
  close: string
  /** Readout row name of the volume. */
  volume: string
  /** Name of an n-period moving average in the legend ("MA5"). */
  average: (period: number) => string
  /** Written when there is nothing to draw; omit to leave the plot blank. */
  empty?: string
}

export type CandleChartProps = {
  /** Candles from oldest to newest; ones with a missing or non-finite price are dropped. */
  candles: readonly CandleBar[]
  /** Moving-average periods; [5, 10, 20] by default, [] for none. */
  averages?: readonly number[]
  /** Draw at most this many of the newest candles; by default as many as fit (at least 3px each). */
  count?: number
  /** default: averages, volume, high / low marks and the readout; compact: candles only, for a table row. */
  variant?: CandleVariant
  /** Total height in px, legend included; 240 by default, 28 for compact. */
  height?: number
  /** Number formats. */
  format?: CandleChartFormat
  /** Texts. */
  labels: CandleChartLabels
  /** Extra class names. */
  className?: string
}

/** 均线的颜色：series-2（蓝）、series-5（金）、series-4（紫），避开涨跌的红绿；再多的依次取 6、7、1。 */
const MA_COLORS = ['--series-2', '--series-5', '--series-4', '--series-6', '--series-7', '--series-1']

export function CandleChart({
  candles,
  averages = DEFAULT_AVERAGES,
  count,
  variant = 'default',
  height,
  format,
  labels,
  className,
}: CandleChartProps) {
  const compact = variant === 'compact'
  const total = height ?? (compact ? 28 : 240)
  const box = useRef<HTMLDivElement>(null)
  const width = Math.round(useElementWidth(box, compact ? 120 : 480))
  const places = format?.price
    ? 0
    : priceDecimals(candles.flatMap((candle) => [candle.open, candle.high, candle.low, candle.close]))
  const price = format?.price ?? ((value: number) => writePrice(value, places))
  const percent = format?.percent ?? ((value: number) => formatPercentChange(value))
  const volume = format?.volume ?? formatVolume
  const date = format?.date ?? ((time: string | number) => String(time))
  const shape = candleChartShape({ candles, averages, count, width, height: total, variant })
  const scrub = useScrubber({ count: compact ? 0 : (shape?.visible.length ?? 0), mode: 'band' })

  const root = {
    ref: box,
    className: cn('k-candle', className),
    'data-slot': 'candle-chart',
    'data-variant': variant,
    style: { height: total } as CSSProperties,
  }
  if (!shape) {
    const frame = candleFrame(width, total, variant, averages.length > 0)
    return (
      <div
        {...root}
        data-empty=""
        role="img"
        aria-label={labels.empty ? `${labels.chart} ${labels.empty}` : labels.chart}
      >
        {frame.legendH > 0 && <div className="k-candle-legend" style={{ height: frame.legendH }} />}
        <svg className="k-candle-svg" width={width} height={frame.plot} aria-hidden="true">
          {!compact && (
            <>
              <line className="k-candle-grid" x1={0} x2={width} y1={0.5} y2={0.5} />
              <line className="k-candle-grid" x1={0} x2={width} y1={frame.priceH - 0.5} y2={frame.priceH - 0.5} />
            </>
          )}
        </svg>
        {labels.empty && !compact ? (
          <p className="k-candle-empty" style={{ top: frame.legendH, height: frame.priceH }}>
            {labels.empty}
          </p>
        ) : null}
      </div>
    )
  }

  const { frame, rects, visible } = shape
  const index = scrub.index
  const active = index === null ? null : (visible[index] ?? null)
  const change = (i: number) => {
    const before = shape.previous[i]
    return before === null || before === undefined || before === 0
      ? null
      : ((visible[i]!.close - before) / Math.abs(before)) * 100
  }
  const lastIndex = visible.length - 1
  const lastChange = change(lastIndex)
  const summary = `${labels.chart} ${labels.close} ${price(visible[lastIndex]!.close)}${
    lastChange === null ? '' : ` ${percent(lastChange)}`
  }`
  const legendAt = index ?? lastIndex
  const activeX = index === null ? 0 : rects[index]!.wickX
  const toneOfChange = (value: number | null) => (value === null || value === 0 ? 'flat' : value > 0 ? 'up' : 'down')
  const readoutLeft = activeX > width / 2
  const row = active
    ? readoutRow(
        rects.map((rect) => ({ x: rect.center, top: rect.wickTop, bottom: rect.wickBottom })),
        readoutLeft ? 'left' : 'right',
        frame,
        { width: 160, height: 116 },
      )
    : 'top'

  return (
    <div {...root} role={compact ? 'img' : 'group'} aria-label={compact ? summary : labels.chart}>
      {frame.legendH > 0 && (
        <div className="k-candle-legend" data-slot="candle-legend" style={{ height: frame.legendH }} aria-hidden="true">
          {shape.averages.map((line, i) => {
            const value = line.values[legendAt] ?? null
            return (
              <span
                key={line.period}
                data-slot="candle-legend-item"
                style={{ '--k-candle-ma': `var(${MA_COLORS[i % MA_COLORS.length]})` } as CSSProperties}
              >
                {labels.average(line.period)} <b>{value === null ? '—' : price(value)}</b>
              </span>
            )
          })}
        </div>
      )}
      <div
        className="k-candle-plot"
        data-slot="candle-plot"
        style={{ height: frame.plot }}
        {...(compact
          ? {}
          : {
              ...scrub.keys,
              'aria-label': summary,
              onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const next = candleAt(event.clientX - rect.left, shape)
                if (next !== null && next !== index) scrub.set(next)
              },
              onPointerLeave: () => scrub.set(null),
            })}
      >
        <svg className="k-candle-svg" width={width} height={frame.plot} aria-hidden="true" shapeRendering="crispEdges">
          {!compact && (
            <>
              <line className="k-candle-grid" x1={0} x2={width} y1={0.5} y2={0.5} />
              <line className="k-candle-grid" x1={0} x2={width} y1={frame.priceH - 0.5} y2={frame.priceH - 0.5} />
            </>
          )}
          <g data-slot="candle-bars">
            {rects.map((rect, i) => (
              <g key={`${String(visible[i]!.time)}-${i}`} className="k-candle-bar" data-tone={rect.tone}>
                <line x1={rect.wickX} x2={rect.wickX} y1={rect.wickTop} y2={rect.wickBottom} />
                <rect x={rect.bodyX} y={rect.bodyTop} width={rect.bodyWidth} height={rect.bodyHeight} />
              </g>
            ))}
          </g>
          {shape.averages.map((line, i) =>
            line.count > 1 ? (
              <polyline
                key={line.period}
                className="k-candle-ma"
                data-slot="candle-ma"
                data-period={line.period}
                shapeRendering="auto"
                style={{ '--k-candle-ma': `var(${MA_COLORS[i % MA_COLORS.length]})` } as CSSProperties}
                points={line.points}
              />
            ) : null,
          )}
          {shape.volumes.length > 0 && (
            <g data-slot="candle-volume">
              {shape.volumes.map((bar, i) => (
                <rect
                  key={i}
                  className="k-candle-vol"
                  data-tone={bar.tone}
                  x={bar.x}
                  y={bar.y}
                  width={bar.width}
                  height={bar.height}
                />
              ))}
            </g>
          )}
          {active && (
            <line
              className="k-candle-cross"
              data-slot="candle-cross"
              x1={activeX}
              x2={activeX}
              y1={0}
              y2={frame.plot}
            />
          )}
        </svg>
        {shape.extremes &&
          (['high', 'low'] as const).map((key) => {
            const mark = shape.extremes![key]
            return (
              <span
                key={key}
                className="k-candle-extreme"
                data-slot="candle-extreme"
                data-extreme={key}
                data-align={mark.align}
                style={{ left: Math.round(mark.x), top: Math.round(mark.y) }}
              >
                {price(mark.price)}
              </span>
            )
          })}
        {active && index !== null && (
          <LcdTooltip
            className="k-candle-readout"
            side={readoutLeft ? 'right' : 'left'}
            style={{
              left: readoutLeft ? 0 : '100%',
              ...(row === 'top' ? { top: frame.band + 4 } : { bottom: frame.plot - frame.priceH + frame.band + 4 }),
            }}
            title={date(active.time)}
            rows={[
              { key: 'open', label: labels.open, value: price(active.open) },
              { key: 'high', label: labels.high, value: price(active.high) },
              { key: 'low', label: labels.low, value: price(active.low) },
              {
                key: 'close',
                label: labels.close,
                value: (
                  <span className="k-candle-tone" data-tone={toneOfChange(change(index))}>
                    {price(active.close)}
                    {change(index) === null ? '' : ` ${percent(change(index)!)}`}
                  </span>
                ),
              },
              ...(Number.isFinite(active.volume) && active.volume! > 0
                ? [{ key: 'volume', label: labels.volume, value: volume(active.volume!) }]
                : []),
            ]}
          />
        )}
      </div>
      {!compact && (
        <span className="sr-only" aria-live="polite">
          {active && index !== null
            ? `${date(active.time)} ${labels.open} ${price(active.open)} ${labels.high} ${price(active.high)} ${labels.low} ${price(active.low)} ${labels.close} ${price(active.close)}${
                change(index) === null ? '' : ` ${percent(change(index)!)}`
              }`
            : ''}
        </span>
      )}
    </div>
  )
}
