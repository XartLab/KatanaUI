// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SequenceNav } from '../../src/index'

const SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'TSLA']

export function SequenceNavUsage() {
  const [position, setPosition] = useState(2)
  return (
    <div style={{ width: 280 }}>
      <SequenceNav
        name="Watchlist"
        position={position}
        total={SYMBOLS.length}
        onChange={setPosition}
        labels={{
          nav: 'Switch symbols in Watchlist',
          previous: 'Previous symbol',
          next: 'Next symbol',
          count: (at, total) => (at === null ? `– / ${total}` : `${SYMBOLS[at - 1]} · ${at} / ${total}`),
        }}
      />
    </div>
  )
}
