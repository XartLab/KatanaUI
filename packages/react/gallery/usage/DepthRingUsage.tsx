// SPDX-License-Identifier: MIT
import { DepthRing } from '../../src/motion/surface/depth-ring.tsx'

const CARDS = ['North', 'East', 'South', 'West', 'Zenith', 'Nadir']

export function DepthRingUsage() {
  return (
    <DepthRing aria-label="Compass cards" cardHeight={96} cardWidth={140}>
      {CARDS.map((name) => (
        <div key={name} style={{ padding: 12 }}>
          {name}
        </div>
      ))}
    </DepthRing>
  )
}
