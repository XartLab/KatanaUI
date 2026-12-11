// SPDX-License-Identifier: MIT
// 景深环形卡片：N 张子卡绕 y 轴等角分布（lib/depth-ring-model.ts），拖拽、滚轮、方向键转动，松手吸附到最近一张；
// 景深模糊与暗度 ∝ 离前景平面的距离。转位是以「张」为单位的连续量，吸附走 snappy 令牌曲线（motion，跟统一时钟），减少动态效果时直接到位。
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react'
import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn.ts'
import {
  cardPose,
  depthBlur,
  depthDim,
  nearestIndex,
  positionFor,
  ringRadius,
  snapPosition,
  wrapIndex,
} from '../../lib/depth-ring-model.ts'
import { snappy } from '../../lib/motion.ts'
import { connectMotion } from '../../lib/motion-driver/motion-engine.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'

export type DepthRingFacing = 'ring' | 'camera'

export type DepthRingProps = {
  /** One child per card. */
  children: ReactNode
  /** Accessible name of the carousel. */
  'aria-label': string
  /** Card width in px; the ring radius follows from it. */
  cardWidth?: number
  /** Card height in px. */
  cardHeight?: number
  /** Gap between neighbouring card centres beyond one card width, px. */
  gap?: number
  /** ring: cards turn with the ring; camera: cards always face the viewer. */
  facing?: DepthRingFacing
  /** Blur of the card straight behind, px; scales linearly with depth. */
  maxBlur?: number
  /** Darkening of the card straight behind, 0–1; scales linearly with depth. */
  maxDim?: number
  /** Tilt the ring towards the viewer, degrees. */
  tilt?: number
  /** CSS perspective, px. */
  perspective?: number
  /** Controlled front card. */
  index?: number
  /** Front card on first render. */
  defaultIndex?: number
  /** Called after the ring snaps to a new front card. */
  onIndexChange?: (index: number) => void
  /** Extra classes for the root. */
  className?: string
  /** Freeze the ring at a fractional position (in cards): for docs and screenshots. */
  still?: { position: number }
}

const DEFAULT_CARD = { width: 180, height: 120, gap: 16 }
export const DEPTH_RING_MAX_BLUR = 6
export const DEPTH_RING_MAX_DIM = 0.6
/** 滚轮停下多久后吸附（毫秒）。 */
export const DEPTH_RING_WHEEL_SNAP_MS = 140
/** 拖多少像素算拖动（以下算点按）。 */
const DRAG_SLOP_PX = 4
const RAD_TO_DEG = 180 / Math.PI

type CardProps = {
  index: number
  count: number
  pos: MotionValue<number>
  radius: number
  facing: DepthRingFacing
  maxBlur: number
  maxDim: number
  width: number
  height: number
  active: boolean
  onSelect: (index: number) => void
  children: ReactNode
}

function RingCard({
  index,
  count,
  pos,
  radius,
  facing,
  maxBlur,
  maxDim,
  width,
  height,
  active,
  onSelect,
  children,
}: CardProps) {
  const transform = useTransform(pos, (p) => {
    const pose = cardPose(index, count, p, radius)
    return facing === 'ring'
      ? `translate(-50%, -50%) rotateY(${pose.angle * RAD_TO_DEG}deg) translateZ(${radius}px)`
      : `translate(-50%, -50%) translate3d(${pose.x}px, 0, ${pose.z}px)`
  })
  const filter = useTransform(pos, (p) => {
    const { depth } = cardPose(index, count, p, radius)
    return `blur(${depthBlur(depth, maxBlur).toFixed(2)}px) brightness(${(1 - depthDim(depth, maxDim)).toFixed(3)})`
  })
  return (
    <motion.div
      aria-hidden={active ? undefined : true}
      aria-label={`${index + 1} / ${count}`}
      aria-roledescription="slide"
      className="k-depth-ring-card"
      data-active={active ? '' : undefined}
      onClick={() => onSelect(index)}
      role="group"
      style={{ width, height, transform, filter }}
    >
      <div className="k-depth-ring-content" inert={!active}>
        {children}
      </div>
    </motion.div>
  )
}

