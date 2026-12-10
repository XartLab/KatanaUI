// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button } from '../../src/index'
import { CardExit } from '../../src/motion/transition/card-exit.tsx'

const ITEMS = ['Design review', 'Build finished', 'New comment']

export function CardExitUsage() {
  const [items, setItems] = useState(ITEMS)
  return (
    <div style={{ width: 280 }}>
      <CardExit variant="shrink">
        {items.map((item) => (
          <div
            key={item}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              border: '1px solid var(--k-container-borderColor)',
              background: 'var(--k-container-primary-background)',
            }}
          >
            {item}
            <Button size="sm" variant="ghost" onClick={() => setItems((list) => list.filter((x) => x !== item))}>
              Dismiss
            </Button>
          </div>
        ))}
      </CardExit>
    </div>
  )
}
