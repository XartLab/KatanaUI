// SPDX-License-Identifier: MIT
/**
 * Trace waterfall: one traced request as a span tree on a time axis, with durations, a short figure per span and the slowest step marked.
 * 链路瀑布（KATANAview #1908 第二批）：一次数据请求的链路：哪个源慢、哪次重试、解析花了多久。左边是 span 树（可折叠），右边是时间轴上的条，
 * 再右是耗时与调用方写的一个小数（行数、字节、HTTP 状态）。运行中的条长到 now 并画斜纹，失败的条是 danger 色，跑完的叶子里最慢的标「最慢」。
 * Enter / Space 打开这一步的详情（种类、状态、开始、耗时、说明、错误），再按一次收起。
 * 功能参照 affectUI 的 Trace Waterfall（affectui.com/components/trace-waterfall，2026-11-23 读，Pro 件，页上没写许可证：只读说明、实现原创）。
 * 跟它不同：不写 token 与花费（数据请求没有），换成调用方写的 metric；详情是表下的内嵌区，不弹对话框；轴的最小范围默认不设（它默认 10 秒，数据请求多在 1 秒内）。
 * 键盘是 APG 树：一个 Tab 停点，↑↓、→ 展开或到子、← 收起或回父、Home / End，Esc 收起详情。纯逻辑在 trace-model.ts。包里不带语言。
 * 图表契约接入（#291）：加载与出错盖在 span 树上（根还没回来时 root 可传 null，给了 emptyText 盖空态）；阈值是竖线（超时线、SLA，axis-threshold.tsx）。
 * 横轴是请求开始后的毫秒数，不是时刻，不接十字线联动与标注轨道；行是 span 不是序列，不设图例与提示框模式（详情区就是逐行的读数）；
 * 是一张随行数长高的表，不设 fill，变矮三档不适用；没有缺值（span 没结束是 running，画斜纹）。
 */
import { ChevronRightIcon } from 'lucide-react'
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { ChartState } from '../../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartStatusProps } from '../../lib/chart/chart-kit/chart-status.ts'
import { assignSeries } from '../../lib/chart/chart-kit/series-colors.ts'
import { AxisThresholdLabels, AxisThresholdLines, axisThresholds, type AxisThreshold } from './axis-threshold.tsx'
import {
  moveSpan,
  slowestSpan,
  spanEnd,
  traceAxis,
  traceExtent,
  traceStatus,
  visibleSpans,
  type SpanStatus,
  type TraceSpan,
} from './trace-model.ts'

/** Texts of TraceWaterfall (the package ships no text). */
export type TraceWaterfallLabels = {
  /** Status words, for spans and for the whole request. */
  status: Record<SpanStatus, string>
  /** Tag on the slowest step (「最慢」). */
  slowest: string
  /** Name of a span kind (「抓取」「重试」); defaults to the kind itself. */
  kind?: (kind: string) => string
  /** Column heads. */
  name: string
  duration: string
  metric: string
  /** Field names in the details area. */
  start: string
  detail: string
  error: string
  /** Accessible name of the details area. */
  details: string
}

export type TraceWaterfallProps = ChartStatusProps & {
  /** The request as a span tree; null while nothing has come back yet (pair it with loading, error or emptyText). 还没回来时可传 null。 */
  root: TraceSpan | null
  /** Heading. */
  title: ReactNode
  /** Accessible name of the tree. */
  label: string
  /** Clock in milliseconds from the start of the request; running spans grow to it. */
  now?: number
  /** Smallest axis range in milliseconds; defaults to the extent of the trace. */
  minRange?: number
  /** How milliseconds are written (durations and axis ticks). */
  formatMs: (ms: number) => string
  /** Mark the slowest finished leaf. */
  markSlowest?: boolean
  /** Controlled folded span ids. */
  collapsed?: readonly string[]
  /** Folded span ids when uncontrolled. */
  defaultCollapsed?: readonly string[]
  /** Called with the folded span ids after a fold or unfold. */
  onCollapsedChange?: (collapsed: readonly string[]) => void
  /** Controlled span id whose details are open; null when closed. */
  openId?: string | null
  /** Span id open first when uncontrolled. */
  defaultOpenId?: string | null
  /** Called when the open span changes. */
  onOpenChange?: (id: string | null) => void
  /** Texts. */
  labels: TraceWaterfallLabels
  /**
   * Vertical threshold lines on the time axis (a timeout, an SLA), in milliseconds; they do not stretch the axis, one past it is marked at the end.
   * 时间轴上的竖线（超时、SLA，毫秒）；不撑大轴。
   */
  thresholds?: readonly AxisThreshold[]
  /** Extra class name on the root. */
  className?: string
}

