// SPDX-License-Identifier: MIT
import { ScaleBar } from '../../src/index'

export function ScaleBarUsage() {
  return (
    <svg width={260} height={30} viewBox="0 0 260 30" role="img" aria-label="Scale bar example">
      <ScaleBar x={10} y={6} pxPerUnit={3} length={80} ticks={{ unit: 'mm' }} aria-label="Scale 0 to 80 mm" />
    </svg>
  )
}
