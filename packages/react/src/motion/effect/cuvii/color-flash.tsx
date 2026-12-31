'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type ColorFlashEffectProps = {
  className?: string
  style?: CSSProperties
}

const colorFlashPalette = ['#fd0038', '#00c6fe', '#00fe28', '#8300fd', '#fcfcfc'] as const

type ColorFlashFill = (typeof colorFlashPalette)[number]

type ColorFlashRect = {
  x: number
  y: number
  width: number
  height: number
}

type ColorFlashFrame = {
  at: number
  rect: ColorFlashRect | null
  fill: ColorFlashFill | null
  opacity: number
}

const colorFlashFrames: readonly ColorFlashFrame[] = [
  { at: 0, rect: null, fill: null, opacity: 0 },
  {
    at: 470,
    rect: { x: 108, y: 0, width: 72, height: 64 },
    fill: '#fd0038',
    opacity: 1,
  },
  {
    at: 530,
    rect: { x: 108, y: 0, width: 72, height: 64 },
    fill: '#00c6fe',
    opacity: 1,
  },
  {
    at: 600,
    rect: { x: 108, y: 0, width: 72, height: 64 },
    fill: '#00fe28',
    opacity: 1,
  },
  {
    at: 670,
    rect: { x: 112, y: 0, width: 64, height: 64 },
    fill: '#8300fd',
    opacity: 1,
  },
  {
    at: 730,
    rect: { x: 112, y: 0, width: 64, height: 64 },
    fill: '#fcfcfc',
    opacity: 1,
  },
]

export function ColorFlashEffect({ className, style }: ColorFlashEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: ColorFlashFrame): void {
      if (frame.rect && frame.fill) {
        gsap.set(rect, {
          attr: { ...frame.rect, fill: frame.fill },
          display: 'block',
          opacity: frame.opacity,
        })
      } else {
        gsap.set(rect, { display: 'none', opacity: frame.opacity })
      }
    }

    for (const timelineFrame of colorFlashFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(colorFlashFrames[0]!)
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
