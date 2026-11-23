// SPDX-License-Identifier: MIT
// 多品种走势卡（SymbolOverview）：对应 TradingView 的 Symbol Overview 小组件（tradingview.com/widget-docs/widgets/charts/symbol-overview，#147）。
// 只学给用户看什么、怎么点、怎么用键盘，不嵌、不抄代码与样式值：上面一排品种页签（代码、最新价、涨跌幅），中间走势（面积或折线），
// 底下一排区间页签（1D、1M……由调用方给）与「%」开关；「%」开着时几只品种都换成相对区间起点的涨跌幅、叠在一张图上比（TradingView 图表右下角的百分比刻度）。
// 悬停与键盘读数用共用的扫读（lib/use-scrubber：←→ 一格、Shift 三格、Home / End、Esc）；读数框是 chart-kit 的 LcdTooltip，比例尺与路径是 lib/chart/series-geometry。
// 品种页签照 WAI-ARIA tabs：选中跟着焦点走、方向键在页签间走、一个页签停靠点；页签一排放不下时横向滚动，两端淡出（modern-web-guidance「tabs」，2026-11-23 读）。
// 皮肤用 Graphite token：价格模式的线色跟区间涨跌（--pnl-up / --pnl-down，持平中性灰），百分比模式按序列色 series-1..7；不用 TradingView 蓝。数与文字都由调用方传。
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { formatPercentChange } from '../lib/chart/format/index.ts'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { areaPath, extent, linePath, makePlot, pct, PLOT_W } from '../lib/chart/series-geometry.ts'
import { useScrubber } from '../lib/use-scrubber.ts'
import { Toggle } from '../primitives/toggle.tsx'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'
import { ChangeText } from './change-text.tsx'
import { plainPrice, type FormatPrice, type QuoteRow } from './quote-row.ts'
import {
  overviewCount,
  overviewLines,
  overviewValues,
  rangeTone,
  runsOf,
  tickIndices,
  type OverviewLine,
  type OverviewValue,
} from './symbol-overview-model.ts'

/** One symbol of the card: the shared quote row plus the prices of the chosen range. */
export type SymbolOverviewItem = QuoteRow & {
  /**
   * Prices of the chosen range from oldest to newest, one per entry of times; null breaks the line.
   * 所选区间的价格，从旧到新，与 times 一一对应（各品种由调用方对齐，缺的写 null，线在那里断开）。
   */
  values: readonly OverviewValue[]
}

/** One range tab. */
export type SymbolOverviewRange = {
  /** Stable range id (the value passed to onRangeChange). */
  id: string
  /** Text on the tab (1D, 1M, All), written by the caller. */
  label: string
}

export type SymbolOverviewLabels = {
  /** Accessible name of the whole card. */
  card: string
  /** Accessible name of the row of symbol tabs. */
  symbols: string
  /** Accessible name of the row of range tabs. */
  ranges: string
  /** Accessible name of the chart (a slider that walks the points). */
  chart: string
  /**
   * Accessible name of the percent switch; the switch is not drawn when omitted.
   * 「%」开关的读屏名（如「按涨跌幅比较」）；不给就不画开关。
   */
  percent?: string
  /** Accessible name of the chart when the chosen symbol has fewer than two valid values. */
  empty: string
}