/** root 为 null 时给树用的占位（不画，只让钩子照常跑）。 */
const NO_ROOT: TraceSpan = { id: '', name: '', kind: '', start: 0, end: 0 }

const percent = (value: number, range: number) => `${(Math.min(1, Math.max(0, value / range)) * 100).toFixed(3)}%`

export function TraceWaterfall({
  root: rootProp,
  title,
  label,
  now,
  minRange,
  formatMs,
  markSlowest = true,
  collapsed: collapsedProp,
  defaultCollapsed = [],
  onCollapsedChange,
  openId: openProp,
  defaultOpenId = null,
  onOpenChange,
  labels,
  thresholds,
  loading,
  loadingText,
  emptyText,
  emptyDescription,
  error,
  className,
}: TraceWaterfallProps) {
  const root = rootProp ?? NO_ROOT
  const status = chartStatus({ loading, loadingText, emptyText, emptyDescription, error }, rootProp !== null)
  const [innerCollapsed, setInnerCollapsed] = useState<readonly string[]>(defaultCollapsed)
  const [innerOpen, setInnerOpen] = useState<string | null>(defaultOpenId)
  const [focusId, setFocusId] = useState(root.id)
  const items = useRef(new Map<string, HTMLElement>())
  const detailsId = useId()
  const collapsed = collapsedProp ?? innerCollapsed
  const openId = openProp !== undefined ? openProp : innerOpen
  const rows = visibleSpans(root, new Set(collapsed))
  const current = rows.some((row) => row.span.id === focusId) ? focusId : root.id
  const { range, ticks } = traceAxis(traceExtent(root, now), minRange)
  const slowest = markSlowest ? slowestSpan(root) : null
  const runStatus = traceStatus(root)
  const kinds: string[] = []
  const collect = (span: TraceSpan) => {
    if (!kinds.includes(span.kind)) kinds.push(span.kind)
    span.children?.forEach(collect)
  }
  collect(root)
  const tint = assignSeries(kinds)
  const kindName = labels.kind ?? ((kind: string) => kind)
  const find = (span: TraceSpan, id: string | null): TraceSpan | null =>
    id === null
      ? null
      : span.id === id
        ? span
        : (span.children ?? []).reduce<TraceSpan | null>((hit, c) => hit ?? find(c, id), null)
  const open = find(root, openId)
  const marks = thresholds && status.ready ? axisThresholds(thresholds, 0, range) : []

  const toggle = (id: string) => {
    const next = collapsed.includes(id) ? collapsed.filter((item) => item !== id) : [...collapsed, id]
    if (collapsedProp === undefined) setInnerCollapsed(next)
    onCollapsedChange?.(next)
  }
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
    const move = moveSpan(rows, id, event.key)
    if (move === undefined) return
    event.preventDefault()
    if ('toggle' in move) toggle(move.toggle)
    else focus(move.focus)
  }

  return (
    <section
      className={cn('k-tw', className)}
      data-slot="trace-waterfall"
      data-status={status.ready ? runStatus : undefined}
      data-state={status.state ?? undefined}
      aria-busy={loading || undefined}
    >
      <header className="k-tw-head">
        <h4 className="k-tw-title">{title}</h4>
        {status.ready && (
          <>
            <span className="k-tw-name">{root.name}</span>
            <span className="k-tw-run" data-slot="trace-status" data-status={runStatus} aria-live="polite">
              {labels.status[runStatus]} · {formatMs(spanEnd(root, now) - root.start)}
            </span>
          </>
        )}
      </header>
      <div className="k-tw-grid">
        <div className="k-tw-cols" aria-hidden="true">
          <span>{labels.name}</span>
          <span className="k-tw-axis">
            {(status.ready ? ticks : []).map((tick, index) => (
              <i
                key={tick}
                style={{ left: percent(tick, range) }}
                data-align={index === 0 ? 'start' : index === ticks.length - 1 ? 'end' : 'mid'}
              >
                {formatMs(tick)}
              </i>
            ))}
          </span>
          <span>{labels.duration}</span>
          <span>{labels.metric}</span>
        </div>
        {marks.some((item) => item.label !== undefined) && (
          <div className="k-tw-cols k-tw-throw" aria-hidden="true" data-slot="trace-thresholds">
            <span />
            <span className="k-th-vrail">
              <AxisThresholdLabels items={marks} />
            </span>
            <span />
            <span />
          </div>
        )}
        {!status.ready && (
          <div className="k-tw-frame" data-slot="trace-frame">
            <ChartState state={status.covered ? status.state : null} tier="full" {...status.overlay} />
          </div>
        )}
        <ul className="k-tw-tree" role="tree" aria-label={label} hidden={!status.ready}>
          {(status.ready ? rows : []).map((row) => {
            const span = row.span
            const status = span.status ?? 'done'
            const end = spanEnd(span, now)
            const took = end - span.start
            const name = [
              span.name,
              kindName(span.kind),
              labels.status[status],
              formatMs(took),
              span.metric,
              span.id === slowest ? labels.slowest : null,
            ]
            return (
              <li
                key={span.id}
                ref={(node) => {
                  if (node) items.current.set(span.id, node)
                  else items.current.delete(span.id)
                }}
                role="treeitem"
                aria-level={row.depth + 1}
                aria-expanded={row.hasChildren ? row.expanded : undefined}
                aria-selected={openId === span.id}
                aria-controls={detailsId}
                aria-label={name.filter(Boolean).join('，')}
                tabIndex={span.id === current ? 0 : -1}
                className="k-tw-row"
                data-slot="trace-span"
                data-id={span.id}
                data-status={status}
                data-slowest={span.id === slowest ? '' : undefined}
                style={{ '--k-tw-depth': row.depth } as CSSProperties}
                onFocus={() => setFocusId(span.id)}
                onClick={() => {
                  focus(span.id)
                  setOpen(openId === span.id ? null : span.id)
                }}
                onKeyDown={(event) => onKeyDown(event, span.id)}
              >
                <span className="k-tw-label">
                  {row.hasChildren ? (
                    <ChevronRightIcon
                      className="k-tw-fold"
                      data-open={row.expanded ? '' : undefined}
                      aria-hidden="true"
                      onClick={(event) => {
                        event.stopPropagation()
                        toggle(span.id)
                      }}
                    />
                  ) : (
                    <i className="k-tw-fold-gap" aria-hidden="true" />
                  )}
                  <span className="k-tw-span-name" title={span.name}>
                    {span.name}
                  </span>
                  {span.detail !== undefined && <span className="k-tw-detail">{span.detail}</span>}
                  {span.id === slowest && <small className="k-tw-slow">{labels.slowest}</small>}
                </span>
                <span className="k-tw-track" aria-hidden="true">
                  {ticks.map((tick) => (
                    <b key={tick} className="k-tw-gridline" style={{ left: percent(tick, range) }} />
                  ))}
                  <AxisThresholdLines items={marks} />
                  {now !== undefined && runStatus === 'running' && (
                    <b className="k-tw-nowline" style={{ left: percent(now, range) }} />
                  )}
                  <i
                    className="k-tw-bar"
                    data-slot="trace-bar"
                    style={{
                      left: percent(span.start, range),
                      width: `max(2px, ${percent(took, range)})`,
                      backgroundColor: status === 'failed' ? undefined : tint[span.kind],
                    }}
                  />
                </span>
                <span className="k-tw-took">{formatMs(took)}</span>
                <span className="k-tw-metric">{span.metric ?? ''}</span>
              </li>
            )
          })}
        </ul>
      </div>
      <div id={detailsId} className="k-tw-details" role="region" aria-label={labels.details} data-slot="trace-details">
        {open !== null && (
          <dl>
            <div>
              <dt>{labels.name}</dt>
              <dd>
                {open.name} · {kindName(open.kind)}
              </dd>
            </div>
            <div>
              <dt>{labels.start}</dt>
              <dd>{formatMs(open.start)}</dd>
            </div>
            <div>
              <dt>{labels.duration}</dt>
              <dd>
                {formatMs(spanEnd(open, now) - open.start)} · {labels.status[open.status ?? 'done']}
              </dd>
            </div>
            {open.metric !== undefined && (
              <div>
                <dt>{labels.metric}</dt>
                <dd>{open.metric}</dd>
              </div>
            )}
            {open.detail !== undefined && (
              <div>
                <dt>{labels.detail}</dt>
                <dd>{open.detail}</dd>
              </div>
            )}
            {open.error !== undefined && (
              <div data-part="error">
                <dt>{labels.error}</dt>
                <dd>{open.error}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </section>
  )
}
