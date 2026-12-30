// SPDX-License-Identifier: MIT
import { toneOf } from '../lib/chart/format/change.ts'
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { cnLabelsZh, type MiniKCardLabels } from './labels.ts'
import {
  averagePoints,
  candleShapes,
  changeText,
  gridColumns,
  lastChange,
  validCandles,
  type Candle,
} from './mini-k-model.ts'
import { DASH } from './value.ts'

// 选股结果卡片网格（#110，信息结构取自复盘吧的选股结果）：一行 2 / 3 / 4 只，每张卡是名称与代码、一个小 K 线、最新价与涨跌幅。
// K 线是包里自带的轻量 SVG 蜡烛（实体加影线，等宽等距）；涨红跌绿只用语义色调（读 --pnl-up / --pnl-down，跟 data-updown）。
// 不带行情：蜡烛、最新价、涨跌幅都由调用方给（涨跌幅不给就用最后两根的收盘算）；取不到写「—」。给了 onSelect 卡片是按钮。文字走 labels。

export type MiniKItem = {
  /** Stock code, unique within the grid. */
  code: string
  /** Stock name. */
  name: string
  /** Recent candles from oldest to newest; none writes a no-candles line. */
  candles: readonly Candle[]
  /** Highlight the candle whose time matches this screening date exactly. */
  hitTime?: string
  /** Latest price; the last close when omitted. */
  price?: number | null
  /** Change in percent; computed from the last two closes when omitted. */
  change?: number | null
}

export type MiniKCardGridProps = {
  /**
   * The picked stocks, in display order.
   * 选出来的票，按显示次序。
   */
  items: readonly MiniKItem[]
  /** Overlay 5, 10 and 20 period moving averages on each card. */
  movingAverages?: boolean
  /** Show volume bars below prices when positive volume is available. */
  volume?: boolean
  /**
   * Cards per row: 2, 3 or 4; 3 by default. The grid falls back to fewer columns when the container is too narrow.
   * 一行几只：2、3 或 4，默认 3；容器太窄时自动退成更少的列。
   */
  columns?: 2 | 3 | 4
  /**
   * Called when a card is picked, with the click's modifier keys; without it the cards are plain.
   * 点卡片的回调，带点击时的 Shift / Ctrl / Cmd（DataGrid 卡片视图拿它选一段、加减）；不给卡片就是普通块。
   */
  onSelect?: (item: MiniKItem, modifiers: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }) => void
  /**
   * Codes of the selected cards (#435, shared with a DataGrid's table view).
   * 选中的卡（#435，跟 DataGrid 表格视图同一份选择）：卡片带 data-selected、aria-pressed。
   */
  selected?: ReadonlySet<string> | readonly string[]
  /**
   * Code of the opened card (its big chart is shown beside the grid); marked aria-current.
   * 打开的那张（旁边出大 K 线的）；aria-current。
   */
  activeCode?: string | null
  /**
   * Price digits; 2 by default.
   * 价格小数位；默认 2。
   */
  digits?: number
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: MiniKCardLabels
  /** Extra class names. */
  className?: string
}

const W = 120
const H = 56

export type MiniKlineProps = {
  /** Candles ordered from oldest to newest. */
  candles: readonly Candle[]
  /** Exact candle time to highlight as the screening date. */
  hitTime?: string
  /** Overlay 5, 10 and 20 period moving averages. */
  movingAverages?: boolean
  /** Show volume bars below prices. */
  volume?: boolean
  /** Use a fixed height for inline table cells. */
  inline?: boolean
  /** Chart and screening date labels, in Simplified Chinese by default. */
  labels?: MiniKCardLabels
  /**
   * Standalone chart frame: custom viewBox size, highlight by position, a whole-sentence
   * accessible name, and a custom under-two-candles empty state. Omit to keep the original
   * 120×56 chart with the labels-pack name.
   * 独立小图的画框：自定宽高（viewBox，preserveAspectRatio 拉伸、线宽不变）、按位置标命中、
   * 整句读屏名、不足两根时的空态。四项都可选；不给 frame 与原来一模一样。
   */
  frame?: {
    /** viewBox 宽（像素）；外面用 CSS 定实际大小时按此比例拉伸。 */
    width?: number
    /** viewBox 高（像素）。 */
    height?: number
    /** 按位置标命中：candles 的下标（0 起），优先于 hitTime；越界不标。 */
    hitIndex?: number
    /** 整句读屏名（调用方按界面语言写，含名前缀、根数与命中日）；给了盖过 labels 拼的名字。 */
    label?: string
    /** 不足两根时的空态（节点）；给了且不足两根就画它（默认一根照画、空了画 labels.noCandles）。 */
    emptyText?: ReactNode
  }
}

export function MiniKline(props: MiniKlineProps) {
  return <MiniK {...props} candles={validCandles(props.candles)} />
}