export type SymbolOverviewProps = {
  /** The symbols, in tab order. */
  items: readonly SymbolOverviewItem[]
  /** The chosen symbol id (controlled). */
  value?: string
  /** The symbol chosen at first; defaults to the first item. */
  defaultValue?: string
  /** Called with the id of the newly chosen symbol. */
  onValueChange?: (id: string) => void
  /** Range tabs under the chart, in order; no range row when omitted. */
  ranges?: readonly SymbolOverviewRange[]
  /** The chosen range id (controlled). */
  range?: string
  /** The range chosen at first; defaults to the first range. */
  defaultRange?: string
  /**
   * Called with the id of the newly chosen range; the caller swaps the values.
   * 换区间时回调，调用方换上那个区间的 values 与 times（件不取数）。
   */
  onRangeChange?: (id: string) => void
  /**
   * Millisecond timestamp of each point, shared by all symbols; used by the readout and the time axis.
   * 每一格的毫秒时间戳，所有品种共用；读数框标题与横轴刻度用它。
   */
  times?: readonly number[]
  /** Area (line with a faint fill below, default) or a plain line. */
  variant?: 'area' | 'line'
  /**
   * Percent mode (controlled): every symbol rebased to its first value of the range and overlaid.
   * 百分比模式（受控）：各品种换成相对区间起点的涨跌幅，叠在一张图上。
   */
  percent?: boolean
  /** Percent mode at first. */
  defaultPercent?: boolean
  /** Called when the percent switch is pressed. */
  onPercentChange?: (percent: boolean) => void
  /** Turns a price into text (tab, axis, readout); defaults to two decimals. */
  formatPrice?: FormatPrice
  /** Turns a percent change (5 means +5%) into text in percent mode; defaults to +5.00%. */
  formatPercent?: (value: number) => string
  /** Turns a timestamp into the title of the readout. */
  formatTime?: (time: number) => string
  /** Turns a timestamp into time axis text; no time axis when omitted. */
  formatTick?: (time: number) => string
  /** Height of the chart in pixels. Default 200. */
  chartHeight?: number
  /** Texts for screen readers, written by the caller in the UI language. */
  labels: SymbolOverviewLabels
  /** Extra class name on the root. */
  className?: string
}

const PAD = { top: 10, bottom: 10 }
/** 页签滚到可见时两端留出的距离，等于两端淡出的宽度（theme/symbol-overview.css 的 --k-symov-fade）。 */
const TAB_FADE = 24

const defaultPercentText = (value: number) => formatPercentChange(value, 2)
const nan = (values: readonly (number | null)[]) => values.map((value) => value ?? Number.NaN)
/** 百分比模式下每条线的序列色，写进 --k-symov-color（价格模式不写，线色跟区间涨跌走）。 */
const tint = (color: string | undefined): CSSProperties | undefined =>
  color === undefined ? undefined : ({ '--k-symov-color': color } as CSSProperties)

