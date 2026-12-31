'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type StrokeNFillEffectProps = {
  className?: string
  style?: CSSProperties
}

type StrokeNFillFrame = {
  at: number
  fillOpacity: number
  strokeOpacity: number
}

const strokeNFillFrames: readonly StrokeNFillFrame[] = [
  { at: 0, fillOpacity: 0, strokeOpacity: 0 },
  { at: 200, fillOpacity: 0, strokeOpacity: 0.5 },
  { at: 270, fillOpacity: 0, strokeOpacity: 0 },
  { at: 330, fillOpacity: 0, strokeOpacity: 1 },
  { at: 400, fillOpacity: 0, strokeOpacity: 0.5 },
  { at: 470, fillOpacity: 0, strokeOpacity: 1 },
  { at: 530, fillOpacity: 0.5, strokeOpacity: 1 },
  { at: 600, fillOpacity: 0, strokeOpacity: 1 },
  { at: 670, fillOpacity: 1, strokeOpacity: 1 },
  { at: 730, fillOpacity: 0.5, strokeOpacity: 1 },
  { at: 800, fillOpacity: 1, strokeOpacity: 1 },
]

export function StrokeNFillEffect({ className, style }: StrokeNFillEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: StrokeNFillFrame): void {
      gsap.set(rect, { fillOpacity: frame.fillOpacity, strokeOpacity: frame.strokeOpacity })
    }

    for (const timelineFrame of strokeNFillFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(strokeNFillFrames[0]!)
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
      overflow="hidden"
      shapeRendering="crispEdges"
      style={{ color: '#c9c9cb', display: 'block', ...style }}
      viewBox="0 0 288 64"
      width={288}
    >
      <rect
        fill="currentColor"
        fillOpacity={0}
        height={64}
        ref={rectRef}
        stroke="currentColor"
        strokeOpacity={0}
        strokeWidth={2}
        width={64}
        x={112}
        y={0}
      />
    </svg>
  )
}
