// SPDX-License-Identifier: MIT
// MetricCard 的瓦片外观（variant="tile"，原组件卡 SparkTile：design/katana-console/project/components/SparkTile，#1929）。
// KPI 瓦片：点阵小标签 + LCD 数值 + 24px 迷你折线 + 一行变化说明。迷你线的折点与纵坐标用 quotes/sparkline 的 sparkCoords、sparkY，所以阈值线与折线落在同一个刻度上。
// 实时刷新：数值变了闪涨跌色（有 rollValue 的走 RollingText 的滚轮加闪），新点追加时线平滑延伸、末点放一圈光晕闪一次（共用层 lib/live-*.ts）。
// 数据全由调用方给（数组、当前值、变化）：没有数据就是空态（数值「—」、线的位置写「—」），不补样本。文案（标签、说明、读屏名）一律由调用方传，包里不写。
import { useRef, type AriaAttributes, type CSSProperties, type ReactNode } from 'react'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { useLineExtend } from '../lib/live-line.ts'
import { useValueFlash } from '../lib/live.ts'
import { ChangeText } from './change-text.tsx'
import { ReadoutValue } from './readout-value.tsx'
import { pointsText, sparkCoords, sparkY } from './sparkline.tsx'

const W = 100
const H = 24

/** 末点的高度：图高固定 H（24px），写成 --k-end-y（px），样式用 translate 画，不动 top。 */
const endY = (y: number): CSSProperties => ({ '--k-end-y': Math.round(y * 100) / 100 }) as CSSProperties

/** normal 平常；near 接近阈值（边框转暗橙，说明转琥珀）；over 越过阈值（同 near，另有一次脉冲在 CSS 里：状态一变就播一遍）。 */
export type SparkTileState = 'normal' | 'near' | 'over'

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/**
 * 折线、末点与阈值线的几何（viewBox 0 0 100 24）：纵向按 series 与阈值一起的高低排，阈值也落在图里。有效值不足两个时 null。纯函数。
 * series 里的 null / NaN 是缺数据（#294）：线在那里断开（gapPath 给分段的路径），高低只看有数的点，末点是最后一个有数的点；不带 null 时结果跟以前一样。
 */
export function sparkTileShape(series: readonly (number | null)[], threshold?: number) {
  const known = series.filter(finite)
  if (known.length < 2) return null
  const all = threshold === undefined ? known : [...known, threshold]
  const lo = Math.min(...all)
  const hi = Math.max(...all)
  const gapped = known.length !== series.length
  const coords = gapped
    ? series.map(
        (value, i) => [(i / (series.length - 1)) * W, finite(value) ? sparkY(value, lo, hi, H) : Number.NaN] as const,
      )
    : sparkCoords(known, W, H, [lo, hi])
  return {
    coords,
    points: gapped ? '' : pointsText(coords),
    /** 有缺口时分段的 path（每段一个 M）；没有缺口是 null，照旧画 polyline。 */
    gapPath: gapped ? gapPathOf(coords) : null,
    endY: sparkY(known.at(-1)!, lo, hi, H),
    thresholdY: threshold === undefined ? null : sparkY(threshold, lo, hi, H),
  }
}

/** 按 NaN 断开的折线路径：连着的有效点一段一个 M；只有一个点的段画成 0 长的线（配 round 线帽成一个点）。 */
function gapPathOf(coords: readonly (readonly [number, number])[]): string {
  let d = ''
  let open = false
  for (const [x, y] of coords) {
    if (!Number.isFinite(y)) {
      open = false
      continue
    }
    d += `${open ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`
    open = true
  }
  return d
}

export type MetricTileProps = AriaAttributes &
  Partial<Record<`data-${string}`, string>> &
  ChartStatusProps & {
    label: string
    value: string | null
    unit?: string
    rollValue?: number
    series: readonly (number | null)[]
    sparkLabel: string
    trendTone: 'series' | 'neutral'
    threshold?: number
    status: SparkTileState
    changePct?: number
    note?: ReactNode
    onSelect?: () => void
    className?: string
  }

/** 瓦片本体：MetricCard variant="tile" 渲染它；DOM 与类名照旧（k-spark-tile*），样子不变。 */
export function MetricTile({
  label,
  value,
  unit,
  rollValue,
  series,
  sparkLabel,
  trendTone,
  threshold,
  status,
  changePct,
  note,
  onSelect,
  className,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  ...rest
}: MetricTileProps) {
  const shape = sparkTileShape(series, threshold)
  // 三种状态（#294）：出错 > 加载 > 空（给了 emptyText）；没给 emptyText 的老调用没数据时照旧写「—」。
  const chart = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, shape !== null)
  const line = useRef<SVGPolylineElement>(null)
  useLineExtend(
    line,
    'points',
    shape?.gapPath ? [] : (series as readonly number[]),
    shape && !shape.gapPath ? shape.coords : [],
    pointsText,
  )
  // 末点的光晕：最新一点比上一点高闪涨色、低闪跌色。
  const end = useValueFlash(series.findLast(finite))
  const body = (
    <>
      <span className="k-spark-tile-tag">{label}</span>
      <ReadoutValue className="k-spark-tile-value" value={value} unit={unit} rollValue={rollValue} />
      {chart.covered ? (
        <span className="k-spark-tile-chart" data-slot="spark-tile-state" aria-busy={loading || undefined}>
          {/* 整块是按钮时不再套一个重试钮（按钮里不放可聚焦的子元素）。 */}
          <ChartState
            state={chart.state}
            size="mini"
            {...chart.overlay}
            onRetry={onSelect ? undefined : chart.overlay.onRetry}
          />
        </span>
      ) : shape ? (
        <span className="k-spark-tile-chart" role="img" aria-label={sparkLabel}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {shape.thresholdY !== null && (
              <line className="k-spark-tile-limit" x1="0" x2={W} y1={shape.thresholdY} y2={shape.thresholdY} />
            )}
            {shape.gapPath === null ? (
              <polyline ref={line} className={`k-spark-tile-line is-${trendTone}`} points={shape.points} />
            ) : (
              <path className={`k-spark-tile-line is-${trendTone}`} d={shape.gapPath} strokeLinecap="round" />
            )}
          </svg>
          <i
            key={end.key}
            className="k-spark-tile-halo k-live-flash"
            data-flash={end.flash ?? undefined}
            style={endY(shape.endY)}
            aria-hidden="true"
          />
          <i className={`k-spark-tile-end is-${trendTone}`} style={endY(shape.endY)} />
        </span>
      ) : (
        <span className="k-spark-tile-chart is-empty" role="img" aria-label={sparkLabel}>
          —
        </span>
      )}
      <span className="k-spark-tile-delta">
        {changePct === undefined ? null : <ChangeText value={changePct} arrow flash />}
        {note ? <span className="k-spark-tile-note">{note}</span> : null}
      </span>
    </>
  )
  const cls = `k-spark-tile${onSelect ? ' k-press' : ''}${className ? ` ${className}` : ''}`
  return onSelect ? (
    <button type="button" {...rest} className={cls} data-state={status} onClick={onSelect}>
      {body}
    </button>
  ) : (
    <div {...rest} className={cls} data-state={status}>
      {body}
    </div>
  )
}
