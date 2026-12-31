'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type BlippityOnEffectProps = {
  className?: string
  style?: CSSProperties
}

type BlippityOnState = 0 | 1 | 2 | 3 | 4
type BlippityOnTranslationStep = 0 | 1 | 2 | 3
type BlippityOnWhiteAlpha = 0 | 0.25 | 0.5 | 0.75 | 1

type BlippityOnFrame = {
  at: number
  sourceFrame: number
  visible: boolean
  translationStep: BlippityOnTranslationStep
  whiteAlpha: BlippityOnWhiteAlpha
  states: readonly BlippityOnState[]
}

const blippityOnPalette = ['#000000', '#404040', '#808080', '#c0c0c0', '#ffffff'] as const
const blippityOnSourceFrames = [
  14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34,
] as const
const blippityOnFrameTimes = [
  430, 470, 500, 530, 570, 600, 630, 670, 700, 730, 770, 800, 830, 870, 900, 930, 970, 1000, 1030,
  1070, 1100,
] as const
const blippityOnTranslationSteps = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3,
] satisfies readonly BlippityOnTranslationStep[]
const blippityOnWhiteAlphas = [
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.25, 0.5, 0.75, 1,
] satisfies readonly BlippityOnWhiteAlpha[]
const blippityOnStateMatrices = [
  [0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 2, 0, 0, 1, 0, 0],
  [1, 0, 0, 3, 0, 0, 2, 0, 0],
  [2, 1, 0, 4, 0, 0, 3, 0, 0],
  [3, 2, 0, 3, 0, 0, 4, 1, 0],
  [4, 3, 0, 2, 1, 0, 3, 2, 0],
  [3, 4, 0, 1, 2, 1, 2, 3, 0],
  [2, 3, 1, 0, 3, 2, 1, 4, 0],
  [1, 2, 2, 0, 4, 3, 0, 3, 1],
  [1, 3, 0, 3, 4, 1, 2, 2, 0],
  [0, 4, 1, 2, 3, 2, 1, 3, 0],
  [0, 3, 2, 1, 2, 3, 0, 4, 1],
  [2, 3, 1, 1, 4, 0, 3, 2, 0],
  [1, 4, 2, 0, 4, 0, 2, 3, 1],
  [0, 4, 3, 0, 4, 1, 1, 4, 2],
  [4, 4, 0, 4, 2, 1, 4, 3, 0],
  [4, 4, 1, 4, 3, 2, 4, 4, 0],
  [4, 4, 2, 4, 4, 3, 4, 4, 1],
  [4, 4, 3, 4, 4, 4, 4, 4, 2],
  [4, 4, 4, 4, 4, 4, 4, 4, 3],
  [4, 4, 4, 4, 4, 4, 4, 4, 4],
] as const
const blippityOnFrames: readonly BlippityOnFrame[] = [
  {
    at: 0,
    sourceFrame: 0,
    visible: false,
    translationStep: 0,
    whiteAlpha: 0,
    states: [0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  ...blippityOnSourceFrames.map((sourceFrame, frameIndex) => ({
    at: blippityOnFrameTimes[frameIndex]!,
    sourceFrame,
    visible: true,
    translationStep: blippityOnTranslationSteps[frameIndex]!,
    whiteAlpha: blippityOnWhiteAlphas[frameIndex]!,
    states: blippityOnStateMatrices[frameIndex]!,
  })),
]

const blippityOnCellSize = 64 / 3

function blippityOnGroupX(translationStep: BlippityOnTranslationStep): number {
  return 48 + translationStep * (64 / 3)
}

export function BlippityOnEffect({ className, style }: BlippityOnEffectProps) {
  const groupRef = useRef<SVGGElement>(null)
  const cellsRef = useRef<(SVGRectElement | null)[]>([])
  const overlayRef = useRef<SVGRectElement>(null)

  function collectCell(element: SVGRectElement | null, index: number): void {
    cellsRef.current[index] = element
  }

  useGSAP(() => {
    const group = groupRef.current
    const overlay = overlayRef.current

    if (!group || !overlay) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: BlippityOnFrame): void {
      gsap.set(group, {
        attr: { transform: `translate(${blippityOnGroupX(frame.translationStep)} 0)` },
        display: frame.visible ? 'block' : 'none',
      })

      for (let index = 0; index < 9; index++) {
        const cell = cellsRef.current[index]

        if (!cell) {
          continue
        }

        gsap.set(cell, { attr: { fill: blippityOnPalette[frame.states[index]!]! } })
      }

      gsap.set(overlay, { opacity: frame.whiteAlpha })
    }

    for (const timelineFrame of blippityOnFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(blippityOnFrames[0]!)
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
      <g
        data-blippity-on-group=""
        ref={groupRef}
        style={{ display: 'none' }}
        transform="translate(48 0)"
      >
        {Array.from({ length: 9 }, (_, cellIndex) => {
          const column = cellIndex % 3
          const row = Math.floor(cellIndex / 3)

          return (
            <rect
              data-blippity-on-cell={cellIndex}
              fill={blippityOnPalette[0]!}
              height={blippityOnCellSize}
              key={cellIndex}
              ref={(element) => collectCell(element, cellIndex)}
              width={blippityOnCellSize}
              x={column * blippityOnCellSize}
              y={row * blippityOnCellSize}
            />
          )
        })}

        <rect
          data-blippity-on-overlay=""
          fill="#ffffff"
          height={64}
          opacity={0}
          ref={overlayRef}
          width={64}
          x={0}
          y={0}
        />
      </g>
    </svg>
  )
}
