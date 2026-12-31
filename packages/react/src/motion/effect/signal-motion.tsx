// SPDX-License-Identifier: MIT
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { lazy, Suspense } from 'react'
import type { signalEffects } from './signal-frames.tsx'

const SignalFrames = lazy(() => import('./signal-frames.tsx'))

export type SignalMotionProps = {
  /** Signal sequence to play once on mount or change. */
  variant?: keyof typeof signalEffects
  /** Class applied to the outer frame. */
  className?: string
}

/** Decorative signal that resolves to a solid square. Change the React key to replay. */
export function SignalMotion({ variant = 'blinky', className }: SignalMotionProps) {
  const reduced = useMotionReduced()
  return (
    <span
      aria-hidden="true"
      className={className}
      data-slot="signal-motion"
      data-variant={variant}
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        gridTemplateRows: 'minmax(0,1fr)',
        placeItems: 'center',
        width: '100%',
        maxWidth: 288,
        aspectRatio: '288 / 64',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {reduced ? (
        <span
          style={{ height: '100%', aspectRatio: '1', background: 'var(--k-content-primary-foreground, currentColor)' }}
        />
      ) : (
        <Suspense fallback={null}>
          <SignalFrames variant={variant} />
        </Suspense>
      )}
    </span>
  )
}
