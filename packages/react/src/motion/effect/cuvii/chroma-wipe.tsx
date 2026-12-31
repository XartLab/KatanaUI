'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type ChromaWipeEffectProps = {
  className?: string
  style?: CSSProperties
}

type ChromaWipeFrame = {
  at: number
  sourceFrame: number
  states: readonly number[]
}

const chromaWipePalette = [
  '#400000',
  '#800000',
  '#c04000',
  '#ff9000',
  '#ffc000',
  '#fff000',
  '#c0ff00',
  '#80ff00',
  '#40ff80',
  '#00f0ff',
  '#4080ff',
  '#8000ff',
  '#c000f0',
  '#ff00d0',
  '#ff80f0',
  'currentColor',
] as const
const chromaWipeAppearanceFrames = [19, 22, 24, 17, 20, 23, 16, 18, 21] as const
const chromaWipeSourceFrames = [
  16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
] as const
const chromaWipeFrameTimes = [
  500, 530, 570, 600, 630, 670, 700, 730, 770, 800, 830, 870, 900, 930, 970, 1000, 1030, 1070, 1100,
  1130, 1170, 1200, 1230, 1270,
] as const
const chromaWipeFrames: readonly ChromaWipeFrame[] = [
  { at: 0, sourceFrame: 0, states: [-1, -1, -1, -1, -1, -1, -1, -1, -1] },
  ...chromaWipeSourceFrames.map((sourceFrame, frameIndex) => ({
    at: chromaWipeFrameTimes[frameIndex]!,
    sourceFrame,
    states: chromaWipeAppearanceFrames.map((appearanceFrame) =>
      sourceFrame < appearanceFrame ? -1 : Math.min(sourceFrame - appearanceFrame, 15),
    ),
  })),
]

const chromaWipeCellSize = 64 / 3

export function ChromaWipeEffect({ className, style }: ChromaWipeEffectProps) {
  const cellsRef = useRef<(SVGRectElement | null)[]>([])

  function collectCell(element: SVGRectElement | null, index: number): void {
    cellsRef.current[index] = element
  }

  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: ChromaWipeFrame): void {
      for (let index = 0; index < 9; index++) {
        const cell = cellsRef.current[index]

        if (!cell) {
          continue
        }

        const state = frame.states[index]!

        if (state < 0) {
          gsap.set(cell, { display: 'none' })
        } else {
          gsap.set(cell, { attr: { fill: chromaWipePalette[state]! }, display: 'block' })
        }
      }
    }

    for (const timelineFrame of chromaWipeFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(chromaWipeFrames[0]!)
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
      {Array.from({ length: 9 }, (_, cellIndex) => {
        const column = cellIndex % 3
        const row = Math.floor(cellIndex / 3)

        return (
          <rect
            data-chroma-wipe-cell={cellIndex}
            fill={chromaWipePalette[0]}
            height={chromaWipeCellSize}
            key={cellIndex}
            ref={(element) => collectCell(element, cellIndex)}
            style={{ display: 'none' }}
            width={chromaWipeCellSize}
            x={112 + column * chromaWipeCellSize}
            y={row * chromaWipeCellSize}
          />
        )
      })}
    </svg>
  )
}
