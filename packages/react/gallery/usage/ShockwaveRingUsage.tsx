// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button } from '../../src/index'
import { ShockwaveRing } from '../../src/motion/effect/shockwave-ring.tsx'

export function ShockwaveRingUsage() {
  const [pulse, setPulse] = useState(0)
  return (
    <>
      <Button onClick={() => setPulse((value) => value + 1)}>Send pulse</Button>
      <ShockwaveRing rings={3} trigger={pulse}>
        <div style={{ height: 120, display: 'grid', placeItems: 'center' }}>Click anywhere</div>
      </ShockwaveRing>
    </>
  )
}
