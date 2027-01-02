// SPDX-License-Identifier: MIT
// TraceWaterfall 与 CostWaterfall 共用的 APG 树键盘状态、表头时间/累计轴、阈值轨、单行轨道与外框组件。
import { ChevronRightIcon } from 'lucide-react'
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import type { chartStatus } from '../../lib/chart/chart-kit/chart-status.ts'
import { AxisThresholdLabels, AxisThresholdLines, type AxisThresholdItem } from './axis-threshold.tsx'
import { moveSpan } from './trace-model.ts'

export type WaterfallRowMeta = {
  id: string
  depth: number
  hasChildren: boolean
  expanded: boolean
  parentId: string | null
}

export function useWaterfallTree({
  rows,
  collapsedProp,
  defaultCollapsed,
  onCollapsedChange,
  openProp,
  defaultOpenId,
  onOpenChange,
  initialFocusId,
}: {
  rows: readonly WaterfallRowMeta[]
  collapsedProp?: readonly string[]
  defaultCollapsed: readonly string[]
  onCollapsedChange?: (collapsed: readonly string[]) => void
  openProp?: string | null
  defaultOpenId: string | null
  onOpenChange?: (id: string | null) => void
  initialFocusId: string | null
}) {
  const [innerCollapsed, setInnerCollapsed] = useState<readonly string[]>(defaultCollapsed)
  const [innerOpen, setInnerOpen] = useState<string | null>(defaultOpenId)
  const [focusId, setFocusId] = useState<string | null>(initialFocusId)
  const items = useRef(new Map<string, HTMLElement>())
  const detailsId = useId()
  const collapsed = collapsedProp ?? innerCollapsed
  const openId = openProp !== undefined ? openProp : innerOpen
  const current = focusId !== null && rows.some((row) => row.id === focusId) ? focusId : (rows[0]?.id ?? initialFocusId)

  const setCollapsed = (next: readonly string[]) => {
    if (collapsedProp === undefined) setInnerCollapsed(next)
    onCollapsedChange?.(next)
  }
  const toggle = (id: string) =>
    setCollapsed(collapsed.includes(id) ? collapsed.filter((item) => item !== id) : [...collapsed, id])
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
  }
  const focus = (id: string) => {
    setFocusId(id)
    items.current.get(id)?.focus()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLElement>, id: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen(openId === id ? null : id)
      return
    }
    if (event.key === 'Escape') {
      if (openId === null) return
      event.preventDefault()
      setOpen(null)
      return
    }
    const move = moveSpan(
      rows.map((r) => ({
        span: { id: r.id },
        depth: r.depth,
        hasChildren: r.hasChildren,
        expanded: r.expanded,
        parentId: r.parentId,
      })),
      id,
      event.key,
    )
    if (move === undefined) return
    event.preventDefault()
    if ('toggle' in move) toggle(move.toggle)
    else focus(move.focus)
  }

  return {
    collapsed,
    setCollapsed,
    toggle,
    openId,
    setOpen,
    focusId,
    setFocusId,
    focus,
    items,
    detailsId,
    current,
    onKeyDown,
  }
}

export type WaterfallTreeHandle = ReturnType<typeof useWaterfallTree>

export type WaterfallFrameConfig = {
  prefix: 'k-cw' | 'k-tw'
  className?: string
  slot: string
  dataStatus?: string
  dataState?: string
  loading?: boolean
  title: ReactNode
  headerExtra?: ReactNode
  toolbar?: ReactNode
  ready: boolean
  ticks: readonly number[]
  positionOf: (tick: number) => string
  formatTick: (tick: number) => string
  nameHead: string
  trailingHeads: ReactNode
  trailingThresholdPlaceholders: ReactNode
  marks: readonly AxisThresholdItem[]
  thresholdsSlot: string
  frameSlot: string
  chartState: ReturnType<typeof chartStatus>['state']
  chartOverlay: ReturnType<typeof chartStatus>['overlay']
  label: string
  maxHeight?: number
  detailsId: string
  detailsLabel: string
  detailsSlot: string
  onDetailsKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  details: ReactNode
}

