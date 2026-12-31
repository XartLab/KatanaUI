// SPDX-License-Identifier: MIT
import { useMemo, useState, type PointerEvent } from 'react'
import { scrubKey } from '../lib/use-scrubber.ts'
import { intradayX } from './intraday-series-model.ts'
import { CN_SESSIONS, parseClock } from './session.ts'
import { cn } from '../lib/cn.ts'
import { useEmphasis } from '../layout/emphasis.tsx'
import { formatCnAmount } from './format.ts'
import { cnLabelsZh, type TurnoverForecastLabels } from './labels.ts'
import { turnoverComparison, turnoverForecast, type TurnoverForecastInput } from './turnover-forecast-model.ts'
import { DASH } from './value.ts'
import { ariaNumber } from '../lib/aria-number.ts'

// 预测成交读数（#434）：两市成交额今天对昨天同一时刻，外推全天。功能取自复盘吧看盘工作台首屏（只看功能），口径与样子是我们的（见 turnover-forecast-model.ts）。
// 一块读数：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面一行「较昨日同时刻 +12.3% · +1,234.56亿」（比昨天多涨色、少跌色）；
// 右边「预测全天」与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天的位置）；最下一行小字写用了哪种外推与截至时刻。取不到写「—」。
// 行情面高频刷新：不加动效。

export type TurnoverForecastPoint = {
  /** Trading time from 09:30 to 15:00, excluding lunch. */
  time: string
  /** Cumulative turnover in yuan at this time. */
  today: number | null
  /** External full-day forecast in yuan. A null value breaks the curve. */
  forecast: number | null
  /** Cumulative turnover at the same time yesterday, in yuan. */
  yesterdaySameTime?: number | null
  /** Model description or reason for a missing forecast. */
  note?: string
}

/** 点多过这个数就只画选中的那个：每分钟一个点时圆点连成一条粗线（600 宽的图里间距不到 10）。 */
const DOTS = 60

export type TurnoverForecastProps = Omit<TurnoverForecastInput, 'today'> & {
  /** Cumulative turnover in yuan when no series is provided. */
  today?: TurnoverForecastInput['today']
  /** External snapshots. Empty or missing values never trigger local extrapolation. */
  series?: readonly TurnoverForecastPoint[]
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TurnoverForecastLabels
  /** Extra class names. */
  className?: string
}

const pct = (value: number) => `${value > 0 ? '+' : ''}${(value * 100).toFixed(1)}%`
const valid = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

function historyPlot(series: readonly TurnoverForecastPoint[], baseline?: number | null) {
  const byTime = new Map<number, TurnoverForecastPoint>()
  const morning = CN_SESSIONS[1]!
  const afternoon = CN_SESSIONS[2]!
  for (const point of series) {
    const at = parseClock(point.time)
    if (at !== null && at >= morning.from && at <= afternoon.to && (at <= morning.to || at >= afternoon.from))
      byTime.set(at, point)
  }
  let low = valid(baseline) ? baseline : Infinity
  let high = valid(baseline) ? baseline : -Infinity
  for (const { forecast } of byTime.values()) {
    if (!valid(forecast)) continue
    low = Math.min(low, forecast)
    high = Math.max(high, forecast)
  }
  const y = (value: number) => (high === low ? 32 : 58 - (52 * (value - low)) / (high - low))
  let path = ''
  let connected = false
  const points = [...byTime.keys()]
    .sort((a, b) => a - b)
    .map((at) => {
      const point = byTime.get(at)!
      const x = intradayX(at)! * 600
      const forecast = valid(point.forecast) ? point.forecast : null
      const top = forecast === null ? null : y(forecast)
      if (top !== null) path += `${connected ? 'L' : 'M'}${x} ${top}`
      connected = top !== null
      return { ...point, forecast, at, x, top }
    })
  return { points, path, base: valid(baseline) ? y(baseline) : null }
}

