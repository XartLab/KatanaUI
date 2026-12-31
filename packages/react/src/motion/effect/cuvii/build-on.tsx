'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type BuildOnEffectProps = {
  className?: string
  style?: CSSProperties
}

type BuildOnCellOpacity = 0 | 0.5 | 1

type BuildOnSlicesFrame = {
  at: number
  state: 'slices'
  opacities: readonly BuildOnCellOpacity[]
}

type BuildOnSettledFrame = {
  at: number
  state: 'settled'
}

type BuildOnFrame = BuildOnSlicesFrame | BuildOnSettledFrame

const buildOnFrames: readonly BuildOnFrame[] = [
  { at: 0, state: 'slices', opacities: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { at: 530, state: 'slices', opacities: [0.5, 0, 0, 0, 0, 0, 0, 0, 0] },
  { at: 570, state: 'slices', opacities: [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0] },
  { at: 600, state: 'slices', opacities: [0, 0, 0, 0, 0, 0.5, 0.5, 0, 0] },
  { at: 630, state: 'slices', opacities: [0, 0.5, 0, 0, 0, 0, 0.5, 0, 0] },
  { at: 670, state: 'slices', opacities: [1, 0.5, 0, 0, 0, 0, 0, 0, 0.5] },
  { at: 700, state: 'slices', opacities: [1, 0, 0, 0.5, 0, 1, 0, 0, 0.5] },
  { at: 730, state: 'slices', opacities: [0.5, 0, 0.5, 0.5, 0, 1, 1, 0, 0] },
  { at: 770, state: 'slices', opacities: [0.5, 1, 0.5, 0, 0, 0.5, 1, 0.5, 0] },
  { at: 800, state: 'slices', opacities: [1, 1, 0, 0, 0.5, 0.5, 0.5, 0.5, 1] },
  { at: 830, state: 'slices', opacities: [1, 0.5, 0, 1, 0.5, 1, 0.5, 0, 1] },
  { at: 870, state: 'slices', opacities: [1, 0.5, 1, 1, 0, 1, 1, 0, 0.5] },
  { at: 900, state: 'slices', opacities: [1, 1, 1, 0.5, 0, 1, 1, 1, 0.5] },
  { at: 930, state: 'slices', opacities: [1, 1, 0.5, 0.5, 1, 1, 1, 1, 1] },
  { at: 970, state: 'slices', opacities: [1, 1, 0.5, 1, 1, 1, 1, 0.5, 1] },
  { at: 1000, state: 'slices', opacities: [1, 1, 1, 1, 0.5, 1, 1, 0.5, 1] },
  { at: 1030, state: 'slices', opacities: [1, 1, 1, 1, 0.5, 1, 1, 1, 1] },
  { at: 1070, state: 'settled' },
]

const buildOnCellSize = 64 / 3

export function BuildOnEffect({ className, style }: BuildOnEffectProps) {
  const cellsRef = useRef<(SVGRectElement | null)[]>([])
  const settledRef = useRef<SVGRectElement>(null)

  function collectCell(element: SVGRectElement | null, index: number): void {
    cellsRef.current[index] = element
  }

  useGSAP(() => {
    const settled = settledRef.current

    if (!settled) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: BuildOnFrame): void {
      for (let index = 0; index < 9; index++) {
        const cell = cellsRef.current[index]

        if (!cell) {
          continue
        }

        const opacity = frame.state === 'slices' ? frame.opacities[index]! : 0

        gsap.set(cell, { display: opacity === 0 ? 'none' : 'block', opacity })
      }

      const isSettled = frame.state === 'settled'

      gsap.set(settled, {
        display: isSettled ? 'block' : 'none',
        opacity: isSettled ? 1 : 0,
      })
    }

    for (const timelineFrame of buildOnFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(buildOnFrames[0]!)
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
      <g fill="currentColor">
        {Array.from({ length: 9 }, (_, cellIndex) => {
          const column = cellIndex % 3
          const row = Math.floor(cellIndex / 3)

          return (
            <rect
              data-build-on-cell=""
              height={buildOnCellSize}
              key={cellIndex}
              opacity={0}
              ref={(element) => collectCell(element, cellIndex)}
              style={{ display: 'none' }}
              width={buildOnCellSize}
              x={112 + column * buildOnCellSize}
              y={row * buildOnCellSize}
            />
          )
        })}
      </g>

      <rect
        data-build-on-settled=""
        fill="currentColor"
        height={64}
        opacity={0}
        ref={settledRef}
        style={{ display: 'none' }}
        width={64}
        x={112}
        y={0}
      />
    </svg>
  )
}
