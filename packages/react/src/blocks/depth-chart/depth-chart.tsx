// SPDX-License-Identifier: MIT
/**
 * Depth chart: cumulative bid and ask volume as stepped areas around the mid price, with a hover readout and an optional range limit.
 * 深度图：买卖累计量阶梯面积，中间价一条虚线分界；悬停（或左右方向键）读价格、累计量、距中间价的百分比；
 * rangePct 把横轴限制在中间价上下各 x%。只吃 props，档位由调用方合并好传进来；累计量按整数算（十进制精确，见 depth-chart-model.ts）。
 * 画法：横向用抽象宽度 1000、竖向用像素高度（元素高度固定、preserveAspectRatio="none"），文字与十字线是叠在上面的 HTML，按百分比定位，不随拉伸变形。
 * 图表契约接入（#291）：三种状态（没档位时给了 emptyText 才盖空态，不给照旧写 labels.empty 一行字）；height='fill' 时按外框三档让位（矮档不写中间价字，
 * 最矮只画面积）。横轴是价格不是时刻，不接十字线联动与标注轨道；同一价位只有一侧有量，提示框不分两种模式；档位里没有缺值（量为 0 的档当没有），不设缺数据画法；
 * 两侧靠中间价虚线与颜色、提示框里写明买卖，不另画图例。
 * 价位竖线（markers，#295 留下的一项，#294 做）：强平价、挂单价这类，照瀑布的竖线阈值（trace-waterfall/axis-threshold.tsx）画——1px 虚线穿过绘图区，
 * 悬停那条变实线；字写在绘图区底边往上一行，不碰顶上的中间价字与右边的纵轴字，两条线几乎重合时后一个挪到上一行（最多三行）；
 * 横轴范围之外的不画线、在那一边的边缘留一个带箭头的记号。颜色走 lib/severity。
 */
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../../lib/cn.ts'
import { useHoverPriceLink } from '../../lib/link-group.tsx'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../../lib/chart/chart-kit/chart-status.ts'
import { LcdTooltip } from '../../lib/chart/chart-kit/lcd-tooltip.tsx'
import {
  chartTickCount,
  chartTierParts,
  useChartTier,
  useElementHeight,
} from '../../lib/chart/chart-kit/use-chart-tier.ts'
import { useElementWidth } from '../../lib/chart/chart-kit/use-element-width.ts'
import { niceTicks, PLOT_W } from '../../lib/chart/series-geometry.ts'
import { statusColor, type Severity } from '../../lib/severity.ts'
import { axisThresholds } from '../trace-waterfall/axis-threshold.tsx'
import { formatDecimal, fromUnits, toUnits } from '../../lib/scaled-decimal.ts'
import { fontFor, measureText } from '../../lib/text-measure.ts'
import type { BookLevel } from '../order-book/order-book-model.ts'
import {
  buildDepth,
  depthAt,
  depthPrices,
  formatDepthOffset,
  markerLabelRows,
  stepAreaPath,
  stepLinePath,
} from './depth-chart-model.ts'

/** A price line on the depth chart (liquidation price, resting order). 深度图上的一条价位竖线（强平价、挂单价）。 */
export type DepthMarker = {
  /** The price. 价位。 */
  price: number
  /** What the line is (「强平价」「挂单」); the price is written after it with formatPrice. 线是什么，价格由图写在后面。 */
  label: string
  /** Color from lib/severity; default warn. 颜色，默认 warn。 */
  severity?: Severity
  /** Stable key when two lines share a price; defaults to label and price. 稳定的键。 */
  key?: string
}

/** Texts of DepthChart (the package ships no text). */
export type DepthChartLabels = {
  /** Accessible name of the chart. 图的读屏名。 */
  chart: string
  /** Name of the bid side (「买盘」), used in the hover readout. 买盘的名字。 */
  bid: string
  /** Name of the ask side (「卖盘」), used in the hover readout. 卖盘的名字。 */
  ask: string
  /** Name of the mid price marker (「中间价」). 中间价标记的名字。 */
  mid: string
  /** Hover readout row name for the cumulative size. 悬停读数里累计量一行的名字。 */
  total: string
  /** Hover readout row name for the distance from the mid price. 悬停读数里距中间价一行的名字。 */
  offset: string
  /** Text when there are no levels. 没有档位时的字。 */
  empty: string
}

