'use client'

// Requires: react, gsap, @gsap/react

import { useGSAP } from '@gsap/react'
import { useId, useRef, type CSSProperties } from 'react'
import { gsap } from 'gsap'

gsap.registerPlugin(useGSAP)

export type ShuffleEffectProps = {
  className?: string
  style?: CSSProperties
}

type ShuffleCard = 'empty' | 'cross' | 'warning' | 'stripes' | 'solid'

type ShuffleFrame = {
  at: number
  card: ShuffleCard
}

const shuffleFrames: readonly ShuffleFrame[] = [
  { at: 0, card: 'empty' },
  { at: 270, card: 'cross' },
  { at: 400, card: 'warning' },
  { at: 530, card: 'stripes' },
  { at: 670, card: 'solid' },
]

export function ShuffleEffect({ className, style }: ShuffleEffectProps) {
  const clipId = `shuffle-stripes-clip-${useId()}`
  const crossRef = useRef<SVGGElement>(null)
  const warningRef = useRef<SVGGElement>(null)
  const stripesRef = useRef<SVGGElement>(null)
  const solidRef = useRef<SVGGElement>(null)

  useGSAP(() => {
    const groupRefs = [crossRef.current, warningRef.current, stripesRef.current, solidRef.current]

    if (groupRefs.some((group) => group === null)) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    function applyFrame(frame: ShuffleFrame): void {
      gsap.set(crossRef.current, { display: frame.card === 'cross' ? 'block' : 'none' })
      gsap.set(warningRef.current, { display: frame.card === 'warning' ? 'block' : 'none' })
      gsap.set(stripesRef.current, { display: frame.card === 'stripes' ? 'block' : 'none' })
      gsap.set(solidRef.current, { display: frame.card === 'solid' ? 'block' : 'none' })
    }

    for (const timelineFrame of shuffleFrames) {
      timeline.call(applyFrame, [timelineFrame], timelineFrame.at / 1000)
    }

    applyFrame(shuffleFrames[0]!)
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
      <defs>
        <clipPath id={clipId}>
          <rect height={64} width={64} x={112} y={0} />
        </clipPath>
      </defs>

      <g data-shuffle-card="cross" ref={crossRef} style={{ display: 'none' }}>
        <rect
          fill="none"
          height={80}
          stroke="currentColor"
          strokeWidth={2}
          width={80}
          x={104}
          y={-8}
        />
        <line
          shapeRendering="geometricPrecision"
          stroke="currentColor"
          strokeWidth={2}
          x1={104}
          x2={184}
          y1={-8}
          y2={72}
        />
        <line
          shapeRendering="geometricPrecision"
          stroke="currentColor"
          strokeWidth={2}
          x1={184}
          x2={104}
          y1={-8}
          y2={72}
        />
      </g>

      <g data-shuffle-card="warning" ref={warningRef} style={{ display: 'none' }}>
        <rect fill="currentColor" height={64} width={64} x={112} y={0} />
        <rect fill="#000" height={29} width={8} x={140} y={12} />
        <rect fill="#000" height={6} width={8} x={140} y={48} />
      </g>

      <g
        clipPath={`url(#${clipId})`}
        data-shuffle-card="stripes"
        fill="none"
        shapeRendering="geometricPrecision"
        stroke="currentColor"
        strokeLinecap="butt"
        strokeWidth={2}
        ref={stripesRef}
        style={{ display: 'none' }}
      >
        <line x1={117} x2={112} y1={0} y2={5} />
        <line x1={130} x2={112} y1={0} y2={18} />
        <line x1={143} x2={112} y1={0} y2={31} />
        <line x1={156} x2={112} y1={0} y2={44} />
        <line x1={169} x2={112} y1={0} y2={57} />
        <line x1={176} x2={118} y1={6} y2={64} />
        <line x1={176} x2={131} y1={19} y2={64} />
        <line x1={176} x2={144} y1={32} y2={64} />
        <line x1={176} x2={157} y1={45} y2={64} />
        <line x1={176} x2={170} y1={58} y2={64} />
      </g>

      <g data-shuffle-card="solid" ref={solidRef} style={{ display: 'none' }}>
        <rect fill="currentColor" height={64} width={64} x={112} y={0} />
      </g>
    </svg>
  )
}
