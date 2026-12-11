// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, PixelGrow } from '../../src/index'

const SPROUT = ['..l.l..', '.lllll.', '..lgl..', '...g...', '...g...']
const PALETTE = { l: 'var(--k-content-secondary-foreground)', g: 'var(--accent)' }

export function PixelGrowUsage() {
  const [round, setRound] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <PixelGrow art={SPROUT} cell={20} key={round} label="Sprout" palette={PALETTE} />
      <Button size="sm" onClick={() => setRound((n) => n + 1)}>
        Grow again
      </Button>
    </div>
  )
}
