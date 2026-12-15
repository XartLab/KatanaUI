// SPDX-License-Identifier: MIT
// 蜂窝填充（#488）：尖顶六边形密铺满整块，按帧（125ms 一步）一批批亮起，前沿参差；填满后停 8 帧再从头（Ibelick 画板「hex field filling in frame steps」）。
// 密铺与先后是 hexGrid / hexOrder 的纯函数，按量到的尺寸铺；减少动态效果时整块铺满不动。
import { useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { FRAME_3S, hexGrid, hexOrder, hexPoints, type HexOrigin } from './instrument-geometry.ts'
import { useBoxSize, useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'

export type HexFillProps = {
  /** Cell radius in px, centre to corner (default 14). */
  radius?: number
  /** Where the fill starts: left (a ragged front moving right, default) or center (rings outward). */
  origin?: HexOrigin
  /** Seed for the ragged front. */
  seed?: number
  /** loop (default): fill, hold 8 frames, start again; enter: fill once; still: filled, no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; height comes from the inherited --k-monitor-height (default 240px) or a class. */
  className?: string
}

/** 格与格之间留的缝（px，半径里扣掉）。 */
export const HEX_GAP = 1.6
const HOLD = 8

export function HexFill({ radius = 14, origin = 'left', seed = 5, play = 'loop', className }: HexFillProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useBoxSize(ref)
  const cells = width && height ? hexGrid(width, height, radius) : []
  const order = hexOrder(cells, origin, seed, width, height, radius)
  const last = cells.length ? Math.max(...order) : -1
  const { frame: front } = useInstrumentPlay(ref, play, { frames: last + 1, frameMs: FRAME_3S, hold: HOLD })
  const r = Math.max(1, radius - HEX_GAP)

  return (
    <div className={cn('k-hex-fill', className)} data-frame={front} data-slot="hex-fill" ref={ref}>
      {width && height ? (
        <svg aria-hidden="true" height={height} width={width}>
          {cells.map((cell, i) =>
            order[i]! < front ? (
              <polygon
                key={`${cell.row}:${cell.col}`}
                points={hexPoints(cell.x, cell.y, r)
                  .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
                  .join(' ')}
              />
            ) : null,
          )}
        </svg>
      ) : null}
    </div>
  )
}
