// SPDX-License-Identifier: MIT
import { GitMergeIcon } from 'lucide-react'
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/cn.ts'
import { useItemLink } from '../lib/data-link.ts'
import { availableRoom, collisionPaddingOf, OVERLAY_OFFSET, useOverlayInsets } from '../lib/overlay-room.ts'
import { branchColor, branchLayout, branchPath, type BranchGraphNode } from './branch-graph-model.ts'
import { useBranchMotion } from './branch-graph-motion.ts'

export type { BranchGraphNode } from './branch-graph-model.ts'

export type BranchGraphProps = {
  /** Accessible name for the event list. */
  label: string
  /** In display order, normally newest first. Each node has a unique id. */
  nodes: readonly BranchGraphNode[]
  /** Overrides linked and local selection. Null explicitly clears controlled selection. */
  selectedId?: string | null
  /** Open a node by its stable id. */
  onSelect?: (id: string) => void
  /** Message shown when there are no nodes. */
  empty?: string
  /** Row height in CSS pixels. Defaults to 44. */
  rowHeight?: number
  /** Turn off graph transitions locally. MotionPreference still applies. */
  enableAnimation?: boolean
  /** Additional class for the root element. */
  className?: string
}

type Inspection = { id: string; anchor: HTMLElement; mode: 'pointer' | 'keyboard' | 'touch' }

function BranchCard({ node, anchor }: { node: BranchGraphNode; anchor: HTMLElement }) {
  const ref = useRef<HTMLDivElement>(null)
  const insets = useOverlayInsets(anchor)
  useLayoutEffect(() => {
    const card = ref.current
    const win = anchor.ownerDocument.defaultView
    if (!card || !win) return
    const place = () => {
      const room = availableRoom({ width: win.innerWidth, height: win.innerHeight }, collisionPaddingOf(insets))
      const row = anchor.getBoundingClientRect()
      // 锚点已是视口坐标，挂到 body 的固定定位层仍会继承页面 zoom。
      const zoom = card.currentCSSZoom || 1
      card.hidden = row.bottom <= room.top || row.top >= room.bottom
      if (card.hidden) return
      card.style.maxWidth = 'min(24rem, ' + (room.right - room.left) / zoom + 'px)'
      card.style.maxHeight = (room.bottom - room.top) / zoom + 'px'
      const rect = card.getBoundingClientRect()
      const x = row.left + (row.width - rect.width) / 2
      const y = row.bottom + OVERLAY_OFFSET
      const top = y + rect.height <= room.bottom ? y : row.top - OVERLAY_OFFSET - rect.height
      card.style.left = Math.max(room.left, Math.min(x, room.right - rect.width)) / zoom + 'px'
      card.style.top = Math.max(room.top, Math.min(top, room.bottom - rect.height)) / zoom + 'px'
    }
    place()
    win.addEventListener('resize', place)
    win.addEventListener('scroll', place, true)
    return () => {
      win.removeEventListener('resize', place)
      win.removeEventListener('scroll', place, true)
    }
  }, [anchor, node, insets])
  return createPortal(
    <div
      ref={ref}
      className="k-branch-card"
      aria-hidden="true"
      style={{ '--branch-color': branchColor(node) } as CSSProperties}
    >
      <strong>{node.label}</strong>
      {node.description && <p>{node.description}</p>}
      <div>
        {node.tag && <span className="k-branch-tag">{node.tag}</span>}
        {node.detail && <span>{node.detail}</span>}
        {node.value && <b>{node.value}</b>}
        {node.time && <span>{node.time}</span>}
      </div>
    </div>,
    anchor.ownerDocument.body,
  )
}

