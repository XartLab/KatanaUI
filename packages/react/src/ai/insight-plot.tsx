// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { extent, makePlot, PLOT_W, isolatedPoints } from '../lib/chart/series-geometry.ts'
import { linePath } from '../quotes/sparkline-model.ts'
import type { InsightMetric, InsightDriver, AiInsightCardProps } from './ai-insight-card.tsx'
const H = 116
const finite = (v: number | undefined | null): v is number => v != null && Number.isFinite(v)
export function InsightPlot({
  metric,
  drivers,
  active,
  selectedPoint,
  empty,
  onPoint,
}: {
  metric: InsightMetric
  drivers: readonly InsightDriver[]
  active: number | null
  selectedPoint?: number
  empty: string
  onPoint: AiInsightCardProps['onPoint']
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [cursor, setCursor] = useState<number | null>(null)
  const { points, format = String } = metric
  const values = points.flatMap((p) => [p.value, p.reference]).filter(finite)
  if (!values.length) return <p>{empty}</p>
  const plot = makePlot(points.length, extent(values), { height: H, padTop: 20, padBottom: 20, exact: true })
  const x = (index: number) => (plot.xAt(index) * 100) / PLOT_W + '%'
  const y = (value: number) => (plot.yAt(value) * 100) / H + '%'
  const focused = cursor === null ? null : Math.min(cursor, points.length - 1)
  const i = hover ?? focused ?? (active !== null ? drivers[active]?.point : selectedPoint)
  const current = i == null ? undefined : points[i]
  const describe = (index: number) => {
    const p = points[index]!
    return [
      p.label,
      metric.series + ' ' + (finite(p.value) ? format(p.value) : '—'),
      metric.reference && finite(p.reference) ? metric.reference + ' ' + format(p.reference) : null,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  const positions = drivers.map((d) => d.point)
  const pointAt = (element: HTMLDivElement, clientX: number) => {
    const { left, width } = element.getBoundingClientRect()
    return width > 0
      ? Math.max(0, Math.min(points.length - 1, Math.round(((clientX - left) / width) * (points.length - 1))))
      : 0
  }
  return (
    <>
      <div
        className="k-insight-plot"
        data-slot="insight-plot"
        role="group"
        tabIndex={0}
        aria-label={metric.series}
        onPointerMove={(e) => setHover(pointAt(e.currentTarget, e.clientX))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const index = pointAt(e.currentTarget, e.clientX)
          setCursor(index)
          if (finite(points[index]?.value)) onPoint?.(index)
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) setCursor(0)
        }}
        onBlur={() => {
          setHover(null)
          setCursor(null)
        }}
        onKeyDown={(e) => {
          const here = focused ?? hover ?? 0
          switch (e.key) {
            case 'ArrowLeft':
              setCursor(Math.max(0, here - 1))
              break
            case 'ArrowRight':
              setCursor(Math.min(points.length - 1, here + 1))
              break
            case 'Home':
              setCursor(0)
              break
            case 'End':
              setCursor(points.length - 1)
              break
            case 'Escape':
              setCursor(null)
              break
            case 'Enter':
            case ' ':
              if (finite(points[here]?.value)) onPoint?.(here)
              break
            default:
              return
          }
          setHover(null)
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <svg viewBox={'0 0 ' + PLOT_W + ' ' + H} preserveAspectRatio="none" aria-hidden="true">
          {(['reference', 'value'] as const).map((field) => {
            const nums = points.map((p) => (finite(p[field]) ? p[field] : null))
            const d = linePath(
              nums.map((v, index) => [plot.xAt(index), v == null ? NaN : plot.yAt(v)]),
              'monotone',
            )
            return <path key={field} data-series={field} d={d} fill="none" vectorEffect="non-scaling-stroke" />
          })}
        </svg>
        {isolatedPoints(points.map((p) => (finite(p.value) ? p.value : null))).map((index) => (
          <i key={index} className="k-insight-single" style={{ left: x(index), top: y(points[index]!.value!) }} />
        ))}
        {positions.map((index, n) => {
          if (index == null || !Number.isInteger(index)) return null
          const v = points[index]?.value
          if (
            !finite(v) ||
            (positions.indexOf(index) !== n && n !== active) ||
            (active != null && positions[active] === index && n !== active)
          )
            return null
          return (
            <span
              key={drivers[n]!.id}
              aria-hidden="true"
              className="k-insight-pin"
              style={{ left: x(index), top: y(v) }}
              data-current={index === i || undefined}
            >
              {n + 1}
            </span>
          )
        })}
        {current && i != null && (
          <>
            <i className="k-insight-crosshair" style={{ left: x(i) }} />
            <output aria-live="polite">{describe(i)}</output>
          </>
        )}
      </div>
      <div className="k-insight-axis">
        <span>{points[0]?.label}</span>
        {points.length > 1 && <span>{points.at(-1)?.label}</span>}
      </div>
    </>
  )
}
