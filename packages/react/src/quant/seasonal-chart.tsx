// SPDX-License-Identifier: MIT
// 季节性图（SeasonalChart）：几年的走势按「一年里的第几天」叠在一张图上，纵轴是相对各年第一个价的涨跌幅，看某段时间是不是年年涨或年年跌。
// 功能参照 TradingView 小组件 Seasonal Chart（tradingview.com/widget-docs/widgets/charts/seasonal-chart，2026-11-23 读：页面只写「多年季节性形态图，把各年的价格表现叠在一起」；
// 横轴是月还是日、默认几年、今年怎么标、有没有图例开关，页面没写，待核对）。只取功能，不嵌、不抄代码与样式值。
// 我们的做法：横轴 1 月 1 日到 12 月 31 日，月份刻度的字由调用方给；最新的一年（或 highlight 指定的那年）2px 实线，其余年 1.25px 淡显；
// 图例是图表契约（XartLab/KatanaUI#281 模块 A）的共用图例（lib/chart/chart-kit/chart-legend）：一排年份开关（aria-pressed），点了隐去 / 显出那一年，Alt 加点只看这一年，至少留一年；
// 年份多于 7 个时第 8 年起折进「其他」（给了 labels.other 才折，颜色也是 series-other）；位置 auto：够宽放右侧，窄了在下方。height='fill' 时外框变矮按 use-chart-tier 分三档：< 160px 不画图例，< 50px 只画数据（不画轴与网格）。
// 悬停或键盘走（←→ 一天，Shift 三天，Home / End，Esc 清除，同 useScrubber）出 LCD 读数，列出这一天各年的涨跌幅。
// 契约接入 1（#288）：三种状态（loading / error / 没有可画的年时盖 labels.empty，都盖在照画的网格上，外框不变）；提示框两种模式（tooltipMode，默认 shared）；
// 缺数据（点的 pct 可为 null，按 gaps 画，单个点补圆点）。不接十字线联动：横轴是「一年里的第几天」，不是时刻，跟别的图对不上同一时刻。
// 数据由调用方传（先用 seasonalSeries 按年切好），件不取数据；颜色按年份在完整列表里的次序取 series-*（assignSeries，筛掉的年不让剩下的换色）。
import { useRef, useState, type PointerEvent } from 'react'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { cn } from '../lib/cn.ts'
import { scrubIndexAt, scrubKey } from '../lib/use-scrubber.ts'
import { formatPercentChange } from '../lib/chart/format/index.ts'
import { ChartLegend, ChartLegendLayout, type ChartLegendPosition } from '../lib/chart/chart-kit/chart-legend.tsx'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { tooltipRows, type TooltipMode } from '../lib/chart/chart-kit/tooltip-rows.ts'
import { chartTickCount, chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { labelStride } from '../lib/chart/chart-kit/use-element-width.ts'
import { fontFor, measureText } from '../lib/text-measure.ts'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { extent, linePath, lonePath, makePlot, pct, PLOT_W, type GapMode } from '../lib/chart/series-geometry.ts'
import { MONTH_START_DAYS, nearestDay, seasonalDayText, YEAR_DAYS, type SeasonalInputYear } from './seasonal-model.ts'

export type SeasonalChartLabels = {
  /** Accessible name of the chart (it is a slider over the days when focused). */
  chart: string
  /** Accessible name of the row of year toggles. */
  legend: string
  /** Twelve month names for the axis and the readout title, written by the caller. */
  months: readonly string[]
  /** Text in place of the chart when there is no year with at least two points. */
  empty: string
  /** Name of the folded legend entry for the years past the seventh, given how many there are (for example "Other (3)"); without it the legend does not fold. */
  other?: (count: number) => string
  /** One line telling that Alt plus click shows only one year; read by screen readers on every year toggle. */
  hint?: string
}

export type SeasonalChartProps = Omit<ChartStatusProps, 'emptyText'> & {
  /** Years to overlay, each with its points by day of year (build them with seasonalSeries); a point's pct may be null where data is missing. */
  years: readonly SeasonalInputYear[]
  /** Year drawn bold; the latest year by default. */
  highlight?: number
  /** Years hidden at first render (uncontrolled); the legend toggles them. */
  defaultHidden?: readonly number[]
  /** Height of the plot in pixels, 220 by default; 'fill' takes the height of the container (give it a definite height). */
  height?: number | 'fill'
  /** Where the legend goes: auto (default) puts it on the right when the chart is wide enough and below when narrow. */
  legendPosition?: ChartLegendPosition
  /** Number of decimals of the percentages in the readout, 2 by default. */
  digits?: number
  /** Texts for screen readers, month names and the empty state, written by the caller (required). */
  labels: SeasonalChartLabels
  /** Small line under the chart (source, how the change is measured), written by the caller. */
  source?: string
  /** Readout rows: shared (default) lists every year on that day; nearest lists only the year closest to the pointer. */
  tooltipMode?: TooltipMode
  /** How missing values (pct null) are drawn: 'break' (default), 'connect', or { maxGap: n } points. */
  gaps?: GapMode
  /** Extra class name on the root. */
  className?: string
}

const PAD = { top: 10, bottom: 10 }
/** 外框矮到只画数据（< 50px）时的上下留白。 */
const PAD_DATA_ONLY = 2
/** 填满外框、还没量到绘图区高度时先用的高度。 */
const FALLBACK_FILL_HEIGHT = 160

export function SeasonalChart({
  years,
  highlight,
  defaultHidden = [],
  height = 220,
  legendPosition = 'auto',
  digits = 2,
  labels,
  source,
  tooltipMode = 'shared',
  gaps,
  loading,
  loadingText,
  emptyDescription,
  error,
  className,
}: SeasonalChartProps) {
  const [hidden, setHidden] = useState<readonly number[]>(defaultHidden)
  const [day, setDay] = useState<number | null>(null)
  const [pointerY, setPointerY] = useState(0)
  const root = useRef<HTMLElement>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const fill = height === 'fill'
  // 变矮三档只对「外框定高、图填满它」（height='fill'）生效；给了固定的绘图区高度，外框是图自己撑出来的，量它没有意义，一律全画（不改老调用的样子）。
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const { width: plotWidth, height: measured } = useElementSize(plotRef)
  const plotHeight = fill ? (measured > 0 ? measured : FALLBACK_FILL_HEIGHT) : height
  // 月份字放不下就隔几个写一个（#294：240–360px 宽时十二个月份字叠在一起）。字宽按最长的那个月名量（num-sm，10px）。
  const monthWidth = Math.max(...labels.months.map((month) => measureText(month, fontFor(400, 10, '--font-num-small'))))
  const monthStride = labelStride(plotWidth, MONTH_START_DAYS.length, monthWidth)
  const known = (entry: SeasonalInputYear) => entry.points.filter((point) => point.pct !== null).length
  // 有数的点不足两个的年不画（同以前）；整年都是 null 的也不画。
  const usable = years.filter((entry) => known(entry) >= 2)
  const colors = assignSeries(usable.map((entry) => String(entry.year)))
  const bold = highlight ?? usable.at(-1)?.year
  const shown = usable.filter((entry) => !hidden.includes(entry.year))

  const status = chartStatus(
    { loading, loadingText, emptyText: labels.empty, emptyDescription, error },
    usable.length > 0,
  )
  const ready = status.ready
  const pad = parts.axes ? PAD : { top: PAD_DATA_ONLY, bottom: PAD_DATA_ONLY }
  const plot = makePlot(
    YEAR_DAYS,
    extent(
      ready ? shown.flatMap((entry) => entry.points.flatMap((point) => (point.pct === null ? [] : [point.pct]))) : [],
      true,
    ),
    {
      height: plotHeight,
      padTop: pad.top,
      padBottom: pad.bottom,
      tickCount: chartTickCount(plotHeight),
    },
  )
  const xOfDay = (at: number) => (at / (YEAR_DAYS - 1)) * PLOT_W
  // linePath 按下标摆点：把每年的点铺成 366 格的数组（没有点的日子是 NaN）会让节假日把线断开；所以用只有这一年那些点的 xAt。
  const plotOf = (entry: SeasonalInputYear) => ({ ...plot, xAt: (index: number) => xOfDay(entry.points[index]!.day) })
  const pathOf = (entry: SeasonalInputYear) =>
    linePath(
      entry.points.map((point) => point.pct),
      plotOf(entry),
      gaps,
    )
  const loneOf = (entry: SeasonalInputYear) =>
    lonePath(
      entry.points.map((point) => point.pct),
      plotOf(entry),
      gaps,
    )
  // 这一天各年的点（没被隐去、这一年覆盖到这一天的）。
  const atDay =
    day === null || !ready
      ? []
      : shown.flatMap((entry) => {
          const point = nearestDay(entry.points, day)
          return point ? [{ entry, point }] : []
        })
  const rows = tooltipRows(
    tooltipMode,
    atDay.map(({ entry, point }) => ({
      key: String(entry.year),
      label: String(entry.year),
      values: [point.pct],
      swatch: colors[String(entry.year)],
    })),
    0,
    pointerY,
    { format: (value) => formatPercentChange(value, digits), yOf: (_line, value) => plot.yAt(value) },
  )
  const pctText = (value: number | null) => (value === null ? '–' : formatPercentChange(value, digits))

  // 至少留一年：最后一条线不让关（图例把新的 hidden 交上来，这里拒绝就不存）。
  const changeHidden = (next: readonly string[]) => {
    if (next.length < usable.length) setHidden(next.map(Number))
  }
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!ready) return
    if (tooltipMode === 'nearest') setPointerY(event.clientY - box.top)
    const next = scrubIndexAt(event.clientX - box.left, box.width, YEAR_DAYS)
    if (next !== null && next !== day) setDay(next)
  }

  const legend =
    parts.legend && ready ? (
      <ChartLegend
        items={usable.map((entry) => ({
          key: String(entry.year),
          label: String(entry.year),
          color: colors[String(entry.year)]!,
          emphasis: entry.year === bold,
        }))}
        hidden={hidden.map(String)}
        onHiddenChange={changeHidden}
        labels={{ group: labels.legend, other: labels.other, hint: labels.hint }}
        swatch="square"
      />
    ) : null

  return (
    <figure
      ref={root}
      className={cn('k-seasonal', className)}
      data-slot="seasonal-chart"
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      data-state={status.state ?? undefined}
      aria-busy={loading || undefined}
    >
      <ChartLegendLayout position={legendPosition} legend={legend} fill={fill}>
        <div className="k-seasonal-plotwrap" data-axes={parts.axes ? undefined : 'off'}>
          <div
            ref={plotRef}
            className="k-seasonal-plot"
            style={fill ? undefined : { height }}
            // 空 / 出错 / 加载时这块只是个容器：没有角色就不能带 aria-label 与 aria-value*（axe aria-prohibited-attr、aria-allowed-attr），状态由 ChartState 说。
            role={ready ? 'slider' : undefined}
            tabIndex={ready ? 0 : undefined}
            aria-label={ready ? labels.chart : undefined}
            aria-valuemin={ready ? 0 : undefined}
            aria-valuemax={ready ? YEAR_DAYS - 1 : undefined}
            aria-valuenow={ready ? (day ?? 0) : undefined}
            aria-valuetext={
              !ready || day === null
                ? undefined
                : `${seasonalDayText(day, labels.months)}  ${atDay.map(({ entry, point }) => `${entry.year} ${pctText(point.pct)}`).join('  ')}`
            }
            data-slot="seasonal-plot"
            onPointerMove={move}
            onPointerLeave={() => setDay(null)}
            onBlur={() => setDay(null)}
            onKeyDown={(event) => {
              if (!ready) return
              if (event.altKey || event.ctrlKey || event.metaKey) return
              const next = scrubKey(day, YEAR_DAYS, event.key, event.shiftKey)
              if (next === undefined) return
              event.preventDefault()
              setDay(next)
            }}
          >
            <svg viewBox={`0 0 ${PLOT_W} ${plotHeight}`} preserveAspectRatio="none" aria-hidden="true">
              {parts.axes && (
                <>
                  {plot.ticks.map((tick) => (
                    <line key={tick.value} className="k-ck-grid" x1={0} x2={PLOT_W} y1={tick.y} y2={tick.y} />
                  ))}
                  {MONTH_START_DAYS.slice(1).map((start) => (
                    <line
                      key={start}
                      className="k-seasonal-month"
                      x1={xOfDay(start)}
                      x2={xOfDay(start)}
                      y1={0}
                      y2={plotHeight}
                    />
                  ))}
                  {ready && <line className="k-plot-zero" x1={0} x2={PLOT_W} y1={plot.yAt(0)} y2={plot.yAt(0)} />}
                </>
              )}
              {shown
                .filter((entry) => ready && entry.year !== bold)
                .map((entry) => (
                  <g key={entry.year}>
                    <path
                      className="k-seasonal-line"
                      data-slot="seasonal-line"
                      data-year={entry.year}
                      d={pathOf(entry)}
                      style={{ stroke: colors[String(entry.year)] }}
                    />
                    {loneOf(entry) && (
                      <path
                        className="k-seasonal-line k-seasonal-lone"
                        d={loneOf(entry)}
                        style={{ stroke: colors[String(entry.year)] }}
                      />
                    )}
                  </g>
                ))}
              {shown
                .filter((entry) => ready && entry.year === bold)
                .map((entry) => (
                  <g key={entry.year}>
                    <path
                      className="k-seasonal-line is-bold"
                      data-slot="seasonal-line"
                      data-year={entry.year}
                      d={pathOf(entry)}
                      style={{ stroke: colors[String(entry.year)] }}
                    />
                    {loneOf(entry) && (
                      <path
                        className="k-seasonal-line is-bold k-seasonal-lone"
                        d={loneOf(entry)}
                        style={{ stroke: colors[String(entry.year)] }}
                      />
                    )}
                  </g>
                ))}
            </svg>
            {parts.axes &&
              ready &&
              plot.ticks.map((tick) => (
                <span
                  key={tick.value}
                  className="k-seasonal-ytick"
                  style={{ top: Math.round(tick.y) }}
                  aria-hidden="true"
                >
                  {`${tick.value > 0 ? '+' : ''}${tick.value}%`}
                </span>
              ))}
            <ChartState state={status.covered ? status.state : null} tier={tier} {...status.overlay} />
            {day !== null && ready && (
              <>
                <span className="k-plot-cross" style={{ left: pct(xOfDay(day)) }} />
                <LcdTooltip
                  style={{ left: pct(xOfDay(day)), top: 0 }}
                  side={day > YEAR_DAYS / 2 ? 'left' : 'right'}
                  title={seasonalDayText(day, labels.months)}
                  rows={rows}
                />
              </>
            )}
          </div>
          {parts.axes && (
            <div className="k-plot-xaxis k-seasonal-xaxis" aria-hidden="true">
              {MONTH_START_DAYS.map((start, index) =>
                index % monthStride === 0 ? (
                  <span key={start} style={{ left: pct(xOfDay(start)) }} data-align={index === 0 ? 'start' : 'mid'}>
                    {labels.months[index]}
                  </span>
                ) : null,
              )}
            </div>
          )}
        </div>
      </ChartLegendLayout>
      {source && tier !== 'minimal' && <figcaption className="k-seasonal-source">{source}</figcaption>}
    </figure>
  )
}
