// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { useDistributionBrush } from '../../src/blocks'
import { DistributionBars, type BrushWindow, type DistributionBin } from '../../src/quant'

const bins: DistributionBin[] = [
  { key: 'a', label: '-5%', count: 320, tone: 'down' },
  { key: 'b', label: '0', count: 90, tone: 'muted' },
  { key: 'c', label: '+5%', count: 540, tone: 'up' },
]

export function DistributionBarsUsage() {
  const [range, setRange] = useState<BrushWindow | null>(null)
  const brush = useDistributionBrush(bins, range, setRange)
  return (
    <DistributionBars
      label="Change distribution"
      bins={bins}
      brush={brush}
      countPosition="axis"
      totals={{ up: 'Up', muted: 'Flat', down: 'Down' }}
    />
  )
}
