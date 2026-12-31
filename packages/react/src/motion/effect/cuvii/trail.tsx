'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type TrailEffectProps = {
  className?: string
  style?: CSSProperties
}

type TrailRect = {
  x: number
  y: number
  width: number
  height: number
}

type TrailFrame = {
  at: number
  rect: TrailRect | null
  opacity: number
}

const trailFrames: readonly TrailFrame[] = [
  { at: 0, rect: null, opacity: 0 },
  {
    at: 170,
    rect: { x: -18, y: 0, width: 158, height: 64 },
    opacity: 48 / 255,
  },
  {
    at: 200,
    rect: { x: -18, y: 0, width: 178, height: 64 },
    opacity: 48 / 255,
  },
  {
    at: 230,
    rect: { x: -18, y: 0, width: 185, height: 64 },
    opacity: 83 / 255,
  },
  {
    at: 270,
    rect: { x: -18, y: 0, width: 188, height: 64 },
    opacity: 117 / 255,
  },
  {
    at: 300,
    rect: { x: 38, y: 0, width: 134, height: 64 },
    opacity: 151 / 255,
  },
  { at: 330, rect: { x: 98, y: 0, width: 76, height: 64 }, opacity: 185 / 255 },
  {
    at: 370,
    rect: { x: 107, y: 0, width: 67, height: 64 },
    opacity: 218 / 255,
  },
  { at: 400, rect: { x: 109, y: 0, width: 66, height: 64 }, opacity: 1 },
  { at: 430, rect: { x: 109, y: 0, width: 67, height: 64 }, opacity: 1 },
  { at: 470, rect: { x: 110, y: 0, width: 67, height: 64 }, opacity: 1 },
  { at: 500, rect: { x: 110, y: 0, width: 67, height: 64 }, opacity: 1 },
  { at: 530, rect: { x: 111, y: 0, width: 66, height: 64 }, opacity: 1 },
  { at: 570, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 1 },
]

export function TrailEffect({ className, style }: TrailEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: TrailFrame): void {
      if (frame.rect) {
        gsap.set(rect, { attr: frame.rect, display: 'block', opacity: frame.opacity })
      } else {
        gsap.set(rect, { display: 'none', opacity: frame.opacity })
      }
    }

    for (const timelineFrame of trailFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(trailFrames[0]!)
    timeline.restart(true, false)

    return () => {
      timeline.kill()
    }
  })

  return (
    <svg
      aria-hidden="true"
      className={className}
      height={64}
      shapeRendering="crispEdges"
      style={{ color: '#c9c9cb', display: 'block', ...style }}
      viewBox="0 0 288 64"
      width={288}
    >
      <rect
        fill="currentColor"
        height={0}
        opacity={0}
        ref={rectRef}
        style={{ display: 'none' }}
        width={0}
        x={0}
        y={0}
      />
    </svg>
  )
}
