// SPDX-License-Identifier: MIT
// 锁定框：包住任意元素，四角括号从外一格一格收拢贴合 → 像素化光柱从底升到顶 → 锁定，之后偶发像素块与细线划过。
// 灵感：designeer.xyz 上 spoony 的作品。全是离散帧（lib/target-lock-model.ts，每帧 LOCK_FRAME_MS），不做连续插值；减少动态效果时直接画锁定帧、没有干扰。
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { useMotionFrames } from '../../lib/use-motion-frames.ts'
import {
  beamEdge,
  beamRows,
  bracketGap,
  frameAt,
  glitchAt,
  lockFrames,
  lockPhase,
  LOCK_BEAM_STEPS,
  LOCK_BRACKET_STEPS,
  LOCK_FRAME_MS,
  LOCK_PIXEL,
  LOCK_START_GAP,
} from '../../lib/target-lock-model.ts'

export type TargetLockProps = {
  /** The element to lock on. */
  children: ReactNode
  /** Controlled: lock while true. Leave out to lock on hover and keyboard focus inside. */
  active?: boolean
  /** Changing this replays the lock while active. */
  replayKey?: string | number
  /** Frames the brackets take to close in. */
  bracketSteps?: number
  /** Frames the scan beam takes to rise. */
  beamSteps?: number
  /** Bracket distance from the box at frame 0, px. */
  startGap?: number
  /** Pixel grid, px: bracket positions, beam rows and glitch blocks snap to it. */
  pixel?: number
  /** Occasional pixel blocks and hairlines once locked. */
  glitch?: boolean
  /** Seed for the beam edge and the glitches. */
  seed?: number
  /** Bracket and beam colour: any CSS colour or var(--token). */
  color?: string
  /** Small tag shown above the top-left bracket once locked. */
  tag?: ReactNode
  /** Called once the lock completes. */
  onLock?: () => void
  /** Extra classes for the wrapper. */
  className?: string
  /** Draw this frame instead of playing: for docs and screenshots. */
  still?: { frame: number }
}

/** 括号臂长上限（px）与线粗（px）。 */
const ARM_PX = 14
const ARM_SHARE = 0.3
const STROKE_PX = 2

