// SPDX-License-Identifier: MIT
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ChartLegend } from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { chartTickCount, chartTierParts, useChartTier } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { niceTicks } from '../lib/chart/series-geometry.ts'
import { cn } from '../lib/cn.ts'
import { scrubKey } from '../lib/use-scrubber.ts'
import { intradaySeams, intradayTicks, intradayX } from './intraday-series-model.ts'
import { cnLabelsZh, type LimitUpWaterfallLabels } from './labels.ts'
import {
  limitUpWaterfall,
  nearestBucket,
  waterfallBucketOf,
  waterfallLevelPath,
  type LimitUpEvent,
} from './limit-up-waterfall-model.ts'
import { parseClock } from './session.ts'

// 涨停瀑布图（#434）：横轴 09:30–15:00（午休压成一道缝，同 IntradaySeries），每个有事件的分钟一根浮柱——从上一分钟的在板家数起，
// 封板往上加（涨色），炸板往下落（跌色，「回落」），一条台阶线连着每分钟收尾时的在板家数。功能取自复盘吧看盘工作台的涨停瀑布图（只看功能），样子是我们的。
// 图表契约：加载 / 空 / 出错盖在绘图区上（chartStatus）；变矮三档（useChartTier 量外框）：compact 起藏图例，minimal 再藏轴；图例三项可点显隐（ChartLegend）。
// 跟 LimitUpTimeline 联动：activeMinute 是两边共用的「哪一分钟」（自 0 点起的分钟数），两边都用 waterfallBucketOf 归桶；悬停、聚焦后 ← → 走桶都会回调。
// 外框：调用方给了定高的容器，件撑满它、绘图区随之缩（档位按外框量）；没给就是标题 + height + 轴 + 读数。
// 行情面高频刷新：不加动效，新事件来了直接重画。

export type LimitUpWaterfallProps = ChartStatusProps & {
  /**
   * Seal and break events of the day (a reseal is a seal); order does not matter. The caller derives them from its limit-up pool.
   * 当天的封板 / 炸板事件（回封写 seal），次序随意；由调用方从涨停池里拿。
   */
  events: readonly LimitUpEvent[]
  /**
   * The highlighted minute (minutes since midnight), shared with LimitUpTimeline; null for none. Controlled when given.
   * 高亮的分钟（自 0 点起的分钟数），跟 LimitUpTimeline 共用；null 是没有。给了就受控。
   */
  activeMinute?: number | null
  /**
   * Called with the bucket minute under the pointer or keyboard, or null when it leaves.
   * 指针或键盘走到的那一桶的分钟数；离开时 null。
   */
  onActiveMinuteChange?: (minute: number | null) => void
  /**
   * The current time ("10:42"); the level line holds until it. Omit to stop at the last event.
   * 现在的时刻：在板线一直画到这里；不给停在最后一个事件。
   */
  now?: string
  /**
   * Plot height in px; 140 by default.
   * 绘图区高（px）；默认 140。
   */
  height?: number
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: LimitUpWaterfallLabels
  /** Extra class names. */
  className?: string
}

const W = 600
const PAD_TOP = 4

