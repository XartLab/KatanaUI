// SPDX-License-Identifier: MIT
// 参照 uiarc.dev/components/agent-handoffs 的公开交互说明与预览，自行实现。节点、数量单位、时标和说明由调用方提供。
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react'
import { ariaNumber, setAriaNumber } from '../lib/aria-number.ts'
import { useItemLink, type DataLinkConfig, type DataPoint } from '../lib/data-link.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { useMotionFrames } from '../lib/use-motion-frames.ts'
import { useOnScreen } from '../motion/shared.ts'
import {
  handoffAt,
  handoffKey,
  handoffProgress,
  handoffTime,
  handoffTimeline,
  retainHandoff,
  type HandoffCursor,
} from './agent-handoffs-model.ts'
import { useHandoffField } from './agent-handoffs-field.ts'

export type HandoffAgent = {
  id: string
  name: string
  /** A caller-owned mark takes precedence over the animated dot glyph. */
  mark?: ReactNode
  glyph?: 'merge' | 'orbit' | 'grid' | 'pulse'
}

export type Handoff = {
  /** Stable identity for retaining the step across updates to a live trace. */
  id?: string
  /** Coordinates shared with linked views. */
  link?: DataPoint
  from: string
  to: string
  note: string
  /** Original duration, in seconds. Zero-duration events remain selectable. */
  seconds: number
  /** Amount carried by this step. Controls the width of its dot band. */
  value: number
  unit?: string
}

export type AgentHandoffsProps = {
  /** Visible heading and accessible name. */
  title: string
  /** Nodes in reading order. Forward paths run above the nodes, return paths below. */
  agents: readonly HandoffAgent[]
  /** Ordered transfers between distinct nodes. */
  handoffs: readonly Handoff[]
  /** Link manually selected steps. An explicit playback time takes precedence. */
  dataLink?: DataLinkConfig
  /** Accessible control names and optional empty-state text. */
  labels: { play: string; pause: string; replay: string; seek: string; empty?: string }
  /** Time values use original seconds. Set duration to fit the trace to a presentation in wall-clock seconds, or speed for original seconds per second (default 14). */
  playback?: {
    time?: number
    defaultTime?: number
    onTimeChange?: (seconds: number) => void
    duration?: number
    speed?: number
    formatTime?: (seconds: number) => string
    formatValue?: (value: number) => string
  }
  /** User committed a step with the rail or keyboard. Playback does not change the app selection. */
  onSelect?: (index: number, handoff: Handoff) => void
  /** Additional class for the root element. */
  className?: string
  /** Additional styles for the root element. */
  style?: CSSProperties
}

const patterns = {
  merge: '1000101010001000010000100',
  orbit: '0111010001101011000101110',
  grid: '1010101010101010101010101',
  pulse: '0010000100101011010101010',
  trace: '1000110010111001001010001',
}