export function TargetLock({
  children,
  active,
  replayKey,
  bracketSteps = LOCK_BRACKET_STEPS,
  beamSteps = LOCK_BEAM_STEPS,
  startGap = LOCK_START_GAP,
  pixel = LOCK_PIXEL,
  glitch = true,
  seed = 1,
  color = 'var(--accent)',
  tag,
  onLock,
  className,
  still,
}: TargetLockProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reduced = useMotionReduced()
  const [hovered, setHovered] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [frame, setFrame] = useState(-1)
  const latest = useRef(onLock)
  useLayoutEffect(() => {
    latest.current = onLock
  })
  const on = active ?? hovered
  const lastFrame = lockFrames(bracketSteps, beamSteps) - 1
  const frozen = still !== undefined

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const measure = () => setSize({ w: host.offsetWidth, h: host.offsetHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    measure()
    return () => observer.disconnect()
  }, [])

  const playing = !frozen && on && !reduced
  // 每一轮（开始播放、换 replayKey）从第 0 帧起；锁定回调每轮只调一次。
  const runKey = playing ? `on|${String(replayKey)}` : 'off'
  const [run, setRun] = useState({ key: runKey, id: 0 })
  if (run.key !== runKey) {
    setRun({ key: runKey, id: run.id + 1 })
    setFrame(playing ? 0 : -1)
  }
  const lockedRef = useRef(-1)
  useEffect(() => {
    if (frozen || !on || !reduced) return
    latest.current?.()
  }, [on, replayKey, reduced, frozen])
  // 帧号按时钟走过的时间算（lockFrames 的 12fps 网格）；锁定后 glitch 关着就不再要帧。
  useMotionFrames(
    playing && (glitch || frame < lastFrame),
    (elapsed) => {
      const next = frameAt(elapsed, LOCK_FRAME_MS)
      setFrame((current) => (current === next ? current : next))
      if (lockedRef.current !== run.id && next >= lastFrame) {
        lockedRef.current = run.id
        latest.current?.()
      }
    },
    run.id,
  )

  const shown = still ? still.frame : !on ? -1 : reduced ? lastFrame : frame
  const { w, h } = size
  const visible = shown >= 0 && w > 0 && h > 0
  const phase = lockPhase(shown, bracketSteps, beamSteps)
  const gap = bracketGap(shown, bracketSteps, startGap, pixel)
  const arm = Math.max(pixel, Math.min(ARM_PX, ARM_SHARE * Math.min(w, h)))
  const pad = startGap
  const box = { x: pad - gap, y: pad - gap, w: w + 2 * gap, h: h + 2 * gap }
  const rows = beamRows(shown, bracketSteps, beamSteps, h, pixel)
  const beamHeight = Math.min(h, rows * pixel)
  const columns = Math.ceil(w / pixel)
  const edge = rows > 0 && beamHeight < h ? beamEdge(shown, seed, columns) : []
  const noise =
    phase === 'locked' && glitch && !reduced && shown > lastFrame ? glitchAt(shown, seed, w, h, pixel) : null

  const corners = [
    [box.x, box.y, 1, 1],
    [box.x + box.w, box.y, -1, 1],
    [box.x, box.y + box.h, 1, -1],
    [box.x + box.w, box.y + box.h, -1, -1],
  ] as const

  return (
    <div
      className={cn('k-target-lock', className)}
      data-phase={visible ? phase : undefined}
      data-slot="target-lock"
      onBlur={active === undefined ? () => setHovered(false) : undefined}
      onFocus={active === undefined ? () => setHovered(true) : undefined}
      onPointerEnter={active === undefined ? () => setHovered(true) : undefined}
      onPointerLeave={active === undefined ? () => setHovered(false) : undefined}
      ref={hostRef}
    >
      {children}
      {visible ? (
        <svg
          aria-hidden="true"
          className="k-target-lock-overlay"
          height={h + 2 * pad}
          shapeRendering="crispEdges"
          style={{ left: -pad, top: -pad }}
          width={w + 2 * pad}
        >
          <g fill={color}>
            {corners.map(([x, y, sx, sy], i) => (
              <g key={i}>
                <rect height={STROKE_PX} width={arm} x={sx > 0 ? x : x - arm} y={sy > 0 ? y : y - STROKE_PX} />
                <rect height={arm} width={STROKE_PX} x={sx > 0 ? x : x - STROKE_PX} y={sy > 0 ? y : y - arm} />
              </g>
            ))}
          </g>
          {rows > 0 ? (
            <g fill={color}>
              <rect height={beamHeight} opacity={0.16} width={w} x={pad} y={pad + h - beamHeight} />
              <rect height={1} opacity={0.9} width={w} x={pad} y={pad + h - beamHeight} />
              {edge.map((blocks, c) =>
                blocks ? (
                  <rect
                    height={blocks * pixel}
                    key={c}
                    opacity={0.45}
                    width={pixel}
                    x={pad + c * pixel}
                    y={pad + h - beamHeight - blocks * pixel}
                  />
                ) : null,
              )}
            </g>
          ) : null}
          {noise ? (
            <>
              <g fill={color} opacity={0.85}>
                {noise.blocks.map((b, i) => (
                  <rect height={b.h} key={i} width={b.w} x={pad + b.x} y={pad + b.y} />
                ))}
              </g>
              <g className="k-target-lock-line">
                {noise.lines.map((l, i) => (
                  <rect height={l.h} key={i} width={l.w} x={pad + l.x} y={pad + l.y} />
                ))}
              </g>
            </>
          ) : null}
        </svg>
      ) : null}
      {visible && phase === 'locked' && tag ? <span className="k-target-lock-tag">{tag}</span> : null}
    </div>
  )
}
