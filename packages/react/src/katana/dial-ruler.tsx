// SPDX-License-Identifier: MIT
// 刻度尺拨盘共用的交互与渲染内核，供 ExposureSlider（双向）与 RulerSlider（单向）复用。
import { motion, useFollowValue, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ariaNumber } from '../lib/aria-number.ts'
import { cn } from '../lib/cn.ts'
import { focusRing } from '../lib/focus.ts'
import { carry } from '../lib/motion.ts'

export const NOTCH_WIDTH = 13
export const NOTCH_HEIGHT = 40
export const DIAL_SPRING = carry('snappy')

export const roundDial = (value: number) => Math.round(value * 1e9) / 1e9

function DialNotch({
  index,
  position,
  active,
  inactive,
  litMode,
  notchDataAttr,
  label,
}: {
  index: number
  position: MotionValue<number>
  active: string
  inactive: string
  litMode: 'active' | 'upto'
  notchDataAttr?: boolean
  label?: string
}) {
  const offset = useTransform(position, (latest) => index - (-latest - NOTCH_WIDTH / 2) / NOTCH_WIDTH)
  const distance = useTransform(offset, Math.abs)
  const opacity = useTransform(distance, [0, 1, 3], [1, 0.6, 0.3])
  const clip = useTransform(distance, [0, 1, 2], [0, 30, 50])
  const clipPath = useTransform(clip, (percent) => `inset(${percent}% 0px 0px)`)
  const background = useTransform(litMode === 'upto' ? offset : distance, (v) => (v < 0.5 ? active : inactive))
  return (
    <li
      className="absolute top-0 flex h-full items-center justify-center"
      style={{ left: index * NOTCH_WIDTH, width: NOTCH_WIDTH }}
    >
      <motion.div
        data-ruler-notch={notchDataAttr ? '' : undefined}
        className="rounded-sm"
        style={{ width: 3, height: NOTCH_HEIGHT, opacity, clipPath, backgroundColor: background }}
      />
      {label !== undefined && (
        <span
          data-slot="ruler-slider-mark"
          className="k-text-micro absolute top-full left-1/2 mt-(--space-1) -translate-x-1/2 whitespace-nowrap text-(color:--k-content-secondary-foreground) tabular-nums"
        >
          {label}
        </span>
      )}
    </li>
  )
}

export type DialRulerProps = {
  label: string
  min: number
  max: number
  step: number
  value?: number
  defaultValue: number
  onValueChange?: (value: number) => void
  format: (value: number) => string
  showIndicator: boolean
  className?: string
  slots: { root: string; value: string; ruler: string; arc?: string }
  rulerHeightClass: string
  ulHeightClass: string
  ariaOrientation?: 'horizontal'
  litMode: 'active' | 'upto'
  notchDataAttr?: boolean
  tapSlop?: number
  onTapIndex?: (index: number, offset: number) => number
  keyIndex: (key: string, shiftKey: boolean, index: number, count: number) => number | null
  activeColor: (current: number) => string
  inactiveColor: string
  arcRatio: (current: number) => number
  flipNegativeArc?: boolean
  markOf?: (index: number) => string | undefined
}

export function DialRuler({
  label,
  min,
  max,
  step,
  value,
  defaultValue,
  onValueChange,
  format,
  showIndicator,
  className,
  slots,
  rulerHeightClass,
  ulHeightClass,
  ariaOrientation,
  litMode,
  notchDataAttr,
  tapSlop,
  onTapIndex,
  keyIndex,
  activeColor,
  inactiveColor,
  arcRatio,
  flipNegativeArc,
  markOf,
}: DialRulerProps) {
  const count = Math.floor(roundDial((max - min) / step)) + 1
  const [own, setOwn] = useState(defaultValue)
  const current = value ?? own
  const indexOf = useCallback(
    (v: number) => Math.min(count - 1, Math.max(0, Math.round((v - min) / step))),
    [count, min, step],
  )
  const index = indexOf(current)
  const target = useMotionValue(-(index * NOTCH_WIDTH + NOTCH_WIDTH / 2))
  const position = useFollowValue(target, DIAL_SPRING)
  useEffect(() => {
    target.set(-(index * NOTCH_WIDTH + NOTCH_WIDTH / 2))
  }, [index, target])
  const commit = (nextIndex: number) => {
    const clamped = Math.min(count - 1, Math.max(0, nextIndex))
    const next = roundDial(min + clamped * step)
    target.set(-(clamped * NOTCH_WIDTH + NOTCH_WIDTH / 2))
    if (next !== current) {
      setOwn(next)
      onValueChange?.(next)
    }
  }
  const drag = useRef<{ x: number; index: number; moved: boolean } | null>(null)
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (tapSlop !== undefined && event.button !== 0) return
    drag.current = { x: event.clientX, index, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start) return
    const dx = event.clientX - start.x
    if (tapSlop !== undefined) {
      if (!start.moved && Math.abs(dx) < tapSlop) return
      start.moved = true
    }
    commit(Math.round(start.index - dx / NOTCH_WIDTH))
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    drag.current = null
    if (!onTapIndex || !start || start.moved) return
    const rect = event.currentTarget.getBoundingClientRect()
    commit(onTapIndex(index, event.clientX - (rect.left + rect.width / 2)))
  }
  const cancel = () => {
    drag.current = null
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = keyIndex(event.key, event.shiftKey, index, count)
    if (next === null) return
    event.preventDefault()
    commit(next)
  }
  const active = activeColor(current)
  const ratio = arcRatio(current)
  const absRatio = Math.abs(ratio)
  return (
    <div
      data-slot={slots.root}
      className={cn(
        'flex w-full max-w-[500px] flex-col items-center gap-(--space-6) text-(color:--k-content-primary-foreground)',
        className,
      )}
    >
      {showIndicator && (
        <div className="relative flex size-[75px] items-center justify-center">
          <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="var(--k-surface-raised-background)"
              stroke="var(--k-separable-bold-borderColor)"
              strokeWidth="3"
            />
            <circle
              data-slot={slots.arc}
              cx="50"
              cy="50"
              r="48"
              fill="none"
              pathLength={1}
              stroke={active}
              strokeWidth="3"
              strokeDasharray={`${absRatio} ${1 - absRatio}`}
              style={{
                transform: flipNegativeArc && current < 0 ? 'scaleX(-1) rotate(-90deg)' : 'rotate(-90deg)',
                transformBox: 'fill-box',
                transformOrigin: '50% 50%',
              }}
            />
          </svg>
          <span data-slot={slots.value} className="k-text-title absolute tabular-nums" style={{ color: active }}>
            {format(current)}
          </span>
        </div>
      )}
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={ariaNumber(min)}
        aria-valuemax={ariaNumber(max)}
        aria-valuenow={ariaNumber(current)}
        aria-valuetext={format(current)}
        aria-orientation={ariaOrientation}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={cancel}
        onKeyDown={onKeyDown}
        data-slot={slots.ruler}
        className={cn(
          'relative w-full cursor-grab touch-pan-y select-none active:cursor-grabbing',
          rulerHeightClass,
          focusRing,
        )}
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)',
        }}
      >
        <motion.ul className={cn('absolute top-0 left-1/2 m-0 list-none p-0', ulHeightClass)} style={{ x: position }}>
          {Array.from({ length: count }, (_, i) => (
            <DialNotch
              key={i}
              index={i}
              position={position}
              active={active}
              inactive={inactiveColor}
              litMode={litMode}
              notchDataAttr={notchDataAttr}
              label={markOf?.(i)}
            />
          ))}
        </motion.ul>
      </div>
    </div>
  )
}
