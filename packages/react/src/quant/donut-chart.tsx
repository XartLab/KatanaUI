// SPDX-License-Identifier: MIT
// 环形图 DonutChart（#543）：几份占一个整体（持仓、板块占比），中心写合计，指到哪份就写哪份。功能与键位改自 Arc 的 donut-chart
// （github.com/kuratlielia/uiarc，MIT，Copyright (c) 2026 Elia Kuratli，main @ f2e04c3 与 v1 @ 25d6972，见 NOTICE 第 12 条）；
// 图例、三种状态、表格视图、变矮三档用 chart-kit（图表契约 #281），样子与动效按我们的 token。
// 跟 Arc 不同：环总能用键盘走（role=slider），中心的数直接换、不滚动；图例点一项只管显隐，选中走环。
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { animate } from 'motion/react'
import { ariaNumber } from '../lib/aria-number.ts'
import { ChartActions } from '../lib/chart/chart-kit/chart-actions.tsx'
import { ChartLegend, ChartLegendLayout, type ChartLegendLabels } from '../lib/chart/chart-kit/chart-legend.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartTable, type ChartViewProps } from '../lib/chart/chart-kit/chart-table.tsx'
import { assignSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { chartTierParts, useChartTier, useElementSize } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { useHeldHeight } from '../lib/chart/chart-kit/use-held-height.ts'
import { cn } from '../lib/cn.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { settle } from '../lib/motion.ts'
import { rovingKeys } from '../lib/roving-keys.ts'
import { clamp } from '../lib/num.ts'
import { fontFor, measureNumeric } from '../lib/text-measure.ts'
import {
  arcAt,
  DONUT_OTHER,
  foldSlices,
  ringLayout,
  sectorPath,
  shareText,
  type Arc,
  type DonutItem,
  type DonutSlice,
} from './donut-model.ts'

/** Every text and number format, written by the caller. */
export type DonutLabels = {
  /** Centre label at rest, above the total. */
  total: string
  /** Name of the folded small parts; without it nothing is folded. */
  other?: string
  /** Texts of the shared legend. */
  legend: ChartLegendLabels
  /** How a value is written. */
  value?: (value: number) => string
  /** How a share (0..1) is written; defaults to one decimal, such as 12.3%. */
  share?: (share: number) => string
}

export type DonutLayout = {
  /** Diameter in pixels (default 208, shrinks in a narrow container), or 'fill' to follow the container's height. */
  size?: number | 'fill'
  /** Ring thickness in pixels (default 24). */
  thickness?: number
  /** Parts below this share fold into "other" (default 0.04). */
  groupBelow?: number
  /** Most segments drawn, counting "other" (default 6). */
  maxSegments?: number
}

/** Selected and hidden parts; each is controlled when its value is given. */
export type DonutSelection = {
  /** Selected part, or null. */
  active?: string | null
  defaultActive?: string | null
  onActiveChange?: (key: string | null) => void
  /** Hidden parts; the rest of the ring redistributes. */
  hidden?: readonly string[]
  defaultHidden?: readonly string[]
  onHiddenChange?: (hidden: string[]) => void
}

export type DonutChartProps = {
  /** Accessible name of the chart. */
  label: string
  /** Parts of the whole, in ring order from the top clockwise. */
  items: readonly DonutItem[]
  /** Texts and number formats. */
  labels: DonutLabels
  /** Size, thickness and folding of small parts. */
  layout?: DonutLayout
  /** Selected and hidden parts, controlled or not. */
  selection?: DonutSelection
  /** Loading, empty and error states. */
  status?: ChartStatusProps
  /** Table view (always present; tableHead is name, value, share), export, full screen and source line. */
  view: ChartViewProps
  /** Extra class name on the root. */
  className?: string
}

/** 环外给选中那份滑出留的边、滑出的距离、份与份之间的缝（px）。 */
const MARGIN = 6
const LIFT = 4
const GAP = 2
const DEFAULT_SIZE = 208
/** 内圆半径到这么大（px）中心才放得下三行；更小只写数。 */
const ROOM_FOR_NAMES = 44
/** 中心大数的字号上下限（px）：按字宽缩到放得下。 */
const VALUE_MAX = 22
const VALUE_MIN = 11

const NONE: readonly string[] = []

/** 数据或显隐变了，每一段从屏幕上的位置走到新位置；路径直接写 DOM，不逐帧重渲染。 */
function useRingMotion(goal: ReadonlyMap<string, Arc>, draw: (arc: Arc) => string) {
  const paths = useRef(new Map<string, SVGPathElement>())
  const now = useRef(new Map<string, Arc>())
  const drawRef = useRef(draw)
  const reduced = useMotionReduced()
  const signature = [...goal].map(([key, arc]) => `${key}:${arc.start}:${arc.end}`).join('|')
  const paint = () => {
    for (const [key, node] of paths.current)
      node.setAttribute('d', drawRef.current(now.current.get(key) ?? { start: 0, end: 0 }))
  }
  useLayoutEffect(() => {
    drawRef.current = draw
  })
  useLayoutEffect(() => {
    const first = now.current.size === 0
    let edge = 0
    const moves = [...goal].map(([key, to]) => {
      const from = now.current.get(key) ?? { start: edge, end: edge }
      edge = from.end
      return { key, from, to }
    })
    const place = (t: number) => {
      const mix = (a: number, b: number) => a + (b - a) * t
      now.current = new Map(
        moves.map(({ key, from, to }) => [key, { start: mix(from.start, to.start), end: mix(from.end, to.end) }]),
      )
      paint()
    }
    if (first || reduced) {
      place(1)
      return
    }
    place(0)
    const run = animate(0, 1, { ...settle, onUpdate: place, onComplete: () => place(1) })
    return () => run.stop()
    // oxlint-disable-next-line react/exhaustive-deps
  }, [signature, reduced])
  return (key: string) => (node: SVGPathElement | null) => {
    if (node) paths.current.set(key, node)
    else paths.current.delete(key)
  }
}

export function DonutChart({
  label,
  items,
  labels,
  layout = {},
  selection = {},
  status: statusProps = {},
  view,
  className,
}: DonutChartProps) {
  const { size: wanted = DEFAULT_SIZE, thickness = 24, groupBelow = 0.04, maxSegments = 6 } = layout
  const writeValue = labels.value ?? String
  const writeShare = labels.share ?? shareText
  const root = useRef<HTMLElement>(null)
  const ringBox = useRef<HTMLDivElement>(null)
  const fill = wanted === 'fill'
  const measuredTier = useChartTier(root)
  const tier = fill ? measuredTier : 'full'
  const parts = chartTierParts(tier)
  const measured = useElementSize(ringBox)
  const measuredSize = Math.min(measured.width, measured.height)
  const size = measuredSize > 0 ? measuredSize : fill ? DEFAULT_SIZE : wanted
  const c = size / 2
  const outer = Math.max(4, c - MARGIN)
  const inner = Math.max(outer * 0.4, outer - thickness)

  const slices = foldSlices(items, { groupBelow, maxSegments, otherLabel: labels.other })
  const colors = assignSeries(items.map((item) => item.key))
  const colorOf = (slice: DonutSlice) =>
    slice.color ?? (slice.key === DONUT_OTHER ? 'var(--series-other)' : colors[slice.key]!)
  const [ownHidden, setOwnHidden] = useState<readonly string[]>(selection.defaultHidden ?? NONE)
  const hidden = (selection.hidden ?? ownHidden).filter((key) => slices.some((slice) => slice.key === key))
  const visible = slices.filter((slice) => !hidden.includes(slice.key))
  const total = visible.reduce((sum, slice) => sum + slice.value, 0)
  const [ownActive, setOwnActive] = useState<string | null>(selection.defaultActive ?? null)
  const selected = selection.active === undefined ? ownActive : selection.active
  const [preview, setPreview] = useState<string | null>(null)
  const current = visible.find((slice) => slice.key === preview) ?? visible.find((slice) => slice.key === selected)
  const select = (key: string | null) => {
    setOwnActive(key)
    selection.onActiveChange?.(key)
  }
  const [tableView, setTableView] = useState(false)
  const status = chartStatus(statusProps, total > 0)

  const arcs = ringLayout(slices, hidden)
  const draw = (arc: Arc) => sectorPath(c, outer, inner, arc, GAP)
  const register = useRingMotion(status.ready ? arcs : new Map(), draw)
  const describe = (slice: DonutSlice) => `${slice.label} ${writeValue(slice.value)} ${writeShare(slice.value / total)}`
  const hit = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const scale = size / (Math.min(box.width, box.height) || size)
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    return arcAt(arcs, x * scale, y * scale, outer, inner)
  }
  const onRingKey = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || visible.length === 0) return
    const at = current ? visible.indexOf(current) : -1
    const last = visible.length - 1
    const steps: Record<string, number> = {
      ArrowRight: at + 1,
      ArrowDown: at + 1,
      ArrowLeft: at < 0 ? last : at - 1,
      ArrowUp: at < 0 ? last : at - 1,
      Home: 0,
      End: last,
    }
    const next = steps[event.key]
    if (next !== undefined) setPreview(visible[(next + visible.length) % visible.length]!.key)
    else if ((event.key === 'Enter' || event.key === ' ') && current)
      select(selected === current.key ? null : current.key)
    else if (event.key === 'Escape' && current) {
      setPreview(null)
      if (selected !== null) select(null)
    } else return
    event.preventDefault()
  }

  const legendKey = (target: EventTarget) => {
    const key = (target as Element).closest<HTMLElement>('[data-slot="chart-legend-item"]')?.dataset.key
    return key !== undefined && !hidden.includes(key) ? key : null
  }
  const value = writeValue(current ? current.value : total)
  const room = inner * 2 - 16
  const natural = measureNumeric(value, fontFor(400, VALUE_MAX, '--font-num'))
  const valueSize = clamp(Math.floor((VALUE_MAX * room) / Math.max(natural, 1)), VALUE_MIN, VALUE_MAX)
  const table = tableView && parts.actions && status.ready
  const held = useHeldHeight(root, status.ready)
  const at = current ? visible.indexOf(current) : 0

  return (
    <figure
      ref={root}
      className={cn('k-donut', className)}
      data-slot="donut-chart"
      data-tier={tier}
      data-fill={fill ? '' : undefined}
      data-state={status.state ?? undefined}
      aria-busy={statusProps.loading || undefined}
      style={fill ? undefined : { minHeight: held }}
    >
      {parts.actions && (
        <div className="k-dist-bar">
          <ChartActions
            labels={view.actionLabels}
            tableView={tableView}
            onTableView={setTableView}
            onExport={view.onExport}
            onFullscreen={view.onFullscreen}
            onCopyImage={view.onCopyImage}
          />
        </div>
      )}
      {table ? (
        <ChartTable
          slot="donut-table"
          label={view.tableLabel}
          head={view.tableHead}
          numeric={[1, 2]}
          rows={visible
            .flatMap((slice) => slice.members ?? [slice])
            .map((item) => ({
              key: item.key,
              cells: [item.label, writeValue(item.value), writeShare(item.value / total)],
            }))}
        />
      ) : (
        <ChartLegendLayout
          fill={fill}
          legend={
            status.ready && parts.legend ? (
              <div
                className="k-donut-legend"
                style={fill ? undefined : { maxHeight: wanted }}
                onPointerOver={(event) => setPreview(legendKey(event.target))}
                onPointerLeave={() => setPreview(null)}
                onFocus={(event) => setPreview(legendKey(event.target))}
                onBlur={() => setPreview(null)}
                onKeyDown={(event) =>
                  rovingKeys(event.currentTarget, event, {
                    items: (list) => [...list.querySelectorAll<HTMLElement>('[data-slot="chart-legend-item"]')],
                    axis: 'both',
                    onlyWhenDisabled: false,
                  })
                }
              >
                <ChartLegend
                  swatch="square"
                  items={slices.map((slice) => ({
                    key: slice.key,
                    label: slice.label,
                    color: colorOf(slice),
                    value: hidden.includes(slice.key)
                      ? writeValue(slice.value)
                      : `${writeValue(slice.value)} · ${writeShare(slice.value / total)}`,
                  }))}
                  hidden={hidden}
                  onHiddenChange={(next) => {
                    if (next.length >= slices.length) return
                    setOwnHidden(next)
                    selection.onHiddenChange?.(next)
                  }}
                  labels={labels.legend}
                />
              </div>
            ) : null
          }
        >
          <div
            ref={ringBox}
            className="k-donut-ring"
            data-slot="donut-ring"
            style={fill ? undefined : { width: wanted }}
            {...(status.ready
              ? {
                  role: 'slider',
                  tabIndex: 0,
                  'aria-label': label,
                  'aria-valuemin': 1,
                  'aria-valuemax': ariaNumber(visible.length),
                  'aria-valuenow': ariaNumber(at + 1),
                  'aria-valuetext': current ? describe(current) : `${labels.total} ${value}`,
                  onKeyDown: onRingKey,
                  onBlur: () => setPreview(null),
                }
              : {})}
          >
            <svg
              viewBox={`0 0 ${size} ${size}`}
              aria-hidden="true"
              {...(status.ready
                ? {
                    onPointerMove: (event: MouseEvent<SVGSVGElement>) => setPreview(hit(event)),
                    onPointerLeave: () => setPreview(null),
                    onClick: (event: MouseEvent<SVGSVGElement>) => {
                      const key = hit(event)
                      if (key !== null) select(selected === key ? null : key)
                    },
                  }
                : {})}
            >
              {status.ready ? (
                slices.map((slice) => {
                  const arc = arcs.get(slice.key)!
                  const middle = ((arc.start + arc.end) / 2 - 0.25) * Math.PI * 2
                  return (
                    <path
                      key={slice.key}
                      ref={register(slice.key)}
                      className="k-donut-slice"
                      data-slot="donut-slice"
                      data-key={slice.key}
                      data-dim={current && current.key !== slice.key ? '' : undefined}
                      data-selected={selected === slice.key ? '' : undefined}
                      fill={colorOf(slice)}
                      d={draw(arc)}
                      style={
                        {
                          '--k-donut-x': `${Math.cos(middle) * LIFT}px`,
                          '--k-donut-y': `${Math.sin(middle) * LIFT}px`,
                        } as CSSProperties
                      }
                    />
                  )
                })
              ) : (
                <circle className="k-donut-track" cx={c} cy={c} r={(outer + inner) / 2} strokeWidth={outer - inner} />
              )}
            </svg>
            {status.ready && tier !== 'minimal' && (
              <div className="k-donut-center" aria-hidden="true" style={{ width: room }}>
                {inner >= ROOM_FOR_NAMES && (
                  <span className="k-donut-name">{current ? current.label : labels.total}</span>
                )}
                <span className="k-donut-value" data-slot="donut-value" style={{ fontSize: valueSize }}>
                  {value}
                </span>
                {inner >= ROOM_FOR_NAMES && (
                  <span className="k-donut-share">{current ? writeShare(current.value / total) : ' '}</span>
                )}
              </div>
            )}
            <ChartState state={status.state} tier={tier} {...status.overlay} />
          </div>
        </ChartLegendLayout>
      )}
      {view.source !== undefined && tier !== 'minimal' && (
        <figcaption className="k-dist-source">{view.source}</figcaption>
      )}
    </figure>
  )
}
