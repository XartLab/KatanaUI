// SPDX-License-Identifier: MIT
import { LiquidGlass } from '../../src/index'

const BACKDROP = {
  display: 'grid',
  placeItems: 'center',
  padding: 32,
  background:
    'repeating-linear-gradient(45deg, var(--k-content-secondary-foreground) 0 6px, var(--k-container-primary-background) 6px 18px)',
}

export function LiquidGlassUsage() {
  return (
    <div style={BACKDROP}>
      <LiquidGlass style={{ width: 240 }}>
        <strong>Liquid glass</strong>
        <div>The rim bends what is behind it.</div>
      </LiquidGlass>
    </div>
  )
}
