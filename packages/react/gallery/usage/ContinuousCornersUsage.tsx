// SPDX-License-Identifier: MIT
import { ContinuousCorners } from '../../src/index'

export function ContinuousCornersUsage() {
  return (
    <ContinuousCorners padding={12} radius={28} stroke={1} style={{ width: 280 }}>
      <ContinuousCorners stroke={1} style={{ padding: 12, background: 'var(--k-container-secondary-background)' }}>
        Inner radius = 28 − 12 = 16
      </ContinuousCorners>
    </ContinuousCorners>
  )
}
