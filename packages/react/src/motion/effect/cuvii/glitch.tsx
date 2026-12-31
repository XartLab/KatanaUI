'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type GlitchEffectProps = {
  className?: string
  style?: CSSProperties
}

type GlitchRect = {
  x: number
  y: number
  width: number
  height: number
}

type GlitchFrame = {
  at: number
  rects: readonly GlitchRect[]
}

const glitchFrames: readonly GlitchFrame[] = [
  { at: 0, rects: [] },
  {
    at: 70,
    rects: [
      { x: 24, y: 23, width: 125, height: 9 },
      { x: 62, y: 32, width: 87, height: 4 },
      { x: 2, y: 36, width: 158, height: 9 },
      { x: 90, y: 45, width: 46, height: 10 },
    ],
  },
  {
    at: 130,
    rects: [
      { x: 83, y: 0, width: 64, height: 12 },
      { x: 72, y: 12, width: 64, height: 13 },
      { x: 99, y: 25, width: 64, height: 39 },
    ],
  },
  {
    at: 200,
    rects: [
      { x: 105, y: 0, width: 64, height: 25 },
      { x: 110, y: 25, width: 64, height: 39 },
    ],
  },
  { at: 270, rects: [{ x: 112, y: 0, width: 64, height: 64 }] },
  {
    at: 930,
    rects: [
      { x: 114, y: 0, width: 64, height: 13 },
      { x: 108, y: 13, width: 64, height: 29 },
      { x: 111, y: 42, width: 64, height: 22 },
    ],
  },
  {
    at: 1000,
    rects: [
      { x: 114, y: 0, width: 65, height: 26 },
      { x: 122, y: 26, width: 57, height: 8 },
      { x: 122, y: 34, width: 61, height: 1 },
      { x: 122, y: 35, width: 62, height: 8 },
      { x: 109, y: 43, width: 75, height: 4 },
      { x: 109, y: 47, width: 65, height: 11 },
      { x: 109, y: 58, width: 71, height: 1 },
      { x: 115, y: 59, width: 65, height: 5 },
    ],
  },
  { at: 1130, rects: [{ x: 112, y: 0, width: 64, height: 64 }] },
]

const glitchSlotCount = 8

export function GlitchEffect({ className, style }: GlitchEffectProps) {
  const blocksRef = useRef<(SVGRectElement | null)[]>([])

  function collectBlock(element: SVGRectElement | null, index: number): void {
    blocksRef.current[index] = element
  }

  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: GlitchFrame): void {
      for (let index = 0; index < glitchSlotCount; index++) {
        const block = blocksRef.current[index]
        const rect = frame.rects[index]

        if (!block) {
          continue
        }

        if (rect) {
          gsap.set(block, { attr: rect, display: 'block' })
        } else {
          gsap.set(block, { display: 'none' })
        }
      }
    }

    for (const timelineFrame of glitchFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(glitchFrames[0]!)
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
      {Array.from({ length: glitchSlotCount }, (_, index) => (
        <rect
          fill="currentColor"
          height={0}
          key={index}
          ref={(element) => collectBlock(element, index)}
          style={{ display: 'none' }}
          width={0}
          x={0}
          y={0}
        />
      ))}
    </svg>
  )
}