export function WaterfallFrame({ config, children }: { config: WaterfallFrameConfig; children: ReactNode }) {
  const { prefix } = config
  return (
    <section
      className={cn(prefix, config.className)}
      data-slot={config.slot}
      data-status={config.dataStatus}
      data-state={config.dataState}
      aria-busy={config.loading || undefined}
    >
      <header className={`${prefix}-head`}>
        <h4 className={`${prefix}-title`}>{config.title}</h4>
        {config.headerExtra}
      </header>
      {config.toolbar}
      <div className={`${prefix}-grid`}>
        <div className={`${prefix}-cols`} aria-hidden="true">
          <span>{config.nameHead}</span>
          <span className={`${prefix}-axis`}>
            {(config.ready ? config.ticks : []).map((tick, index) => (
              <i
                key={tick}
                style={{ left: config.positionOf(tick) }}
                data-align={index === 0 ? 'start' : index === config.ticks.length - 1 ? 'end' : 'mid'}
              >
                {config.formatTick(tick)}
              </i>
            ))}
          </span>
          {config.trailingHeads}
        </div>
        {config.marks.some((item) => item.label !== undefined) && (
          <div className={`${prefix}-cols ${prefix}-throw`} aria-hidden="true" data-slot={config.thresholdsSlot}>
            <span />
            <span className="k-th-vrail">
              <AxisThresholdLabels items={config.marks} />
            </span>
            {config.trailingThresholdPlaceholders}
          </div>
        )}
        {!config.ready && (
          <div className={`${prefix}-frame`} data-slot={config.frameSlot}>
            <ChartState state={config.chartState} tier="full" {...config.chartOverlay} />
          </div>
        )}
        <ul
          className={`${prefix}-tree`}
          role="tree"
          aria-label={config.label}
          hidden={!config.ready}
          style={config.maxHeight === undefined ? undefined : { maxHeight: config.maxHeight, overflowY: 'auto' }}
        >
          {children}
        </ul>
      </div>
      <div
        id={config.detailsId}
        className={`${prefix}-details`}
        role="region"
        aria-label={config.detailsLabel}
        data-slot={config.detailsSlot}
        onKeyDown={config.onDetailsKeyDown}
      >
        {config.details}
      </div>
    </section>
  )
}

export type WaterfallRowConfig = {
  prefix: 'k-cw' | 'k-tw'
  tree: WaterfallTreeHandle
  id: string
  depth: number
  hasChildren: boolean
  expanded: boolean
  slot: string
  status: string
  kind?: string
  priciest?: boolean
  slowest?: boolean
  ticks: readonly number[]
  positionOf: (tick: number) => string
  marks: readonly AxisThresholdItem[]
  nowLeft?: string
  barClassName: string
  barSlot: string
  barCredit?: boolean
  barStyle: CSSProperties
  labelContent: ReactNode
  trailingCells: ReactNode
}

export function WaterfallTreeRow({ config }: { config: WaterfallRowConfig }) {
  const { prefix, tree, id } = config
  return (
    <li
      ref={(node) => {
        if (node) tree.items.current.set(id, node)
        else tree.items.current.delete(id)
      }}
      role="treeitem"
      aria-level={config.depth + 1}
      aria-expanded={config.hasChildren ? config.expanded : undefined}
      aria-selected={tree.openId === id}
      aria-controls={tree.detailsId}
      tabIndex={id === tree.current ? 0 : -1}
      className={`${prefix}-row`}
      data-slot={config.slot}
      data-id={id}
      data-kind={config.kind}
      data-status={config.status}
      data-priciest={config.priciest ? '' : undefined}
      data-slowest={config.slowest ? '' : undefined}
      style={{ [`--${prefix}-depth`]: config.depth } as CSSProperties}
      onFocus={() => tree.setFocusId(id)}
      onClick={() => {
        tree.focus(id)
        tree.setOpen(tree.openId === id ? null : id)
      }}
      onKeyDown={(event) => tree.onKeyDown(event, id)}
    >
      <span className={`${prefix}-label`}>
        {config.hasChildren ? (
          <ChevronRightIcon
            className={`${prefix}-fold`}
            data-open={config.expanded ? '' : undefined}
            aria-hidden="true"
            onClick={(event) => {
              event.stopPropagation()
              tree.toggle(id)
            }}
          />
        ) : (
          <i className={`${prefix}-fold-gap`} aria-hidden="true" />
        )}
        {config.labelContent}
      </span>
      <span className={`${prefix}-track`} aria-hidden="true">
        {config.ticks.map((tick) => (
          <b key={tick} className={`${prefix}-gridline`} style={{ left: config.positionOf(tick) }} />
        ))}
        <AxisThresholdLines items={config.marks} />
        {config.nowLeft !== undefined && <b className={`${prefix}-nowline`} style={{ left: config.nowLeft }} />}
        <i
          className={config.barClassName}
          data-slot={config.barSlot}
          data-credit={config.barCredit ? '' : undefined}
          style={config.barStyle}
        />
      </span>
      {config.trailingCells}
    </li>
  )
}
