'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type SliceInEffectProps = {
  className?: string
  style?: CSSProperties
}

type SliceInPhaseKeyframe = {
  at: number
  magnitude: number
  opacity: number
}

const sliceInPhaseKeyframes: readonly SliceInPhaseKeyframe[] = [
  { at: 0, magnitude: 16, opacity: 0.5 },
  { at: 30, magnitude: 11, opacity: 0.5 },
  { at: 60, magnitude: 8, opacity: 0.2 },
  { at: 100, magnitude: 7, opacity: 0.2 },
  { at: 130, magnitude: 6, opacity: 1 },
  { at: 160, magnitude: 5, opacity: 1 },
  { at: 200, magnitude: 4, opacity: 0.7 },
  { at: 230, magnitude: 3, opacity: 0.7 },
  { at: 260, magnitude: 2, opacity: 1 },
  { at: 300, magnitude: 1, opacity: 1 },
  { at: 330, magnitude: 0, opacity: 1 },
]

const sliceInAppearances = [270, 370, 470, 570, 670, 770] as const
const sliceInDirectionSigns = [-1, 1, -1, 1, -1, 1] as const
const sliceInSettledAt = 1270

export function SliceInEffect({ className, style }: SliceInEffectProps) {
  const constructionRef = useRef<SVGGElement>(null)
  const finalRef = useRef<SVGRectElement>(null)
  const polygonRefs = useRef<(SVGPolygonElement | null)[]>([])

  useGSAP(() => {
    const construction = constructionRef.current
    const final = finalRef.current
    const polygons = polygonRefs.current

    if (!construction || !final) {
      return
    }

    const firstKeyframe = sliceInPhaseKeyframes[0]!
    const settledAt = sliceInSettledAt
    const timeline = gsap.timeline({ paused: true })

    polygons.forEach((polygon, sliceIndex) => {
      const appearance = sliceInAppearances[sliceIndex]!
      const directionSign = sliceInDirectionSigns[sliceIndex]!

      timeline.set(
        polygon,
        {
          display: '',
          x: directionSign * firstKeyframe.magnitude,
          y: -directionSign * firstKeyframe.magnitude,
          opacity: firstKeyframe.opacity,
        },
        appearance / 1000,
      )

      for (
        let keyframeIndex = 1;
        keyframeIndex < sliceInPhaseKeyframes.length;
        keyframeIndex += 1
      ) {
        const previous = sliceInPhaseKeyframes[keyframeIndex - 1]!
        const keyframe = sliceInPhaseKeyframes[keyframeIndex]!

        timeline.to(
          polygon,
          {
            x: directionSign * keyframe.magnitude,
            y: -directionSign * keyframe.magnitude,
            duration: (keyframe.at - previous.at) / 1000,
            ease: 'none',
          },
          (appearance + previous.at) / 1000,
        )
        timeline.set(polygon, { opacity: keyframe.opacity }, (appearance + keyframe.at) / 1000)
      }
    })

    timeline.set(construction, { display: 'none' }, settledAt / 1000)
    timeline.set(final, { display: '', opacity: 1 }, settledAt / 1000)

    function renderStart(): void {
      gsap.set(construction, { display: '' })
      gsap.set(final, { display: 'none', opacity: 0 })
      polygons.forEach((polygon, sliceIndex) => {
        const directionSign = sliceInDirectionSigns[sliceIndex]!

        gsap.set(polygon, {
          display: 'none',
          x: directionSign * firstKeyframe.magnitude,
          y: -directionSign * firstKeyframe.magnitude,
          opacity: 0,
        })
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
      overflow="hidden"
      shapeRendering="crispEdges"
      style={{ color: '#c9c9cb', display: 'block', ...style }}
      viewBox="0 0 288 64"
      width={288}
    >
      <g data-slice-in-construction="" ref={constructionRef} style={{ display: 'none' }}>
        <polygon
          data-slice-in-slice="0"
          fill="currentColor"
          opacity={0}
          points="112,0 129,0 112,17"
          ref={(node) => {
            polygonRefs.current[0] = node
          }}
        />
        <polygon
          data-slice-in-slice="1"
          fill="currentColor"
          opacity={0}
          points="129,0 152,0 112,40 112,17"
          ref={(node) => {
            polygonRefs.current[1] = node
          }}
        />
        <polygon
          data-slice-in-slice="2"
          fill="currentColor"
          opacity={0}
          points="152,0 175,0 112,63 112,40"
          ref={(node) => {
            polygonRefs.current[2] = node
          }}
        />
        <polygon
          data-slice-in-slice="3"
          fill="currentColor"
          opacity={0}
          points="175,0 176,0 176,22 134,64 112,64 112,63"
          ref={(node) => {
            polygonRefs.current[3] = node
          }}
        />
        <polygon
          data-slice-in-slice="4"
          fill="currentColor"
          opacity={0}
          points="176,22 176,45 157,64 134,64"
          ref={(node) => {
            polygonRefs.current[4] = node
          }}
        />
        <polygon
          data-slice-in-slice="5"
          fill="currentColor"
          opacity={0}
          points="176,45 176,64 157,64"
          ref={(node) => {
            polygonRefs.current[5] = node
          }}
        />
      </g>
      <rect
        data-slice-in-final=""
        fill="currentColor"
        height={64}
        ref={finalRef}
        style={{ display: 'none' }}
        width={64}
        x={112}
        y={0}
      />
    </svg>
  )
}
