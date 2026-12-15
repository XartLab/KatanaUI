// SPDX-License-Identifier: MIT
// 刻度尺（#488）：一条基线、小刻度与大刻度、每 N 格一个 +10 式的数字。刻度位置由 tickMarks 算，按量到的长度画成 px，线宽字号不随尺寸缩放。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { useBoxSize } from './instrument-hooks.ts'
import { tickMarks } from './instrument-geometry.ts'

export type TickRulerOrientation = 'horizontal' | 'vertical'
/** Which side of the base line the ticks and numerals hang on: start = above / left, end = below / right. */
export type TickRulerSide = 'start' | 'end'
/** regular: 2px base line, 14px numerals (Ibelick's thin ruler); large: 4px bar, 22px numerals with a glow (the source's bottom ruler). */
export type TickRulerScale = 'regular' | 'large'
/** Which ticks are long and which carry a numeral, by value: a multiple of step × major is long, of step × label gets a numeral (0 = none). */
export type TickRulerMarks = { major?: number; label?: number }

export type TickRulerProps = {
  /** Horizontal (default) or vertical. */
  orientation?: TickRulerOrientation
  /** First value (default 0). Vertical rulers count from the top. */
  from?: number
  /** Last value (default 100). */
  to?: number
  /** Value between two ticks (default 2). */
  step?: number
  /** Long ticks and numerals, counted in steps from zero (default major 5, label 5); numerals read +10 / -10 / ±0. */
  marks?: TickRulerMarks
  /** regular (default) or large. */
  scale?: TickRulerScale
  /** Side the ticks and numerals hang on (default end: below a horizontal ruler, right of a vertical one). */
  side?: TickRulerSide
  /** Extra classes; the ruler is painted in currentColor (default the ruler amber token). */
  className?: string
}

/** 线宽、刻度长、刻度宽、数字字号（px）。regular：Ibelick 画板的细尺，线 2px、数字 14px（canvas-reference 的字表 14/16 Barlow 600）；
 * large：原片 s/001 与 canvas-reference signature 画板的底尺，4px 粗条、数字 22px。 */
export const RULER_SCALES = {
  regular: { line: 2, offset: 4, minor: 5, major: 9, tick: 1.4, gap: 3, font: 14 },
  large: { line: 4, offset: 0, minor: 5, major: 9, tick: 1.4, gap: 8, font: 22 },
} as const

export function TickRuler({
  orientation = 'horizontal',
  from = 0,
  to = 100,
  step = 2,
  marks,
  scale = 'regular',
  side = 'end',
  className,
}: TickRulerProps) {
  const RULER = RULER_SCALES[scale]
  const majorEvery = marks?.major ?? 5
  const labelEvery = marks?.label ?? 5
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useBoxSize(ref)
  const ticks = tickMarks({ from, to, step, majorEvery, labelEvery })
  const labelled = ticks.some((tick) => tick.label)
  const horizontal = orientation === 'horizontal'
  const length = horizontal ? width : height
  const longest = Math.max(0, ...ticks.map((tick) => tick.label?.length ?? 0))
  const labelRoom = labelled ? RULER.gap + (horizontal ? RULER.font : Math.ceil(longest * RULER.font * 0.48)) : 0
  const depth = RULER.line + RULER.offset + RULER.major + labelRoom
  const sign = side === 'end' ? 1 : -1
  const base = side === 'end' ? 0 : depth
  const inset = RULER.tick / 2
  const along = (at: number) => inset + at * Math.max(0, length - RULER.tick)
  const across = (d: number) => base + sign * d

  const lineRect = horizontal
    ? { x: 0, y: side === 'end' ? 0 : depth - RULER.line, width: length, height: RULER.line }
    : { x: side === 'end' ? 0 : depth - RULER.line, y: 0, width: RULER.line, height: length }

  return (
    <div
      className={cn('k-tick-ruler', horizontal ? 'w-full' : 'h-full', className)}
      data-slot="tick-ruler"
      data-orientation={orientation}
      data-scale={scale}
      ref={ref}
      style={horizontal ? { height: depth } : { width: depth }}
    >
      {length > 0 ? (
        <svg
          aria-hidden="true"
          fill="currentColor"
          height={horizontal ? depth : length}
          width={horizontal ? length : depth}
          style={{ display: 'block', overflow: 'visible' }}
        >
          <rect {...lineRect} />
          {ticks.map((tick) => {
            const p = along(tick.at)
            const len = tick.kind === 'major' ? RULER.major : RULER.minor
            const a = across(RULER.line + RULER.offset)
            const b = across(RULER.line + RULER.offset + len)
            const lo = Math.min(a, b)
            return horizontal ? (
              <rect height={len} key={tick.value} width={RULER.tick} x={p - inset} y={lo} />
            ) : (
              <rect height={RULER.tick} key={tick.value} width={len} x={lo} y={p - inset} />
            )
          })}
          {ticks.map((tick) => {
            if (!tick.label) return null
            const p = along(tick.at)
            const edge = RULER.line + RULER.offset + RULER.major + RULER.gap
            return horizontal ? (
              <text
                className="k-ruler-label"
                dominantBaseline={side === 'end' ? 'hanging' : 'alphabetic'}
                key={tick.value}
                textAnchor="middle"
                x={p}
                y={across(edge)}
              >
                {tick.label}
              </text>
            ) : (
              <text
                className="k-ruler-label"
                dominantBaseline="central"
                key={tick.value}
                textAnchor={side === 'end' ? 'start' : 'end'}
                x={across(edge)}
                y={p}
              >
                {tick.label}
              </text>
            )
          })}
        </svg>
      ) : null}
    </div>
  )
}
