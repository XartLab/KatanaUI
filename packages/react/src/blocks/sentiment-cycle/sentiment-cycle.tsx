// SPDX-License-Identifier: MIT
/**
 * Market sentiment cycle readout: today's score, a 0–100 gauge, the recent trend with a stage band, and side metrics.
 * 情绪周期读数（#11，开盘啦「市场情绪」对照）：左上大号情绪分与昨日差、当前阶段，右上 0–100 刻度仪表（Meter gauge）；
 * 中间近 N 日走势线，线下叠阶段带（RegimeStrip，颜色是类别不是好坏）；底下一排小线图（SmallMultiples：涨停数、连板高度、亏钱数、封板率这类，同步十字线）。
 * 口径不在件里：情绪分、每天落在哪个阶段、阶段有几个叫什么，全由调用方算好传；件只画。数字写法、文字也由调用方传，包里不带语言。
 * 版式取 TradingView 小组件的读数手感（大号无衬线加 tabular-nums、次要信息灰一档、细线），配色走工作台 Graphite：走势线与分项小线图都是中性前景色（橙只给焦点，#50），阶段用状态语气色（--k-status-*），昨日差走涨跌 tone（跟 data-updown 换红绿）。
 * 图表契约接入（#291）：走势线可扫读（悬停或 ←→，提示框写日期、情绪分、阶段）；走势线、阶段带与下面那排小线图共用一个十字线（自带一个联动组；
 * 给了 linkGroup 与 times 就入那个组，跟同组的别的图联动）；三种状态盖在走势区上（没有天时给了 emptyText 才盖，不给照旧写 labels.empty）；
 * 走势线可带阈值（如冰点 20、过热 80 的区间），中线 50 照旧；情绪分可以是 null（那天没算出来，线断开，大号读数写破折号）。
 * 一条走势线，不设图例（阶段带的图例另有）与提示框模式；走势区固定高（64px），变矮三档不适用；标注轨道交给上面的走势图以外的件（这里一天一格，事件写在阶段带的说明里）。
 */
