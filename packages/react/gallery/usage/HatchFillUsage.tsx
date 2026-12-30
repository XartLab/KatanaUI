// SPDX-License-Identifier: MIT
import { HatchFill } from '../../src/index'

export function HatchFillUsage() {
  return (
    <svg width={220} height={70} viewBox="0 0 220 70" aria-hidden="true">
      <HatchFill>
        <rect x={10} y={10} width={95} height={50} />
      </HatchFill>
      <HatchFill angle={-45}>
        <rect x={115} y={10} width={95} height={50} />
      </HatchFill>
    </svg>
  )
}
