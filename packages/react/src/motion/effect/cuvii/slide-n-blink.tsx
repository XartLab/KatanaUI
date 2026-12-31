'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type SlideNBlinkEffectProps = {
  className?: string
  style?: CSSProperties
}

type SlideNBlinkRect = {
  x: number
  y: number
  width: number
  height: number
}

type SlideNBlinkFrame = {
  at: number
  rect: SlideNBlinkRect | null
  opacity: number
}

const slideNBlinkFrames: readonly SlideNBlinkFrame[] = [
  { at: 0, rect: null, opacity: 0 },
  { at: 400, rect: { x: 112, y: 24, width: 64, height: 64 }, opacity: 0.5 },
  { at: 430, rect: { x: 112, y: 16, width: 64, height: 64 }, opacity: 0.5 },
  { at: 470, rect: null, opacity: 0 },
  { at: 530, rect: { x: 112, y: 8, width: 64, height: 64 }, opacity: 1 },
  { at: 570, rect: { x: 112, y: 7, width: 64, height: 64 }, opacity: 1 },
  { at: 600, rect: { x: 112, y: 6, width: 64, height: 64 }, opacity: 0.5 },
  { at: 630, rect: { x: 112, y: 4, width: 64, height: 64 }, opacity: 0.5 },
  { at: 670, rect: { x: 112, y: 3, width: 64, height: 64 }, opacity: 1 },
  { at: 700, rect: { x: 112, y: 3, width: 64, height: 64 }, opacity: 1 },
  { at: 730, rect: { x: 112, y: 2, width: 64, height: 64 }, opacity: 1 },
  { at: 770, rect: { x: 112, y: 1, width: 64, height: 64 }, opacity: 1 },
  { at: 830, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 1 },
]

export function SlideNBlinkEffect({ className, style }: SlideNBlinkEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: SlideNBlinkFrame): void {
      if (frame.rect) {
        gsap.set(rect, { attr: frame.rect, display: 'block', opacity: frame.opacity })
      } else {
        gsap.set(rect, { display: 'none', opacity: frame.opacity })
      }
    }

    for (const timelineFrame of slideNBlinkFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(slideNBlinkFrames[0]!)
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
      overflow="visible"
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
