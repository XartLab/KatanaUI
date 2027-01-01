// SPDX-License-Identifier: MIT
/**
 * IntradayChart: one stock's price through the day on the A-share session axis, around the previous close.
 * 个股分时图（#536）：搬自 KATANAview #2986 的个股预览分时（PreviewIntraday）与 #2981 的自选分时小图（MiniIntraday），两处合成一个件、两档：
 * - default（个股预览、详情）：昨收虚线做基准，纵轴以昨收为轴心对称；价格线到基准之间的面积基准以上涨色、以下跌色（14%）；均价线（series-5）；
 *   底下 22% 高是逐分钟量柱（按前一分钟涨跌着色）；上下沿各留 14px 的带写上沿价与涨幅、下沿价与跌幅（线不进带）；横轴刻度首尾贴边、午休写成「11:30/13:00」；
 *   悬停或聚焦后 ← → 出竖线、吸附点与读数框（时刻、价 + 涨跌幅、均价、量），光标在右半边时读数框放左边，反之放右边。
 * - compact（表格行内，24–32px）：不画刻度、量柱、上下沿的字，不能悬停；昨收线、涨跌停线（给了 limits）、竞价段、面积、均价线照画，价格线按末点相对昨收着色。
 * 横轴复用 cn/intraday-series-model（午休压成细缝，09:15–09:25 有点才画竞价段）；几何都在 intraday-chart-model.ts（纯函数）。
 * 按容器实际宽度出图（ResizeObserver），不拉伸 viewBox，线宽与字不变形。数据、文字都由调用方传，包里不带文案；行情面不加装饰动效。
 * 口径对照 TSP（tick-stock-panel，MIT，读 2fcd397：EChartsIntraday 的昨收基线、均价线、量柱、涨跌停线；只取口径，不取代码），见 NOTICE。
 */
import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { useElementWidth } from '../lib/chart/chart-kit/use-element-width.ts'
import { formatPercentChange, formatVolume } from '../lib/chart/format/index.ts'
import { cn } from '../lib/cn.ts'
import { useScrubber } from '../lib/use-scrubber.ts'
import {
  intradayFrame,
  intradayShape,
  nearestIndex,
  percentFrom,
  priceDecimals,
  priceY,
  writePrice,
  readoutRow,
  readoutSide,
  toneAgainst,
  type IntradayLimits,
  type IntradayMinute,
  type IntradayScale,
  type IntradayVariant,
} from './intraday-chart-model.ts'

export type { IntradayLimits, IntradayMinute, IntradayScale, IntradayVariant } from './intraday-chart-model.ts'

/** How numbers are written; every function has a plain default. 数字怎么写；都有不带文字的默认。 */
export type IntradayChartFormat = {
  /** Price text; defaults to formatPrice (up to 10 decimals). */
  price?: (value: number) => string
  /** Change against the previous close, given as a percentage (1.5 is 1.5%); defaults to formatPercentChange. */
  percent?: (value: number) => string
  /** Volume text; defaults to formatVolume (K / M / B). */
  volume?: (value: number) => string
  /** Time text in the readout, given the minute's time string; defaults to the string itself. */
  time?: (time: string) => string
}

/** Texts of IntradayChart; the package ships none. 文字都由调用方传，包里不带。 */
export type IntradayChartLabels = {
  /** Accessible name of the chart, a full sentence. 读屏名（整句）。 */
  chart: string
  /** Readout row name of the price. */
  price: string
  /** Readout row name of the average price. */
  average: string
  /** Readout row name of the volume. */
  volume: string
  /** Written when there is nothing to draw; omit to leave the plot blank. */
  empty?: string
  /** Native SVG tooltip text (<title>); omit to render none. 悬停提示（SVG title）。 */
  tooltip?: string
}

export type IntradayChartProps = {
  /** Minutes of the day in any order; times not on the A-share session axis are dropped. */
  minutes: readonly IntradayMinute[]
  /** Previous close: the baseline and the centre of the symmetric price axis; pass null when unavailable. 昨收；传 null 时只画价格线、不画基准线。 */
  base: number | null
  /** Limit-up / limit-down prices: the axis then reaches at least to them and both lines are drawn. 涨跌停价。 */
  limits?: IntradayLimits | null
  /** Price axis scaling when limits are omitted: symmetric around base (default) or auto-fitted to data and base. 纵轴口径：默认以昨收对称，auto 按数据与昨收自适应。 */
  scale?: IntradayScale
  /** default: readout, volume, edge prices and time ticks; compact: a 24–32px in-row chart without them. */
  variant?: IntradayVariant
  /** Total height in px, time ticks included; 240 by default, 28 for compact. */
  height?: number
  /** Number formats. */
  format?: IntradayChartFormat
  /** Texts. */
  labels: IntradayChartLabels
  /** Extra class names. */
  className?: string
}

