// SPDX-License-Identifier: MIT
import { Dimension } from '../../src/index'

export function DimensionUsage() {
  return (
    <svg width={260} height={90} viewBox="0 0 260 90" role="img" aria-label="Dimension example">
      <rect x={30} y={40} width={200} height={40} fill="none" stroke="currentColor" />
      <Dimension from={[30, 40]} to={[230, 40]} offset={-20} label="100.00 mm" />
    </svg>
  )
}
