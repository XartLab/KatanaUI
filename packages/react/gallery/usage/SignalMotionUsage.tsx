// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SignalMotion, type SignalMotionProps } from '../../src/index'

const variants = [
  'blinky',
  'glitch',
  'trail',
  'stroke-n-fill',
  'shuffle',
  'crash-n-blink',
  'slide-n-blink',
  'color-flash',
  'build-on',
  'scale-n-blink',
  'stroke-n-fade',
  'scanner',
  'total-recall',
  'slice-in',
  'voltron',
  'portal',
  'chroma-wipe',
  'blippity-on',
] as const

export function SignalMotionUsage() {
  const [variant, setVariant] = useState<SignalMotionProps['variant']>('glitch')
  const [run, setRun] = useState(0)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12, minWidth: 0, width: '100%' }}>
      <SignalMotion key={run} variant={variant} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
        {variants.map((name) => (
          <Button
            key={name}
            aria-pressed={name === variant}
            onClick={() => {
              setVariant(name)
              setRun((n) => n + 1)
            }}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  )
}
