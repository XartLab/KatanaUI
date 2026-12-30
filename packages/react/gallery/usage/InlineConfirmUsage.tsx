// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, InlineConfirm } from '../../src/index'

// Keep it mounted and toggle `open` to get the measured expand; focus returns to the trigger when it closes.
export function InlineConfirmUsage() {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 6, width: 300, justifyItems: 'start' }}>
      <Button size="sm" variant="danger" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Clear dataset
      </Button>
      <InlineConfirm
        open={open}
        content={{
          title: 'Clear “CSI 300 · 1m bars”?',
          items: ['Deletes 41,280 bars (2025-01 to 2025-12)', 'Backtests that use it will need a re-fetch'],
          note: 'This cannot be undone.',
        }}
        labels={{ confirmLabel: 'Clear 41,280 bars', cancelLabel: 'Cancel' }}
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </div>
  )
}
