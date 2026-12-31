// SPDX-License-Identifier: MIT
import { useRef, useState, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../primitives/toggle-group.tsx'

export type SurfaceSelection = { row: number; start: number; end: number }
export type OptionsSurfaceProps = {
  /** Instrument and spot quote. */
  heading: ReactNode
  /** Unique expiry labels in row order. */
  expiries: readonly string[]
  /** Unique strike labels in column order. */
  strikes: readonly string[]
  /** Named metrics with expiry-by-strike values and a formatter. Null marks a missing quote. */
  modes: readonly {
    label: string
    values: readonly (readonly (number | null)[])[]
    format: (value: number) => string
  }[]
  /** Localized grid, mode, payoff and empty labels. */
  labels: { grid: string; mode: string; payoff: string; empty: string }
  /** Returns one payoff per strike and a summary for the previewed legs. */
  inspect: (selection: SurfaceSelection) => { payoff: readonly number[]; summary: ReactNode }
  /** Confirms a valid selection on release, Enter or Space. */
  onSelect?: (selection: SurfaceSelection) => void
}

function magnitude(values: readonly (number | null)[]) {
  return values.reduce<number>((max, v) => (v !== null && Number.isFinite(v) ? Math.max(max, Math.abs(v)) : max), 0)
}

function Bars({ values }: { values: readonly (number | null)[] }) {
  const max = magnitude(values) || 1
  return (
    <div className="k-os-bars" aria-hidden="true">
      {values.map((v, i) => (
        <span
          key={i}
          style={{
            height: (v && Number.isFinite(v) ? (Math.abs(v) / max) * 100 : 0) + '%',
            alignSelf: v && v < 0 ? 'start' : 'end',
            gridRow: v && v < 0 ? 2 : 1,
            gridColumn: i + 1,
            backgroundColor: v && v < 0 ? 'var(--pnl-down)' : 'currentColor',
          }}
        />
      ))}
    </div>
  )
}

/** 行为参考 https://x.com/eliakuratli/status/2137938723455345096 。行列按调用方传入顺序，起点为买腿。 */
export function OptionsSurface({ heading, expiries, strikes, modes, labels, inspect, onSelect }: OptionsSurfaceProps) {
  const [index, setIndex] = useState(0)
  const mid = Math.floor(strikes.length / 2)
  const [picked, setPicked] = useState({ row: 0, start: mid, end: mid })
  const drag = useRef<SurfaceSelection | null>(null)
  const mode = modes[index] ?? modes[0]
  if (!mode || !expiries.length || !strikes.length) return <p role="status">{labels.empty}</p>
  const row = Math.min(picked.row, expiries.length - 1)
  const start = Math.min(picked.start, strikes.length - 1)
  const end = Math.min(picked.end, strikes.length - 1)
  const values = mode.values[row] ?? []
  const max = mode.values.reduce((n, r) => Math.max(n, magnitude(r)), 0) || 1
  const format = (v: number | null | undefined) => (v != null && Number.isFinite(v) ? mode.format(v) : '—')
  const valid = (i: number) => Number.isFinite(values[i])
  const detail = valid(start) && valid(end) ? inspect({ row, start, end }) : null
  const columns = 'repeat(' + strikes.length + ', minmax(0, 1fr))'
  return (
    <section className="k-os">
      <header>
        <strong>{heading}</strong>
        <ToggleGroup
          size="sm"
          aria-label={labels.mode}
          value={mode.label}
          onValueChange={(v) => {
            if (v) setIndex(modes.findIndex((m) => m.label === v))
          }}
        >
          {modes.map((m) => (
            <ToggleGroupItem key={m.label} value={m.label}>
              {m.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </header>
      <div className="k-os-scroll">
        <div className="k-os-table" style={{ minWidth: Math.max(480, 144 + strikes.length * 16) }}>
          <div
            role="grid"
            aria-label={labels.grid}
            aria-multiselectable="true"
            onPointerCancel={() => {
              drag.current = null
            }}
          >
            {expiries.map((expiry, y) => {
              const line = mode.values[y] ?? []
              return (
                <div role="row" key={expiry}>
                  <span role="rowheader" data-current={row === y}>
                    {expiry}
                  </span>
                  <div role="presentation" style={{ gridTemplateColumns: columns }}>
                    {strikes.map((strike, x) => {
                      const v = line[x]
                      const active = row === y && end === x
                      const selected = row === y && x >= Math.min(start, end) && x <= Math.max(start, end)
                      const name = expiry + ' · ' + strike + ' · ' + format(v)
                      return (
                        <button
                          key={strike}
                          type="button"
                          className="k-press"
                          role="gridcell"
                          aria-selected={selected}
                          aria-label={name}
                          title={name}
                          tabIndex={active ? 0 : -1}
                          data-end={active}
                          style={{
                            backgroundColor:
                              v != null && Number.isFinite(v)
                                ? 'color-mix(in srgb, var(' +
                                  (v < 0 ? '--series-1' : '--series-2') +
                                  ') ' +
                                  (12 + (88 * Math.abs(v)) / max) +
                                  '%, transparent)'
                                : 'var(--k-heat-0)',
                          }}
                          onFocus={() => {
                            setPicked((previous) =>
                              previous.row === y && previous.end === x ? previous : { row: y, start: x, end: x },
                            )
                          }}
                          onPointerDown={(e) => {
                            if (e.button !== 0 || !e.isPrimary) return
                            if (e.currentTarget.hasPointerCapture(e.pointerId))
                              e.currentTarget.releasePointerCapture(e.pointerId)
                            drag.current = { row: y, start: x, end: x }
                            setPicked(drag.current)
                          }}
                          onPointerEnter={(e) => {
                            if (!e.isPrimary) return
                            if (e.buttons === 0) {
                              drag.current = null
                              if (!e.currentTarget.closest('[role=grid]')?.matches(':focus-within'))
                                setPicked({ row: y, start: x, end: x })
                            } else if (drag.current) setPicked({ ...drag.current, end: x })
                          }}
                          onPointerUp={(e) => {
                            if (!e.isPrimary || e.button !== 0) return
                            const from = drag.current
                            drag.current = null
                            if (!from) return
                            setPicked({ ...from, end: x })
                            e.currentTarget
                              .closest('[role=grid]')
                              ?.querySelectorAll('button')
                              [from.row * strikes.length + x]?.focus()
                            if (
                              Number.isFinite(mode.values[from.row]?.[from.start]) &&
                              Number.isFinite(mode.values[from.row]?.[x])
                            )
                              onSelect?.({ ...from, end: x })
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              if (detail) onSelect?.({ row, start, end })
                              return
                            }
                            const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
                            const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
                            if (!dx && !dy) return
                            e.preventDefault()
                            const next = Math.max(0, Math.min(strikes.length - 1, x + dx))
                            const r = Math.max(0, Math.min(expiries.length - 1, y + dy))
                            setPicked({ row: r, start: e.shiftKey && !dy ? start : next, end: next })
                            e.currentTarget
                              .closest('[role=grid]')
                              ?.querySelectorAll('button')
                              [r * strikes.length + next]?.focus()
                          }}
                        >
                          {selected && start !== end ? (x === start ? '+' : x === end ? '−' : '') : null}
                        </button>
                      )
                    })}
                  </div>
                  <i aria-hidden="true" style={{ width: (100 * magnitude(line)) / max + '%' }} />
                </div>
              )
            })}
          </div>
          <div className="k-os-band">
            <Bars values={strikes.map((_, i) => values[i] ?? null)} />
            <b>{format(values[end])}</b>
          </div>
          <div className="k-os-axis" style={{ gridTemplateColumns: columns }}>
            {strikes.map((s, i) => (
              <span key={s} data-current={i === end}>
                {i === end || (i % 4 === 0 && Math.abs(i - end) > 1) ? s : ''}
              </span>
            ))}
          </div>
          <div className="k-os-band">
            <Bars values={strikes.map((_, i) => detail?.payoff[i] ?? null)} />
            <span>{labels.payoff}</span>
          </div>
        </div>
      </div>
      <footer aria-live="polite">{detail?.summary ?? '—'}</footer>
    </section>
  )
}
