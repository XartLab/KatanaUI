// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SymbolOverview } from '../../src/quotes'

// Sample data only.
const DAY = 86_400_000
const times = [0, 1, 2, 3, 4, 5, 6].map((index) => Date.UTC(2026, 10, 12) + index * DAY)

export function SymbolOverviewUsage() {
  const [range, setRange] = useState('1m')
  return (
    <SymbolOverview
      items={[
        {
          id: 'a',
          symbol: 'AAA',
          name: 'Alpha',
          last: 11.8,
          change: 0.2,
          changePct: 1.72,
          values: [10, 10.4, 10.2, 11, 11.3, 11.6, 11.8],
        },
        {
          id: 'b',
          symbol: 'BBB',
          name: 'Beta',
          last: 20.4,
          change: -0.3,
          changePct: -1.45,
          values: [22, 21.6, 21.8, 21.1, 20.7, 20.9, 20.4],
        },
      ]}
      ranges={[
        { id: '1d', label: '1D' },
        { id: '1m', label: '1M' },
        { id: '1y', label: '1Y' },
      ]}
      range={range}
      onRangeChange={setRange}
      times={times}
      formatTime={(time) => new Date(time).toISOString().slice(0, 10)}
      formatTick={(time) => new Date(time).toISOString().slice(5, 10)}
      chartHeight={160}
      labels={{
        card: 'Sample symbols',
        symbols: 'Symbols',
        ranges: 'Range',
        chart: 'Price readout',
        percent: 'Compare by percent change',
        empty: 'No price data',
      }}
    />
  )
}
