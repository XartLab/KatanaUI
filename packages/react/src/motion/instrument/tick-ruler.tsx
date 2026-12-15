// SPDX-License-Identifier: MIT
// 刻度尺（#488）：一条基线、小刻度与大刻度、每 N 格一个 +10 式的数字。刻度位置由 tickMarks 算，按量到的长度画成 px，线宽字号不随尺寸缩放。
// 入场：刻度从头到尾一批批画出（83ms 一帧，约 12 帧）；cursor: 'sweep' 时一个三角游标沿尺一格格走（loop）。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { FRAME_2S, tickMarks } from './instrument-geometry.ts'
import { useBoxSize, useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { revealed, rulerFrames, rulerPerFrame } from './instrument-sequence.ts'

/** The edge of a field the ruler sits on; ticks and numerals hang into the field (top: down, bottom: up, left: right, right: left). */
export type TickRulerEdge = 'top' | 'bottom' | 'left' | 'right'
/** regular: 2px base line, 14px numerals (Ibelick's thin ruler); large: 4px bar, 22px numerals with a glow (the source's bottom ruler). */
export type TickRulerScale = 'regular' | 'large'
/** Which ticks are long and which carry a numeral, by value: a multiple of step × major is long, of step × label gets a numeral (0 = none). */
export type TickRulerMarks = { major?: number; label?: number; cursor?: 'none' | 'sweep' }

export type TickRulerProps = {
  /** Edge it sits on (default top: horizontal, ticks hanging down). */
  edge?: TickRulerEdge
  /** First value (default 0). Vertical rulers count from the top. */
  from?: number
  /** Last value (default 100). */
  to?: number
  /** Value between two ticks (default 2). */
  step?: number
  /** Long ticks and numerals, counted in steps from zero (default major 5, label 5; numerals read +10 / -10 / ±0); cursor: sweep adds a marker stepping along. */
  marks?: TickRulerMarks
  /** regular (default) or large. */
  scale?: TickRulerScale
  /** loop (default): ticks draw in, then repeat; enter: draw in once; still: drawn, no motion. */
  play?: InstrumentPlay
  /** Extra classes; the ruler is painted in currentColor (default the ruler amber token). */
  className?: string
}

/** 线宽、刻度长、刻度宽、数字字号（px）。regular：Ibelick 画板的细尺，线 2px、数字 14px（canvas-reference 的字表 14/16 Barlow 600）；
 * large：原片 s/001 与 canvas-reference signature 画板的底尺，4px 粗条、数字 22px。 */
export const RULER_SCALES = {
  regular: { line: 2, offset: 4, minor: 5, major: 9, tick: 1.4, gap: 3, font: 14 },
  large: { line: 4, offset: 0, minor: 5, major: 9, tick: 1.4, gap: 8, font: 22 },
} as const

/** 游标走一趟的格数。 */
const CURSOR_SPAN = 48

export function TickRuler({
  edge = 'top',
  from = 0,
  to = 100,
  step = 2,
  marks,
  scale = 'regular',
  play = 'loop',
  className,
}: TickRulerProps) {
  const orientation = edge === 'top' || edge === 'bottom' ? 'horizontal' : 'vertical'
  const side = edge === 'top' || edge === 'left' ? 'end' : 'start'
  const RULER = RULER_SCALES[scale]
  const majorEvery = marks?.major ?? 5
  const labelEvery = marks?.label ?? 5
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useBoxSize(ref)
  const ticks = tickMarks({ from, to, step, majorEvery, labelEvery })
  const sweep = marks?.cursor === 'sweep'
  const { frame, tick: beat } = useInstrumentPlay(ref, play, {
    frames: rulerFrames(ticks.length),
    frameMs: FRAME_2S,
    hold: 12,
    tickMs: sweep ? FRAME_2S : undefined,
  })
  const shown = revealed(frame, ticks.length, rulerPerFrame(ticks.length))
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
      data-edge={edge}
      data-scale={scale}
      data-frame={frame}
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
          {ticks.slice(0, shown).map((tick) => {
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
          {ticks.slice(0, shown).map((tick) => {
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
          {sweep ? (
            <path
              className="k-ruler-cursor"
              d={(() => {
                const p = along((beat % CURSOR_SPAN) / CURSOR_SPAN)
                const a = across(RULER.line + RULER.offset)
                const b = across(RULER.line + RULER.offset + RULER.major)
                return horizontal
                  ? `M${p - 5} ${b}L${p + 5} ${b}L${p} ${a}Z`
                  : `M${b} ${p - 5}L${b} ${p + 5}L${a} ${p}Z`
              })()}
            />
          ) : null}
        </svg>
      ) : null}
    </div>
  )
}
