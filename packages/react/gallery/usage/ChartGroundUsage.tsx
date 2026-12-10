// SPDX-License-Identifier: MIT
import { ChartGround } from '../../src/index'

export function ChartGroundUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--line-100)' }}>
      <ChartGround className="h-full w-full" fov={50} paused tilt={62}>
        <div style={{ padding: 16 }}>Sector grid</div>
      </ChartGround>
    </div>
  )
}
