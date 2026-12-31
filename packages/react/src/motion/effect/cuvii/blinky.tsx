'use client'

// Requires: react

import type { CSSProperties } from 'react'

export type BlinkyEffectProps = {
  className?: string
  style?: CSSProperties
}

const blinkyStyles = `
.blinky {
  width: 64px;
  height: 64px;
  background: #c9c9cb;
}

.blinky.is-playing {
  animation: blink-once 266.667ms steps(1, jump-end) forwards;
}

@keyframes blink-once {
  0% {
    background: #59575a;
  }

  25% {
    background: #0c0c0e;
  }

  50% {
    background: #c9c9cb;
  }

  75% {
    background: #59575a;
  }

  100% {
    background: #c9c9cb;
  }
}

`

export function BlinkyEffect({ className, style }: BlinkyEffectProps) {
  // Mounting replays the one-shot blink (CSS animation); the gallery replays
  // by remounting this component under a new key.
  return (
    <>
      <style href="blinky-effect" precedence="low">
        {blinkyStyles}
      </style>
      <div
        aria-hidden="true"
        className={`blinky is-playing${className ? ` ${className}` : ''}`}
        style={style}
      />
    </>
  )
}