export function SymbolOverview({
  items,
  value,
  defaultValue,
  onValueChange,
  ranges,
  range,
  defaultRange,
  onRangeChange,
  times,
  variant = 'area',
  percent: percentProp,
  defaultPercent = false,
  onPercentChange,
  formatPrice = plainPrice,
  formatPercent = defaultPercentText,
  formatTime,
  formatTick,
  chartHeight = 200,
  labels,
  className,
}: SymbolOverviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [innerValue, setInnerValue] = useState(defaultValue)
  const [innerRange, setInnerRange] = useState(defaultRange ?? ranges?.[0]?.id ?? null)
  const [innerPercent, setInnerPercent] = useState(defaultPercent)
  const picked = value ?? innerValue
  const active = items.find((item) => item.id === picked) ?? items[0]
  const currentRange = range ?? innerRange
  const percent = percentProp ?? innerPercent
  const tabs = useRef(new Map<string, HTMLButtonElement>())
  const strip = useRef<HTMLDivElement>(null)

  const activeId = active?.id
  const lines = overviewLines(items, activeId, percent)
  const count = overviewCount(lines, times)
  const scrub = useScrubber({ count })

  // 选中的页签滚进可见区：只滚页签条自己（不用 scrollIntoView，免得连页面一起滚），两端各让出淡出的宽度。
  useEffect(() => {
    const box = strip.current
    const tab = activeId === undefined ? undefined : tabs.current.get(activeId)
    if (!box || !tab) return
    const view = box.getBoundingClientRect()
    const at = tab.getBoundingClientRect()
    if (at.left < view.left + TAB_FADE) box.scrollLeft -= view.left + TAB_FADE - at.left
    else if (at.right > view.right - TAB_FADE) box.scrollLeft += at.right - (view.right - TAB_FADE)
  }, [activeId])

  if (!active) return null

  const choose = (id: string) => {
    if (value === undefined) setInnerValue(id)
    if (id !== active.id) onValueChange?.(id)
  }
  const chooseRange = (id: string) => {
    if (range === undefined) setInnerRange(id)
    onRangeChange?.(id)
  }
  const switchPercent = (next: boolean) => {
    if (percentProp === undefined) setInnerPercent(next)
    onPercentChange?.(next)
  }
  // 方向键在页签间走（首尾相接）、Home / End 到头尾；选中跟着焦点走。
  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = items.findIndex((item) => item.id === active.id)
    const last = items.length - 1
    const next =
      event.key === 'ArrowRight'
        ? at === last
          ? 0
          : at + 1
        : event.key === 'ArrowLeft'
          ? at === 0
            ? last
            : at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1
    if (next < 0) return
    event.preventDefault()
    const id = items[next]!.id
    choose(id)
    tabs.current.get(id)?.focus()
  }

  const colors = assignSeries(items.map((item) => item.id))
  const tone = percent ? 'flat' : rangeTone(active.values)
  // 页签的 id：调用方的 id 可能带空格这类字符，换成下划线再拼。
  const tabId = (id: string) => `${uid}-tab-${id.replace(/[^\w-]/g, '_')}`
  const valueText = (number: number | null | undefined) =>
    typeof number === 'number' ? (percent ? formatPercent(number) : formatPrice(number)) : '—'

  const ranged = ranges && ranges.length > 0
  const foot =
    ranged || labels.percent ? (
      <div className="k-symov-foot" data-slot="symbol-overview-foot">
        {ranged && (
          <ToggleGroup
            size="sm"
            className="k-symov-ranges"
            aria-label={labels.ranges}
            value={currentRange}
            onValueChange={chooseRange}
          >
            {ranges.map((entry) => (
              <ToggleGroupItem key={entry.id} value={entry.id} data-range={entry.id}>
                {entry.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        {labels.percent && (
          <Toggle
            size="sm"
            className="k-symov-percent"
            aria-label={labels.percent}
            pressed={percent}
            onPressedChange={switchPercent}
          >
            %
          </Toggle>
        )}
      </div>
    ) : null

  return (
    <div
      className={cn('k-symov k-mat-card', className)}
      data-slot="symbol-overview"
      data-percent={percent || undefined}
      role="group"
      aria-label={labels.card}
    >
      <div
        ref={strip}
        className="k-symov-tabs"
        role="tablist"
        aria-label={labels.symbols}
        data-slot="symbol-overview-tabs"
        onKeyDown={onTabKey}
      >
        {items.map((item) => {
          const on = item.id === active.id
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) tabs.current.set(item.id, node)
                else tabs.current.delete(item.id)
              }}
              type="button"
              role="tab"
              id={tabId(item.id)}
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              title={item.name}
              className="k-symov-tab"
              data-slot="symbol-overview-tab"
              data-id={item.id}
              onClick={() => choose(item.id)}
            >
              <span className="k-symov-code">
                {percent && <i className="k-symov-swatch" style={{ background: colors[item.id] }} aria-hidden="true" />}
                {item.symbol}
              </span>
              <span className="k-symov-quote">
                <span className="k-symov-last">{formatPrice(item.last)}</span>
                <ChangeText value={item.changePct} className="k-symov-change" />
              </span>
            </button>
          )
        })}
      </div>

      <div
        className="k-symov-chart"
        role="tabpanel"
        aria-labelledby={tabId(active.id)}
        data-slot="symbol-overview-chart"
        data-tone={tone}
      >
        {lines.length === 0 || count < 2 ? (
          <div
            className="k-symov-empty"
            role="img"
            aria-label={labels.empty}
            data-slot="symbol-overview-empty"
            style={{ height: chartHeight }}
          >
            —
          </div>
        ) : (
          <Plot
            uid={uid}
            items={items}
            lines={lines}
            count={count}
            times={times}
            variant={percent ? 'line' : variant}
            percent={percent}
            height={chartHeight}
            label={labels.chart}
            scrub={scrub}
            valueText={valueText}
            formatTime={formatTime}
            formatTick={formatTick}
          />
        )}
      </div>
      {foot}
    </div>
  )
}

type PlotProps = {
  uid: string
  items: readonly SymbolOverviewItem[]
  lines: readonly OverviewLine[]
  count: number
  times?: readonly number[]
  variant: 'area' | 'line'
  percent: boolean
  height: number
  label: string
  scrub: ReturnType<typeof useScrubber>
  valueText: (value: number | null | undefined) => string
  formatTime?: (time: number) => string
  formatTick?: (time: number) => string
}

function Plot({
  uid,
  items,
  lines,
  count,
  times,
  variant,
  percent,
  height,
  label,
  scrub,
  valueText,
  formatTime,
  formatTick,
}: PlotProps) {
  const plot = makePlot(count, extent(overviewValues(lines), percent), {
    height,
    padTop: PAD.top,
    padBottom: PAD.bottom,
  })
  const index = scrub.index
  const at = index ?? count - 1
  const symbolOf = new Map(items.map((item) => [item.id, item.symbol]))
  // 读数按页签的次序列，不按画的次序（选中那只画在最上面）。
  const ordered = items.flatMap((item) => lines.filter((line) => line.id === item.id))
  const title = times && formatTime && times[at] !== undefined ? formatTime(times[at]!) : undefined
  const rows = ordered.map((line) => ({
    key: line.id,
    label: symbolOf.get(line.id) ?? line.id,
    value: valueText(line.values[at]),
    swatch: line.color,
  }))
  const readout = [title, ...rows.map((row) => `${row.label} ${row.value}`)].filter(Boolean).join(', ')
  const gradient = `${uid}-fill`
  const bottom = plot.domain[0]
  const zeroY = percent ? plot.yAt(0) : null
  const ticks = times && formatTick ? tickIndices(Math.min(count, times.length)) : []
  // 没悬停时标出每条线最后一个有效点；悬停时标出那一格。
  const dots = lines.flatMap((line) => {
    let spot = at
    if (index === null) while (spot > 0 && line.values[spot] == null) spot--
    const point = line.values[spot]
    return point == null ? [] : [{ line, x: plot.xAt(spot), y: plot.yAt(point) }]
  })

  return (
    <>
      <div
        className="k-symov-plot"
        style={{ height }}
        role="slider"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={at}
        aria-valuetext={readout}
        data-slot="symbol-overview-plot"
        {...scrub.props}
      >
        <svg viewBox={`0 0 ${PLOT_W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          {variant === 'area' && (
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop className="k-symov-stop-a" offset="0" />
                <stop className="k-symov-stop-b" offset="1" />
              </linearGradient>
            </defs>
          )}
          {plot.ticks.map((tick) => (
            <line key={tick.value} className="k-ck-grid" x1={0} x2={PLOT_W} y1={tick.y} y2={tick.y} />
          ))}
          {zeroY !== null && (
            <line className="k-symov-zero" data-slot="symbol-overview-zero" x1={0} x2={PLOT_W} y1={zeroY} y2={zeroY} />
          )}
          {lines.map((line) => {
            const values = nan(line.values)
            const area =
              variant === 'area'
                ? runsOf(line.values)
                    .map(([from, to]) =>
                      areaPath(
                        values.map((number, spot) => (spot >= from && spot <= to ? number : Number.NaN)),
                        plot,
                        bottom,
                      ),
                    )
                    .join('')
                : ''
            return (
              <g key={line.id} style={tint(line.color)}>
                {area && (
                  <path className="k-symov-area" data-slot="symbol-overview-area" d={area} fill={`url(#${gradient})`} />
                )}
                <path
                  className="k-symov-line"
                  data-slot="symbol-overview-line"
                  data-id={line.id}
                  data-active={line.active}
                  d={linePath(values, plot)}
                />
              </g>
            )
          })}
        </svg>
        {plot.ticks.map((tick) => (
          <span
            key={tick.value}
            className="k-symov-ytick"
            data-slot="symbol-overview-ytick"
            style={{ top: Math.round(tick.y) }}
          >
            {valueText(tick.value)}
          </span>
        ))}
        {index !== null && (
          <span className="k-plot-cross" data-slot="symbol-overview-cross" style={{ left: pct(plot.xAt(index)) }} />
        )}
        {dots.map(({ line, x, y }) => (
          <i
            key={line.id}
            className="k-symov-dot"
            data-slot="symbol-overview-dot"
            data-active={line.active}
            aria-hidden="true"
            style={{ left: pct(x), top: Math.round(y), ...tint(line.color) }}
          />
        ))}
        {index !== null && (
          <LcdTooltip
            className="k-symov-tip"
            style={{ left: pct(plot.xAt(index)), top: 0 }}
            side={index > (count - 1) / 2 ? 'left' : 'right'}
            title={title}
            rows={rows}
          />
        )}
      </div>
      {ticks.length > 0 && (
        <div className="k-plot-xaxis k-symov-xaxis" aria-hidden="true" data-slot="symbol-overview-xaxis">
          {ticks.map((spot, order) => (
            <span
              key={spot}
              style={{ left: pct(plot.xAt(spot)) }}
              data-align={order === 0 ? 'start' : order === ticks.length - 1 ? 'end' : 'mid'}
            >
              {formatTick!(times![spot]!)}
            </span>
          ))}
        </div>
      )}
    </>
  )
}
