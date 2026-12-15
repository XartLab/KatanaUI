// SPDX-License-Identifier: MIT
// 十字场（#488）：两条刻度尺之间一片十字。double：交错的双线十字、右上角带编号（Ibelick extract-taste 画板「Grid · crosshair field between tick rulers」）；
// grid：规整的小十字、隔列一条贯穿的高线、底下一条带数字的尺（原片 s/001）。位置全由 crossField 按量到的尺寸算，任意大小都对。
// 入场：double 一个个十字隔 3 帧出现（按行），编号晚一帧；grid 高线 8 帧画到底，十字一帧弹一个。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import {
  crossField,
  crossLabel,
  doubleCrossPath,
  FRAME_2S,
  gridCrossPath,
  type CrossVariant,
} from './instrument-geometry.ts'
import { useBoxSize, useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { crossFrame, crossSequenceFrames, gridCrossFrame, labelFrame, TALL_FRAMES } from './instrument-sequence.ts'
import { TickRuler, type TickRulerProps } from './tick-ruler.tsx'

export type CrosshairRulers = 'both' | 'top' | 'bottom' | 'none'
export type CrosshairRulerScale = Pick<TickRulerProps, 'from' | 'to' | 'step' | 'marks' | 'scale'>
/** rows, cols (the field width divided by the column pitch) and stagger (share of a column pitch odd rows shift right, 0–1). */
export type CrosshairLayout = { rows?: number; cols?: number; stagger?: number }

export type CrosshairFieldProps = {
  /** double: staggered double-stroke crosses with labels; grid: small crosses on a regular grid with tall lines every other column. */
  variant?: CrossVariant
  /** Rows, columns and stagger (default 3 × 3 staggered half a pitch for double, 6 × 6 unstaggered for grid). */
  layout?: CrosshairLayout
  /** Text at each cross's upper right: (row, column from the centre) → text; the default writes α-01, β±00 for double and nothing for grid. */
  label?: (row: number, column: number) => string | undefined
  /** Which tick rulers frame the field (default both for double, bottom for grid). */
  rulers?: CrosshairRulers
  /** Ruler scale passed to both TickRulers. */
  ruler?: CrosshairRulerScale
  /** loop (default): crosses appear one by one, then repeat; enter: once; still: all drawn, no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; height comes from the inherited --k-monitor-height (default 240px) or a class. */
  className?: string
}

/** 双线十字两条线的间距与线宽（px，028 帧原尺寸）。 */
export const CROSS_GAP = 5
/** 列距小于它时不写编号：12px 的「α±00」约 34px 宽，再窄就压到隔壁的十字上。 */
export const LABEL_MIN_PITCH = 64
const DEFAULTS = {
  double: {
    rows: 3,
    cols: 3,
    stagger: 0.5,
    rulers: 'both',
    ruler: { from: 0, to: 100, step: 2, marks: { major: 5, label: 0 }, scale: 'regular' },
  },
  grid: {
    rows: 6,
    cols: 6,
    stagger: 0,
    rulers: 'bottom',
    ruler: { from: 5, to: 105, step: 1, marks: { major: 2, label: 10 }, scale: 'large' },
  },
} as const

export function CrosshairField({
  variant = 'double',
  layout,
  label,
  rulers,
  ruler,
  play = 'loop',
  className,
}: CrosshairFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const { width, height } = useBoxSize(fieldRef)
  const base = DEFAULTS[variant]
  const shown = rulers ?? base.rulers
  const scale = { ...base.ruler, ...ruler }
  const write = label ?? (variant === 'double' ? crossLabel : undefined)
  const field = crossField({
    width,
    height,
    rows: layout?.rows ?? base.rows,
    cols: layout?.cols ?? base.cols,
    stagger: layout?.stagger ?? base.stagger,
    variant,
  })
  const double = variant === 'double'
  const { frame } = useInstrumentPlay(fieldRef, play, {
    frames: width > 0 ? crossSequenceFrames(field.crosses.length, variant) : 0,
    frameMs: FRAME_2S,
    hold: 24,
  })
  const crossOn = (i: number) => frame >= (double ? crossFrame(i) : gridCrossFrame(i))
  const tallLength = height * Math.min(1, frame / TALL_FRAMES)
  const top = shown === 'both' || shown === 'top'
  const bottom = shown === 'both' || shown === 'bottom'

  return (
    <div
      className={cn('k-crosshair-field', className)}
      data-frame={frame}
      data-slot="crosshair-field"
      data-variant={variant}
    >
      {top ? <TickRuler {...scale} edge={double ? 'top' : 'bottom'} play={play} /> : null}
      <div className="k-crosshair-field-body" ref={fieldRef}>
        {width > 0 && height > 0 ? (
          <svg aria-hidden="true" height={height} width={width}>
            <g className="k-crosshair-field-lines" fill="none">
              {tallLength > 0 ? field.tallColumns.map((x) => <path d={`M${x} 0V${tallLength}`} key={`t${x}`} />) : null}
              {field.crosses.map((cross, i) =>
                crossOn(i) ? (
                  <path
                    d={double ? doubleCrossPath(cross, field.armX, field.armY, CROSS_GAP) : gridCrossPath(cross)}
                    key={`${cross.row}:${cross.x}`}
                  />
                ) : null,
              )}
            </g>
            {write && field.colPitch >= LABEL_MIN_PITCH ? (
              <g className="k-crosshair-field-labels">
                {field.crosses.map((cross, i) => {
                  const text =
                    frame >= (double ? labelFrame(i) : gridCrossFrame(i)) ? write(cross.row, cross.column) : undefined
                  return text ? (
                    <text
                      dominantBaseline="central"
                      key={`${cross.row}:${cross.x}`}
                      x={cross.x + CROSS_GAP / 2 + 6}
                      y={cross.y - (variant === 'double' ? field.armY * 0.68 : field.armY + 6)}
                    >
                      {text}
                    </text>
                  ) : null
                })}
              </g>
            ) : null}
          </svg>
        ) : null}
      </div>
      {bottom ? <TickRuler {...scale} edge={double ? 'bottom' : 'top'} play={play} /> : null}
    </div>
  )
}