export function DepthRing({
  children,
  'aria-label': ariaLabel,
  cardWidth = DEFAULT_CARD.width,
  cardHeight = DEFAULT_CARD.height,
  gap = DEFAULT_CARD.gap,
  facing = 'ring',
  maxBlur = DEPTH_RING_MAX_BLUR,
  maxDim = DEPTH_RING_MAX_DIM,
  tilt = 0,
  perspective = 900,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  still,
}: DepthRingProps) {
  const items = Children.toArray(children)
  const count = Math.max(1, items.length)
  const radius = ringRadius(count, cardWidth, gap)
  const reduced = useMotionReduced()
  const start = still?.position ?? index ?? defaultIndex
  const pos = useMotionValue(start)
  const [front, setFront] = useState(nearestIndex(start, count))
  const stageRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; pos: number; moved: boolean } | null>(null)
  const latest = useRef(onIndexChange)
  useLayoutEffect(() => {
    latest.current = onIndexChange
  })
  const settled = useRef(nearestIndex(start, count))
  const pitch = cardWidth + gap

  useMotionValueEvent(pos, 'change', (p) => setFront(nearestIndex(p, count)))

  const goTo = (target: number) => {
    const done = () => {
      const next = nearestIndex(target, count)
      if (next !== settled.current) {
        settled.current = next
        latest.current?.(next)
      }
    }
    if (reduced) {
      pos.set(target)
      done()
      return
    }
    connectMotion()
    // oxlint-disable-next-line typescript/no-floating-promises -- 动画句柄不需要等待
    animate(pos, target, snappy).then(done)
  }

  const stillPosition = still?.position
  useEffect(() => {
    if (stillPosition !== undefined) pos.set(stillPosition)
  }, [stillPosition, pos])

  useEffect(() => {
    if (index === undefined || still) return
    if (wrapIndex(index, count) === nearestIndex(pos.get(), count) && Number.isInteger(pos.get())) return
    goTo(positionFor(wrapIndex(index, count), pos.get(), count))
    // oxlint-disable-next-line react/exhaustive-deps -- 只跟受控 index 走
  }, [index, count])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || stillPosition !== undefined) return
    let timer = 0
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!delta) return
      event.preventDefault()
      pos.stop()
      pos.set(pos.get() + delta / pitch)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => goTo(snapPosition(pos.get())), DEPTH_RING_WHEEL_SNAP_MS)
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      stage.removeEventListener('wheel', onWheel)
      window.clearTimeout(timer)
    }
    // oxlint-disable-next-line react/exhaustive-deps -- goTo 读 ref 与最新 reduced
  }, [pitch, stillPosition, reduced, count])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.button !== 0) return
    pos.stop()
    drag.current = { x: event.clientX, pos: pos.get(), moved: false }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) < DRAG_SLOP_PX) return
    if (!state.moved) event.currentTarget.setPointerCapture(event.pointerId)
    state.moved = true
    pos.set(state.pos - dx / pitch)
  }
  const onPointerUp = () => {
    const state = drag.current
    drag.current = null
    if (state?.moved) goTo(snapPosition(pos.get()))
  }
  const select = (target: number) => {
    if (still || drag.current?.moved) return
    goTo(positionFor(target, pos.get(), count))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (still) return
    const base = snapPosition(pos.get())
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (step) {
      event.preventDefault()
      goTo(base + step)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      goTo(positionFor(event.key === 'Home' ? 0 : count - 1, base, count))
    }
  }

  const stageStyle: CSSProperties = {
    height: cardHeight,
    perspective,
  }
  return (
    <div
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      className={cn('k-depth-ring', className)}
      data-slot="depth-ring"
      data-front={front}
      onKeyDown={onKeyDown}
      role="region"
      tabIndex={0}
    >
      <div
        className="k-depth-ring-stage"
        onPointerCancel={onPointerUp}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={stageRef}
        style={stageStyle}
      >
        <div className="k-depth-ring-axis" style={{ transform: `translateZ(${-radius}px) rotateX(${-tilt}deg)` }}>
          {items.map((item, i) => (
            <RingCard
              active={i === front}
              count={count}
              facing={facing}
              height={cardHeight}
              index={i}
              key={i}
              maxBlur={maxBlur}
              maxDim={maxDim}
              onSelect={select}
              pos={pos}
              radius={radius}
              width={cardWidth}
            >
              {item}
            </RingCard>
          ))}
        </div>
      </div>
    </div>
  )
}
