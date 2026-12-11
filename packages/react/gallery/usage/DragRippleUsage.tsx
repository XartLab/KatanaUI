// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { DragRipple } from '../../src/index'

const START = ['Inbox', 'Drafts', 'Starred', 'Archive', 'Trash']

export function DragRippleUsage() {
  const [items, setItems] = useState(START)
  return (
    <div style={{ width: 240 }}>
      <DragRipple
        getKey={(item) => item}
        label="Folders"
        onValueChange={setItems}
        renderItem={(item) => (
          <div
            style={{
              padding: '8px 12px',
              border: '1px solid var(--k-container-borderColor)',
              borderRadius: 'var(--radius-control)',
              background: 'var(--k-container-primary-background)',
            }}
          >
            {item}
          </div>
        )}
        value={items}
      />
    </div>
  )
}
