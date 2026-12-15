// SPDX-License-Identifier: MIT
// 扇区盘（#488）：同心环、从中心节点伸出的几块带格扇区（等分 360°）、外圈一圈薄荷短划，四角放计数（Ibelick extract-taste 画板 028 帧右边）。
// 扇区每 125ms 转 3°（硬切）；几何是 sectors / ringRadii 的纯函数；减少动态效果时停在起始角。四角是插槽，放 MonitorLabel 之类。
import { useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { FRAME_3S, ringRadii, sectors as sectorShapes, seeded } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { sectorFrames, sectorShare } from './instrument-sequence.ts'

export type SectorDialCorners = {
  topLeft?: ReactNode
  topRight?: ReactNode
  bottomLeft?: ReactNode
  bottomRight?: ReactNode
}

export type SectorDialProps = {
  /** One gridded sector per name, spread evenly round the centre (default three generic names). */
  sectors?: readonly string[]
  /** Text in the centre node; a line break splits it into two lines (default NODE\n01). */
  node?: string
  /** Number of concentric rings (default 11). */
  rings?: number
  /** Content placed in the four corners, usually counters. */
  corners?: SectorDialCorners
  /** Seed for the dashes round the rim. */
  seed?: number
  /** loop (default): the sectors sweep out, then turn in 3° cuts every 125 ms; enter: sweep out once; still: drawn, no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; the dial keeps a 680 × 440 aspect and fills the width. */
  className?: string
}

const W = 680
const H = 440
const CX = 340
const CY = 220
const RADIUS = 200
/** 扇区长（盘半径的份数）与起始角：第一块指向左上（028 帧）。 */
const SECTOR_LENGTH = 0.95
const START = -112
const STEP_DEG = 3
const DEFAULT_SECTORS = ['CORTEX · 01', 'RELAY · 02', 'LATTICE · 03']

const dashes = (seed: number) => {
  const rand = seeded(seed)
  const out: { d: string; dim: boolean }[] = []
  for (let i = 0; i < 260; i += 1) {
    const a = rand() * Math.PI * 2
    const r = RADIUS * 1.04 + rand() * 130
    const x = CX + Math.cos(a) * r * 1.3
    const y = CY + Math.sin(a) * r * 0.95
    const dim = rand() < 0.4
    if (x < 8 || x > W - 8 || y < 8 || y > H - 8) continue
    const t = a + Math.PI / 2.4
    out.push({
      d: `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(t) * 6).toFixed(1)} ${(Math.sin(t) * 12).toFixed(1)}`,
      dim,
    })
  }
  return out
}

export function SectorDial({
  sectors = DEFAULT_SECTORS,
  node = 'NODE\n01',
  rings = 11,
  corners,
  seed = 11,
  play = 'loop',
  className,
}: SectorDialProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { frame, tick } = useInstrumentPlay(ref, play, {
    frames: sectorFrames(sectors.length),
    frameMs: FRAME_3S,
    tickMs: FRAME_3S,
    repeat: false,
  })
  const turn = (tick * STEP_DEG) % 360
  const shapes = sectors.map((_, k) => {
    const share = sectorShare(frame, k)
    return { share, ...sectorShapes(sectors.length, RADIUS * SECTOR_LENGTH * Math.max(share, 0.01), START + turn)[k]! }
  })
  const radii = ringRadii(rings, 24, RADIUS)
  const nodeLines = node.split('\n')
  const corner = (key: keyof SectorDialCorners) =>
    corners?.[key] ? (
      <div className="k-sector-dial-corner" data-corner={key}>
        {corners[key]}
      </div>
    ) : null

  return (
    <div className={cn('k-sector-dial', className)} data-frame={frame} data-slot="sector-dial" ref={ref}>
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`}>
        <g className="k-sector-dial-rings" fill="none">
          {radii.map((r, i) => (
            <circle cx={CX} cy={CY} data-alt={i % 4 === 2 ? '' : undefined} key={r} r={r} />
          ))}
        </g>
        <g className="k-sector-dial-dashes">
          {dashes(seed).map((dash) => (
            <path d={dash.d} data-dim={dash.dim ? '' : undefined} key={dash.d} />
          ))}
        </g>
        <g className="k-sector-dial-sectors" transform={`translate(${CX} ${CY})`}>
          {shapes.map((shape, i) => {
            const a = (shape.angle * Math.PI) / 180
            const at = RADIUS * 0.5
            const lx = Math.cos(a) * at
            const ly = Math.sin(a) * at
            if (shape.share === 0) return null
            return (
              <g key={i}>
                <polygon points={shape.points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')} />
                <path
                  className="k-sector-dial-grid"
                  d={[...shape.rungs, ...shape.lanes]
                    .map(([x1, y1, x2, y2]) => `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`)
                    .join('')}
                />
                <g
                  transform={`translate(${lx.toFixed(2)} ${ly.toFixed(2)}) rotate(${shape.angle})`}
                  visibility={shape.share < 1 ? 'hidden' : undefined}
                >
                  <rect
                    className="k-sector-dial-plate"
                    height={20}
                    width={sectors[i]!.length * 7.4 + 12}
                    x={-6}
                    y={-10}
                  />
                  <text dominantBaseline="central" x={0} y={0}>
                    {sectors[i]}
                  </text>
                </g>
              </g>
            )
          })}
          <rect className="k-sector-dial-node" height={44} width={58} x={-29} y={-22} />
          {nodeLines.map((line, i) => (
            <text
              className="k-sector-dial-node-text"
              dominantBaseline="central"
              key={i}
              textAnchor="middle"
              x={0}
              y={(i - (nodeLines.length - 1) / 2) * 17}
            >
              {line}
            </text>
          ))}
        </g>
      </svg>
      {corner('topLeft')}
      {corner('topRight')}
      {corner('bottomLeft')}
      {corner('bottomRight')}
    </div>
  )
}
