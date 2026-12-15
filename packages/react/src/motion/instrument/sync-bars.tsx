// SPDX-License-Identifier: MIT
// 同步条（#488）：几列薄荷绿的斜条从下往上一帧两条地叠起来（83ms 一步），每列右边一条暗橙竖线接到底下的走线；叠满后右边一列 SYNC 斜牌一块块亮，停一会儿从头（原片 s/025–030）。
// 斜条几何是 syncBars 的纯函数；减少动态效果时整块画满不动。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { FRAME_2S, SYNC_BAR, syncBars } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { revealed, SYNC_HOLD, syncFrames } from './instrument-sequence.ts'

export type SyncBarsProps = {
  /** Bars in each column, left to right (default 14, 14, 14). */
  columns?: readonly number[]
  /** SYNC plates in the column on the right, lit after the bars (default 4; 0 for none). */
  tags?: number
  /** Text on the plates (default SYNC). */
  label?: string
  /** loop (default): stack up two bars a frame, then the plates, hold, start again; enter: once; still: stacked, no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; the drawing keeps its aspect and fills the width. */
  className?: string
}

const DEFAULT_COLUMNS = [14, 14, 14]
const TAG_THICKNESS = 20

const poly = (points: readonly (readonly [number, number])[]) => points.map(([x, y]) => `${x},${y}`).join(' ')

export function SyncBars({
  columns = DEFAULT_COLUMNS,
  tags = 4,
  label = 'SYNC',
  play = 'loop',
  className,
}: SyncBarsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const tallest = Math.max(1, ...columns)
  const height = 60 + tallest * SYNC_BAR.pitch + SYNC_BAR.rise
  const tagCount = Math.max(0, Math.round(tags))
  const tagX = 20 + columns.length * SYNC_BAR.columnPitch + 10
  const width = tagX + (tagCount ? SYNC_BAR.width + 30 : 0)
  const bars = syncBars(columns, height)
  const total = bars.length + tagCount
  const { frame } = useInstrumentPlay(ref, play, { frames: syncFrames(total), frameMs: FRAME_2S, hold: SYNC_HOLD })
  const lit = revealed(frame, total, 2)
  const angle = (Math.atan2(-SYNC_BAR.rise, SYNC_BAR.width) * 180) / Math.PI
  const bus = height - 8

  return (
    <div className={cn('k-sync-bars', className)} data-frame={frame} data-slot="sync-bars" ref={ref}>
      <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`}>
        <g className="k-sync-bars-circuit" fill="none">
          <path d={`M14 ${bus}H${width - 14}`} />
          {columns.map((count, column) => {
            const x = 20 + column * SYNC_BAR.columnPitch + SYNC_BAR.width + 4
            const top = height - 30 - Math.max(0, count - 1) * SYNC_BAR.pitch - SYNC_BAR.rise
            return <path d={`M${x} ${bus}V${top}`} key={column} />
          })}
        </g>
        <g className="k-sync-bars-bars">
          {bars.map((bar, index) => (
            <g key={`${bar.column}:${bar.index}`} visibility={index < lit ? 'visible' : 'hidden'}>
              <polygon points={poly(bar.points)} />
              {bar.index % 3 === 2 ? (
                <polygon
                  className="k-sync-bars-tab"
                  points={poly([
                    bar.points[0]!,
                    [bar.points[0]![0] + 8, bar.points[0]![1] - 5.2],
                    [bar.points[0]![0] + 8, bar.points[0]![1] - 5.2 + SYNC_BAR.thickness],
                    bar.points[3]!,
                  ])}
                />
              ) : null}
            </g>
          ))}
        </g>
        <g className="k-sync-bars-tags">
          {Array.from({ length: tagCount }, (_, index) => {
            const y = height - 70 - index * SYNC_BAR.pitch * 1.7
            const points: [number, number][] = [
              [tagX, y],
              [tagX + SYNC_BAR.width, y - SYNC_BAR.rise],
              [tagX + SYNC_BAR.width, y - SYNC_BAR.rise + TAG_THICKNESS],
              [tagX, y + TAG_THICKNESS],
            ]
            const cx = tagX + SYNC_BAR.width / 2
            const cy = y - SYNC_BAR.rise / 2 + TAG_THICKNESS / 2
            return (
              <g key={index} visibility={bars.length + index < lit ? 'visible' : 'hidden'}>
                <polygon points={poly(points)} />
                <text
                  dominantBaseline="central"
                  textAnchor="middle"
                  transform={`rotate(${angle} ${cx} ${cy})`}
                  x={cx}
                  y={cy}
                >
                  {label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
