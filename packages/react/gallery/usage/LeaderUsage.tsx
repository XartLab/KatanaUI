// SPDX-License-Identifier: MIT
import { Leader, Leaders } from '../../src/index'

export function LeaderUsage() {
  return (
    <svg width={320} height={110} viewBox="0 0 320 110" role="img" aria-label="Leader example">
      <Leaders
        aria-label="Callouts"
        bounds={{ x: 0, y: 0, width: 320, height: 80 }}
        items={[
          { id: 'a', anchor: [120, 40], label: 'A datum' },
          { id: 'b', anchor: [124, 44], label: 'B chamfer' },
          { id: 'c', anchor: [200, 40], label: 'C Ø 8 thru' },
        ]}
      />
      <Leader anchor={[40, 100]} at={[90, 90]} label="single" />
    </svg>
  )
}