import { useId, useMemo, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../../lib/chart/chart-kit/chart-status.ts'
import { ChartThresholdLabels, ChartThresholdMarks } from '../../lib/chart/chart-kit/chart-threshold.tsx'
import { layoutThresholds, type ChartThresholdSpec } from '../../lib/chart/chart-kit/chart-threshold-model.ts'
import { CrosshairReadout } from '../../lib/chart/chart-kit/crosshair-readout.tsx'
import { EndMarker } from '../../lib/chart/chart-kit/end-marker.tsx'
import { LcdTooltip } from '../../lib/chart/chart-kit/lcd-tooltip.tsx'
import { useChartCrosshair } from '../../lib/chart/chart-kit/use-chart-crosshair.ts'
import { useElementSize } from '../../lib/chart/chart-kit/use-chart-tier.ts'
import { linePath, lonePath, makePlot, pct, PLOT_W } from '../../lib/chart/series-geometry.ts'
import { Meter } from '../meter/meter.tsx'
import { RegimeStrip } from '../regime-strip/regime-strip.tsx'
import { SmallMultiples } from '../small-multiples.tsx'
import {
  scoreDelta,
  stageSegments,
  stageStats,
  type SentimentDay,
  type SentimentMetric,
  type SentimentStage,
} from './sentiment-model.ts'
import { ariaNumber } from '../../lib/aria-number.ts'

export type { SentimentDay, SentimentMetric, SentimentStage } from './sentiment-model.ts'

/** Texts of SentimentCycle (the package ships no text). */
export type SentimentCycleLabels = {
  /** Accessible name of the whole readout. 整块的读屏名。 */
  title: string
  /** Name over the big score (「情绪分」). 大号读数上的名字。 */
  score: string
  /** Name of the gauge (「情绪温度」). 刻度仪表的名字。 */
  gauge: string
  /** Name of the trend line (「近 20 日」). 走势线的名字。 */
  trend: string
  /** Accessible name of the stage band. 阶段带的读屏名。 */
  band: string
  /** Accessible name of the side metrics. 小线图阵列的读屏名。 */
  metrics: string
  /** Mark after today's stage in the legend (「当前」). 图例里今天所在阶段后的标记。 */
  current: string
  /** Text when there are no days. 没有数据时的字。 */
  empty: string
  /** With stats: how long today's stage has lasted (「第 3 天」). 给了 stats：今天的阶段走了几天。 */
  streak?: (days: number) => string
  /** With stats: average and longest run of today's stage in the window (「均 9.7 天 · 最长 21 天」). 窗口里这个阶段的平均与最长段长。 */
  average?: (averageDays: string, maxDays: number, segments: number) => string
  /** With stats: mark when this run is already longer than the average (「已超均值」). 本段超过平均时的提示。 */
  overAverage?: string
  /** With stats: what the stage turned into after earlier runs (「之后转去」). 这个阶段往常之后转去哪里，前面的字。 */
  next?: string
}

export type SentimentCycleProps = ChartStatusProps & {
  /** Days oldest first; the last one is today. Scores are on a 0–100 scale. 从旧到新，最后一天是今天；情绪分按 0 到 100 传。 */
  days: readonly SentimentDay[]
  /** Stages in legend order. 阶段，按图例次序。 */
  stages: readonly SentimentStage[]
  /** Side metrics, one value per day. 旁边的小线图，每天一个值。 */
  metrics?: readonly SentimentMetric[]
  /** Texts. */
  labels: SentimentCycleLabels
  /** How a score is written; defaults to a whole number. 情绪分的写法，默认取整。 */
  formatScore?: (score: number) => string
  /** Highlight a stage on the band (others dim). 高亮某个阶段。 */
  activeStage?: string | null
  /** Legend items become toggles: pick a stage, null to clear. 给了图例每项可点，再点同一项传 null。 */
  onStageSelect?: (stage: SentimentStage | null) => void
  /** Threshold lines or bands on the trend (e.g. an ice-point band under 20, an overheat band over 80); lib/severity colors. 走势线上的阈值。 */
  thresholds?: readonly ChartThresholdSpec[]
  /**
   * Link group (lib/link-group): trend, band and side metrics join it and follow other charts of the group. Needs times.
   * Without it they still share one crosshair among themselves. 联动组（要配 times）；不给时件内照样共用一个十字线。
   */
  linkGroup?: string | null
  /** One time (ms) per day, ascending; needed for linkGroup. 每天的毫秒时刻。 */
  times?: readonly number[]
  /**
   * Fill the parent's height: the trend takes the space left after the readout and the side metrics (never below 64px), the side metrics grow to 48px.
   * The parent must give a height (a dashboard tile). 撑满父容器的高：走势区吃掉读数与小线图以外的高（不低于 64px），小线图高 48px；父容器要定高（看板格子）。
   */
  fill?: boolean
  /**
   * Stage statistics (#433, TSP E07): a line under the stage with the run length, the average and longest run and an over-average mark,
   * where the stage went next before, and each stage's share of days in the legend. Needs labels.streak / average to write the line.
   * 阶段规律：阶段下面一行写本段第几天、平均与最长段长、超均值提示、往常之后转去哪；图例每项写占的天数比例。
   */
  stats?: boolean
  /** Extra class name on the root. */
  className?: string
}

const TREND_H = 64
/** fill 时小线图的高：32px 在大格子里只剩一条线，48 能看出起伏（SmallMultiples 默认 56，这里留给走势区多一点）。 */
const METRIC_FILL_H = 48
// 阶段色读状态语气（--k-status-*）：#11 第二批评审，类别色（紫蓝橙粉）偏艳、跟 Graphite 的油画颜料信号色不搭。字面量写 token，主题检查按字面量认。
const STAGE_COLOR: Record<SentimentStage['tone'], string> = {
  neutral: 'var(--k-status-neutral-foreground)',
  ok: 'var(--k-status-ok-foreground)',
  warn: 'var(--k-status-warn-foreground)',
  danger: 'var(--k-status-danger-foreground)',
}
const DASH = '—'

export function SentimentCycle({
  days,
  stages,
  metrics = [],
  labels,
  formatScore = (score) => String(Math.round(score)),
  activeStage = null,
  onStageSelect,
  thresholds,
  linkGroup = null,
  times,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  fill = false,
  stats = false,
  className,
}: SentimentCycleProps) {
  const own = useId()
  // fill 时走势区的高由外框量（向下取整，免得半像素来回抖）；量到之前与不 fill 时都是 64。
  // 走势区的节点用回调 ref 存成状态：头一帧常是加载或空态（没有走势区），数到了才挂上；固定的 useRef 在挂上时不会让量高的 effect 重跑，
  // 高就一直停在 64，阈值文字按 64 排、线却被拉到真高，文字跟线对不上（#310 截图里 70 / 55 / 45 / 30 叠成一团）。
  const [plotNode, setPlotNode] = useState<HTMLDivElement | null>(null)
  const plotRef = useMemo(() => ({ current: plotNode }), [plotNode])
  const measured = useElementSize(plotRef).height
  const trendH = fill && measured > TREND_H ? Math.floor(measured) : TREND_H
  const external = linkGroup !== null && times !== undefined && times.length === days.length
  const group = external ? linkGroup : `sentiment${own}`
  const dayTimes = external ? times : days.map((_, i) => i)
  const { scrub, linked, linkedIndex } = useChartCrosshair({ group, times: dayTimes, mode: 'band' })
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, days.length > 0)
  const today = days.at(-1)
  if (!status.ready && !status.bare) {
    return (
      <section
        className={cn('k-senti', className)}
        data-slot="sentiment-cycle"
        data-state={status.state ?? undefined}
        aria-label={labels.title}
        aria-busy={loading || undefined}
      >
        <div className="k-senti-frame" data-slot="sentiment-frame">
          <ChartState state={status.state} tier="compact" {...status.overlay} />
        </div>
      </section>
    )
  }
  if (!today) {
    return (
      <section className={cn('k-senti', className)} data-slot="sentiment-cycle" aria-label={labels.title}>
        <p className="k-senti-empty" role="status">
          {labels.empty}
        </p>
      </section>
    )
  }
  const stage = stages.find((item) => item.id === today.stage)
  const facts = stats
    ? stageStats(
        days,
        stages.map((item) => item.id),
      )
    : null
  const nameOf = (id: string) => stages.find((item) => item.id === id)?.name ?? id
  const delta = scoreDelta(days)
  const deltaTone = delta === null || Math.round(delta) === 0 ? 'flat' : delta > 0 ? 'up' : 'down'
  const deltaText = delta === null ? DASH : `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${formatScore(Math.abs(delta))}`
  const scores = days.map((day) => (Number.isFinite(day.score) ? day.score : null))
  // band：第 i 天的点画在第 i 格的正中，跟下面阶段带的格子（[i, i+1]）对齐。
  const plot = makePlot(days.length, [0, 100], { height: trendH, padTop: 6, padBottom: 6, band: true, exact: true })
  const last = days.length - 1
  const active = scrub.index
  const shownAt = active ?? (linked ? linkedIndex : null)
  const marks = thresholds?.length ? layoutThresholds(thresholds, plot, trendH) : []
  const lone = lonePath(scores, plot)
  const stageName = (at: number) => stages.find((item) => item.id === days[at]?.stage)?.name ?? DASH
  const scoreText = (at: number) => {
    const score = days[at]?.score
    return score !== undefined && Number.isFinite(score) ? formatScore(score) : DASH
  }
  const tipRows = (at: number) => [
    { key: 'score', label: labels.score, value: scoreText(at) },
    { key: 'stage', label: labels.band, value: stageName(at) },
  ]
  return (
    <section
      className={cn('k-senti', className)}
      data-slot="sentiment-cycle"
      data-fill={fill || undefined}
      aria-label={labels.title}
    >
      <div className="k-senti-top">
        <div className="k-senti-read" role="status" data-slot="sentiment-read">
          <span className="k-senti-name">{labels.score}</span>
          <span className="k-senti-value">
            <span className="k-senti-score" data-slot="sentiment-score">
              {Number.isFinite(today.score) ? formatScore(today.score) : DASH}
            </span>
            <span className="k-senti-delta" data-slot="sentiment-delta" data-tone={deltaTone}>
              {deltaText}
            </span>
          </span>
          {stage ? (
            <span className="k-senti-stage" data-slot="sentiment-stage" data-stage={stage.id}>
              <i style={{ background: STAGE_COLOR[stage.tone] }} aria-hidden="true" />
              {stage.name}
            </span>
          ) : null}
          {facts && (labels.streak || labels.average) && (
            <span
              className="k-senti-stats"
              data-slot="sentiment-stage-stats"
              data-over={facts.overAverage || undefined}
            >
              {labels.streak && <span>{labels.streak(facts.streak)}</span>}
              {labels.average && (
                <span>{labels.average(facts.averageDays.toFixed(1), facts.maxDays, facts.segments)}</span>
              )}
              {facts.overAverage && labels.overAverage && (
                <b className="k-senti-over" data-slot="sentiment-over-average">
                  {labels.overAverage}
                </b>
              )}
              {labels.next && facts.transitions.length > 0 && (
                <span data-slot="sentiment-next">
                  {labels.next}{' '}
                  {facts.transitions
                    .slice(0, 3)
                    .map((item) => `${nameOf(item.stage)} ${item.percent}%`)
                    .join(' · ')}
                </span>
              )}
            </span>
          )}
        </div>
        <Meter
          className="k-senti-gauge"
          label={labels.gauge}
          value={Number.isFinite(today.score) ? today.score : 0}
          valueText={Number.isFinite(today.score) ? formatScore(today.score) : DASH}
          display="gauge"
          tone={stage?.tone ?? 'neutral'}
        />
      </div>
      <div className="k-senti-trend" data-slot="sentiment-trend">
        <div className="k-senti-trend-head">
          <span>{labels.trend}</span>
          <span className="k-senti-range">
            {days[0]!.date} – {today.date}
          </span>
        </div>
        <div
          className="k-senti-plot"
          ref={setPlotNode}
          style={fill ? undefined : { height: TREND_H }}
          role="slider"
          aria-label={labels.trend}
          aria-valuemin={0}
          aria-valuemax={ariaNumber(last)}
          aria-valuenow={ariaNumber(active ?? last)}
          aria-valuetext={`${days[active ?? last]!.date} ${labels.score} ${scoreText(active ?? last)} ${stageName(active ?? last)}`}
          data-slot="sentiment-plot"
          {...scrub.props}
        >
          <svg viewBox={`0 0 ${PLOT_W} ${trendH}`} preserveAspectRatio="none" aria-hidden="true">
            <line className="k-senti-mid" x1={0} x2={PLOT_W} y1={plot.yAt(50)} y2={plot.yAt(50)} />
            {marks.length > 0 && <ChartThresholdMarks items={marks} />}
            <path className="k-senti-line" data-slot="sentiment-line" d={linePath(scores, plot)} />
            {lone && <path className="k-senti-line" data-slot="sentiment-lone" d={lone} strokeLinecap="round" />}
          </svg>
          {marks.length > 0 && <ChartThresholdLabels items={marks} />}
          {Number.isFinite(today.score) && <EndMarker x={plot.xAt(last)} y={plot.yAt(today.score)} />}
          {active !== null && (
            <>
              <span className="k-plot-cross" data-slot="sentiment-cross" style={{ left: pct(plot.xAt(active)) }} />
              <LcdTooltip
                style={{ left: pct(plot.xAt(active)), top: 0 }}
                side="auto"
                title={days[active]!.date}
                rows={tipRows(active)}
              />
            </>
          )}
          {active === null && shownAt !== null && (
            <>
              <span
                className="k-plot-cross"
                data-slot="sentiment-cross"
                data-linked=""
                style={{ left: pct(plot.xAt(shownAt)) }}
              />
              {/* 件内的小线图在走时不重复写读数（它自己的标题行已经换成那一天）；只有组外的图带来的才写。 */}
              {external && <CrosshairReadout title={days[shownAt]!.date} rows={tipRows(shownAt)} />}
            </>
          )}
        </div>
        <RegimeStrip
          segments={stageSegments(days)}
          states={stages.map((item) => {
            const share = facts?.shares.find((entry) => entry.stage === item.id)
            return {
              id: item.id,
              name: item.name,
              color: 1 as const,
              tone: item.tone,
              ...(share ? { detail: `${share.percent}%` } : {}),
            }
          })}
          scale={(t) => t / days.length}
          crossAt={shownAt === null ? null : (shownAt + 0.5) / days.length}
          label={labels.band}
          describe={(segment, state) =>
            `${state.name} · ${days[segment.from]?.date ?? ''}–${days[segment.to - 1]?.date ?? ''}`
          }
          current={today.stage}
          labels={{ current: labels.current }}
          activeState={activeStage}
          onSelect={
            onStageSelect ? (state) => onStageSelect(stages.find((s) => s.id === state?.id) ?? null) : undefined
          }
        />
      </div>
      {metrics.length > 0 && (
        <SmallMultiples
          className="k-senti-metrics"
          items={metrics}
          label={labels.metrics}
          formatValue={(value) => String(value)}
          formatX={(index) => days[index]?.date ?? ''}
          minWidth={120}
          fit={fill}
          height={fill ? METRIC_FILL_H : 32}
          linkGroup={group}
          times={dayTimes}
        />
      )}
    </section>
  )
}
