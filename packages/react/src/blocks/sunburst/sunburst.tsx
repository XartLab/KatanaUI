// SPDX-License-Identifier: MIT
import { useId, useMemo, useRef, useState } from 'react'
import { RollingText } from '../../katana/rolling-text.tsx'
import { labelArc, labelFits, ring, sunburstLayout, type Branch } from './sunburst-geometry.ts'
import { useSunburstMotion } from './sunburst-motion.ts'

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
  /** Accessible name and identifier for the root total. */
  label: string
  /** Message shown when the series has no positive weight. */
  empty: string
  /** Compact legend for a dashboard with adjacent charts. */
  variant?: 'standard' | 'compact'
  /** Fit labels to the available arc. Compact charts omit them unless explicitly enabled. */
  labels?: 'auto' | 'none'
  /** Non-negative values grouped by stable parent and child ids. */
  nodes: readonly SunburstNode[]
  /** Active node, or null for the full series. */
  selected: string | null
  /** Choose a node or return to its parent. */
  onSelect: (id: string | null) => void
  /** Format chart values and the compact center total. */
  format?: (value: number) => string
}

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

function sunburstView(nodes: readonly SunburstNode[], selected: string | null, thin: boolean) {
  const all = weigh(nodes)
  const path = trail(all, selected)
  const active = path.at(-1)
  const parents = active && !active.children.length ? path.slice(0, -1) : path
  const zoom = parents.at(-1)
  return {
    all,
    path,
    active,
    parents,
    visible: zoom?.children ?? all,
    layout: sunburstLayout(all, zoom, thin ? 69 : undefined),
  }
}

/** Hierarchy navigation inspired by https://uiarc.dev/components/sunburst. */
export function Sunburst({
  nodes,
  selected,
  onSelect,
  label,
  empty,
  variant = 'standard',
  labels = variant === 'compact' ? 'none' : 'auto',
  format = String,
}: SunburstProps) {
  const compact = variant === 'compact'
  const uid = useId()
  const plot = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const { all, path, active, parents, visible, layout } = useMemo(
    () => sunburstView(nodes, selected, compact && labels === 'none'),
    [nodes, selected, compact, labels],
  )
  useSunburstMotion(plot, layout, compact)
  const top = layout.sectors.filter((sector) => sector.depth === 0)
  const total = visible.reduce((sum, b) => sum + b.weight, 0)
  if (!total || !Number.isFinite(total)) return <div role="status">{empty}</div>
  const cursor = trail(visible, hover)
  const focus = cursor.at(-1) ?? active
  const center = active?.weight ?? total
  const reading = format(focus?.weight ?? total)
  const choose = (id: string | null) => {
    if (id !== null && trail(all, id).at(-1)?.children.length) plot.current?.focus({ preventScroll: true })
    setHover(null)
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
    else if (key === 'Home' || key === 'End') setHover(siblings[key === 'Home' ? 0 : siblings.length - 1].node.id)
    else if (key === 'ArrowDown') setHover((here.children[0] ?? here).node.id)
    else if (key === 'ArrowUp') setHover((cursor.at(-2) ?? here).node.id)
    else if (key === 'ArrowRight' || key === 'ArrowLeft')
      setHover(siblings[(i + (key === 'ArrowRight' ? 1 : -1) + siblings.length) % siblings.length].node.id)
    else return false
    return true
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
          <g data-sunburst-exit="" pointerEvents="none" />
          {layout.sectors.map(({ branch, depth, color, arc }, index) => {
            const id = uid + '-' + index
            const { node } = branch
            return (
              <g key={node.id} data-sunburst-sector={node.id}>
                <path
                  d={ring(arc)}
                  fill={color}
                  fillOpacity={focus?.node.id === node.id ? 1 : 0.92 - (0.6 * depth) / (depth + 1)}
                  onPointerEnter={() => setHover(node.id)}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => choose(node.id)}
                >
                  <title>{describe(branch)}</title>
                </path>
                {labels === 'auto' && labelFits(arc, node.label, compact) && (
                  <>
                    <defs>
                      <path id={id} d={labelArc(arc)} />
                    </defs>
                    <text textAnchor="middle" dy="0.34em">
                      <textPath href={'#' + id} startOffset="50%">
                        {node.label}
                      </textPath>
                    </text>
                  </>
                )}
              </g>
            )
          })}
        </svg>
        <button
          type="button"
          disabled={!active}
          onClick={back}
          aria-label={
            (focus?.node.label ?? label) + ' · ' + reading + (active ? ' ← ' + (path.at(-2)?.node.label ?? label) : '')
          }
        >
          <span title={focus?.node.label ?? label}>{focus?.node.label ?? label}</span>
          <b title={reading} data-long={reading.length > 7 || undefined}>
            <span hidden={cursor.length > 0}>
              <RollingText text={format(center)} value={center} animate resize />
            </span>
            {cursor.length > 0 && reading}
          </b>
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
              <i style={{ background: top[i].color }} />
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
      <div className="k-sunburst-data">
        <table aria-label={label}>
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
      </div>
    </section>
  )
}
