'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type ScannerEffectProps = {
  className?: string
  style?: CSSProperties
}

type ScannerBandOpacity = 0 | 0.3 | 0.6 | 1

type ScannerFrame = {
  at: number
  opacities: readonly ScannerBandOpacity[]
}

const scannerFrames: readonly ScannerFrame[] = [
  { at: 0, opacities: [0, 0, 0, 0, 0, 0] },
  { at: 130, opacities: [0.3, 0, 0, 0, 0, 0] },
  { at: 230, opacities: [0.3, 0.3, 0, 0, 0, 0] },
  { at: 330, opacities: [0.6, 0.3, 0.3, 0, 0, 0] },
  { at: 430, opacities: [0.6, 0.6, 0.3, 0.3, 0, 0] },
  { at: 530, opacities: [1, 0.6, 0.6, 0.3, 0.3, 0] },
  { at: 630, opacities: [1, 1, 0.6, 0.6, 0.3, 0.3] },
  { at: 730, opacities: [1, 1, 1, 0.6, 0.6, 0.3] },
  { at: 830, opacities: [1, 1, 1, 1, 0.6, 0.6] },
  { at: 930, opacities: [1, 1, 1, 1, 1, 0.6] },
  { at: 1030, opacities: [1, 1, 1, 1, 1, 1] },
]

const scannerBandWidth = 64 / 6
const scannerBandX = [
  112, 122.66666666666667, 133.33333333333334, 144, 154.66666666666666, 165.33333333333334,
] as const

export function ScannerEffect({ className, style }: ScannerEffectProps) {
  const bandsRef = useRef<(SVGRectElement | null)[]>([])

  function collectBand(element: SVGRectElement | null, index: number): void {
    bandsRef.current[index] = element
  }

  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: ScannerFrame): void {
      for (let index = 0; index < 6; index++) {
        const band = bandsRef.current[index]

        if (!band) {
          continue
        }

        const opacity = frame.opacities[index]!

        gsap.set(band, { display: opacity === 0 ? 'none' : 'block', opacity })
      }
    }

    for (const timelineFrame of scannerFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(scannerFrames[0]!)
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
        {Array.from({ length: 6 }, (_, bandIndex) => (
          <rect
            data-scanner-band=""
            height={64}
            key={bandIndex}
            opacity={0}
            ref={(element) => collectBand(element, bandIndex)}
            style={{ display: 'none' }}
            width={scannerBandWidth}
            x={scannerBandX[bandIndex]}
            y={0}
          />
        ))}
      </g>
    </svg>
  )
}