function MiniK({ candles, labels = cnLabelsZh.miniK, hitTime, movingAverages, volume, inline, frame }: MiniKlineProps) {
  const width = frame?.width && frame.width > 0 ? frame.width : W
  const fullHeight = frame?.height && frame.height > 0 ? frame.height : H
  const sized = width !== W || fullHeight !== H
  if (frame && frame.emptyText !== undefined && candles.length < 2) {
    return (
      <span className="k-mink-none" data-inline={inline || undefined} data-slot="mini-k-none">
        {frame.emptyText}
      </span>
    )
  }
  let peak = 0
  if (volume) {
    for (const { volume: value } of candles) {
      if (value != null && Number.isFinite(value) && value > peak) peak = value
    }
  }
  const reserve = peak ? Math.round(fullHeight * 0.25) : 0
  const height = fullHeight - reserve
  const geometry = candleShapes(candles, width, height)
  if (geometry === null) {
    return (
      <span className="k-mink-none" data-inline={inline || undefined} data-slot="mini-k-none">
        {labels.noCandles}
      </span>
    )
  }
  const hitByIndex =
    frame?.hitIndex !== undefined && frame.hitIndex >= 0 && frame.hitIndex < candles.length ? frame.hitIndex : -1
  const hit = hitByIndex >= 0 ? hitByIndex : hitTime ? candles.findIndex((c) => c.time === hitTime) : -1
  const slot = width / candles.length
  return (
    <svg
      className="k-mink-chart"
      data-slot="mini-k-chart"
      data-inline={inline || undefined}
      preserveAspectRatio={inline || sized ? 'none' : undefined}
      viewBox={`0 0 ${width} ${fullHeight}`}
      role="img"
      aria-label={
        frame?.label ??
        (hit < 0
          ? labels.chart(candles.length)
          : `${labels.chart(candles.length)} ${labels.hit?.(hitTime!) ?? hitTime}`)
      }
    >
      {hit >= 0 && (
        <rect
          data-slot="mini-k-hit"
          x={hit * slot}
          width={slot}
          height={fullHeight}
          fill="var(--k-selectable-bold-background)"
        />
      )}
      {geometry.shapes.map((shape, index) => {
        const value = candles[index]!.volume
        const bar = peak && value != null && Number.isFinite(value) && value > 0 ? (reserve - 2) * (value / peak) : 0
        return (
          <g key={index} className="k-mink-candle" data-tone={shape.tone}>
            <line
              x1={shape.wickX}
              x2={shape.wickX}
              y1={shape.wickTop}
              y2={shape.wickBottom}
              vectorEffect={sized ? 'non-scaling-stroke' : undefined}
            />
            <rect x={shape.bodyX} y={shape.bodyTop} width={shape.bodyWidth} height={shape.bodyHeight} />
            {bar > 0 && (
              <rect
                data-slot="mini-k-volume"
                x={shape.bodyX}
                y={fullHeight - bar}
                width={shape.bodyWidth}
                height={bar}
                opacity={0.7}
              />
            )}
          </g>
        )
      })}
      {movingAverages &&
        ([5, 10, 20] as const).map(
          (period) =>
            candles.length > period && (
              <polyline
                key={period}
                data-ma={period}
                points={averagePoints(candles, geometry, height, period)}
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            ),
        )}
    </svg>
  )
}

export function MiniKCardGrid({
  items,
  columns = 3,
  movingAverages,
  volume,
  onSelect,
  digits = 2,
  labels = cnLabelsZh.miniK,
  selected,
  activeCode = null,
  className,
}: MiniKCardGridProps) {
  const cols = gridColumns(columns)
  const selectedSet = selected instanceof Set ? selected : new Set(selected as readonly string[] | undefined)
  if (items.length === 0) {
    return (
      <p className={cn('k-mink-empty', className)} data-slot="mini-k-card-grid" role="status">
        {labels.empty}
      </p>
    )
  }
  return (
    <ul
      className={cn('k-mink', className)}
      data-slot="mini-k-card-grid"
      data-columns={cols}
      aria-label={labels.region}
      style={{ '--mink-cols': cols } as CSSProperties}
    >
      {items.map((item) => {
        const candles = validCandles(item.candles)
        const change = item.change === undefined ? lastChange(candles) : item.change
        const price = item.price === undefined ? (candles[candles.length - 1]?.close ?? null) : item.price
        const priceText = price === null || !Number.isFinite(price) ? DASH : price.toFixed(digits)
        const changeLabel = changeText(change)
        // 方向跟写出来的两位小数走：浮点算出的 −2.78e-17 写 0.00%，卡片就不着跌色。
        const tone = toneOf(change, 2)
        const body = (
          <>
            <span className="k-mink-head">
              <span className="k-mink-name" title={item.name}>
                {item.name}
              </span>{' '}
              <span className="k-mink-code">{item.code}</span>
            </span>{' '}
            <MiniK
              candles={candles}
              labels={labels}
              hitTime={item.hitTime}
              movingAverages={movingAverages}
              volume={volume}
            />{' '}
            <span className="k-mink-foot">
              <span className="k-mink-price" data-slot="mini-k-price">
                {priceText}
              </span>{' '}
              <span className="k-mink-change" data-slot="mini-k-change">
                {changeLabel}
              </span>
            </span>
          </>
        )
        const aria = labels.card(
          item.name,
          item.code,
          changeLabel,
          priceText,
          candles.length ? undefined : labels.noCandles,
        )
        const isSelected = selectedSet.has(item.code)
        const isActive = activeCode === item.code
        return (
          <li key={item.code} className="k-mink-item">
            {onSelect ? (
              <button
                type="button"
                className="k-mink-card k-press"
                data-slot="mini-k-card"
                data-code={item.code}
                data-tone={tone}
                data-selected={isSelected || undefined}
                data-active={isActive || undefined}
                aria-label={aria}
                aria-description={
                  item.hitTime && candles.some((c) => c.time === item.hitTime)
                    ? (labels.hit?.(item.hitTime) ?? item.hitTime)
                    : undefined
                }
                aria-pressed={selected === undefined ? undefined : isSelected}
                aria-current={isActive || undefined}
                onClick={(event) =>
                  onSelect(item, { shiftKey: event.shiftKey, ctrlKey: event.ctrlKey, metaKey: event.metaKey })
                }
              >
                {body}
              </button>
            ) : (
              <div
                className="k-mink-card"
                data-slot="mini-k-card"
                data-code={item.code}
                data-tone={tone}
                data-selected={isSelected || undefined}
                data-active={isActive || undefined}
                role="group"
                aria-label={aria}
              >
                {body}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
