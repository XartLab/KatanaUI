// SPDX-License-Identifier: MIT
// 比例尺：一条分段黑白相间的条，刻度字标在下方。条长 = length × pxPerUnit（调用方给「每单位多少像素」）；
// 刻度字的宽是量出来的，段太窄放不下时隔几个写一个，终点总写；单位写在终点数字后面。样式在 theme/scale-bar.css。
import { useRef } from 'react'
import { cn } from '../lib/cn.ts'
import { boxOf, useTextBoxes } from './svg-text-measure.ts'

export type ScaleBarProps = {
  /** Left edge of the bar, in user units. 条左上角 x（用户坐标）。 */
  x: number
  /** Top edge of the bar. 条左上角 y。 */
  y: number
  /** User units per unit of length. 每单位多少像素（用户坐标单位）。 */
  pxPerUnit: number
  /** How many units the whole bar stands for. 条代表多少单位。 */
  length: number
  /** The ticks: `segments` alternating segments (4 by default), `unit` written after the last value (the caller's word, e.g. "mm"), `format` how a tick value is written (default at most 6 significant digits, no thousands separator). 分段、单位与刻度数格式。 */
  ticks?: { segments?: number; unit?: string; format?: (value: number) => string }
  /** Accessible name, e.g. the range and unit. 读屏名（如「比例尺 0 到 40 mm」），由调用方写。 */
  'aria-label': string
  /** Extra class name on the group. */
  className?: string
}

const BAR_H = 4
const TICK = 3
const LABEL_GAP = 8

const defaultFormat = (value: number) => String(Number(value.toPrecision(6)))

export function ScaleBar({ x, y, pxPerUnit, length, ticks, 'aria-label': ariaLabel, className }: ScaleBarProps) {
  const { segments = 4, unit, format = defaultFormat } = ticks ?? {}
  const ref = useRef<SVGGElement>(null)
  const count = Math.floor(segments)
  const valid = [x, y, pxPerUnit, length].every(Number.isFinite) && pxPerUnit > 0 && length > 0 && count >= 1
  const values = valid ? Array.from({ length: count + 1 }, (_, i) => (length * i) / count) : []
  const labels = values.map(format)
  const boxes = useTextBoxes(ref, labels.join('\u0000') + (unit ?? ''))
  if (!valid) return null
  const total = length * pxPerUnit
  const step = total / count
  const widths = labels.map((text, i) => boxOf(boxes, String(i), text).width)
  const widest = Math.max(...widths)
  // 起点字靠左、终点字（连单位）靠右、中间的居中。中间每隔 stride 个写一个：相邻写字的刻度至少隔 1.5 个最宽的字加 8（起点字整个在刻度右边，最挤）。
  // 中间的字右沿离终点字左沿不到 8 的不写；整条短到起点字与终点字都放不下时，只写终点。
  let stride = 1
  while (stride < count && step * stride < widest * 1.5 + LABEL_GAP) stride++
  const endLeft = total - widths[count]!
  const shown = values.map((_, i) =>
    i === count
      ? true
      : i === 0
        ? widths[0]! + LABEL_GAP <= endLeft
        : i % stride === 0 && i * step + widths[i]! / 2 + LABEL_GAP <= endLeft,
  )
  return (
    <g ref={ref} role="img" aria-label={ariaLabel} className={cn('k-scalebar', className)} data-slot="scale-bar">
      {values.slice(0, -1).map((_, i) => (
        <rect
          key={i}
          className="k-scalebar-seg"
          data-filled={i % 2 === 0 ? '' : undefined}
          x={x + i * step}
          y={y}
          width={step}
          height={BAR_H}
        />
      ))}
      {values.map((_, i) => (
        <line
          key={i}
          className="k-scalebar-tick"
          x1={x + i * step}
          x2={x + i * step}
          y1={y + BAR_H}
          y2={y + BAR_H + TICK}
        />
      ))}
      {values.map((_, i) => (
        <text
          key={i}
          data-measure={String(i)}
          className="k-scalebar-label"
          data-slot="scale-bar-label"
          x={x + i * step}
          y={y + BAR_H + TICK + 2}
          textAnchor={i === 0 ? 'start' : i === count ? 'end' : 'middle'}
          dominantBaseline="hanging"
          visibility={shown[i] ? undefined : 'hidden'}
        >
          {labels[i]}
          {i === count && unit ? <tspan className="k-scalebar-unit"> {unit}</tspan> : null}
        </text>
      ))}
    </g>
  )
}
