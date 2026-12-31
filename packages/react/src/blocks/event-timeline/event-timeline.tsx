// SPDX-License-Identifier: MIT
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/cn.ts'
import { useItemLink } from '../../lib/data-link.ts'
import { useDataLinkConfig } from '../../lib/link-group.tsx'
import { useEnterMarks } from '../../lib/live.ts'
import { useOverlayInsets } from '../../lib/overlay-room.ts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '../../primitives/dropdown-menu.tsx'
import {
  EVENT_KINDS,
  clock,
  clusterMarkers,
  markerRows,
  timelineTicks,
  timelineTipLayout,
  dayKey,
  dayMinuteToTime,
  reviewSession,
  linkedRange,
  reviewRange,
  brushSeconds,
  type ReviewRange,
  estimateLabelWidth,
  fractionToMinute,
  gapBands,
  minuteOfDay,
  minuteToFraction,
  placeLabels,
  type EventKind,
  type SessionMinutes,
  type TimelineEvent,
} from './event-timeline-model.ts'

// 照设计稿 EventTimeline 卡（design/katana-console/project/components/EventTimeline/README.md，2026-11-14 读）：
// 一条 2px 的轴按交易时段排（午休压成短带），形状 + 状态色区分类别，同一分钟聚成带计数的标记，标签上下交错，
// 「现在」橙竖线，跨日一天一条泳道；悬停 / 聚焦出 LCD 风 tooltip，点击选中，拖选一段。发光只给异动。
// 事件从哪来由调用方定，件只合并排序；字（类别名、「现在」、表格列）都由调用方给，包里没有语言。

export type EventTimelineLabels = {
  kinds: Record<EventKind, string>
  now: string
  /** 顶行的事件数，如「共 8 条」。 */
  count: (n: number) => string
  /** 聚合标记的读屏名，如「3 个事件」。 */
  cluster: (n: number) => string
  /** 买 / 卖 / 时间 / 类别 / 内容 / 关联：tooltip 与表格视图用。 */
  buy: string
  sell: string
  time: string
  kind: string
  content: string
  ref: string
  /** 切到表格视图 / 切回时间线的按钮名。 */
  showTable: string
  showTimeline: string
  /** 一天的标题，如「11-14」。 */
  day: (day: string, count: number) => ReactNode
  empty: ReactNode
}

export type EventTimelineProps = {
  events: readonly TimelineEvent[]
  /** 显示时区（IANA 名，如 Asia/Shanghai）：决定每个事件落在哪一天、钟点写几点。 */
  timeZone: string
  /** 交易时段（当天零点起的分钟）：段与段之间的空档压成一小段。 */
  session: SessionMinutes
  /** 「现在」：画一条橙竖线（回放时是回放的当前刻）。 */
  now?: number
  /** 顶行左侧的范围说明（品种 + 账户），由调用方按联动上下文写。 */
  scope?: ReactNode
  labels: EventTimelineLabels
  /** 整条时间线的读屏名。 */
  label: string
  /** 选中一个事件。独立模式点击聚合标记轮换，联动模式可从聚合标记中直接选一笔。 */
  onSelect?: (event: TimelineEvent) => void
  /** @deprecated Use `onSelect`; kept for one version. */
  onPick?: (event: TimelineEvent) => void
  /** 拖选一段轴松手后给出起止毫秒，包含终点。 */
  onBrush?:
    | ((range: ReviewRange) => void)
    | {
        scopeKey: string
        /** 外部成交表与时间轴共用的定位。省略时保留上一次选择。 */
        selectedId?: string | null
        reset: string
        previous: string
        next: string
        onRangeChange?: (range: ReviewRange | null) => void
      }
  className?: string
}

/** 轴左右两侧留给边缘标签的空白（px），与 css 的 .k-tl-track 的 margin 一致。 */
const TRACK_MARGIN = 28