const identity = (time: string) => time

export function IntradayChart({
  minutes,
  base,
  limits,
  scale = 'symmetric',
  variant = 'default',
  height,
  format,
  labels,
  className,
}: IntradayChartProps) {
  const compact = variant === 'compact'
  const total = height ?? (compact ? 28 : 240)
  const box = useRef<HTMLDivElement>(null)
  const width = Math.round(useElementWidth(box, compact ? 120 : 480))
  const places = format?.price ? 0 : priceDecimals(minutes.map((minute) => minute.close ?? Number.NaN))
  const price = format?.price ?? ((value: number) => writePrice(value, places))
  const percent = format?.percent ?? ((value: number) => formatPercentChange(value))
  const volume = format?.volume ?? formatVolume
  const time = format?.time ?? identity
  const validBase = typeof base === 'number' && Number.isFinite(base) ? base : null
  const shape = intradayShape({ minutes, base, limits, scale, width, height: total, variant })
  const points = shape?.points ?? []
  const scrub = useScrubber({ count: compact ? 0 : points.length })
  const pct = (value: number) => {
    const change = percentFrom(value, validBase)
    return change === null ? '—' : percent(change)
  }

  const root = {
    ref: box,
    className: cn('k-intra', className),
    'data-slot': 'intraday-chart',
    'data-variant': variant,
    style: { height: total } as CSSProperties,
  }

  if (!shape) {
    // 空态：default 画价格区的上下两条网格线，字落在价格区正中（不压线）；compact 只画一条昨收位置的虚线。
    const frame = intradayFrame(width, total, variant)
    const middle = Math.round(frame.priceH / 2) + 0.5
    return (
      <div
        {...root}
        data-empty=""
        role="img"
        aria-label={labels.empty ? `${labels.chart} ${labels.empty}` : labels.chart}
      >
        <svg className="k-intra-svg" width={width} height={frame.plot} aria-hidden="true">
          {labels.tooltip ? <title>{labels.tooltip}</title> : null}
          {compact && validBase !== null ? (
            <line className="k-intra-base" x1={0} x2={width} y1={middle} y2={middle} />
          ) : null}
          {!compact ? (
            <>
              <line className="k-intra-grid" x1={0} x2={width} y1={0.5} y2={0.5} />
              <line className="k-intra-grid" x1={0} x2={width} y1={frame.priceH - 0.5} y2={frame.priceH - 0.5} />
            </>
          ) : null}
        </svg>
        {labels.empty && !compact ? (
          <p className="k-intra-empty" style={{ height: frame.priceH }}>
            {labels.empty}
          </p>
        ) : null}
      </div>
    )
  }

  const { frame } = shape
  const active = scrub.index === null ? null : (points[scrub.index] ?? null)
  const activeX = active ? active.x * width : 0
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!(rect.width > 0)) return
    const next = nearestIndex(
      points.map((point) => point.x),
      (event.clientX - rect.left) / rect.width,
    )
    if (next >= 0 && next !== scrub.index) scrub.set(next)
  }
  const last = points.at(-1)!
  const summary =
    validBase === null
      ? `${labels.chart} ${labels.price} ${price(last.close)}`
      : `${labels.chart} ${labels.price} ${price(last.close)} ${pct(last.close)}`
  const side = active ? readoutSide(activeX, width) : 'right'
  const row = active
    ? readoutRow(
        points.map((point) => {
          const at = priceY(point.close, shape.axis, frame)
          return { x: point.x * width, top: at, bottom: at }
        }),
        side,
        frame,
      )
    : 'top'
  const toneOf = (value: number) => (validBase === null ? 'flat' : toneAgainst(value, validBase))

  return (
    <div {...root} role={compact ? 'img' : 'group'} aria-label={compact ? summary : labels.chart}>
      <div
        className="k-intra-plot"
        data-slot="intraday-plot"
        style={{ height: frame.plot }}
        {...(compact
          ? {}
          : {
              ...scrub.keys,
              'aria-label': summary,
              onPointerMove,
              onPointerLeave: () => scrub.set(null),
            })}
      >
        <svg className="k-intra-svg" width={width} height={frame.plot} aria-hidden="true">
          {labels.tooltip ? <title>{labels.tooltip}</title> : null}
          {shape.auctionTo !== null && (
            <rect
              className="k-intra-auction"
              data-slot="intraday-auction"
              x={0}
              y={0}
              width={shape.auctionTo * width}
              height={frame.priceH}
            />
          )}
          {shape.seams.map((seam) => (
            <rect
              key={seam.from}
              className="k-intra-seam"
              x={Math.round(seam.from * width)}
              width={Math.max(1, Math.round((seam.to - seam.from) * width))}
              y={0}
              height={frame.priceH}
            />
          ))}
          {!compact && (
            <>
              <line className="k-intra-grid" x1={0} x2={width} y1={0.5} y2={0.5} />
              <line className="k-intra-grid" x1={0} x2={width} y1={frame.priceH - 0.5} y2={frame.priceH - 0.5} />
            </>
          )}
          {shape.limits && (
            <>
              <line
                className="k-intra-limit"
                data-tone="up"
                x1={0}
                x2={width}
                y1={shape.limits.upY}
                y2={shape.limits.upY}
              />
              <line
                className="k-intra-limit"
                data-tone="down"
                x1={0}
                x2={width}
                y1={shape.limits.downY}
                y2={shape.limits.downY}
              />
            </>
          )}
          {shape.baseY !== null && (
            <line
              className="k-intra-base"
              data-slot="intraday-base"
              x1={0}
              x2={width}
              y1={shape.baseY}
              y2={shape.baseY}
            />
          )}
          {shape.area.up && (
            <path className="k-intra-area" data-tone="up" data-slot="intraday-area-up" d={shape.area.up} />
          )}
          {shape.area.down && (
            <path className="k-intra-area" data-tone="down" data-slot="intraday-area-down" d={shape.area.down} />
          )}
          {shape.average && <path className="k-intra-avg" data-slot="intraday-avg" d={shape.average} />}
          <path className="k-intra-line" data-slot="intraday-line" data-tone={shape.last?.tone} d={shape.line} />
          {shape.last && (
            <circle
              className="k-intra-dot"
              data-tone={shape.last.tone}
              cx={shape.last.x}
              cy={shape.last.y}
              r={compact ? 1.5 : 2.5}
            />
          )}
          {shape.volumes.length > 0 && (
            <g data-slot="intraday-volume">
              {shape.volumes.map((bar, i) => (
                <rect
                  key={i}
                  className="k-intra-vol"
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
            <>
              <line
                className="k-intra-cross"
                data-slot="intraday-cross"
                x1={Math.round(activeX) + 0.5}
                x2={Math.round(activeX) + 0.5}
                y1={0}
                y2={frame.plot}
              />
              <circle className="k-intra-hover" cx={activeX} cy={priceY(active.close, shape.axis, frame)} r={3} />
            </>
          )}
        </svg>
        {!compact && (
          <>
            <span
              className="k-intra-edge"
              data-edge="top"
              data-tone={validBase === null ? undefined : 'up'}
              style={{ top: 0, height: frame.band }}
            >
              <b>{price(shape.axis.high)}</b>
              {validBase === null ? null : <span>{pct(shape.axis.high)}</span>}
            </span>
            <span
              className="k-intra-edge"
              data-edge="bottom"
              data-tone={validBase === null ? undefined : 'down'}
              style={{ top: frame.priceH - frame.band, height: frame.band }}
            >
              <b>{price(shape.axis.low)}</b>
              {validBase === null ? null : <span>{pct(shape.axis.low)}</span>}
            </span>
          </>
        )}
        {active && (
          <LcdTooltip
            className="k-intra-readout"
            side={side === 'left' ? 'right' : 'left'}
            style={{
              left: side === 'left' ? 0 : '100%',
              ...(row === 'top' ? { top: frame.band + 4 } : { bottom: frame.plot - frame.priceH + frame.band + 4 }),
            }}
            title={time(minutes[active.index]!.time)}
            rows={[
              {
                key: 'price',
                label: labels.price,
                value: (
                  <span className="k-intra-tone" data-tone={toneOf(active.close)}>
                    {validBase === null ? price(active.close) : `${price(active.close)} ${pct(active.close)}`}
                  </span>
                ),
              },
              ...(active.avg === null ? [] : [{ key: 'avg', label: labels.average, value: price(active.avg) }]),
              ...(active.volume === null
                ? []
                : [{ key: 'volume', label: labels.volume, value: volume(active.volume) }]),
            ]}
          />
        )}
      </div>
      {!compact && (
        <div className="k-intra-ticks" data-slot="intraday-ticks" aria-hidden="true" style={{ height: frame.tickH }}>
          {shape.ticks.map((tick, i) => (
            <span
              key={tick.text}
              style={{ left: `${tick.x * 100}%` }}
              data-edge={i === 0 ? 'start' : i === shape.ticks.length - 1 ? 'end' : undefined}
            >
              {tick.text}
            </span>
          ))}
        </div>
      )}
      {!compact && (
        <span className="sr-only" aria-live="polite">
          {active
            ? `${time(minutes[active.index]!.time)} ${labels.price} ${price(active.close)}${
                validBase === null ? '' : ` ${pct(active.close)}`
              }${active.avg === null ? '' : ` ${labels.average} ${price(active.avg)}`}${
                active.volume === null ? '' : ` ${labels.volume} ${volume(active.volume)}`
              }`
            : ''}
        </span>
      )}
    </div>
  )
}