function Glyph({ shape }: { shape: keyof typeof patterns }) {
  return (
    <svg className="k-ah-glyph" viewBox="0 0 20 20" aria-hidden="true">
      {Array.from(patterns[shape], (bit, i) => (
        <circle
          key={i}
          cx={(i % 5) * 4 + 2}
          cy={Math.floor(i / 5) * 4 + 2}
          r={bit === '1' ? 1.55 : 1.13}
          fill="currentColor"
          opacity={bit === '1' ? 1 : 0.18}
          style={bit === '1' ? ({ '--k-ah-offset': (i % 5) + Math.floor(i / 5) } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  )
}

/** Scrubbable, user-initiated playback of a sequence of handoffs. */
export function AgentHandoffs({
  agents,
  handoffs,
  dataLink,
  labels,
  title,
  playback,
  onSelect,
  className,
  style,
}: AgentHandoffsProps) {
  const host = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const pointer = useRef<number | null>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(host)
  const { duration, speed, time, defaultTime = 0, formatTime, formatValue, onTimeChange } = playback ?? {}
  const timeline = useMemo(
    () => handoffTimeline(agents, handoffs, duration, speed),
    [agents, handoffs, duration, speed],
  )
  const items = useMemo(() => timeline.legs.map((step) => step.item), [timeline])
  const linked = useItemLink(dataLink, items)
  // 直接定位步骤，不能用秒数反查：多个回报可能在同一个时刻。
  const selected =
    time === undefined && linked.selected ? timeline.legs.find((leg) => leg.item === linked.selected) : undefined
  const target = selected?.item.id ?? selected?.index
  const draw = useHandoffField(canvas, timeline, reduced)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(() => selected?.at ?? handoffProgress(timeline, time ?? defaultTime))
  const shown = handoffAt(timeline, progress)
  const cursor = useRef(shown)
  const previous = useRef({ timeline, time, target })
  const emitted = useRef<number | undefined>(undefined)
  const done = shown.progress >= 1
  const current = shown.leg
  const displayTime = formatTime ?? ((n: number) => handoffTime(timeline.seconds < 1 ? n : Math.floor(n)))
  const jobTime = displayTime(timeline.seconds)
  const describe = (point: HandoffCursor) => {
    const { leg } = point
    return leg
      ? [
          displayTime(point.time) + ' / ' + jobTime,
          agents[leg.from].name + ' → ' + agents[leg.to].name,
          leg.item.note,
        ].join(' · ')
      : ''
  }

  // 逐帧只更新画布、时间和游标。跨到下一步才让 React 切换节点、说明与单位。
  function paint(point: HandoffCursor) {
    cursor.current = point
    if (!point.leg) return
    draw.current(point)
    if (marker.current) marker.current.style.transform = 'translateX(' + point.progress * 100 + '%)'
    if (rail.current) {
      setAriaNumber(rail.current, 'aria-valuenow', point.time)
      rail.current.setAttribute('aria-valuetext', describe(point))
    }
    const stamp = displayTime(point.time)
    if (clock.current && clock.current.textContent !== stamp) clock.current.textContent = stamp
    host.current?.style.setProperty('--k-ah-beat', String(reduced ? 0 : point.progress * timeline.runtime * 6))
  }
  const notify = (point: HandoffCursor) => {
    emitted.current = point.time
    onTimeChange?.(point.time)
  }

  useLayoutEffect(() => {
    const prior = previous.current
    let next = cursor.current.progress
    const follow = time === undefined && target !== prior.target
    if (follow) {
      // 本件刚提交的拖动保留落点。外部切换或清除只移动本地游标，不再发布。
      if (!selected || selected !== cursor.current.leg) next = selected?.at ?? handoffProgress(timeline, defaultTime)
    } else if (time !== undefined && time !== prior.time && time !== emitted.current)
      next = handoffProgress(timeline, time)
    else if (timeline !== prior.timeline)
      next = cursor.current.leg
        ? retainHandoff(timeline, cursor.current)
        : handoffProgress(timeline, time ?? defaultTime)
    if (time !== prior.time) emitted.current = undefined
    previous.current = { timeline, time, target }
    const point = handoffAt(timeline, next)
    cursor.current = point
    const finished = point.progress >= 1
    if (point.index !== shown.index || finished !== done) setProgress(point.progress)
    if (playing && (follow || !point.leg || finished)) setPlaying(false)
  }, [timeline, time, defaultTime, shown.index, done, playing, selected, target])

  // 数据刷新和主题切换可能替换画布或文字节点，重新绘制当前位置，不在这里触发状态更新。
  useLayoutEffect(() => {
    paint(cursor.current)
  })

  useMotionFrames(playing && onScreen && !!current, (_, dt) => {
    const before = cursor.current
    const next = handoffAt(timeline, before.progress + dt / (timeline.runtime * 1000))
    paint(next)
    if (next.index !== before.index || next.progress === 1) {
      setProgress(next.progress)
      notify(next)
    }
    if (next.progress === 1) setPlaying(false)
  })

  function toggle() {
    if (playing) {
      setPlaying(false)
      setProgress(cursor.current.progress)
      notify(cursor.current)
    } else {
      if (cursor.current.progress >= 1) seek(0)
      setPlaying(true)
    }
  }
  function seek(position: number) {
    const point = handoffAt(timeline, position)
    paint(point)
    setProgress(point.progress)
    notify(point)
  }
  function select() {
    const leg = cursor.current.leg
    if (!leg) return
    if (linked.enabled) linked.pick(leg.item)
    onSelect?.(leg.index, leg.item)
  }
  function scrub(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width > 0) seek((event.clientX - box.left) / box.width)
  }
  const label = playing ? labels.pause : done ? labels.replay : labels.play
  const Icon = playing ? PauseIcon : done ? RotateCcwIcon : PlayIcon
  const amount = current && Number.isFinite(current.item.value) ? (formatValue ?? String)(current.item.value) : '—'
  return (
    <section
      ref={host}
      className={['k-ah', className].filter(Boolean).join(' ')}
      data-slot="agent-handoffs"
      data-playing={playing}
      style={style}
      aria-label={title}
    >
      <div className="k-ah-head">
        <Glyph shape="trace" />
        <strong title={title}>{title}</strong>
        {current && (
          <>
            <span className="k-ah-time" title={jobTime}>
              <span ref={clock}>{displayTime(shown.time)}</span> / {jobTime}
            </span>
            <button className="k-ah-play k-press" type="button" onClick={toggle} aria-label={label} title={label}>
              <Icon aria-hidden="true" size={14} />
            </button>
          </>
        )}
      </div>
      {!current ? (
        <div className="k-ah-empty">{labels.empty ?? '—'}</div>
      ) : (
        <>
          <div className="k-ah-stage">
            <canvas aria-hidden="true" ref={canvas} />
            <div
              className="k-ah-agents"
              data-return={current.from > current.to}
              style={{ gridTemplateColumns: 'repeat(' + agents.length + ', minmax(0, 1fr))' }}
            >
              {agents.map((agent, i) => (
                <div
                  className="k-ah-agent"
                  data-current={current.to === i}
                  key={agent.id}
                  title={agent.name}
                  aria-label={agent.name}
                  role="img"
                >
                  {agent.mark !== undefined && agent.mark !== null ? (
                    <span aria-hidden="true" className="k-ah-mark">
                      {agent.mark}
                    </span>
                  ) : (
                    <Glyph shape={agent.glyph ?? 'grid'} />
                  )}
                  <span className="k-ah-name">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            className="k-ah-rail"
            role="slider"
            ref={rail}
            tabIndex={0}
            aria-label={labels.seek}
            aria-valuemin={0}
            aria-valuemax={ariaNumber(timeline.seconds)}
            aria-valuenow={ariaNumber(shown.time)}
            aria-valuetext={describe(shown)}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return
              const target = handoffKey(timeline, cursor.current, event.key)
              if (target === undefined) return
              event.preventDefault()
              setPlaying(false)
              seek(target)
              select()
            }}
            onPointerDown={(event) => {
              if (event.button !== 0 || pointer.current !== null) return
              pointer.current = event.pointerId
              event.currentTarget.setPointerCapture(event.pointerId)
              event.currentTarget.focus({ preventScroll: true })
              setPlaying(false)
              scrub(event)
            }}
            onPointerMove={scrub}
            onPointerUp={(event) => {
              if (pointer.current !== event.pointerId) return
              scrub(event)
              pointer.current = null
              select()
            }}
            onLostPointerCapture={(event) => {
              if (pointer.current === event.pointerId) pointer.current = null
            }}
            onPointerCancel={(event) => {
              if (pointer.current === event.pointerId) pointer.current = null
            }}
          >
            {timeline.legs.map((leg, i) => (
              <span
                aria-hidden="true"
                key={leg.item.id ?? leg.index}
                className="k-ah-slice"
                data-selected={leg === selected || undefined}
                data-phase={i < shown.index ? 'past' : i === shown.index ? 'current' : 'future'}
                data-return={leg.from > leg.to}
                style={{ left: leg.at * 100 + '%', width: (leg.until - leg.at) * 100 + '%' }}
              />
            ))}
            <span
              ref={marker}
              className="k-ah-marker"
              aria-hidden="true"
              style={{ transform: 'translateX(' + shown.progress * 100 + '%)' }}
            />
          </div>
          <div className="k-ah-note" aria-live="polite" aria-atomic="true">
            <span title={current.item.note}>{current.item.note}</span>
            <span>
              {amount}
              {current.item.unit ? ' ' + current.item.unit : ''}
            </span>
          </div>
        </>
      )}
    </section>
  )
}
