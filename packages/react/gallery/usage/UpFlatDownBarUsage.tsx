// SPDX-License-Identifier: MIT
import { UpFlatDownBar } from '../../src/quotes'

// Example counts, not market data. Up and down follow data-updown on any ancestor (cn = red up, green down).
export function UpFlatDownBarUsage() {
  return (
    <div data-updown="cn" style={{ width: 160 }}>
      <UpFlatDownBar up={42} flat={3} down={5} label="Example board" />
    </div>
  )
}
