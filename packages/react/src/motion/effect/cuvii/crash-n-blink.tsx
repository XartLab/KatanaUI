'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type CrashNBlinkEffectProps = {
  className?: string
  style?: CSSProperties
}

type CrashNBlinkRect = {
  x: number
  y: number
  width: number
  height: number
}

type CrashNBlinkFrame = {
  at: number
  rect: CrashNBlinkRect | null
  opacity: number
}

const crashNBlinkFrames: readonly CrashNBlinkFrame[] = [
  { at: 0, rect: null, opacity: 0 },
  { at: 330, rect: { x: 80, y: -32, width: 128, height: 128 }, opacity: 0.5 },
  { at: 400, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 1 },
  { at: 470, rect: null, opacity: 0 },
  { at: 530, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 1 },
  { at: 600, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 0.5 },
  { at: 670, rect: { x: 112, y: 0, width: 64, height: 64 }, opacity: 1 },
]

export function CrashNBlinkEffect({ className, style }: CrashNBlinkEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: CrashNBlinkFrame): void {
      if (frame.rect) {
        gsap.set(rect, { attr: frame.rect, display: 'block', opacity: frame.opacity })
      } else {
        gsap.set(rect, { display: 'none', opacity: frame.opacity })
      }
    }

    for (const timelineFrame of crashNBlinkFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(crashNBlinkFrames[0]!)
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
