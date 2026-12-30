// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ContributionBar, assignToneSafeSeries, type ContributionPart } from '../../src/quant'

// Example data: a made-up 0–100 score from five factors, not a real stock. Colors come from the up/down-safe order.
const COLOR = assignToneSafeSeries(['momentum', 'turnover', 'amount', 'cap', 'volume'])
const PARTS: ContributionPart[] = [
  { key: 'momentum', label: 'Momentum', value: 28.8, color: COLOR.momentum! },
  { key: 'turnover', label: 'Turnover', value: 12.3, color: COLOR.turnover! },
  { key: 'amount', label: 'Amount', value: 17.6, color: COLOR.amount! },
  { key: 'cap', label: 'Market cap', value: 6.4, color: COLOR.cap! },
  { key: 'volume', label: 'Volume ratio', value: null, color: COLOR.volume! },
]

export function ContributionBarUsage() {
  const [active, setActive] = useState<string | null>(null)
  return (
    <div style={{ width: 240 }}>
      <ContributionBar
        parts={PARTS}
        max={100}
        text={{ label: 'Leader score 65, from 4 of 5 items' }}
        active={active}
        onActive={(key) => setActive(key)}
      />
    </div>
  )
}
