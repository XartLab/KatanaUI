// SPDX-License-Identifier: MIT
// 冲击波环：点击处（或 trigger 变化时的 origin）放出一道或几道圆环。半径走令牌曲线，厚度与强度按能量守恒随半径衰减（lib/shockwave.ts）。
// 单环时长读 --dur-settle；可选折射：环经过时内容按 feDisplacementMap 扭一下，关掉不影响环本身。减少动态效果时不放环。
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { cssSeconds } from '../../lib/css-duration.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { shockFrame, shockSpan } from '../../lib/shockwave.ts'

export type ShockwaveRingProps = {
  /** Content the waves play over. */
  children?: ReactNode
  /** Rings per wave, 1–4; later rings start later and carry less energy. */
  rings?: number
  /** Starting thickness in px (the ring is born as a dot of this radius). */
  thickness?: number
  /** Final radius in px; defaults to the distance from the origin to the farthest corner. */
  maxRadius?: number
  /** Ring colour: any CSS colour or var(--token). */
  color?: string
  /** Distort the content under the wave (SVG displacement map). */
  refract?: boolean
  /** Fire a wave from a pointer press on the area. */
  clickable?: boolean
  /** When this value changes, a wave fires from origin. */
  trigger?: string | number
  /** Where trigger waves start, as fractions of the box (0–1). */
  origin?: [number, number]
  /** Called when a wave starts. */
  onWave?: () => void
  /** Extra classes for the wrapper. */
  className?: string
  /** Draw one fixed frame (overall progress 0–1) instead of playing: for docs and screenshots. */
  still?: { progress: number; origin?: [number, number] }
}

type Wave = { id: number; x: number; y: number; start: number }

const DEFAULT_THICKNESS = 16
/** 折射位移的最大像素：乘以当前最强一环的强度。 */
export const SHOCK_REFRACT_PX = 14
const REFRACT_FREQUENCY = 0.035
const MS_PER_SECOND = 1000
/** 读不到 --dur-settle 时的单环时长（秒），与令牌同值。 */
const SETTLE_FALLBACK_S = 0.783
const CENTER: [number, number] = [0.5, 0.5]

const farthestCorner = (x: number, y: number, w: number, h: number) =>
  Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y))

export function ShockwaveRing({
  children,
  rings = 1,
  thickness = DEFAULT_THICKNESS,
  maxRadius,
  color = 'var(--accent)',
  refract = false,
  clickable = true,
  trigger,
  origin = CENTER,
  onWave,
  className,
  still,
}: ShockwaveRingProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const filterId = `k-shock-${useId().replaceAll(':', '')}`
  const reduced = useMotionReduced()
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [waves, setWaves] = useState<Wave[]>([])
  const [now, setNow] = useState(0)
  const nextId = useRef(0)
  const previousTrigger = useRef(trigger)
  const latest = useRef({ onWave, origin })
  latest.current = { onWave, origin }
  const count = Math.round(Math.min(4, Math.max(1, rings)))

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const measure = () => setSize({ w: host.clientWidth, h: host.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    measure()
    return () => observer.disconnect()
  }, [])

  const fire = (x: number, y: number) => {
    latest.current.onWave?.()
    if (reduced || document.visibilityState !== 'visible') return
    const start = performance.now()
    setNow(start)
    setWaves((list) => [...list, { id: (nextId.current += 1), x, y, start }])
  }

  useEffect(() => {
    if (previousTrigger.current === trigger) return
    previousTrigger.current = trigger
    const host = hostRef.current
    if (!host) return
    const [fx, fy] = latest.current.origin
    fire(fx * host.clientWidth, fy * host.clientHeight)
    // oxlint-disable-next-line react/exhaustive-deps -- 只在 trigger 变时放
  }, [trigger])

  const waveSeconds = () =>
    hostRef.current ? cssSeconds(hostRef.current, '--dur-settle', SETTLE_FALLBACK_S) : SETTLE_FALLBACK_S

  useEffect(() => {
    if (!waves.length) return
    const total = waveSeconds() * shockSpan(count) * MS_PER_SECOND
    let frame = 0
    const tick = (time: number) => {
      setNow(time)
      setWaves((list) => {
        const alive = list.filter((wave) => time - wave.start < total)
        return alive.length === list.length ? list : alive
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // oxlint-disable-next-line react/exhaustive-deps -- 有没有波决定循环开关
  }, [waves.length > 0, count])

  useEffect(() => {
    if (reduced) setWaves([])
  }, [reduced])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!clickable) return
    const rect = event.currentTarget.getBoundingClientRect()
    fire(event.clientX - rect.left, event.clientY - rect.top)
  }

  const { w, h } = size
  const frames: { key: string; x: number; y: number; progress: number }[] = []
  if (still) {
    const [fx, fy] = still.origin ?? origin
    frames.push({ key: 'still', x: fx * w, y: fy * h, progress: still.progress })
  } else if (waves.length) {
    const total = waveSeconds() * shockSpan(count) * MS_PER_SECOND
    for (const wave of waves)
      frames.push({ key: String(wave.id), x: wave.x, y: wave.y, progress: (now - wave.start) / total })
  }
  const circles = frames.flatMap(({ key, x, y, progress }) =>
    shockFrame(progress, {
      rings: count,
      thickness,
      maxRadius: maxRadius ?? farthestCorner(x, y, w, h),
    }).map((ring) => ({ ...ring, key: `${key}-${ring.index}`, x, y })),
  )
  const strongest = circles.reduce((m, c) => Math.max(m, c.opacity), 0)
  const distorting = refract && strongest > 0

  return (
    <div
      className={cn('relative isolate overflow-hidden', className)}
      data-slot="shockwave-ring"
      data-active={circles.length ? '' : undefined}
      onPointerDown={onPointerDown}
      ref={hostRef}
    >
      <div className="relative z-0" style={distorting ? { filter: `url(#${filterId})` } : undefined}>
        {children}
      </div>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        viewBox={`0 0 ${Math.max(1, w)} ${Math.max(1, h)}`}
      >
        {refract ? (
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence baseFrequency={REFRACT_FREQUENCY} numOctaves={1} seed={3} type="fractalNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              scale={SHOCK_REFRACT_PX * strongest}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ) : null}
        {circles.map((ring) => (
          <circle
            cx={ring.x}
            cy={ring.y}
            fill="none"
            key={ring.key}
            r={ring.radius}
            stroke={color}
            strokeOpacity={Math.min(1, ring.opacity)}
            strokeWidth={ring.thickness}
          />
        ))}
      </svg>
    </div>
  )
}
