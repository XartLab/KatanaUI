'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type VoltronEffectProps = {
  className?: string
  style?: CSSProperties
}

type VoltronOpacity = 0.2 | 0.5 | 0.8 | 1

type VoltronOpacityKeyframe = {
  at: number
  opacity: VoltronOpacity
}

type VoltronCompressionKeyframe = {
  at: number
  offset: number
}

const voltronAppearances = [330, 400, 470, 530, 600, 670, 730, 800, 870] as const
const voltronOpacityKeyframes: readonly VoltronOpacityKeyframe[] = [
  { at: 0, opacity: 0.5 },
  { at: 70, opacity: 0.2 },
  { at: 140, opacity: 1 },
  { at: 200, opacity: 0.8 },
  { at: 270, opacity: 1 },
]
const voltronCompressionKeyframes: readonly VoltronCompressionKeyframe[] = [
  { at: 930, offset: 0 },
  { at: 970, offset: 1 },
  { at: 1000, offset: 2 },
  { at: 1030, offset: 6 },
]
const voltronMergeAt = 1070
const voltronFinalAt = 1230
const voltronSettledAt = 1270

const voltronInitialXs = [98, 132, 166] as const
const voltronInitialYs = [-14, 20, 54] as const

function VoltronConstruction({
  constructionRef,
  cellRefs,
}: {
  constructionRef: React.RefObject<SVGGElement | null>
  cellRefs: React.MutableRefObject<(SVGRectElement | null)[]>
}) {
  return (
    <g data-voltron-construction="" fill="currentColor" ref={constructionRef}>
      {voltronInitialYs.map((y, row) =>
        voltronInitialXs.map((x, column) => {
          const cellIndex = row * 3 + column

          return (
            <rect
              data-voltron-cell={cellIndex}
              height={24}
              key={cellIndex}
              opacity={0}
              ref={(node) => {
                cellRefs.current[cellIndex] = node
              }}
              width={24}
              x={x}
              y={y}
            />
          )
        }),
      )}
    </g>
  )
}

export function VoltronEffect({ className, style }: VoltronEffectProps) {
  const constructionRef = useRef<SVGGElement>(null)
  const finalRef = useRef<SVGRectElement>(null)
  const cellRefs = useRef<(SVGRectElement | null)[]>([])

  useGSAP(() => {
    const construction = constructionRef.current
    const final = finalRef.current
    const cells = cellRefs.current

    if (!construction || !final) {
      return
    }

    const firstOpacity = voltronOpacityKeyframes[0]!
    const settledAt = voltronSettledAt
    const timeline = gsap.timeline({ paused: true })

    cells.forEach((cell, cellIndex) => {
      const appearance = voltronAppearances[cellIndex]!

      timeline.set(
        cell,
        {
          display: '',
          opacity: firstOpacity.opacity,
        },
        appearance / 1000,
      )

      for (
        let keyframeIndex = 1;
        keyframeIndex < voltronOpacityKeyframes.length;
        keyframeIndex += 1
      ) {
        const keyframe = voltronOpacityKeyframes[keyframeIndex]!

        timeline.set(cell, { opacity: keyframe.opacity }, (appearance + keyframe.at) / 1000)
      }
    })

    for (
      let keyframeIndex = 1;
      keyframeIndex < voltronCompressionKeyframes.length;
      keyframeIndex += 1
    ) {
      const previous = voltronCompressionKeyframes[keyframeIndex - 1]!
      const keyframe = voltronCompressionKeyframes[keyframeIndex]!

      cells.forEach((cell, cellIndex) => {
        const column = cellIndex % 3
        const row = Math.floor(cellIndex / 3)
        const horizontalDirection = column === 0 ? 1 : column === 2 ? -1 : 0
        const verticalDirection = row === 0 ? 1 : row === 2 ? -1 : 0

        timeline.to(
          cell,
          {
            attr: {
              x: voltronInitialXs[column]! + horizontalDirection * keyframe.offset,
              y: voltronInitialYs[row]! + verticalDirection * keyframe.offset,
            },
            duration: (keyframe.at - previous.at) / 1000,
            ease: 'none',
          },
          previous.at / 1000,
        )
      })
    }

    timeline.set(construction, { display: 'none' }, voltronMergeAt / 1000)
    timeline.set(
      final,
      {
        attr: { x: 109, y: -3, width: 70, height: 70 },
        display: '',
        opacity: 1,
      },
      voltronMergeAt / 1000,
    )
    timeline.to(
      final,
      {
        attr: { x: 112, y: 0, width: 64, height: 64 },
        duration: (voltronFinalAt - voltronMergeAt) / 1000,
        ease: 'power2.out',
      },
      voltronMergeAt / 1000,
    )
    timeline.set(
      final,
      {
        attr: { x: 112, y: 0, width: 64, height: 64 },
        display: '',
        opacity: 1,
      },
      settledAt / 1000,
    )

    function renderStart(): void {
      gsap.set(construction, { display: '' })
      gsap.set(final, {
        attr: { x: 112, y: 0, width: 64, height: 64 },
        display: 'none',
        opacity: 0,
      })

      cells.forEach((cell, cellIndex) => {
        const column = cellIndex % 3
        const row = Math.floor(cellIndex / 3)

        gsap.set(cell, {
          attr: {
            x: voltronInitialXs[column]!,
            y: voltronInitialYs[row]!,
            width: 24,
            height: 24,
          },
          display: 'none',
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
      overflow="visible"
      shapeRendering="crispEdges"
      style={{ color: '#c9c9cb', display: 'block', ...style }}
      viewBox="0 0 288 64"
      width={288}
    >
      <VoltronConstruction cellRefs={cellRefs} constructionRef={constructionRef} />
      <rect
        data-voltron-final=""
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
