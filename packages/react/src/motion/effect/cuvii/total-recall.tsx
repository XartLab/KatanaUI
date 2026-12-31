'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type TotalRecallEffectProps = {
  className?: string
  style?: CSSProperties
}

type TotalRecallPhaseKeyframe = {
  at: number
  opacity: number
  leftX: number
  leftWidth: number
  rightX: number
  rightWidth: number
}

const totalRecallPhaseKeyframes: readonly TotalRecallPhaseKeyframe[] = [
  {
    at: 0,
    opacity: 0.25,
    leftX: 25,
    leftWidth: 70,
    rightX: 193,
    rightWidth: 70,
  },
  {
    at: 40,
    opacity: 0.5,
    leftX: 26,
    leftWidth: 70,
    rightX: 192,
    rightWidth: 70,
  },
  {
    at: 70,
    opacity: 0.75,
    leftX: 29,
    leftWidth: 68,
    rightX: 191,
    rightWidth: 68,
  },
  {
    at: 100,
    opacity: 1,
    leftX: 34,
    leftWidth: 66,
    rightX: 188,
    rightWidth: 66,
  },
  {
    at: 140,
    opacity: 1,
    leftX: 68,
    leftWidth: 51,
    rightX: 169,
    rightWidth: 51,
  },
  {
    at: 170,
    opacity: 1,
    leftX: 102,
    leftWidth: 36,
    rightX: 150,
    rightWidth: 36,
  },
  {
    at: 200,
    opacity: 1,
    leftX: 108,
    leftWidth: 33,
    rightX: 147,
    rightWidth: 33,
  },
  {
    at: 240,
    opacity: 1,
    leftX: 111,
    leftWidth: 33,
    rightX: 144,
    rightWidth: 33,
  },
  {
    at: 270,
    opacity: 1,
    leftX: 112,
    leftWidth: 32,
    rightX: 144,
    rightWidth: 32,
  },
]

const totalRecallRowStarts = [230, 330, 430, 530, 630, 730] as const
const totalRecallSettledAt = 1030
const TOTAL_RECALL_ROWS = 6
const TOTAL_RECALL_ROW_H = 64 / TOTAL_RECALL_ROWS

function TotalRecallConstruction({
  constructionRef,
  leftHalfRefs,
  rightHalfRefs,
}: {
  constructionRef: React.RefObject<SVGGElement | null>
  leftHalfRefs: React.MutableRefObject<(SVGRectElement | null)[]>
  rightHalfRefs: React.MutableRefObject<(SVGRectElement | null)[]>
}) {
  return (
    <g
      data-total-recall-construction=""
      fill="currentColor"
      ref={constructionRef}
      style={{ display: 'none' }}
    >
      {Array.from({ length: TOTAL_RECALL_ROWS }, (_, rowIndex) => (
        <g data-total-recall-row={rowIndex} key={rowIndex}>
          <rect
            data-total-recall-half="left"
            height={TOTAL_RECALL_ROW_H}
            opacity={0}
            ref={(node) => {
              leftHalfRefs.current[rowIndex] = node
            }}
            width={70}
            x={25}
            y={rowIndex * TOTAL_RECALL_ROW_H}
          />
          <rect
            data-total-recall-half="right"
            height={TOTAL_RECALL_ROW_H}
            opacity={0}
            ref={(node) => {
              rightHalfRefs.current[rowIndex] = node
            }}
            width={70}
            x={193}
            y={rowIndex * TOTAL_RECALL_ROW_H}
          />
        </g>
      ))}
    </g>
  )
}

export function TotalRecallEffect({ className, style }: TotalRecallEffectProps) {
  const constructionRef = useRef<SVGGElement>(null)
  const solidRef = useRef<SVGRectElement>(null)
  const leftHalfRefs = useRef<(SVGRectElement | null)[]>([])
  const rightHalfRefs = useRef<(SVGRectElement | null)[]>([])

  useGSAP(() => {
    const construction = constructionRef.current
    const solid = solidRef.current
    const leftHalves = leftHalfRefs.current
    const rightHalves = rightHalfRefs.current

    if (!construction || !solid) {
      return
    }
    const firstKeyframe = totalRecallPhaseKeyframes[0]!
    const settledAt = totalRecallSettledAt
    const timeline = gsap.timeline({ paused: true })

    totalRecallRowStarts.forEach((rowStart, staggerIndex) => {
      const rowIndex = totalRecallRowStarts.length - 1 - staggerIndex
      const left = leftHalves[rowIndex]!
      const right = rightHalves[rowIndex]!

      timeline.set(
        left,
        {
          attr: { x: firstKeyframe.leftX, width: firstKeyframe.leftWidth },
          opacity: firstKeyframe.opacity,
        },
        rowStart / 1000,
      )
      timeline.set(
        right,
        {
          attr: { x: firstKeyframe.rightX, width: firstKeyframe.rightWidth },
          opacity: firstKeyframe.opacity,
        },
        rowStart / 1000,
      )

      for (
        let keyframeIndex = 1;
        keyframeIndex < totalRecallPhaseKeyframes.length;
        keyframeIndex += 1
      ) {
        const previous = totalRecallPhaseKeyframes[keyframeIndex - 1]!
        const keyframe = totalRecallPhaseKeyframes[keyframeIndex]!
        const duration = (keyframe.at - previous.at) / 1000
        const position = (rowStart + previous.at) / 1000

        timeline.to(
          left,
          {
            attr: { x: keyframe.leftX, width: keyframe.leftWidth },
            opacity: keyframe.opacity,
            duration,
            ease: 'none',
          },
          position,
        )
        timeline.to(
          right,
          {
            attr: { x: keyframe.rightX, width: keyframe.rightWidth },
            opacity: keyframe.opacity,
            duration,
            ease: 'none',
          },
          position,
        )
      }
    })

    timeline.set(construction, { display: 'none' }, settledAt / 1000)
    timeline.set(solid, { display: '', opacity: 1 }, settledAt / 1000)

    function renderStart(): void {
      gsap.set(construction, { display: '' })
      gsap.set(solid, { display: 'none', opacity: 0 })

      leftHalves.forEach((left, rowIndex) => {
        const right = rightHalves[rowIndex]!

        gsap.set(left, {
          attr: { x: firstKeyframe.leftX, width: firstKeyframe.leftWidth },
          opacity: 0,
        })
        gsap.set(right, {
          attr: { x: firstKeyframe.rightX, width: firstKeyframe.rightWidth },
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
      shapeRendering="crispEdges"
      style={{ color: '#c9c9cb', display: 'block', ...style }}
      viewBox="0 0 288 64"
      width={288}
    >
      <TotalRecallConstruction
        constructionRef={constructionRef}
        leftHalfRefs={leftHalfRefs}
        rightHalfRefs={rightHalfRefs}
      />
      <rect
        data-total-recall-solid=""
        fill="currentColor"
        height={64}
        ref={solidRef}
        style={{ display: 'none' }}
        width={64}
        x={112}
        y={0}
      />
    </svg>
  )
}