const SHAPES: Record<EventKind, ReactNode> = {
  anomaly: <circle cx="5" cy="5" r="4" />,
  notice: <rect x="1" y="1" width="8" height="8" />,
  fill: <path d="M5 1 9 9H1Z" />,
  alert: <rect x="1" y="1" width="8" height="8" />,
  run: <path d="M5 0.5 9.5 5 5 9.5 0.5 5Z" />,
}

function Glyph({ kind, side }: { kind: EventKind; side?: 'buy' | 'sell' }) {
  return (
    <svg
      className="k-tl-glyph"
      viewBox="0 0 10 10"
      width="8"
      height="8"
      aria-hidden="true"
      data-kind={kind}
      data-side={kind === 'fill' ? (side ?? 'buy') : undefined}
    >
      {SHAPES[kind]}
    </svg>
  )
}

function sideOf(events: readonly TimelineEvent[]): 'buy' | 'sell' | undefined {
  const sides = new Set(events.filter((e) => e.kind === 'fill').map((e) => e.side ?? 'buy'))
  return sides.size === 1 ? [...sides][0] : undefined
}

// 手动顶层沿用当前面板的主题，也不会被滚动容器裁掉。只有正在看的标记需要监听布局。
function TimelineTip({ anchor, children }: { anchor: HTMLButtonElement; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const insets = useOverlayInsets(anchor)
  useLayoutEffect(() => {
    const tip = ref.current
    const view = anchor.ownerDocument.defaultView
    if (!tip || !view || !anchor.isConnected) return
    const root = anchor.ownerDocument.documentElement
    let clipped = false
    const place = () => {
      const layout =
        !clipped &&
        anchor.isConnected &&
        timelineTipLayout(
          anchor.getBoundingClientRect(),
          { width: root.clientWidth, height: root.clientHeight },
          insets,
        )
      if (!layout) {
        tip.style.display = 'none'
        return
      }
      tip.style.display = ''
      tip.style.maxWidth = layout.maxWidth + 'px'
      tip.style.maxHeight = layout.maxHeight + 'px'
      const { left, top } = layout.place({ width: tip.offsetWidth, height: tip.offsetHeight })
      tip.style.left = left + 'px'
      tip.style.top = top + 'px'
    }
    tip.showPopover()
    place()
    const resize = new ResizeObserver(place)
    resize.observe(tip)
    resize.observe(anchor)
    if (anchor.parentElement) resize.observe(anchor.parentElement)
    // 标记可能完全滚出了面板，但坐标仍在浏览器视口里。
    const visibility = new IntersectionObserver((entries) => {
      const box = entries.at(-1)?.intersectionRect
      clipped = !box || !box.width || !box.height
      place()
    })
    visibility.observe(anchor)
    view.addEventListener('scroll', place, { capture: true, passive: true })
    view.addEventListener('resize', place)
    return () => {
      view.removeEventListener('scroll', place, { capture: true })
      view.removeEventListener('resize', place)
      resize.disconnect()
      visibility.disconnect()
      if (tip.matches(':popover-open')) tip.hidePopover()
    }
  }, [anchor, insets])
  return (
    <div
      ref={ref}
      className="k-tl-tip"
      role="tooltip"
      popover="manual"
      style={{ position: 'fixed', inset: 'auto', margin: 0, translate: 'none', minWidth: 0 }}
    >
      {children}
    </div>
  )
}

function Lane({
  day,
  onBrush,
  range,
  events,
  props,
  active,
  fresh,
}: {
  day: string
  onBrush?: (range: ReviewRange) => void
  range?: ReviewRange
  events: readonly TimelineEvent[]
  props: EventTimelineProps & { selectedId?: string | null; linked: boolean }
  active: ReadonlySet<EventKind>
  /** 刚到的事件 id（高亮 1.2 秒）。 */
  fresh: ReadonlySet<string>
}) {
  const { timeZone, now, labels } = props
  const review = typeof props.onBrush === 'object'
  const elapsed = review || !!range
  const session = elapsed ? reviewSession(day, timeZone, props.session, range) : props.session
  const onSelect = props.onSelect ?? props.onPick
  const clustered = clusterMarkers(
    events.filter((e) => active.has(e.kind)),
    timeZone,
    session,
    undefined,
    elapsed,
  )
  const [hover, setHover] = useState<{ key: string; anchor: HTMLButtonElement } | null>(null)
  const [brush, setBrush] = useState<{ a: number; b: number } | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [trackWidth, setTrackWidth] = useState(600)
  const markers = markerRows(clustered, trackWidth)
  const ticks = timelineTicks(session, trackWidth, elapsed, timeZone)
  const observer = useRef<ResizeObserver | null>(null)
  const setTrack = useCallback((el: HTMLDivElement | null) => {
    trackRef.current = el
    observer.current?.disconnect()
    if (!el) return
    setTrackWidth(el.clientWidth)
    observer.current = new ResizeObserver(() => setTrackWidth(el.clientWidth))
    observer.current.observe(el)
  }, [])
  const nowX =
    now !== undefined && dayKey(now, timeZone) === day && (!range || (now >= range.from && now <= range.to))
      ? minuteToFraction(elapsed ? now / 60000 : minuteOfDay(now, timeZone), session)
      : null
  const frac = (e: PointerEvent) => {
    const box = trackRef.current!.getBoundingClientRect()
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
  }
  const brushRange = (start: number, end: number) => {
    if (Math.abs(start - end) <= 0.01) return
    const at = (x: number) =>
      elapsed
        ? Math.round(fractionToMinute(x, session) * 60000)
        : dayMinuteToTime(day, fractionToMinute(x, session), timeZone)
    const from = at(Math.min(start, end))
    const to = at(Math.max(start, end))
    if (to <= from) return
    const result = review ? brushSeconds(from, to) : { from, to }
    // 外部传入的窗口可能窄于一秒。再次框选不能因秒对齐带入窗口外的成交。
    return range && props.linked
      ? { from: Math.max(range.from, result.from), to: Math.min(range.to, result.to) }
      : result
  }
  const preview = brush && brushRange(brush.a, brush.b)
  const finishBrush = (event: PointerEvent) => {
    if (!event.isPrimary || !brush) return
    const result = brushRange(brush.a, frac(event))
    setBrush(null)
    if (result) onBrush?.(result)
  }
  const open = markers.find((m) => m.key === hover?.key)
  const nowPx = nowX === null ? null : nowX * trackWidth
  const reserved = (level: number, extra: number): [number, number][] => [
    ...(nowPx === null ? [] : [[nowPx - 4, nowPx + extra] as [number, number]]),
    ...markers
      .filter((m) => m.level === level)
      .map((m): [number, number] => [m.x * trackWidth - 12, m.x * trackWidth + 12]),
  ]
  const placement = placeLabels(
    markers.map((m) => ({
      key: m.key,
      center: m.x * trackWidth,
      width: m.level || m.events.length > 1 ? 0 : estimateLabelWidth(m.events[0]!.label),
      badge: m.events.length > 1 ? 16 : undefined,
    })),
    {
      up: reserved(-1, 6 + estimateLabelWidth(labels.now)),
      down: reserved(1, 3),
    },
    [-TRACK_MARGIN, trackWidth + TRACK_MARGIN],
  )
  return (
    <div className="k-tl-lane" data-day={day}>
      <div
        ref={setTrack}
        className="k-tl-track"
        onPointerDown={(e) => {
          // 聚合菜单通过 Portal 渲染，菜单内的指针事件仍会沿 React 树冒泡到轴。
          if (
            !onBrush ||
            e.button !== 0 ||
            !e.isPrimary ||
            !e.currentTarget.contains(e.target as Node) ||
            (e.target as Element).closest('button,[role=tooltip],[role=menu]')
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          setBrush({ a: frac(e), b: frac(e) })
        }}
        onPointerMove={(e) => e.isPrimary && brush && setBrush({ a: brush.a, b: frac(e) })}
        onPointerUp={finishBrush}
        onLostPointerCapture={(e) => e.isPrimary && setBrush(null)}
        onPointerCancel={(e) => e.isPrimary && setBrush(null)}
      >
        {ticks.map((tick) => (
          <span className="k-tl-tick" key={tick.x} style={{ left: tick.x * 100 + '%' }} aria-hidden="true">
            {tick.label}
          </span>
        ))}
        <div className="k-tl-axis" aria-hidden="true" />
        {gapBands(session).map((band) => (
          <div
            key={band.from}
            className="k-tl-gap"
            aria-hidden="true"
            style={{ left: `${band.from * 100}%`, width: `${(band.to - band.from) * 100}%` }}
          />
        ))}
        {nowX !== null && (
          <div className="k-tl-now" style={{ left: `${nowX * 100}%` }} data-slot="event-timeline-now">
            <span>{labels.now}</span>
          </div>
        )}
        {preview && (
          <span className="k-tl-preview k-tl-scope" data-slot="brush-preview">
            {clock(preview.from, timeZone)}–{clock(preview.to, timeZone)} ·{' '}
            {labels.count(
              events.filter((e) => active.has(e.kind) && e.at >= preview.from && e.at <= preview.to).length,
            )}
          </span>
        )}
        {brush && (
          <div
            className="k-tl-brush"
            aria-hidden="true"
            style={{ left: `${Math.min(brush.a, brush.b) * 100}%`, width: `${Math.abs(brush.a - brush.b) * 100}%` }}
          />
        )}
        {markers.map((marker) => {
          const first = marker.events[0]!
          const many = marker.events.length > 1
          const selected = marker.events.findIndex((e) => e.id === props.selectedId)
          const next = marker.events[(selected + 1) % marker.events.length]!
          const choose = many && props.linked
          const name = many
            ? labels.cluster(marker.events.length)
            : `${clock(first.at, timeZone).slice(0, 5)} ${first.label}`
          const trigger = (
            <button
              key={marker.key}
              type="button"
              className={cn(
                'k-press-flat',
                'k-tl-marker',
                marker.events.some((e) => fresh.has(e.id)) && 'k-live-enter',
              )}
              aria-current={selected >= 0 || undefined}
              data-event-id={props.linked ? marker.events[selected]?.id : undefined}
              data-level={marker.level}
              data-kind={marker.kind}
              data-side={placement.get(marker.key) ?? undefined}
              style={{ left: `${marker.x * 100}%` }}
              aria-label={`${labels.kinds[marker.kind]} ${name}`}
              onPointerEnter={(e) => setHover({ key: marker.key, anchor: e.currentTarget })}
              onPointerLeave={() => setHover((h) => (h?.key === marker.key ? null : h))}
              onFocus={(e) => setHover({ key: marker.key, anchor: e.currentTarget })}
              onBlur={() => setHover((h) => (h?.key === marker.key ? null : h))}
              onClick={choose ? undefined : () => onSelect?.(next)}
            >
              <Glyph kind={marker.kind} side={sideOf(marker.events)} />
              {many ? (
                <span className="k-tl-count">{marker.events.length}</span>
              ) : placement.get(marker.key) ? (
                <span className="k-tl-label" aria-hidden="true">
                  {first.label}
                </span>
              ) : null}
            </button>
          )
          if (!choose) return trigger
          return (
            <DropdownMenu key={marker.key}>
              <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
              <DropdownMenuContent aria-label={name}>
                <DropdownMenuRadioGroup value={marker.events[selected]?.id ?? ''}>
                  {marker.events.map((event) => (
                    <DropdownMenuRadioItem key={event.id} value={event.id} onSelect={() => onSelect?.(event)}>
                      <span className="k-tl-num">{clock(event.at, timeZone)}</span>
                      <Glyph kind={event.kind} side={event.side} />
                      {event.label}
                      <span className="k-tl-num">{event.link?.fill ?? event.ref ?? event.id}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        })}
        {open && hover && (
          <TimelineTip anchor={hover.anchor}>
            {open.events.slice(0, 6).map((e) => (
              <div key={e.id} className="k-tl-tip-row">
                <span className="k-tl-tip-time">
                  {dayKey(e.at, timeZone)} {clock(e.at, timeZone)}
                </span>
                <Glyph kind={e.kind} side={e.side} />
                <span className="k-tl-tip-text">
                  {e.kind === 'fill' ? `${e.side === 'sell' ? labels.sell : labels.buy} ` : ''}
                  {e.label}
                </span>
                {(e.ref ?? e.symbol ?? e.account) && (
                  <span className="k-tl-tip-ref">{[e.symbol, e.account, e.ref].filter(Boolean).join(' · ')}</span>
                )}
              </div>
            ))}
            {open.events.length > 6 && <div className="k-tl-tip-more">+{open.events.length - 6}</div>}
          </TimelineTip>
        )}
      </div>
    </div>
  )
}

export function EventTimeline(props: EventTimelineProps) {
  const config = useDataLinkConfig()
  return (
    <TimelineBody
      key={JSON.stringify([
        typeof props.onBrush === 'object' ? props.onBrush.scopeKey : null,
        props.timeZone,
        props.session,
        config?.group,
      ])}
      {...props}
    />
  )
}

function TimelineBody(props: EventTimelineProps) {
  const { timeZone, labels, label, scope, className } = props
  const review = typeof props.onBrush === 'object' ? props.onBrush : undefined
  const linked = useItemLink(props.events)
  const [localRange, setRange] = useState<ReviewRange>()
  const [picked, setCurrent] = useState<string>()
  const range = linked.enabled ? reviewRange(linked.state.range) : localRange
  const current = review?.selectedId !== undefined ? review.selectedId : linked.enabled ? linked.selected?.id : picked
  const events = range ? props.events.filter((e) => e.at >= range.from && e.at <= range.to) : props.events
  const pick = (e: TimelineEvent) => {
    if (linked.enabled) linked.pick(e)
    else setCurrent(e.id)
    ;(props.onSelect ?? props.onPick)?.(e)
  }
  const brush = (r: ReviewRange | null) => {
    if (linked.enabled) linked.select({ range: r && linkedRange(r) })
    else if (review) {
      setRange(r ?? undefined)
      setCurrent(undefined)
    }
    if (r && typeof props.onBrush === 'function') props.onBrush(r)
    else review?.onRangeChange?.(r)
  }

  const [active, setActive] = useState<ReadonlySet<EventKind>>(() => new Set(EVENT_KINDS))
  const [table, setTable] = useState(false)
  const id = useId()
  // 新事件高亮：事件 id 上一次没有、这一次有的算新（首次渲染的全算旧）；聚合标记里有新事件就整个标记高亮。
  const fresh = useEnterMarks(events.map((e) => e.id))
  const visible = events.filter((e) => active.has(e.kind))
  const body = useRef<HTMLDivElement>(null)
  const selectedAt = linked.enabled ? visible.find((e) => e.id === current)?.at : undefined
  useEffect(() => {
    if (selectedAt !== undefined) {
      body.current
        ?.querySelector<HTMLElement>('[aria-current="true"]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }, [current, selectedAt, table])
  const ordered = review ? visible.toSorted((a, b) => a.at - b.at) : []
  const index = ordered.findIndex((e) => e.id === current)
  const days = [
    ...new Set([
      ...events.map((e) => dayKey(e.at, timeZone)),
      ...(!range && props.now ? [dayKey(props.now, timeZone)] : []),
    ]),
  ].sort()
  const toggle = (kind: EventKind) =>
    setActive((prev) => {
      const next = new Set(prev)
      if (next.has(kind)) next.delete(kind)
      else next.add(kind)
      return next
    })
  return (
    <div className={cn('k-tl', className)} role="region" aria-label={label} data-slot="event-timeline">
      <div className="k-tl-top">
        {scope && <span className="k-tl-scope">{scope}</span>}
        <div className="k-tl-kinds" role="group" aria-label={labels.kind}>
          {EVENT_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              className="k-tl-kind k-press-flat"
              aria-pressed={active.has(kind)}
              data-kind={kind}
              onClick={() => toggle(kind)}
            >
              <Glyph kind={kind} side={kind === 'fill' ? 'buy' : undefined} />
              {labels.kinds[kind]}
            </button>
          ))}
        </div>
        <output className="k-tl-total" htmlFor={id}>
          {labels.count(visible.length)}
        </output>
        <button type="button" className="k-tl-view k-press" onClick={() => setTable((t) => !t)}>
          {table ? labels.showTimeline : labels.showTable}
        </button>
      </div>
      <div id={id} ref={body} className="k-tl-body">
        {visible.length === 0 ? (
          <p className="k-tl-empty" role="status">
            {labels.empty}
          </p>
        ) : table ? (
          <table className="k-tl-table">
            <thead>
              <tr>
                <th>{labels.time}</th>
                <th>{labels.kind}</th>
                <th>{labels.content}</th>
                <th>{labels.ref}</th>
              </tr>
            </thead>
            <tbody>
              {/* js/copying-array-methods：toSorted 替代「展开复制再 sort」。 */}
              {visible
                .toSorted((a, b) => a.at - b.at)
                .map((e) => (
                  <tr
                    key={e.id}
                    aria-current={current === e.id || undefined}
                    data-event-id={linked.enabled ? e.id : undefined}
                    className={fresh.has(e.id) ? 'k-live-enter' : undefined}
                  >
                    <td className="k-tl-num">
                      {dayKey(e.at, timeZone)} {clock(e.at, timeZone)}
                    </td>
                    <td>{labels.kinds[e.kind]}</td>
                    <td>
                      {linked.enabled || review || props.onSelect || props.onPick ? (
                        <button type="button" className="k-tl-view k-press" onClick={() => pick(e)}>
                          {e.label}
                        </button>
                      ) : (
                        e.label
                      )}
                    </td>
                    <td className="k-tl-num">{[e.symbol, e.account, e.ref].filter(Boolean).join(' · ')}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          days.map((day) => (
            <div key={day} className="k-tl-day">
              {days.length > 1 && (
                <h3 className="k-tl-head">
                  {labels.day(day, visible.filter((e) => dayKey(e.at, timeZone) === day).length)}
                </h3>
              )}
              <Lane
                day={day}
                events={events.filter((e) => dayKey(e.at, timeZone) === day)}
                range={range}
                onBrush={props.onBrush || linked.enabled ? brush : undefined}
                props={{ ...props, selectedId: current, linked: linked.enabled, onSelect: pick }}
                active={active}
                fresh={fresh}
              />
            </div>
          ))
        )}
      </div>
      {(review || range) && (
        <div className="k-tl-top" data-slot="review-controls">
          {range && (
            <>
              <output className="k-tl-scope" data-slot="review-window" data-from={range.from} data-to={range.to}>
                {dayKey(range.from, timeZone)} {clock(range.from, timeZone)}–{clock(range.to, timeZone)}
              </output>
              <button
                className="k-tl-view k-press"
                type="button"
                aria-label={review ? undefined : labels.time + ' ×'}
                onClick={() => brush(null)}
              >
                {review?.reset ?? '×'}
              </button>
            </>
          )}
          {review && (
            <>
              <button
                className="k-tl-view k-press"
                type="button"
                disabled={index <= 0}
                onClick={() => pick(ordered[index - 1]!)}
              >
                {review.previous}
              </button>
              {index >= 0 && (
                <span className="k-tl-num">
                  {index + 1} / {ordered.length}
                </span>
              )}
              <button
                className="k-tl-view k-press"
                type="button"
                disabled={index + 1 >= ordered.length}
                onClick={() => pick(ordered[index + 1]!)}
              >
                {review.next}
              </button>
              {index >= 0 && (
                <output>
                  {clock(ordered[index]!.at, timeZone)} · {ordered[index]!.label}
                </output>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
