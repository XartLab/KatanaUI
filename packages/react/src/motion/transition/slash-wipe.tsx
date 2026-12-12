// SPDX-License-Identifier: MIT
// // 斜切转场：transitionKey 变了，count 条 45° 斜带错峰盖满（in），盖满那一刻换内容，再朝同一方向让开（out）。
// 几何在 lib/slash-bands.ts（单测守着覆盖面积单调与 45°）；每段时长读 --dur-gentle，曲线是 lib/motion 的 hover（先快后缓，单调不过冲）。
// 减少动态效果、标签页隐藏时直接换内容，不画斜带。
import { animate } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { hover } from '../../lib/motion.ts'
import { connectMotion } from '../../lib/motion-driver/motion-engine.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { bandPolygon, slashBands, type SlashDirection, type SlashPhase } from '../../lib/slash-bands.ts'

export type SlashWipeProps = {
  /** Content after the transition; swapped when the bands fully cover the box. */
  children: ReactNode
  /** When this value changes, the wipe plays and children replaces the old content. */
  transitionKey: string | number
  /** Number of 45° bands, 1–24. */
  bands?: number
  /** right sweeps from the top-left corner to the bottom-right; left the other way. */
  direction?: SlashDirection
  /** Band colour: any CSS colour or var(--token). */
  color?: string
  /** Called once the new content is in place and the bands are gone. */
  onRest?: () => void
  /** Extra classes for the wrapper. */
  className?: string
  /** Draw one fixed frame (phase and progress 0–1) instead of playing: for docs and screenshots. */
  still?: { phase: SlashPhase; progress: number }
}

const DEFAULT_BANDS = 6
const MS_PER_SECOND = 1000

/** --dur-gentle（每段的时长）读成秒；读不到用 lib/motion 的 hover 时长。 */
function phaseSeconds(host: HTMLElement): number {
  const raw = getComputedStyle(host).getPropertyValue('--dur-gentle').trim()
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) return hover.duration
  return raw.endsWith('ms') ? value / MS_PER_SECOND : value
}

export function SlashWipe({
  children,
  transitionKey,
  bands = DEFAULT_BANDS,
  direction = 'right',
  color = 'var(--accent)',
  onRest,
  className,
  still,
}: SlashWipeProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const previousKey = useRef(transitionKey)
  const latest = useRef({ children, onRest })
  // oxlint-disable-next-line react/refs -- ref 只读不触发渲染，渲染期取值是有意的
  latest.current = { children, onRest }
  const [rendered, setRendered] = useState(children)
  const [frame, setFrame] = useState<{ phase: SlashPhase; progress: number } | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const activeRef = useRef(false)
  const reduced = useMotionReduced()
  const count = Math.round(Math.min(24, Math.max(1, bands)))

  useEffect(() => {
    if (!activeRef.current) setRendered(children)
  }, [children])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const measure = () => setSize({ w: host.clientWidth, h: host.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (previousKey.current === transitionKey) return
    previousKey.current = transitionKey
    const host = hostRef.current
    const finish = () => {
      activeRef.current = false
      setFrame(null)
      latest.current.onRest?.()
    }
    if (!host || reduced || document.visibilityState !== 'visible') {
      setRendered(latest.current.children)
      finish()
      return
    }
    activeRef.current = true
    connectMotion()
    const seconds = phaseSeconds(host)
    let stopped = false
    let controls = animate(0, 1, {
      ...hover,
      duration: seconds,
      onUpdate: (progress) => setFrame({ phase: 'in', progress }),
    })
    // oxlint-disable-next-line typescript/no-floating-promises -- 动画句柄不需要等待
    controls.then(() => {
      if (stopped) return
      setRendered(latest.current.children)
      controls = animate(0, 1, {
        ...hover,
        duration: seconds,
        onUpdate: (progress) => setFrame({ phase: 'out', progress }),
      })
      // oxlint-disable-next-line typescript/no-floating-promises -- 动画句柄不需要等待
      controls.then(() => {
        if (!stopped) finish()
      })
    })
    return () => {
      stopped = true
      controls.stop()
      if (activeRef.current) {
        activeRef.current = false
        setRendered(latest.current.children)
        setFrame(null)
      }
    }
  }, [transitionKey, reduced])

  const { w, h } = size
  const shown = still ?? frame
  const polygons =
    shown && w > 0 && h > 0
      ? slashBands(shown.progress, shown.phase, count, w, h, direction).map((band) => bandPolygon(band, h))
      : []

  return (
    <div
      className={cn('relative isolate overflow-hidden', className)}
      data-slot="slash-wipe"
      data-transitioning={shown ? shown.phase : undefined}
      ref={hostRef}
    >
      <div className="relative z-0">{rendered}</div>
      {polygons.length ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
        >
          {polygons.map((points, index) => (
            <polygon fill={color} key={index} points={points.map(([x, y]) => `${x},${y}`).join(' ')} />
          ))}
        </svg>
      ) : null}
    </div>
  )
}
