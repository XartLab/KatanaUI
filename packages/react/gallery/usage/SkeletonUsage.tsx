// SPDX-License-Identifier: MIT
import { Skeleton } from '../../src/index'

export function SkeletonUsage() {
  return (
    <div style={{ display: 'grid', gap: 24, width: 320 }}>
      <Skeleton label="Loading the figures" shape="cards" lines={3} />
      <Skeleton label="Loading the curve" shape="line" motion="still" />
      <Skeleton label="Loading the table" rows lines={3} motion="still" />
    </div>
  )
}
