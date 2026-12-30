// SPDX-License-Identifier: MIT
import { useRef, useState } from 'react'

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
export function Sunburst({ nodes, selected, onSelect, label, empty, format = String }: SunburstProps) {
  const root = useRef<HTMLButtonElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const all = weigh(nodes)
  const path = trail(all, selected)
  const active = path.at(-1)
  const parents = active && !active.children.length ? path.slice(0, -1) : path
  const visible = parents.at(-1)?.children ?? all
  const total = visible.reduce((sum, b) => sum + b.weight, 0)
  if (!total || !Number.isFinite(total)) return <div role="status">{empty}</div>
  const step = 52 / visible.reduce((d, b) => Math.max(d, b.depth), 1)
  const focus = trail(visible, hover).at(-1) ?? active
  const choose = (id: string | null) => {
    setHover(null)
    if (id !== null && trail(all, id).at(-1)?.children.length) root.current?.focus({ preventScroll: true })
    onSelect(id)
  }
  const back = () => choose(path.at(-2)?.node.id ?? null)
  const describe = (b: Branch) =>
    [b.node.label, format(b.weight), ((b.weight / total) * 100).toFixed(1) + '%', b.node.detail]
      .filter(Boolean)
      .join(' · ')
  function sectors(
    rows: Branch[],
    start: number,
    end: number,
    sum: number,
    depth: number,
    inherited?: string,
  ): React.ReactNode {
    let at = start
    return rows.map((b, i) => {
      const a = at
      at += (b.weight / sum) * (end - start)
      const inner = 46 + step * depth
      const color = b.node.color ?? inherited ?? series(i)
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
          {b.children.length > 0 && sectors(b.children, a, at, b.weight, depth + 1, color)}
        </g>
      )
    })
  }
  return (
    <section
      className="k-sunburst"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && active) {
          e.stopPropagation()
          back()
        }
      }}
    >
      <div className="k-sunburst-plot">
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          {sectors(visible, 0, Math.PI * 2, total, 0)}
        </svg>
        <button type="button" disabled={!active} onClick={back} aria-label={path.at(-2)?.node.label ?? label}>
          <span>{focus?.node.label ?? label}</span>
          <b>{focus ? ((focus.weight / total) * 100).toFixed(1) + '%' : format(total)}</b>
        </button>
      </div>
      <div className="k-sunburst-info">
        <div>
          <button ref={root} type="button" onClick={() => choose(null)}>
            {label}
          </button>
          {parents.map((b) => (
            <span key={b.node.id}>
              {' '}
              /{' '}
              <button type="button" onClick={() => choose(b.node.id)}>
                {b.node.label}
              </button>
            </span>
          ))}
        </div>
        <output>{focus ? describe(focus) : format(total)}</output>
        <div className="k-sunburst-list">
          {visible.map((b, i) => (
            <button
              type="button"
              className="k-press"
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
              <b>{format(b.weight)}</b>
              {b.node.detail && <span>{b.node.detail}</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
