// SPDX-License-Identifier: MIT
import { useId, useRef, useState } from 'react'

export type SunburstNode = {
  /** Unique across the tree. */
  id: string
  label: string
  /** Non-negative leaf weight. Branches sum their children. */
  value?: number
  children?: readonly SunburstNode[]
  /** Secondary reading, e.g. a signed execution deviation. */
  detail?: string
  color?: string
}
export type SunburstProps = {
  label: string
  empty: string
  /** Thin rings and a legend for a dashboard with adjacent charts. */
  compact?: boolean
  nodes: readonly SunburstNode[]
  selected: string | null
  onSelect: (id: string | null) => void
  format?: (value: number) => string
}

type Branch = { node: SunburstNode; weight: number; depth: number; children: Branch[] }
function weigh(nodes: readonly SunburstNode[]): Branch[] {
  return nodes.flatMap((node) => {
    const children = weigh(node.children ?? [])
    const weight = node.children?.length ? children.reduce((sum, c) => sum + c.weight, 0) : (node.value ?? 0)
    if (!Number.isFinite(weight) || weight <= 0) return []
    const depth = children.reduce((d, c) => Math.max(d, c.depth + 1), 1)
    return [{ node, weight, depth, children }]
  })
}
function trail(nodes: Branch[], id: string | null): Branch[] {
  if (id !== null)
    for (const b of nodes) {
      if (b.node.id === id) return [b]
      const found = trail(b.children, id)
      if (found.length) return [b, ...found]
    }
  return []
}

const point = (r: number, a: number) => [r * Math.sin(a), -r * Math.cos(a)].join(',')
// A single 360° SVG arc has coincident endpoints. Split both edges in two.
function ring(inner: number, outer: number, a: number, b: number) {
  const mid = (a + b) / 2
  const arc = (r: number, t: number, s: number) => 'A' + r + ',' + r + ' 0 0 ' + s + ' ' + point(r, t)
  return (
    'M' +
    point(outer, a) +
    arc(outer, mid, 1) +
    arc(outer, b, 1) +
    'L' +
    point(inner, b) +
    arc(inner, mid, 0) +
    arc(inner, a, 0) +
    'Z'
  )
}
const series = (i: number) => 'var(--series-' + ((i % 7) + 1) + ')'

