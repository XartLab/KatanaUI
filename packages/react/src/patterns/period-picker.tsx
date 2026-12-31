// SPDX-License-Identifier: MIT
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../primitives/select.tsx'
import { ToggleGroup, ToggleGroupItem } from '../primitives/toggle-group.tsx'

const frequencies = ['fy', 'q', 'ttm'] as const
export type FiscalFrequency = (typeof frequencies)[number]
export type FiscalRange = { frequency: FiscalFrequency; start: string; end: string }
export type PeriodPickerProps = {
  /** Available reporting periods by frequency, oldest first with unique nonempty IDs. */
  periods: Record<FiscalFrequency, readonly { id: string; label: string }[]>
  /** Controlled inclusive range. */
  value: FiscalRange
  /** Emits both endpoints together. Switching frequency selects its full range. */
  onValueChange: (range: FiscalRange) => void
  /** Localized frequency names, control labels and empty message. */
  labels: Record<FiscalFrequency | 'frequency' | 'start' | 'end' | 'empty', string>
}

export function PeriodPicker({ periods, value, onValueChange, labels }: PeriodPickerProps) {
  const { frequency, start, end } = value
  const list = periods[frequency]
  const first = list.findIndex((p) => p.id === start)
  const last = list.findIndex((p) => p.id === end)
  function change(side: 'start' | 'end', id: string) {
    const index = list.findIndex((p) => p.id === id)
    if (index < 0) return
    const collapse = side === 'start' ? last < index : first < 0 || first > index
    onValueChange(collapse ? { frequency, start: id, end: id } : { ...value, [side]: id })
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
      <ToggleGroup
        size="sm"
        aria-label={labels.frequency}
        value={frequency}
        onValueChange={(key) => {
          const next = frequencies.find((f) => f === key)
          if (!next || next === frequency) return
          const options = periods[next]
          if (options.length)
            onValueChange({ frequency: next, start: options[0].id, end: options[options.length - 1].id })
        }}
      >
        {frequencies.map((f) => (
          <ToggleGroupItem key={f} value={f} disabled={!periods[f].length}>
            {labels[f]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {list.length ? (
        (['start', 'end'] as const).map((side) => (
          <Select
            key={side}
            value={list.some((p) => p.id === value[side]) ? value[side] : ''}
            onValueChange={(id) => change(side, id)}
          >
            <SelectTrigger aria-label={labels[side]}>
              <SelectValue placeholder={labels[side]} />
            </SelectTrigger>
            <SelectContent>
              {list.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))
      ) : (
        <span role="status">{labels.empty}</span>
      )}
    </div>
  )
}
