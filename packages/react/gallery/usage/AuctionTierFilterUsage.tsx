// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { AuctionTierFilter, auctionTierCounts, auctionTierOf } from '../../src/cn'

const tiers = [
  { key: 's5', label: 'Strong', min: 85 },
  { key: 's4', label: 'Fairly strong', min: 70 },
  { key: 's3', label: 'Watch', min: 50 },
  { key: 's2', label: 'Weak', min: 30 },
  { key: 's1', label: 'Very weak', min: 0 },
]
const scores = [92, 77, 63, 41, 12, null]

export function AuctionTierFilterUsage() {
  const [picked, setPicked] = useState<string[]>([])
  const { counts, none } = auctionTierCounts(scores, tiers, (score) => auctionTierOf(score, tiers))
  return <AuctionTierFilter tiers={tiers} counts={counts} none={none} value={picked} onValueChange={setPicked} />
}