export type DepthChartProps = ChartStatusProps & {
  /** Bid levels in any order; a level with size 0 is treated as gone. 买盘档位，次序不限。 */
  bids: readonly BookLevel[]
  /** Ask levels in any order. 卖盘档位，次序不限。 */
  asks: readonly BookLevel[]
  /** Decimal places of a price. 价格小数位。 */
  priceDecimals: number
  /** Decimal places of a size. 数量小数位。 */
  sizeDecimals: number
  /** Texts. */
  labels: DepthChartLabels
  /** Limit the horizontal domain to this many percent either side of the mid price; all levels when omitted. 把横轴限制在中间价上下各多少个百分点。 */
  rangePct?: number | null
  /**
   * Plot height in px (default 220), or 'fill' to take the height of the container (give it a definite height); then the chart drops parts by height:
   * below 160px no mid price label, below 50px only the areas. 绘图区高度；'fill' 填满定高的外框并按三档让位。
   */
  height?: number | 'fill'
  /** How a price is written; defaults to fixed priceDecimals places. 价格写法。 */
  formatPrice?: (price: number) => string
  /** How a size is written; defaults to fixed sizeDecimals places. 数量写法。 */
  formatSize?: (size: number) => string
  /**
   * Price lines (liquidation price, resting orders): a dashed vertical line each, solid on hover; the label sits above the bottom edge,
   * lines outside the horizontal range leave an arrow mark at that edge. 价位竖线：虚线、悬停变实线；范围外的在边缘留记号。
   */
  markers?: readonly DepthMarker[]
  /** Extra class name on the root. */
  className?: string
}

const DEFAULT_HEIGHT = 220
const X_TICKS = 5
/** 纵轴字留白的默认宽（px），同 theme/depth-chart.css 的 --depth-axis-w。 */
const AXIS_W = 56

