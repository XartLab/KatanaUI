// SPDX-License-Identifier: MIT
// 十字场（#488）：两条刻度尺之间一片十字。double：交错的双线十字、右上角带编号（Ibelick extract-taste 画板「Grid · crosshair field between tick rulers」）；
// grid：规整的小十字、隔列一条贯穿的高线、底下一条带数字的尺（原片 s/001）。位置全由 crossField 按量到的尺寸算，任意大小都对。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { useBoxSize } from './instrument-hooks.ts'
import { crossField, crossLabel, doubleCrossPath, gridCrossPath, type CrossVariant } from './instrument-geometry.ts'
import { TickRuler, type TickRulerProps } from './tick-ruler.tsx'

export type CrosshairRulers = 'both' | 'top' | 'bottom' | 'none'
export type CrosshairRulerScale = Pick<TickRulerProps, 'from' | 'to' | 'step' | 'marks' | 'scale'>

export type CrosshairFieldProps = {
  /** double: staggered double-stroke crosses with labels; grid: small crosses on a regular grid with tall lines every other column. */
  variant?: CrossVariant
  /** Rows of crosses (default 3 for double, 6 for grid). */
  rows?: number
  /** Columns: the field width divided by the column pitch (default 3 for double, 6 for grid). */
  cols?: number
  /** Share of a column pitch that odd rows shift right, 0–1 (default 0.5 for double, 0 for grid). */
  stagger?: number
  /** Text at each cross's upper right: (row, column from the centre) → text; the default writes α-01, β±00 for double and nothing for grid. */
  label?: (row: number, column: number) => string | undefined
  /** Which tick rulers frame the field (default both for double, bottom for grid). */
  rulers?: CrosshairRulers
  /** Ruler scale passed to both TickRulers. */
  ruler?: CrosshairRulerScale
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
  rows,
  cols,
  stagger,
  label,
  rulers,
  ruler,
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
    rows: rows ?? base.rows,
    cols: cols ?? base.cols,
    stagger: stagger ?? base.stagger,
    variant,
  })
  const top = shown === 'both' || shown === 'top'
  const bottom = shown === 'both' || shown === 'bottom'

  return (
    <div className={cn('k-crosshair-field', className)} data-slot="crosshair-field" data-variant={variant}>
      {top ? <TickRuler {...scale} side={variant === 'double' ? 'end' : 'start'} /> : null}
      <div className="k-crosshair-field-body" ref={fieldRef}>
        {width > 0 && height > 0 ? (
          <svg aria-hidden="true" height={height} width={width}>
            <g className="k-crosshair-field-lines" fill="none">
              {field.tallColumns.map((x) => (
                <path d={`M${x} 0V${height}`} key={`t${x}`} />
              ))}
              {field.crosses.map((cross) => (
                <path
                  d={
                    variant === 'double'
                      ? doubleCrossPath(cross, field.armX, field.armY, CROSS_GAP)
                      : gridCrossPath(cross)
                  }
                  key={`${cross.row}:${cross.x}`}
                />
              ))}
            </g>
            {write && field.colPitch >= LABEL_MIN_PITCH ? (
              <g className="k-crosshair-field-labels">
                {field.crosses.map((cross) => {
                  const text = write(cross.row, cross.column)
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
      {bottom ? <TickRuler {...scale} side={variant === 'double' ? 'start' : 'end'} /> : null}
    </div>
  )
}
