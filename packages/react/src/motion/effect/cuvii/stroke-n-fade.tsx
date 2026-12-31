'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type StrokeNFadeEffectProps = {
  className?: string
  style?: CSSProperties
}

type StrokeNFadeDashKeyframe = {
  at: number
  start: number
  length: number
}

const strokeNFadeDashKeyframes: readonly StrokeNFadeDashKeyframe[] = [
  { at: 70, start: 64, length: 0 },
  { at: 100, start: 88, length: 33 },
  { at: 130, start: 107, length: 58 },
  { at: 170, start: 123, length: 79 },
  { at: 200, start: 136, length: 99 },
  { at: 230, start: 149, length: 115 },
  { at: 270, start: 160, length: 130 },
  { at: 300, start: 170, length: 144 },
  { at: 330, start: 180, length: 155 },
  { at: 370, start: 188, length: 167 },
  { at: 400, start: 195, length: 178 },
  { at: 430, start: 202, length: 187 },
  { at: 470, start: 209, length: 195 },
  { at: 500, start: 215, length: 203 },
  { at: 530, start: 220, length: 210 },
  { at: 570, start: 225, length: 217 },
  { at: 600, start: 229, length: 222 },
  { at: 630, start: 233, length: 228 },
  { at: 670, start: 237, length: 232 },
  { at: 700, start: 240, length: 237 },
  { at: 730, start: 243, length: 240 },
  { at: 770, start: 246, length: 243 },
  { at: 800, start: 248, length: 247 },
  { at: 830, start: 250, length: 249 },
  { at: 870, start: 252, length: 250 },
  { at: 900, start: 252, length: 250 },
]

const strokeNFadeSettledAt = 1070

export function StrokeNFadeEffect({ className, style }: StrokeNFadeEffectProps) {
  const fillRef = useRef<SVGRectElement>(null)
  const strokeRef = useRef<SVGPathElement>(null)

  useGSAP(() => {
    const fill = fillRef.current
    const stroke = strokeRef.current

    if (!fill || !stroke) {
      return
    }

    const firstDash = strokeNFadeDashKeyframes[0]!
    const settledAt = strokeNFadeSettledAt
    const timeline = gsap.timeline({ paused: true })

    timeline.set(fill, { opacity: 0 }, 0)
    timeline.set(
      stroke,
      {
        opacity: 1,
        strokeDasharray: `${firstDash.length} ${256 - firstDash.length}`,
        strokeDashoffset: -firstDash.start,
      },
      firstDash.at / 1000,
    )

    for (
      let keyframeIndex = 1;
      keyframeIndex < strokeNFadeDashKeyframes.length;
      keyframeIndex += 1
    ) {
      const previous = strokeNFadeDashKeyframes[keyframeIndex - 1]!
      const keyframe = strokeNFadeDashKeyframes[keyframeIndex]!

      timeline.to(
        stroke,
        {
          strokeDasharray: `${keyframe.length} ${256 - keyframe.length}`,
          strokeDashoffset: -keyframe.start,
          duration: (keyframe.at - previous.at) / 1000,
          ease: 'none',
        },
        previous.at / 1000,
      )
    }

    timeline.to(
      fill,
      {
        opacity: 1,
        duration: 0.67,
        ease: 'none',
      },
      0.4,
    )

    timeline.set(stroke, { opacity: 0 }, settledAt / 1000)

    function renderStart(): void {
      gsap.set(fill, { opacity: 0 })
      gsap.set(stroke, {
        opacity: 0,
        strokeDasharray: '0 256',
        strokeDashoffset: -firstDash.start,
      })
    }

    timeline.pause(0, true)
    renderStart()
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
        data-stroke-n-fade-fill=""
        fill="currentColor"
        height={64}
        ref={fillRef}
        width={64}
        x={112}
        y={0}
      />
      <path
        data-stroke-n-fade-stroke=""
        d="M112.5 .5H175.5V63.5H112.5Z"
        fill="none"
        pathLength={256}
        ref={strokeRef}
        stroke="currentColor"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeWidth={1}
      />
    </svg>
  )
}
