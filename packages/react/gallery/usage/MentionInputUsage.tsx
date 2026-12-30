// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { MentionInput, type MentionSource, type MentionValue } from '../../src/index'

const SOURCES: MentionSource[] = [
  {
    type: 'symbol',
    label: 'Symbols',
    items: [
      { id: 'AAPL', label: 'Apple', description: 'AAPL' },
      { id: 'NVDA', label: 'NVIDIA', description: 'NVDA' },
    ],
  },
  { type: 'strategy', label: 'Strategies', items: [{ id: 'momentum-20', label: '20-day momentum' }] },
]

export function MentionInputUsage() {
  const [value, setValue] = useState<MentionValue>(['Compare ', { type: 'symbol', value: 'AAPL', label: 'Apple' }, ' '])
  return (
    <div style={{ width: 360 }}>
      <MentionInput
        label="Note"
        placeholder="Type @ to mention a symbol or strategy"
        value={value}
        onValueChange={setValue}
        sources={SOURCES}
        labels={{ count: (count) => `${count} matches`, empty: 'No match' }}
      />
    </div>
  )
}
