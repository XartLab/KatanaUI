// SPDX-License-Identifier: MIT
import { FluidGradient } from '../../src/motion/background/fluid-gradient.tsx'

export function FluidGradientUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--k-container-border)' }}>
      <FluidGradient className="h-full w-full" palette="ember" seed={4} still={{ time: 2 }}>
        <div style={{ padding: 16 }}>Fluid 04</div>
      </FluidGradient>
    </div>
  )
}