export function DepthChart({
  bids,
  asks,
  priceDecimals,
  sizeDecimals,
  labels,
  rangePct,
  height: heightProp = DEFAULT_HEIGHT,
  formatPrice,
  formatSize,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  markers,
  className,
}: DepthChartProps) {
  const statusId = useId()
  const root = useRef<HTMLDivElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = heightProp === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementHeight(plotRef)
  const plotWidth = useElementWidth(plotRef)
  const height = fill ? (measured > 0 ? measured : DEFAULT_HEIGHT) : heightProp
  const [hover, setHover] = useState<number | null>(null)
  const { linkedPrice, setHoverPrice } = useHoverPriceLink()
  const updateHover = (next: number | null) => {
    setHover(next)
    setHoverPrice(next)
  }
  const fmtPrice = formatPrice ?? ((price: number) => formatDecimal(price, priceDecimals))
  const fmtSize = formatSize ?? ((size: number) => formatDecimal(size, sizeDecimals))
  const model = buildDepth(bids, asks, { rangePct, priceDecimals, sizeDecimals })
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, model.mid !== null)

  if (status.bare) {
    return (
      <div className={cn('k-depth', className)} data-slot="depth-chart">
        <p className="k-depth-empty" role="status">
          {labels.empty}
        </p>
      </div>
    )
  }

  // 加载、空、出错：网格照画（四条均分的线），不画面积与轴字；盖层在绘图区上，外框尺寸不变。
  if (model.mid === null || !status.ready) {
    return (
      <div
        ref={root}
        className={cn('k-depth', className)}
        data-slot="depth-chart"
        data-state={status.state ?? undefined}
        data-tier={tier}
        data-fill={fill ? '' : undefined}
        data-parts={parts.axes ? undefined : 'data-only'}
        aria-busy={loading || undefined}
      >
        <div
          ref={plotRef}
          className="k-depth-plot"
          data-slot="depth-plot"
          style={fill ? undefined : { height }}
          aria-label={labels.chart}
          role="group"
        >
          <svg
            className="k-depth-svg"
            viewBox={`0 0 ${PLOT_W} ${height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {parts.axes &&
              [0, 1, 2, 3].map((k) => (
                <line key={k} className="k-ck-grid" x1={0} x2={PLOT_W} y1={(height * k) / 3} y2={(height * k) / 3} />
              ))}
          </svg>
          <ChartState state={status.covered ? status.state : null} tier={tier} {...status.overlay} />
        </div>
      </div>
    )
  }

  const mid = model.mid
  const [lo, hi] = model.domain
  const span = hi - lo
  const ticks = model.maxTotal > 0 ? niceTicks(0, model.maxTotal, fill ? chartTickCount(height) : 4) : null
  const top = ticks ? ticks.domain[1] : 1
  const yTicks = ticks ? ticks.ticks : [0]
  const x = (price: number) => ((price - lo) / span) * PLOT_W
  const y = (total: number) => height - (total / top) * height
  const pct = (price: number) => `${((price - lo) / span) * 100}%`
  // 纵轴字写在绘图区右边的留白里：默认 56px，最长的刻度字放不下（量上亿、8 位小数的币）就按它加宽，不截字（#291 最坏情况）。
  const tickFont = fontFor(400, 11)
  const axisW = parts.axes
    ? Math.max(AXIS_W, Math.ceil(Math.max(...yTicks.map((tick) => measureText(fmtSize(tick), tickFont)))) + 10)
    : 0
  // 中间价字贴边时不出界：离左右边不到 15% 就靠那一边对齐（只有一侧有档时中间价就在边上）。
  const midAt = (mid - lo) / span
  const midAlign = midAt > 0.85 ? 'end' : midAt < 0.15 ? 'start' : undefined
  // 横轴价格字按绘图区宽度放几个（2 到 5 个）：8 位小数的币价一个字约 70px，窄图里放 5 个会叠在一起（#291 最坏情况）。还没量到时照旧 5 个。
  const xLabelW = Math.max(measureText(fmtPrice(lo), tickFont), measureText(fmtPrice(hi), tickFont)) + 16
  const xTicks = plotWidth > 0 ? Math.max(2, Math.min(X_TICKS, Math.floor(plotWidth / xLabelW))) : X_TICKS

  const eps = 10 ** -priceDecimals / 2
  const externalInDomain = linkedPrice !== null && linkedPrice >= lo - eps && linkedPrice <= hi + eps
  const externalEdge: 'before' | 'after' | null =
    hover === null && linkedPrice !== null && !externalInDomain ? (linkedPrice < lo ? 'before' : 'after') : null
  const activePrice = hover ?? (externalInDomain ? linkedPrice : null)
  const activeLinked = hover === null && activePrice !== null
  const reading = activePrice === null ? null : depthAt(model, activePrice)
  const readingPct = reading ? `${(Math.min(1, Math.max(0, (reading.price - lo) / span)) * 100).toFixed(4)}%` : ''
  const offsetText = reading ? formatDepthOffset(reading.offsetPct) : ''
  const readingText = reading
    ? `${reading.side === 'bid' ? labels.bid : labels.ask} ${fmtPrice(reading.price)} · ${labels.total} ${fmtSize(reading.total)} · ${labels.offset} ${offsetText}`
    : ''

  const snap = (price: number) => fromUnits(toUnits(price, priceDecimals), priceDecimals)
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!(box.width > 0)) return
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    updateHover(snap(lo + ratio * span))
  }
  // 键盘：左右方向键在档位价上一档一档走（没选中时从中间价起），Esc 清掉。
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      if (hover !== null) updateHover(null)
      return
    }
    const prices = depthPrices(model)
    if ((event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || prices.length === 0) return
    event.preventDefault()
    const at = hover === null ? mid : hover
    updateHover(
      event.key === 'ArrowRight'
        ? (prices.find((p) => p > at) ?? prices[prices.length - 1]!)
        : (prices.findLast((p) => p < at) ?? prices[0]!),
    )
  }
  const flip = reading !== null && (reading.price - lo) / span > 0.55

  // 价位竖线：位置照瀑布的竖线阈值算（axisThresholds，轴外的贴边并带 edge）；字排行按量出的字宽（底边往上，重合的挪到上一行）。
  const markerItems = axisThresholds(
    (markers ?? []).map((marker) => ({
      key: marker.key ?? `${marker.label}@${marker.price}`,
      value: marker.price,
      label: `${marker.label} ${fmtPrice(marker.price)}`,
      tone: marker.severity,
    })),
    lo,
    hi,
  )
  const markerFont = fontFor(400, 10, '--font-num-small')
  const markerRows = markerLabelRows(
    markerItems.map((item) => ({
      x: item.at * plotWidth,
      // 字两边各 4px 内距，加上贴边记号的箭头。
      width: measureText(item.label ?? '', markerFont) + (item.edge ? 20 : 8),
      align: item.edge === 'after' || (!item.edge && item.at > 0.6) ? 'end' : 'start',
    })),
    plotWidth,
  )

  return (
    <div
      ref={root}
      className={cn('k-depth', className)}
      data-slot="depth-chart"
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      data-parts={parts.axes ? undefined : 'data-only'}
      style={axisW > AXIS_W ? ({ '--depth-axis-w': `${axisW}px` } as CSSProperties) : undefined}
    >
      <div
        ref={plotRef}
        className="k-depth-plot"
        data-slot="depth-plot"
        style={fill ? undefined : { height }}
        role="group"
        aria-label={labels.chart}
        aria-describedby={statusId}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={() => updateHover(null)}
        onKeyDown={onKeyDown}
        onBlur={() => updateHover(null)}
      >
        <svg className="k-depth-svg" viewBox={`0 0 ${PLOT_W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          {parts.axes &&
            yTicks.map((tick) => (
              <line key={tick} className="k-ck-grid" x1={0} x2={PLOT_W} y1={y(tick)} y2={y(tick)} />
            ))}
          <path className="k-depth-area" data-side="bid" d={stepAreaPath(model.bids, lo, x, y, height)} />
          <path className="k-depth-area" data-side="ask" d={stepAreaPath(model.asks, hi, x, y, height)} />
          <path className="k-depth-line" data-side="bid" d={stepLinePath(model.bids, lo, x, y)} />
          <path className="k-depth-line" data-side="ask" d={stepLinePath(model.asks, hi, x, y)} />
          <line className="k-depth-mid" x1={x(mid)} x2={x(mid)} y1={0} y2={height} />
        </svg>
        {markerItems.map((item, i) => {
          const style = {
            left: `${(item.at * 100).toFixed(3)}%`,
            '--th-color': statusColor(item.tone),
          } as CSSProperties
          return (
            <span
              key={item.key}
              className="k-depth-marker"
              data-slot="depth-marker"
              data-key={item.key}
              data-tone={item.tone}
              data-edge={item.edge}
              data-align={item.edge === 'after' || (!item.edge && item.at > 0.6) ? 'end' : 'start'}
              style={style}
              title={item.label}
            >
              {item.edge ? null : <b className="k-th-vline" aria-hidden="true" />}
              {parts.axes && item.label !== undefined ? (
                <span className="k-depth-marker-label" style={{ bottom: 2 + markerRows[i]! * 16 }} aria-hidden="true">
                  {item.edge === 'before' ? '← ' : ''}
                  {item.label}
                  {item.edge === 'after' ? ' →' : ''}
                </span>
              ) : null}
            </span>
          )
        })}
        {parts.axes &&
          yTicks.map((tick) => (
            <span key={tick} className="k-depth-ytick" style={{ top: y(tick) }}>
              {fmtSize(tick)}
            </span>
          ))}
        {tier === 'full' && (
          <span className="k-depth-midlabel" style={{ left: pct(mid) }} data-slot="depth-mid" data-align={midAlign}>
            {labels.mid} {fmtPrice(mid)}
          </span>
        )}
        {reading ? (
          <>
            <i
              className="k-depth-cross"
              data-slot="depth-cross"
              data-linked={activeLinked ? 'true' : undefined}
              style={{ left: readingPct }}
            />
            <i className="k-depth-dot" data-side={reading.side} style={{ left: readingPct, top: y(reading.total) }} />
            <LcdTooltip
              side={flip ? 'left' : 'right'}
              style={{ left: readingPct, top: tier === 'minimal' ? 0 : 8 }}
              title={fmtPrice(reading.price)}
              rows={[
                { key: 'total', label: labels.total, value: fmtSize(reading.total) },
                { key: 'offset', label: labels.offset, value: offsetText },
              ]}
            />
          </>
        ) : externalEdge !== null && linkedPrice !== null ? (
          <span className="k-depth-hover-edge" data-slot="depth-hover-edge" data-edge={externalEdge} aria-hidden="true">
            {externalEdge === 'before' ? `← ${fmtPrice(linkedPrice)}` : `${fmtPrice(linkedPrice)} →`}
          </span>
        ) : null}
      </div>
      {parts.axes && (
        <div className="k-depth-xaxis" aria-hidden="true">
          {Array.from({ length: xTicks }, (_, i) => lo + (span * i) / (xTicks - 1)).map((price, i) => (
            <span key={i} className="k-depth-xtick" style={{ left: `${(i / (xTicks - 1)) * 100}%` }}>
              {fmtPrice(price)}
            </span>
          ))}
        </div>
      )}
      {markerItems.length > 0 ? (
        <ul className="sr-only" data-slot="depth-markers">
          {markerItems.map((item) => (
            <li key={item.key}>{item.label}</li>
          ))}
        </ul>
      ) : null}
      <p id={statusId} className="k-depth-status" role="status" data-slot="depth-readout">
        {readingText}
      </p>
    </div>
  )
}
