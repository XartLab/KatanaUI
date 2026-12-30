// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger, SourcedNumberCard } from '../../src/index'

// The card only draws; opening, placement and hover delays are yours. A data card over a table uses the solid material,
// so the numbers underneath never show through Graphite's glass.
export function SourcedNumberCardUsage() {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="k-text-data tabular-nums"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        aria-describedby={open ? 'pe-card' : undefined}
      >
        23.41
      </PopoverTrigger>
      <PopoverContent
        appearance={{ variant: 'bare', material: 'solid' }}
        className="k-mat-overlay"
        role="tooltip"
        side="bottom"
        align="end"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SourcedNumberCard
          id="pe-card"
          name="P/E (TTM)"
          value="23.41"
          details={{
            rows: [
              ['Period', '2026 Q3'],
              ['Filed', '2026-10-30'],
              ['Basis', 'Price ÷ trailing 12-month EPS\nexcluding one-off items'],
            ],
            notes: ['EPS comes from the latest quarterly report; the price is the last close.'],
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
