// SPDX-License-Identifier: MIT
import { TierMark } from '../../src/index'

// The caller maps its own tiers to a bar count and a color; the mark only draws.
const TIERS = [
  { name: 'Strong', level: 4, mix: 100 },
  { name: 'Firm', level: 3, mix: 68 },
  { name: 'Watch', level: 2, mix: 38 },
  { name: 'Weak', level: 1, mix: 0 },
  { name: 'Not enough data', level: null, mix: 0 },
]

export function TierMarkUsage() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {TIERS.map((tier) => (
        <span key={tier.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <TierMark
            level={tier.level}
            color={`color-mix(in srgb, var(--k-status-info-foreground) ${tier.mix}%, var(--k-content-tertiary-foreground))`}
          />
          {tier.name}
        </span>
      ))}
    </div>
  )
}
