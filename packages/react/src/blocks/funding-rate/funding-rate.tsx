// SPDX-License-Identifier: MIT
/**
 * Funding rate: current rate (signed and colored), countdown to the next settlement, predicted rate and a small bar chart of past rates.
 * 资金费率（#104 账户四件之一）：当前费率（正负着色，并写出谁付谁的文字）、下次结算倒计时、预测费率、历史费率小柱状图。
 * 结算时间由调用方传（毫秒时间戳），件里只算倒计时；`now` 可注入（测试、回放、固定截图），不传就每秒走一次系统时钟。
 * 费率是百分数（0.01 就是 0.01%）。读数复用 Lcd；柱子按历史里最大的绝对值归一，零线居中，正的在线上、负的在线下。
 * 图表契约接入（#291）：历史小图改画在 viewBox 里（同 DerivativesCard），接上三种状态（只盖小图，上面三个读数照常）、阈值（零线常在，
 * thresholds 画极值线或区间，超出可见范围的在上下沿留记号，不撑大纵轴）、提示框（LcdTooltip，悬停或 ←→ 扫读）、缺数据（费率为 null 的格留空）、
 * 十字线联动（linkGroup：别的图在走时这里画线并在左上角写那一刻的费率）、标注轨道（annotations，小图下方）。
 * 一条序列，不设图例与提示框模式；小图固定高（historyHeight），不设 fill，变矮三档不适用。
 */