export function LimitUpWaterfall({
  events,
  activeMinute,
  onActiveMinuteChange,
  now,
  height = 140,
  labels = cnLabelsZh.limitUpWaterfall,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  className,
}: LimitUpWaterfallProps) {
  const root = useRef<HTMLElement>(null)
  const tier = useChartTier(root)
  const parts = chartTierParts(tier)
  const data = limitUpWaterfall(events)
  const { buckets } = data
  const status = chartStatus(
    { loading, loadingText, emptyText: emptyText ?? labels.empty, emptyDescription, error },
    buckets.length > 0,
  )
  const [hidden, setHidden] = useState<string[]>([])
  const [inner, setInner] = useState<number | null>(null)
  const active = activeMinute !== undefined ? activeMinute : inner
  const activeBucket = waterfallBucketOf(active ?? null)
  const activeIndex = activeBucket === null ? -1 : buckets.findIndex((bucket) => bucket.minutes === activeBucket)
  const pick = (index: number | null) => {
    const minute = index === null ? null : (buckets[index]?.minutes ?? null)
    if (activeMinute === undefined) setInner(minute)
    onActiveMinuteChange?.(minute)
  }

  const nice = niceTicks(0, Math.max(1, data.peak), chartTickCount(height))
  const top = nice.domain[1] || 1
  const y = (count: number) => PAD_TOP + (height - PAD_TOP) * (1 - count / top)
  const x = (ratio: number) => ratio * W
  // 一分钟只占约 2.5 单位宽：柱子至少 5 单位（约 6px），看得出是柱，不是台阶线上的一道竖。
  const barW = Math.max(5, (W / 240) * 0.8)
  const nowX = intradayX(parseClock(now))
  const seams = intradaySeams()
  const show = (key: string) => !hidden.includes(key)
  const current = activeIndex >= 0 ? buckets[activeIndex]! : null

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    if (!(box.width > 0)) return
    const next = nearestBucket(buckets, (event.clientX - box.left) / box.width)
    if (next !== activeIndex) pick(next)
  }

  return (
    <section
      ref={root}
      className={cn('k-cnwf', className)}
      data-slot="limit-up-waterfall"
      data-tier={tier}
      data-state={status.covered ? (status.state ?? undefined) : undefined}
      aria-label={labels.region}
      aria-busy={loading || undefined}
    >
      <header className="k-cnwf-head">
        <h3 className="k-cnwf-title">{labels.title}</h3>
        {status.ready && (
          <span className="k-cnwf-summary" data-slot="waterfall-summary">
            {labels.summary(data.total, data.sealed, data.broken)}
          </span>
        )}
        {status.ready && parts.legend && (
          <ChartLegend
            className="k-cnwf-legend"
            swatch="square"
            items={[
              { key: 'sealed', label: labels.legend.sealed, color: 'var(--pnl-up)' },
              { key: 'broken', label: labels.legend.broken, color: 'var(--pnl-down)' },
              {
                key: 'level',
                label: labels.legend.level,
                color: 'var(--k-content-secondary-foreground)',
                swatch: 'line',
              },
            ]}
            hidden={hidden}
            onHiddenChange={setHidden}
            labels={{ group: labels.region }}
          />
        )}
      </header>
      <div className="k-cnwf-plot" style={{ '--cnwf-h': `${height}px` } as CSSProperties}>
        {!status.ready ? (
          <ChartState state={status.state} tier={tier} {...status.overlay} />
        ) : (
          <>
            <svg
              viewBox={`0 0 ${W} ${height}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={
                current
                  ? labels.bucket(current.key, current.sealed, current.broken, current.after)
                  : labels.summary(data.total, data.sealed, data.broken)
              }
              tabIndex={0}
              onPointerMove={onPointerMove}
              onPointerLeave={() => activeIndex >= 0 && pick(null)}
              onBlur={() => activeIndex >= 0 && pick(null)}
              onKeyDown={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey) return
                const next = scrubKey(activeIndex < 0 ? null : activeIndex, buckets.length, event.key, event.shiftKey)
                if (next === undefined) return
                event.preventDefault()
                pick(next)
              }}
            >
              {parts.axes &&
                nice.ticks.map((tick) => (
                  <line key={tick} className="k-cnwf-grid" x1={0} x2={W} y1={y(tick)} y2={y(tick)} />
                ))}
              {seams.map((seam) => (
                <rect
                  key={seam.from}
                  className="k-cnwf-seam"
                  x={x(seam.from)}
                  width={x(seam.to) - x(seam.from)}
                  y={0}
                  height={height}
                />
              ))}
              {buckets.map((bucket, index) => (
                <g
                  key={bucket.key}
                  data-slot="waterfall-bucket"
                  data-key={bucket.key}
                  data-active={index === activeIndex ? '' : undefined}
                >
                  {(() => {
                    const sealed = show('sealed') && bucket.sealed > 0
                    const broken = show('broken') && bucket.broken > 0
                    // 同一分钟既封又炸：两段并排各占半根，封板在左、炸板在右，谁也盖不住谁。
                    const both = sealed && broken
                    const half = barW / 2
                    return (
                      <>
                        {sealed && (
                          <rect
                            className="k-cnwf-up"
                            x={x(bucket.x) - barW / 2}
                            width={both ? half : barW}
                            y={y(bucket.top)}
                            height={y(bucket.before) - y(bucket.top)}
                          />
                        )}
                        {broken && (
                          <rect
                            className="k-cnwf-down"
                            x={both ? x(bucket.x) : x(bucket.x) - barW / 2}
                            width={both ? half : barW}
                            y={y(bucket.top)}
                            height={y(bucket.after) - y(bucket.top)}
                          />
                        )}
                      </>
                    )
                  })()}
                </g>
              ))}
              {show('level') && (
                <path
                  className="k-cnwf-level"
                  data-slot="waterfall-level"
                  d={waterfallLevelPath(buckets, x, y, nowX ?? buckets.at(-1)!.x)}
                />
              )}
              {current && <line className="k-cnwf-cursor" x1={x(current.x)} x2={x(current.x)} y1={0} y2={height} />}
            </svg>
            {parts.axes && (
              <div className="k-cnwf-yaxis" aria-hidden="true">
                {nice.ticks.map((tick) => (
                  <span key={tick} style={{ top: `${(y(tick) / height) * 100}%` }}>
                    {tick}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      {status.ready && parts.axes && (
        <div className="k-cnwf-axis" aria-hidden="true">
          {intradayTicks().map((tick) => (
            <span key={tick.text} style={{ left: `${tick.x * 100}%` }}>
              {tick.text}
            </span>
          ))}
        </div>
      )}
      {status.ready && (
        <output className="k-cnwf-readout" data-slot="waterfall-readout">
          {current ? labels.bucket(current.key, current.sealed, current.broken, current.after) : ' '}
          {data.dropped > 0 && <span className="k-cnwf-dropped">{labels.dropped(data.dropped)}</span>}
        </output>
      )}
    </section>
  )
}