/** Hierarchy navigation inspired by https://uiarc.dev/components/sunburst. */
export function Sunburst({ nodes, selected, onSelect, label, empty, compact, format = String }: SunburstProps) {
  const uid = useId()
  const plot = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const all = weigh(nodes)
  const path = trail(all, selected)
  const active = path.at(-1)
  const parents = active && !active.children.length ? path.slice(0, -1) : path
  const visible = parents.at(-1)?.children ?? all
  const total = visible.reduce((sum, b) => sum + b.weight, 0)
  if (!total || !Number.isFinite(total)) return <div role="status">{empty}</div>
  const hole = compact ? 70 : 37
  const step = (99 - hole) / visible.reduce((d, b) => Math.max(d, b.depth), 1)
  const cursor = trail(visible, hover)
  const focus = cursor.at(-1) ?? active
  const choose = (id: string | null) => {
    setHover(null)
    if (id !== null && trail(all, id).at(-1)?.children.length) plot.current?.focus({ preventScroll: true })
    onSelect(id)
  }
  const back = () => choose(path.at(-2)?.node.id ?? null)
  const share = (weight: number, sum: number) => ((100 * weight) / sum).toFixed(1) + '%'
  const describe = (b: Branch) => {
    const items = trail(all, b.node.id)
    const denominator = items.at(-2)?.weight ?? all.reduce((sum, item) => sum + item.weight, 0)
    return [
      items.map((item) => item.node.label).join(' / '),
      format(b.weight),
      share(b.weight, denominator),
      b.node.detail,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  function stepCursor(key: string) {
    const siblings = cursor.at(-2)?.children ?? visible
    const here = cursor.at(-1) ?? visible[0]
    const i = siblings.indexOf(here)
    if (key === 'Enter' || key === ' ') choose(here.node.id)
    else if (key === 'ArrowDown') setHover((here.children[0] ?? here).node.id)
    else if (key === 'ArrowUp') setHover((cursor.at(-2) ?? here).node.id)
    else if (key === 'ArrowRight' || key === 'ArrowLeft')
      setHover(siblings[(i + (key === 'ArrowRight' ? 1 : -1) + siblings.length) % siblings.length].node.id)
    else return false
    return true
  }
  function sectors(
    rows: Branch[],
    start: number,
    end: number,
    sum: number,
    depth: number,
    inherited?: string,
    prefix = uid,
  ): React.ReactNode {
    let at = start
    return rows.map((b, i) => {
      const a = at
      at += (b.weight / sum) * (end - start)
      const inner = hole + step * depth
      const color = b.node.color ?? inherited ?? series(i)
      const radius = inner + step / 2
      const mid = (a + at) / 2
      const flip = Math.cos(mid) < 0
      const length = radius * (at - a)
      const fits =
        !compact &&
        step > 10 &&
        length > Array.from(b.node.label).reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 8 : 5), 6)
      const id = prefix + '-' + i
      const startAngle = flip ? at : a
      const arc = (angle: number) => 'A' + radius + ',' + radius + ' 0 0 ' + (flip ? 0 : 1) + ' ' + point(radius, angle)
      return (
        <g key={b.node.id}>
          <path
            d={ring(inner, inner + step, a, at)}
            fill={color}
            fillOpacity={focus?.node.id === b.node.id ? 1 : 0.9 - (0.5 * depth) / (depth + 2)}
            onPointerEnter={() => setHover(b.node.id)}
            onPointerLeave={() => setHover(null)}
            onClick={() => choose(b.node.id)}
          >
            <title>{describe(b)}</title>
          </path>
          {fits && (
            <>
              <defs>
                <path id={id} d={'M' + point(radius, startAngle) + arc(mid) + arc(flip ? a : at)} />
              </defs>
              <text textAnchor="middle" dy="0.34em">
                <textPath href={'#' + id} startOffset="50%">
                  {b.node.label}
                </textPath>
              </text>
            </>
          )}
          {b.children.length > 0 && sectors(b.children, a, at, b.weight, depth + 1, color, id)}
        </g>
      )
    })
  }
  return (
    <section
      className="k-sunburst"
      data-compact={compact || undefined}
      aria-label={label}
      onKeyDown={(e) => {
        if ((e.key === 'Escape' || e.key === 'Backspace') && active) {
          e.preventDefault()
          e.stopPropagation()
          back()
        }
      }}
    >
      <div
        className="k-sunburst-plot"
        ref={plot}
        role="group"
        aria-label={label}
        aria-describedby={uid}
        tabIndex={0}
        onFocus={(e) => {
          if (e.target === e.currentTarget) setHover(visible[0].node.id)
        }}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && stepCursor(e.key)) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
      >
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          {sectors(visible, 0, Math.PI * 2, total, 0)}
        </svg>
        <button type="button" disabled={!active} onClick={back} aria-label={path.at(-2)?.node.label ?? label}>
          <span>{focus?.node.label ?? (compact ? null : label)}</span>
          {(!compact || focus) && <b>{format(focus?.weight ?? total)}</b>}
        </button>
      </div>
      <div className="k-sunburst-info">
        <nav aria-label={label}>
          <button aria-current={parents.length ? 'false' : 'page'} type="button" onClick={() => choose(null)}>
            {label}
          </button>
          {parents.map((b) => (
            <span key={b.node.id}>
              {' '}
              /{' '}
              <button
                type="button"
                aria-current={b === parents.at(-1) ? 'page' : undefined}
                onClick={() => choose(b.node.id)}
              >
                {b.node.label}
              </button>
            </span>
          ))}
        </nav>
        <output id={uid} aria-live="polite">
          {focus ? describe(focus) : format(total)}
        </output>
        <div className="k-sunburst-list">
          {visible.map((b, i) => (
            <button
              type="button"
              className="k-press"
              title={compact ? describe(b) : undefined}
              key={b.node.id}
              aria-pressed={selected === b.node.id}
              onFocus={() => setHover(b.node.id)}
              onBlur={() => setHover(null)}
              onPointerEnter={() => setHover(b.node.id)}
              onPointerLeave={() => setHover(null)}
              onClick={() => choose(b.node.id)}
            >
              <i style={{ background: b.node.color ?? series(i) }} />
              <span>{b.node.label}</span>
              {!compact && (
                <>
                  <b>{format(b.weight)}</b>
                  <span>{share(b.weight, total)}</span>
                  {b.node.detail && <span>{b.node.detail}</span>}
                </>
              )}
            </button>
          ))}
        </div>
      </div>
      <table aria-label={label} className="k-sunburst-data">
        <tbody>
          {all.flatMap(function row(b): React.ReactNode[] {
            return [
              <tr key={b.node.id}>
                <td>{describe(b)}</td>
              </tr>,
              ...b.children.flatMap(row),
            ]
          })}
        </tbody>
      </table>
    </section>
  )
}
