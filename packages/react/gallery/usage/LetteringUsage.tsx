// SPDX-License-Identifier: MIT
import { Lettering } from '../../src/katana/lettering.tsx'

export function LetteringUsage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--k-content-primary-foreground)' }}>
      <Lettering text="KATANA" height={24} />
      <Lettering text="K-03" height={12} />
      <Lettering text="SIM" height={16} glyphWidth={0.46} stroke={0.15} chamfer={0.12} />
      <Lettering text="//" height={9} decorative />
    </div>
  )
}