import { useEffect, useState, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import { clockInterval, clockWallNow } from '../../lib/motion-driver/timers.ts'
import { Lcd } from '../../katana/lcd.tsx'
import { AnnotationTrack, type AnnotationTrackProps } from '../../lib/chart/chart-kit/annotation-track.tsx'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../../lib/chart/chart-kit/chart-status.ts'
import { ChartThresholdLabels, ChartThresholdMarks } from '../../lib/chart/chart-kit/chart-threshold.tsx'
import { layoutThresholds, type ChartThresholdSpec } from '../../lib/chart/chart-kit/chart-threshold-model.ts'
import { CrosshairReadout } from '../../lib/chart/chart-kit/crosshair-readout.tsx'
import { LcdTooltip } from '../../lib/chart/chart-kit/lcd-tooltip.tsx'
import { useChartCrosshair } from '../../lib/chart/chart-kit/use-chart-crosshair.ts'
import { makePlot, pct, PLOT_W } from '../../lib/chart/series-geometry.ts'
import {
  countdownTo,
  formatCountdown,
  formatRate as defaultFormatRate,
  fundingSlots,
  rateTone,
} from './funding-model.ts'
import { ariaNumber } from '../../lib/aria-number.ts'

export type { FundingBar } from './funding-model.ts'

/** One past settlement. */
export type FundingPoint = {
  /** Settlement time in milliseconds. */
  time: number
  /** Rate in percent. */
  rate: number
}

/** Texts of FundingRate (the package ships no text). */
export type FundingRateLabels = {
  /** Accessible name of the whole card. 卡的读屏名。 */
  region: string
  current: string
  predicted: string
  nextSettlement: string
  history: string
  /** Who pays whom at the current rate (「多头付空头」), so direction does not rely on color. 谁付谁，方向不只靠颜色。 */
  payer: { up: string; down: string; flat: string }
  /** Text of the countdown when the settlement time has passed. 到点后倒计时处的字。 */
  due: string
  /** Title of one history bar (「11-22 00:00 +0.0100%」). 一根历史柱的悬停提示。 */
  bar: (point: FundingPoint, rate: string) => string
  /** Row name of the rate in the history tooltip; defaults to `current`. 历史提示框里费率那一行的名字。 */
  rate?: string
}

/** A past settlement whose rate may be missing (null): its slot stays empty. 费率可缺的历史点。 */
export type FundingHistoryPoint = { time: number; rate: number | null }

export type FundingRateProps = ChartStatusProps & {
  /** Current rate in percent (0.01 means 0.01%). */
  rate: number
  /** Predicted rate of the next settlement, in percent; omit when unknown. */
  predictedRate?: number | null
  /** Next settlement time in milliseconds. */
  nextSettlement: number
  /** Clock in milliseconds; omit to follow the system clock once a second. */
  now?: number
  /** Past rates from old to new; a null (or NaN) rate keeps its slot empty. 历史费率，从旧到新；费率为 null 的格留空。 */
  history?: readonly (FundingPoint | FundingHistoryPoint)[]
  /** Height of the history plot in px; 56 by default. 历史小图的高。 */
  historyHeight?: number
  /** How a settlement time is written in the history tooltip; without it the tooltip title is `labels.bar`. 历史提示框标题里的时间写法。 */
  formatTime?: (time: number) => string
  /**
   * Threshold lines or bands on the history (e.g. the exchange's rate cap, ±0.05% extremes); colors follow lib/severity.
   * Out-of-range thresholds leave a marker at the top or bottom edge and do not stretch the axis. The zero line is always drawn.
   * 历史小图上的阈值（交易所上限、极值线）；零线常在。
   */
  thresholds?: readonly ChartThresholdSpec[]
  /** Link group (lib/link-group): the history shares the crosshair time with other charts of the group. 联动组。 */
  linkGroup?: string | null
  /** Event track under the history (exchange notices, cap changes); the domain follows the history. 历史小图下的标注轨道。 */
  annotations?: Omit<AnnotationTrackProps, 'domain'>
  /** How a rate is written; defaults to a sign and four decimals (`+0.0100%`). */
  formatRate?: (rate: number) => string
  /** Texts. */
  labels: FundingRateLabels
  /** Extra class name on the root. */
  className?: string
}

/** 历史小图的默认高（px），同以前。 */
const HISTORY_H = 56
/** 历史小图至少这么高（px）盖层才写说明行，矮了只留一行标题与行内重试钮。按标题 20 + 说明 16 + 钮 24 + 上下留白估的，待定。 */
const OVERLAY_COMPACT_MIN = 90
/** 柱宽占一格的比例：以前是 flex 里每格 2px 缝、最宽 28px，约等于八成。 */
const BAR_SHARE = 0.8

/** 每秒走一次的钟；传了 now 就用调用方的，不起定时器。 */
function useClock(now: number | undefined): number {
  const [tick, setTick] = useState(() => clockWallNow())
  useEffect(() => {
    if (now !== undefined) return
    return clockInterval(() => setTick(clockWallNow()), 1000)
  }, [now])
  return now ?? tick
}

export function FundingRate({
  rate,
  predictedRate,
  nextSettlement,
  now,
  history,
  formatRate = defaultFormatRate,
  labels,
  historyHeight = HISTORY_H,
  formatTime,
  thresholds,
  linkGroup = null,
  annotations,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  className,
}: FundingRateProps) {
  const clock = useClock(now)
  const countdown = countdownTo(nextSettlement, clock)
  const tone = rateTone(rate)
  const { slots, peak } = fundingSlots(history ?? [])
  const status = chartStatus(
    { loading, loadingText, emptyText, emptyDescription, error },
    slots.some((slot) => slot.rate !== null),
  )
  const count = slots.length
  const times = slots.map((slot) => slot.time)
  const { scrub, time: crossTime, linked, linkedIndex } = useChartCrosshair({ group: linkGroup, times, mode: 'band' })
  const ready = status.ready
  // 纵轴对称：最大的绝对值占半高（同以前的归一）；全 0 时给 ±1，零线照样居中。阈值不并进纵轴，超出的在上下沿留记号。
  const H = historyHeight
  const plot = makePlot(Math.max(1, count), [-(peak || 1), peak || 1], {
    height: H,
    padTop: 1,
    padBottom: 1,
    band: true,
    exact: true,
  })
  const marks = thresholds && ready ? layoutThresholds(thresholds, plot, H) : []
  const barW = plot.step * BAR_SHARE
  const active = ready ? scrub.index : null
  const rateText = (value: number | null) => (value === null ? '—' : formatRate(value))
  const tipTitle = (at: number) => {
    const slot = slots[at]!
    return formatTime
      ? formatTime(slot.time)
      : slot.rate === null
        ? undefined
        : labels.bar(slot as FundingPoint, formatRate(slot.rate))
  }
  const rowName = labels.rate ?? labels.current
  // 柱是带：标注轨道的横轴要比首末格各多半格，圆点才落在柱的正中。
  const half = count > 1 ? (times[count - 1]! - times[0]!) / (count - 1) / 2 : 1
  const domain: readonly [number, number] = [(times[0] ?? 0) - half, (times[count - 1] ?? 0) + half]
  // 老调用（没给 emptyText、也没加载与出错）没历史时照旧不画小图。
  const drawHistory = !status.bare && (count > 0 || status.covered)
  const width = `min(100%, ${Math.max(count, 8) * 30}px)`
  return (
    <section className={cn('k-fund', className)} data-slot="funding-rate" aria-label={labels.region}>
      <div className="k-fund-readouts">
        <div data-slot="funding-current" data-tone={tone}>
          <Lcd label={labels.current} value={formatRate(rate)} note={labels.payer[tone]} tone={tone} fill />
        </div>
        <div data-slot="funding-predicted">
          <Lcd
            label={labels.predicted}
            value={predictedRate === null || predictedRate === undefined ? null : formatRate(predictedRate)}
            tone={predictedRate === null || predictedRate === undefined ? 'neutral' : rateTone(predictedRate)}
            fill
          />
        </div>
        <div data-slot="funding-countdown" data-due={countdown.due ? 'true' : undefined}>
          <Lcd
            label={labels.nextSettlement}
            value={formatCountdown(countdown)}
            note={countdown.due ? labels.due : undefined}
            tone={countdown.due ? 'warn' : 'neutral'}
            fill
          />
        </div>
      </div>
      {drawHistory ? (
        <figure
          className="k-fund-history"
          data-slot="funding-history"
          data-state={status.state ?? undefined}
          aria-busy={loading || undefined}
          style={{ '--k-fund-w': width } as CSSProperties}
        >
          <figcaption className="k-fund-history-name">{labels.history}</figcaption>
          <div
            className="k-fund-plot"
            data-slot="funding-plot"
            style={{ height: H }}
            aria-label={labels.history}
            {...(ready
              ? {
                  role: 'slider',
                  'aria-valuemin': 0,
                  'aria-valuemax': ariaNumber(count - 1),
                  'aria-valuenow': ariaNumber(active ?? count - 1),
                  'aria-valuetext': `${tipTitle(active ?? count - 1) ?? ''} ${rateText(slots[active ?? count - 1]!.rate)}`,
                  ...scrub.props,
                }
              : // 出错时叠层里有「重试」钮：role=img 的子孙不许有可聚焦元素（axe nested-interactive），所以没数据的几种状态都用 group。
                { role: 'group' })}
          >
            <svg viewBox={`0 0 ${PLOT_W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <line className="k-fund-zero" x1={0} x2={PLOT_W} y1={plot.yAt(0)} y2={plot.yAt(0)} />
              {marks.length > 0 && <ChartThresholdMarks items={marks} />}
              {ready &&
                slots.map((slot, i) => {
                  if (slot.rate === null) return null
                  const y0 = plot.yAt(0)
                  const y1 = plot.yAt(slot.rate)
                  return (
                    <rect
                      key={slot.time}
                      className="k-fund-bar"
                      data-slot="funding-bar"
                      data-tone={slot.tone}
                      data-active={active === i ? '' : undefined}
                      x={plot.xAt(i) - barW / 2}
                      y={Math.min(y0, y1)}
                      width={barW}
                      height={Math.max(1, Math.abs(y1 - y0))}
                    />
                  )
                })}
            </svg>
            {marks.length > 0 && <ChartThresholdLabels items={marks} />}
            {active !== null && (
              <>
                <span className="k-plot-cross" data-slot="funding-cross" style={{ left: pct(plot.xAt(active)) }} />
                <LcdTooltip
                  style={{ left: pct(plot.xAt(active)), top: 0 }}
                  side="auto"
                  title={tipTitle(active)}
                  rows={[{ key: 'rate', label: rowName, value: rateText(slots[active]!.rate) }]}
                />
              </>
            )}
            {ready && active === null && linked && crossTime !== null && linkedIndex !== null && (
              <>
                <span
                  className="k-plot-cross"
                  data-slot="funding-cross"
                  data-linked=""
                  style={{ left: pct(plot.xAt(linkedIndex)) }}
                />
                <CrosshairReadout
                  title={tipTitle(linkedIndex)}
                  rows={[{ key: 'rate', label: rowName, value: rateText(slots[linkedIndex]!.rate) }]}
                />
              </>
            )}
            <ChartState
              state={status.covered ? status.state : null}
              // 标题、说明加重试钮要约 80px：小图（默认 56px）放不下，只留一行标题与行内重试钮。
              tier={H < OVERLAY_COMPACT_MIN ? 'minimal' : 'compact'}
              {...status.overlay}
            />
          </div>
          {annotations && ready && count > 0 && (
            <AnnotationTrack {...annotations} domain={domain} className="k-fund-ann" />
          )}
        </figure>
      ) : null}
    </section>
  )
}