/** A compact graph of related events. Edges follow parent ids, even when rows move. */
export function BranchGraph({
  label,
  nodes,
  selectedId,
  onSelect,
  empty,
  rowHeight,
  enableAnimation = true,
  className,
}: BranchGraphProps) {
  const layout = useMemo(() => branchLayout(nodes, rowHeight), [nodes, rowHeight])
  const linked = useItemLink(layout.nodes)
  const root = useRef<HTMLDivElement>(null)
  const uid = useId()
  const [chosen, setChosen] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ id: string; selection: string | null } | null>(null)
  const [inspection, setInspection] = useState<Inspection | null>(null)
  const touch = useRef(false)
  const current = selectedId !== undefined ? selectedId : linked.enabled ? (linked.selected?.id ?? null) : chosen
  // 外部选中变化后，键盘从新节点继续。悬停和方向键只预览，不提交选择。
  const focus = linked.enabled && cursor?.selection !== current ? null : cursor?.id
  const selectedIndex = layout.indexes.get(current ?? '')
  const index = layout.indexes.get(focus ?? '') ?? selectedIndex ?? 0
  const inspecting =
    inspection && (!linked.enabled || inspection.mode === 'pointer' || inspection.id === focus)
      ? layout.nodes[layout.indexes.get(inspection.id) ?? -1]
      : undefined
  useBranchMotion(root, layout, enableAnimation)

  useLayoutEffect(() => {
    const viewport = root.current?.parentElement
    if (!linked.enabled || selectedIndex == null || !viewport || !viewport.clientHeight) return
    const top = layout.pad + selectedIndex * layout.rowHeight
    const bottom = top + layout.rowHeight
    if (top < viewport.scrollTop) viewport.scrollTo({ top })
    else if (bottom > viewport.scrollTop + viewport.clientHeight)
      viewport.scrollTo({ top: bottom - viewport.clientHeight })
  }, [linked.enabled, selectedIndex, layout.pad, layout.rowHeight])

  useLayoutEffect(() => {
    if (!inspection || inspection.mode !== 'touch') return
    const doc = inspection.anchor.ownerDocument
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setInspection(null)
    }
    doc.addEventListener('pointerdown', outside, true)
    return () => doc.removeEventListener('pointerdown', outside, true)
  }, [inspection])

  const choose = (node: BranchGraphNode) => {
    setCursor({ id: node.id, selection: node.id })
    if (linked.enabled) linked.pick(node)
    else if (selectedId === undefined) setChosen(node.id)
    onSelect?.(node.id)
  }
  const inspect = (at: number) => {
    const anchor = root.current?.querySelectorAll<HTMLElement>('[role="option"]')[at]
    if (!anchor) return
    const id = layout.nodes[at].id
    setCursor({ id, selection: current })
    anchor.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    setInspection({ id, anchor, mode: 'keyboard' })
  }
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const last = layout.nodes.length - 1
    switch (event.key) {
      case 'Home':
        inspect(0)
        break
      case 'End':
        inspect(last)
        break
      case 'ArrowUp':
        inspect(Math.max(index - 1, 0))
        break
      case 'ArrowDown':
        inspect(Math.min(index + 1, last))
        break
      case 'Enter':
      case ' ':
        choose(layout.nodes[index])
        break
      case 'Escape':
        if (!inspection) return
        setInspection(null)
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <section className={cn('k-branch-graph', className)} data-slot="branch-graph" aria-label={label}>
      {!layout.nodes.length ? (
        <div className="k-branch-empty" role="status">
          {empty ?? '—'}
        </div>
      ) : (
        <div
          ref={root}
          className="k-branch-list"
          role="listbox"
          aria-label={label}
          aria-activedescendant={`${uid}-${index}`}
          tabIndex={0}
          onKeyDown={keyDown}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) inspect(index)
          }}
          onBlur={() => {
            setCursor(null)
            setInspection(null)
          }}
          onPointerLeave={() => setInspection((prev) => (prev?.mode === 'pointer' ? null : prev))}
          style={
            {
              '--branch-width': `${layout.width}px`,
              '--branch-height': `${layout.rowHeight}px`,
              paddingBlock: layout.pad,
            } as CSSProperties
          }
        >
          <svg width={layout.width} height={layout.height} aria-hidden="true" className="k-branch-tracks" fill="none">
            {layout.links.map((link) => (
              <path
                key={link.key}
                data-branch-edge=""
                d={branchPath(
                  layout.points.get(link.parent)!,
                  layout.points.get(link.child)!,
                  link,
                  layout.rowHeight,
                  layout.step,
                )}
                stroke={link.color}
                strokeWidth="2"
                pathLength="1"
                strokeDasharray="1"
              />
            ))}
            {layout.nodes.map((node) => {
              const point = layout.points.get(node.id)!
              const color = branchColor(node)
              const hollow = layout.merges.has(node.id)
              return (
                <g key={node.id} data-branch-dot="" transform={`translate(${point.x} ${point.y})`}>
                  <circle r="8" className="k-branch-gap" />
                  <circle
                    r={hollow ? 4 : 5}
                    stroke={hollow ? color : 'none'}
                    strokeWidth="2"
                    fill={hollow ? 'none' : color}
                  />
                  {node.id === current && <circle r="7" stroke={color} strokeWidth="1.5" />}
                </g>
              )
            })}
          </svg>
          {layout.nodes.map((node, i) => {
            const { id, tag, detail, value, time } = node
            const parents = node.parentIds.map((key) => layout.nodes[layout.indexes.get(key) ?? -1]?.label ?? key)
            return (
              <div
                key={id}
                className="k-branch-row k-press-flat"
                style={{ '--branch-color': branchColor(node) } as CSSProperties}
                id={`${uid}-${i}`}
                data-active={i === index || undefined}
                data-inspected={id === inspecting?.id || undefined}
                role="option"
                aria-selected={id === current}
                title={[
                  node.label,
                  tag,
                  detail,
                  value,
                  time,
                  node.description,
                  parents.length && '↳ ' + parents.join(', '),
                ]
                  .filter(Boolean)
                  .join(' · ')}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setInspection({ id, anchor: event.currentTarget, mode: 'pointer' })
                }}
                onPointerDown={(event) => {
                  touch.current = event.pointerType === 'touch'
                }}
                onClick={(event) => {
                  choose(node)
                  if (touch.current) setInspection({ id, anchor: event.currentTarget, mode: 'touch' })
                  touch.current = false
                }}
              >
                {layout.merges.has(id) && <GitMergeIcon size={13} aria-hidden="true" />}
                <span className="k-branch-label">{node.label}</span>
                {tag && <span className="k-branch-tag">{tag}</span>}
                {detail && <span className="k-branch-detail">{detail}</span>}
                {value && <span className="k-branch-value">{value}</span>}
                {time && <span className="k-branch-time">{time}</span>}
                {(node.description || parents.length > 0) && (
                  <span className="sr-only">
                    {' '}
                    {[node.description, parents.length ? '↳ ' + parents.join(', ') : null].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
      {inspection && inspecting && <BranchCard node={inspecting} anchor={inspection.anchor} />}
    </section>
  )
}
