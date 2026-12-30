// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { PeriodStrip, type PeriodStripCell } from '../../src/quotes'

// Readings, words and sentences come from the caller; the strip only draws them.
const CELLS: PeriodStripCell[] = [
  {
    id: 'open',
    label: 'Open',
    range: '09:30–10:00',
    values: [3100, 3104, 3109, 3107, 3112, 3118],
    baseline: 3100,
    value: '+0.58%',
    tone: 'up',
    word: 'Rally',
    foot: 'Volume 31%',
    description: 'Open, 09:30 to 10:00, up 0.58%, rally, 31% of the volume',
  },
  {
    id: 'morning',
    label: 'Morning',
    range: '10:00–11:30',
    values: [3118, 3115, null, 3110, 3106, 3108],
    baseline: 3118,
    value: '-0.32%',
    tone: 'down',
    word: 'Fade',
    foot: 'Volume 27%',
    description: 'Morning, 10:00 to 11:30, down 0.32%, fade, some minutes missing',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    range: '13:00–14:30',
    values: [3108, 3108, 3109, 3108],
    baseline: 3108,
    value: '0.00%',
    tone: 'flat',
    word: 'Flat',
    foot: 'Volume 24%',
    description: 'Afternoon, 13:00 to 14:30, unchanged',
  },
  {
    id: 'close',
    label: 'Close',
    range: '14:30–15:00',
    value: '—',
    word: 'Not yet',
    muted: true,
    description: 'Close, 14:30 to 15:00, not reached yet',
  },
]

export function PeriodStripUsage() {
  const [open, setOpen] = useState<string | null>('open')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PeriodStrip cells={CELLS} value={open} onValueChange={setOpen} label="Today by period" />
      {open ? <p style={{ margin: 0 }}>Details of {CELLS.find((cell) => cell.id === open)?.label} go here.</p> : null}
    </div>
  )
}
