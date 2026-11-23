// SPDX-License-Identifier: MIT
import { SymbolInfo } from '../../src/quotes'

// Sample data, not a quote.
export function SymbolInfoUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 520 }}>
      <SymbolInfo
        symbol="AAA"
        name="Sample Corp."
        exchange="SAMPLE"
        last={211.84}
        unit="USD"
        change={2.36}
        changePct={1.13}
        market={{ state: 'open', label: 'Market open' }}
        ranges={[
          { id: 'day', title: "Day's range", low: 208.1, high: 213.42 },
          { id: 'year', title: '52-week range', low: 164.08, high: 237.23 },
        ]}
      />
    </div>
  )
}