export function TurnoverForecast({
  labels = cnLabelsZh.turnoverForecast,
  className,
  series,
  today: total,
  yesterdayTotal,
  ...input
}: TurnoverForecastProps) {
  // 分量 compact：铺满给的高度，曲线占剩下的高，对比和说明排一行，给小格子用。
  const compact = useEmphasis() === 'compact'
  const plot = useMemo(
    () => (series === undefined ? null : historyPlot(series, yesterdayTotal)),
    [series, yesterdayTotal],
  )
  const [locked, setLocked] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const points = plot?.points
  const active = locked ?? hover
  const selected = active === null ? -1 : (points?.findIndex((p) => p.at === active) ?? -1)
  // 滚动窗口移除回看点后恢复跟随，避免同一时刻再次出现时跳回旧锁定。
  if (active !== null && selected < 0) latest()
  const index = selected >= 0 ? selected : (points?.length ?? 0) - 1
  const point = points?.[index]
  const today = plot ? point?.today : total
  const time = plot ? point?.time : input.time
  const result = plot
    ? {
        ...turnoverComparison(today, point?.yesterdaySameTime),
        forecast: point?.forecast ?? null,
        method: 'external' as const,
      }
    : turnoverForecast({ ...input, today, yesterdayTotal })
  const versus =
    valid(yesterdayTotal) && yesterdayTotal > 0 && result.forecast !== null
      ? result.forecast / yesterdayTotal - 1
      : null
  function latest() {
    setLocked(null)
    setHover(null)
  }
  function pick(event: PointerEvent<HTMLDivElement>, pin: boolean) {
    if (!points?.length || (!pin && locked !== null && selected >= 0)) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 600
    const nearest = points.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best))
    if (pin) {
      setLocked(nearest.at)
      setHover(null)
    } else setHover(nearest.at)
  }
  const change = result.ratio === null ? null : result.ratio - 1
  const tone = change === null || change === 0 ? undefined : change > 0 ? 'up' : 'down'
  // 序列里一个点都没给昨日同时刻：调用方没有这份数，整段不画，不留一个一直是「—」的读数。
  const compared = series === undefined || series.some((p) => p.yesterdaySameTime !== undefined)
  const scale = Math.max(result.forecast ?? 0, valid(yesterdayTotal) ? yesterdayTotal : 0)
  const fill = scale > 0 && valid(today) ? Math.min(1, today / scale) : 0
  const mark = scale > 0 && valid(yesterdayTotal) ? yesterdayTotal / scale : null
  const done = result.forecast !== null && result.forecast > 0 && valid(today) ? today / result.forecast : null
  return (
    <section
      className={cn('k-cnturn', className)}
      data-slot="turnover-forecast"
      data-emphasis={compact ? 'compact' : undefined}
      data-method={result.method ?? undefined}
      aria-label={labels.region}
    >
      <div className="k-cnturn-main">
        <span className="k-cnturn-cap">{labels.today}</span>
        <b className="k-cnturn-today" data-slot="turnover-today">
          {formatCnAmount(valid(today) ? today : null)}
        </b>
        {compared && (
          <span className="k-cnturn-vs" data-slot="turnover-versus" data-tone={tone}>
            <span className="k-cnturn-cap">{labels.versus}</span>
            <span>{change === null ? DASH : pct(change)}</span>
            {result.diff !== null && <span>{formatCnAmount(result.diff, { signed: true })}</span>}
          </span>
        )}
      </div>
      <div className="k-cnturn-side">
        <span className="k-cnturn-cap">{labels.forecast}</span>
        <b
          className="k-cnturn-forecast"
          data-slot="turnover-forecast-value"
          title={result.forecast === null ? labels.unavailable : undefined}
        >
          {formatCnAmount(result.forecast)}
        </b>
        <span className="k-cnturn-cap">
          {labels.yesterdayTotal} {formatCnAmount(valid(yesterdayTotal) ? yesterdayTotal : null)}
        </span>
        <span
          className="k-cnturn-track"
          role="img"
          aria-label={labels.progress(done === null ? DASH : `${Math.round(done * 100)}%`)}
        >
          <span className="k-cnturn-fill" style={{ inlineSize: `${(fill * 100).toFixed(2)}%` }} />
          {mark !== null && <i className="k-cnturn-mark" style={{ insetInlineStart: `${(mark * 100).toFixed(2)}%` }} />}
        </span>
      </div>
      {plot && points && point && (
        <div className="k-cnturn-history">
          <div
            className="k-cnturn-plot"
            role="slider"
            tabIndex={0}
            aria-label={labels.history ?? cnLabelsZh.turnoverForecast.history}
            aria-valuemin={0}
            aria-valuemax={ariaNumber(points.length - 1)}
            aria-valuenow={ariaNumber(index)}
            aria-valuetext={`${point.time} ${formatCnAmount(point.forecast)}`}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              pick(e, true)
            }}
            onPointerMove={(e) => pick(e, e.currentTarget.hasPointerCapture(e.pointerId))}
            onPointerLeave={() => setHover(null)}
            onDoubleClick={latest}
            onKeyDown={(e) => {
              if (e.altKey || e.ctrlKey || e.metaKey) return
              if (e.key === 'Escape' && selected < 0) return
              const next = scrubKey(index, points.length, e.key, e.shiftKey)
              if (next === undefined) return
              e.preventDefault()
              if (next === null || e.key === 'End') latest()
              else {
                setHover(null)
                setLocked(points[next]!.at)
              }
            }}
          >
            <svg viewBox="0 0 600 64" preserveAspectRatio="none" aria-hidden="true">
              {plot.base !== null && (
                <line
                  data-slot="yesterday-baseline"
                  x2="600"
                  y1={plot.base}
                  y2={plot.base}
                  stroke="var(--k-content-secondary-foreground)"
                  strokeDasharray="4 4"
                />
              )}
              <path d={plot.path} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              {points.map(
                (p) =>
                  p.top !== null &&
                  (p === point || points.length <= DOTS) && (
                    <circle key={p.at} cx={p.x} cy={p.top} r={p === point ? 4 : 1.5} fill="currentColor" />
                  ),
              )}
              <line
                x1={point.x}
                x2={point.x}
                y2="64"
                stroke="var(--k-content-primary-foreground)"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <div className="k-cnturn-controls">
            <span>
              {labels.versusTotal ?? cnLabelsZh.turnoverForecast.versusTotal} {versus === null ? DASH : pct(versus)}
            </span>
            <button type="button" className="k-press-flat" data-idle={active === null || undefined} onClick={latest}>
              {labels.latest ?? cnLabelsZh.turnoverForecast.latest}
            </button>
          </div>
        </div>
      )}
      <p className="k-cnturn-foot" data-slot="turnover-method">
        {result.method === 'external'
          ? point?.note ||
            (result.forecast === null ? labels.unavailable : (labels.external ?? cnLabelsZh.turnoverForecast.external))
          : result.method === null
            ? labels.unavailable
            : labels.method[result.method]}
        {time ? ` · ${labels.asOf(time)}` : ''}
      </p>
    </section>
  )
}
