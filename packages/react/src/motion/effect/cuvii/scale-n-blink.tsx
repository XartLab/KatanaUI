'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type ScaleNBlinkEffectProps = {
  className?: string
  style?: CSSProperties
}

type ScaleNBlinkScaleKeyframe = {
  at: number
  scale: number
}

type ScaleNBlinkOpacityKeyframe = {
  at: number
  opacity: number
}

const scaleNBlinkScaleKeyframes: readonly ScaleNBlinkScaleKeyframe[] = [
  { at: 0, scale: 0 },
  { at: 30, scale: 0.0625 },
  { at: 70, scale: 0.125 },
  { at: 100, scale: 0.25 },
  { at: 130, scale: 0.5 },
  { at: 170, scale: 0.65625 },
  { at: 200, scale: 0.75 },
  { at: 230, scale: 0.8125 },
  { at: 270, scale: 0.875 },
  { at: 300, scale: 0.9375 },
  { at: 330, scale: 0.96875 },
  { at: 370, scale: 1 },
]

const scaleNBlinkOpacityKeyframes: readonly ScaleNBlinkOpacityKeyframe[] = [
  { at: 0, opacity: 0 },
  { at: 30, opacity: 0.1 },
  { at: 70, opacity: 0.5 },
  { at: 130, opacity: 0.2 },
  { at: 270, opacity: 1 },
  { at: 400, opacity: 0.6 },
  { at: 530, opacity: 1 },
]

export function ScaleNBlinkEffect({ className, style }: ScaleNBlinkEffectProps) {
  const rectRef = useRef<SVGRectElement>(null)

  useGSAP(() => {
    const rect = rectRef.current

    if (!rect) {
      return
    }

    const firstScale = scaleNBlinkScaleKeyframes[0]!
    const firstOpacity = scaleNBlinkOpacityKeyframes[0]!
    const timeline = gsap.timeline({ paused: true })

    timeline.set(
      rect,
      {
        transformBox: 'fill-box',
        transformOrigin: '50% 50%',
        scale: firstScale.scale,
        opacity: firstOpacity.opacity,
      },
      0,
    )

    for (
      let keyframeIndex = 1;
      keyframeIndex < scaleNBlinkScaleKeyframes.length;
      keyframeIndex += 1
    ) {
      const previous = scaleNBlinkScaleKeyframes[keyframeIndex - 1]!
      const keyframe = scaleNBlinkScaleKeyframes[keyframeIndex]!

      timeline.to(
        rect,
        {
          scale: keyframe.scale,
          duration: (keyframe.at - previous.at) / 1000,
          ease: 'none',
        },
        previous.at / 1000,
      )
    }

    scaleNBlinkOpacityKeyframes.forEach((keyframe) => {
      timeline.set(rect, { opacity: keyframe.opacity }, keyframe.at / 1000)
    })

    function renderStart(): void {
      gsap.set(rect, {
        transformBox: 'fill-box',
        transformOrigin: '50% 50%',
        scale: firstScale.scale,
        opacity: firstOpacity.opacity,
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
      <rect fill="currentColor" height={64} ref={rectRef} width={64} x={112} y={0} />
    </svg>
  )
}
