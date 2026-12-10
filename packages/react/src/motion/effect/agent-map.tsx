// SPDX-License-Identifier: MIT
// AgentMap 动态地图（#373 模块 B）：KATANA 24 小时自动化监控的一块面——一张像素场（格子按 空闲 / 在跑 / 新改动 / 出错 上色），
// 上面散着带名字的参与者（agent、策略、worker），下面 1 到 3 个滚动计数与最近几条动态。一眼看出谁在动、动了什么。
// 功能与信息结构照 Dash 的 IconMCP 动效卡（designeer.xyz/finds/creativedash-2117949663420764380，2026-12-10 看图）：像素地图 + 名字胶囊 + 两个计数 + 最近动态；
// 样子、颜色与动法全是我们的：点阵签名（DOT_SIZE / DOT_PITCH，同 DotMatrix）、状态色走 lib/severity、弹簧与时长只取 lib/motion。
// 像素场为什么不直接用 DotField：DotField 是「图案 × 时间」的单色亮度引擎（每格一个 0 到 1 的亮度），这里每格是一个离散状态、四种语义色、
// 不随时间动；所以只复用它的点阵签名与画法约定（方点、设备像素取整），格子按状态分成四条 SVG path，超过 CANVAS_THRESHOLD（64 × 64）格改用 canvas。
// 动法：参与者换位置用 settle 弹簧滑过去（圆点、名字、引线一起）；新动态从上方进、错峰 staggerDelay，超出 N 条的用 exit 退场、其余 layout 补位（照 TaskList）；
// 计数用 RollingText，值的盒子按字数预留宽度、右对齐，数字变长不挤动后面的字。
// 高频刷新（距上一次同类变化不到 LIVE_FLASH_GAP_MS，即 1 秒）与减少动态效果（data-motion）时不播位移与进场，直接到位。
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { focusRing } from '../../lib/focus.ts'
import { LIVE_FLASH_GAP_MS } from '../../lib/live.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { exit, hover, settle, staggerDelay } from '../../lib/motion.ts'
import { statusColor } from '../../lib/severity.ts'
import { fontFor, measureText } from '../../lib/text-measure.ts'
import { DOT_PITCH, DOT_SIZE } from '../../katana/dot-matrix.tsx'
import { RollingText } from '../../katana/rolling-text.tsx'
import {
  AGENT_CELL_STATES,
  AGENT_STATE_SEVERITY,
  cellCenter,
  cellPaths,
  fieldRenderer,
  layoutLabels,
  normalizeCells,
  type AgentCells,
  type AgentCellState,
  type CellGrid,
  type LabelLayoutOptions,
  type LabelPlacement,
} from './agent-map-model.ts'

export type { AgentCellPoint, AgentCells, AgentCellState } from './agent-map-model.ts'

/** A participant on the map. 地图上的参与者：坐标是网格单位（可以是小数，夹进网格）。 */
export type AgentMapAgent = { id: string; name: string; x: number; y: number; state: AgentCellState }
/** A rolling counter under the map. 地图下的计数。 */
export type AgentMapCounter = { id: string; icon?: ReactNode; value: number; label: string }
/** One line of recent activity; `at` is already formatted by you. 一条最近动态，`at` 由调用方格式化好。 */
export type AgentMapActivity = { id: string; who: string; verb: string; what: string; at: string }

/** Every visible or spoken string. The package ships no language. 件里的文字都由调用方传。 */
export type AgentMapLabels = {
  /** Accessible name of the whole map. 整件的读屏名。 */
  title: string
  /** Accessible name of the activity log. 最近动态的读屏名。 */
  activity: string
  /** State names, read after an agent's name. 状态名，读在参与者名字后面。 */
  states: Record<AgentCellState, string>
  /** Text of the collapsed-labels badge, e.g. `+3`. 折叠标签的徽标文字。 */
  more: (count: number) => string
  /** Shown in place of the map when there are no cells. 没有格子时的说明。 */
  empty: string
}

export type AgentMapProps = {
  /** The pixel field: a row-major grid of states, or a list of `(x, y, state)` (unlisted cells are idle). 像素场。 */
  cells: AgentCells
  /** Columns; required for the list form unless the largest x + 1 is right. 列数（列表写法要给，否则取最大 x + 1）。 */
  cols?: number
  /** Rows. 行数。 */
  rows?: number
  /** Participants, in priority order (earlier ones keep their label when space runs out). 参与者，按优先级排（挤的时候前面的先留名字）。 */
  agents: readonly AgentMapAgent[]
  /** One to three counters; extra ones are ignored. 1 到 3 个计数，多的不画。 */
  counters?: readonly AgentMapCounter[]
  /** Recent activity, newest first. 最近动态，新的在前。 */
  activity?: readonly AgentMapActivity[]
  /** How many activity lines to show (default 3). 最多显示几条动态（默认 3）。 */
  maxActivity?: number
  /** Distance between cell centers in px (default 6, the dot-matrix pitch). 点距，默认 6。 */
  pitch?: number
  /** Formats counter values (default: en-US grouping). 计数的格式（默认千分位）。 */
  formatValue?: (value: number) => string
  /** Selected agent id (controlled). 选中的参与者（受控）。 */
  selected?: string | null
  /** Initially selected agent id (uncontrolled). 初始选中。 */
  defaultSelected?: string | null
  /** Called when the selection changes. 选中变化时调用。 */
  onSelectedChange?: (id: string | null) => void
  /** Every visible or spoken string. 文字。 */
  labels: AgentMapLabels
  /** Extra class name on the root. */
  className?: string
}

/** 空闲格的不透明度：像熄灭的 LED（同 DotField 的 ghost 量级）。 */
const IDLE_ALPHA = 0.28

// 标签几何（px）：高 18（caption 字 11px / 16px 行高 + 上下 1px），左右内边距 6，离圆点边 4，两标签间至少 3，最多上下错开 3 格。
const LABEL_H = 18
const LABEL_PAD_X = 6
const LABEL_MAX_W = 132
const DOT_R = 4
/** 圆点的命中区（可点、可聚焦的按钮）边长。 */
const HIT = 16
const LAYOUT: Omit<LabelLayoutOptions, 'width' | 'height' | 'overflowWidth'> = {
  labelHeight: LABEL_H,
  maxLabelWidth: LABEL_MAX_W,
  gap: 4,
  spacing: 3,
  dotRadius: DOT_R,
  maxStagger: 3,
}
/** 计数的值至少按几个字预留宽度（「1,000」）：999 → 1,000 不挤动后面的字；更长时跟着字数走（每多一位变宽一次）。 */
const VALUE_RESERVE_CH = 5
/** 新动态从上方进来的距离（px，乘 --k-motion 的不是 CSS，这里减少动态时直接为 0）。 */
const ENTER_RISE = 6
/** 计数与动态这一栏至少多宽（px）。 */
const MIN_WIDTH = 240
/** 直接到位（高频刷新、减少动态效果）。 */
const INSTANT = { duration: 0 } as const

const defaultFormat = (value: number) => (Number.isFinite(value) ? value.toLocaleString('en-US') : '—')

/**
 * 「这一次变化够不够安静」：距上一次签名变化不到 1 秒就是高频，不播。按 React 文档在渲染时调整状态，不走 effect（不先闪一帧）。
 */
function useCalm(signature: string): boolean {
  const [seen, setSeen] = useState({ signature, at: -Infinity, calm: true })
  if (signature !== seen.signature) {
    // 节流看真实时间；渲染被丢弃重来时最多多播或少播一次，看不出来。
    // oxlint-disable-next-line react/purity
    const now = performance.now()
    const next = { signature, at: now, calm: now - seen.at >= LIVE_FLASH_GAP_MS }
    setSeen(next)
    return next.calm
  }
  return seen.calm
}

/** 引线的终点：标签上离圆点最近的点。 */
const leaderEnd = (p: LabelPlacement) => ({
  x: Math.min(p.rect.x + p.rect.w, Math.max(p.rect.x, p.anchor.x)),
  y: Math.min(p.rect.y + p.rect.h, Math.max(p.rect.y, p.anchor.y)),
})

/** Pixel map of agents and strategies at work, with rolling counters and a live activity log. */
export function AgentMap({
  cells,
  cols,
  rows,
  agents,
  counters = [],
  activity = [],
  maxActivity = 3,
  pitch = DOT_PITCH,
  formatValue = defaultFormat,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  labels,
  className,
}: AgentMapProps) {
  const reduced = useMotionReduced()
  const grid = useMemo(() => normalizeCells(cells, cols, rows), [cells, cols, rows])
  const width = grid.cols * pitch
  const height = grid.rows * pitch
  const dotSize = Math.max(1, Math.round((pitch * DOT_SIZE) / DOT_PITCH))
  const renderer = fieldRenderer(grid)
  const paths = useMemo(
    () => (renderer === 'svg' ? cellPaths(grid, pitch, dotSize) : null),
    [grid, pitch, dotSize, renderer],
  )

  // 参与者：去重（同 id 取第一个）、坐标不是有限数的不画。
  const live = useMemo(() => {
    const seen = new Set<string>()
    const out: (AgentMapAgent & { cx: number; cy: number })[] = []
    for (const a of agents) {
      if (seen.has(a.id)) continue
      const c = cellCenter(a.x, a.y, grid, pitch)
      if (!c) continue
      seen.add(a.id)
      out.push({ ...a, cx: c.x, cy: c.y })
    }
    return out
  }, [agents, grid, pitch])

  const layout = useMemo(() => {
    const font = fontFor(600, 11, '--font-sans-small')
    const inputs = live.map((a) => ({
      id: a.id,
      x: a.cx,
      y: a.cy,
      w: Math.ceil(measureText(a.name, font)) + 2 * LABEL_PAD_X + 2,
    }))
    const overflowWidth = Math.ceil(measureText(labels.more(Math.max(live.length, 1)), font)) + 2 * LABEL_PAD_X + 2
    return layoutLabels(inputs, { ...LAYOUT, width, height, overflowWidth })
  }, [live, width, height, labels])
  const placement = useMemo(() => {
    const map = new Map<string, { p: LabelPlacement; shown: boolean }>()
    for (const p of layout.placed) map.set(p.id, { p, shown: true })
    for (const p of layout.hidden) map.set(p.id, { p, shown: false })
    return map
  }, [layout])

  // 选中（受控 / 不受控）与悬停、聚焦：有一个「亮着」的参与者时其余变暗。
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelected)
  const selected = selectedProp === undefined ? innerSelected : selectedProp
  const select = (id: string | null) => {
    if (selectedProp === undefined) setInnerSelected(id)
    onSelectedChange?.(id)
  }
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const present = (id: string | null) => (id !== null && placement.has(id) ? id : null)
  const active = present(hovered) ?? present(focused) ?? present(selected)

  // 高频与减少动态：位移、进场都直接到位。
  const moveCalm = useCalm(live.map((a) => `${a.id}:${a.cx}:${a.cy}`).join('|'))
  const move = reduced || !moveCalm ? INSTANT : settle
  const shownActivity = activity.slice(0, Math.max(0, Math.floor(maxActivity)))
  const activityCalm = useCalm(shownActivity.map((a) => a.id).join('|'))
  const still = reduced || !activityCalm

  const shownCounters = counters.slice(0, 3)
  const empty = grid.cols === 0 || grid.rows === 0
  // 计数与动态跟地图一样宽（至少 MIN_WIDTH）：长文字在这个宽度里截断，不把整件撑宽。
  const columnWidth = Math.max(empty ? 0 : width, MIN_WIDTH)

  return (
    <section
      data-slot="agent-map"
      aria-label={labels.title}
      className={cn(
        'flex w-fit max-w-full flex-col gap-3 rounded-lg border border-line bg-(--k-surface-raised-background) p-3',
        className,
      )}
    >
      {empty ? (
        <p
          role="status"
          data-slot="agent-map-empty"
          style={{ width: columnWidth }}
          className="m-0 grid min-h-24 max-w-full place-items-center rounded-md bg-(--k-surface-sunken-background) px-4 k-text-caption text-(--k-content-secondary-foreground)"
        >
          {labels.empty}
        </p>
      ) : (
        <div
          data-slot="agent-map-field"
          className="relative isolate flex-none"
          style={{ width, height }}
          onPointerLeave={() => setHovered(null)}
        >
          {paths ? (
            <svg
              aria-hidden
              width={width}
              height={height}
              className="absolute inset-0 block"
              shapeRendering="crispEdges"
            >
              {(['idle', 'running', 'changed', 'error'] as const).map((state) => (
                <path
                  key={state}
                  d={paths[state]}
                  data-state={state}
                  fill={statusColor(AGENT_STATE_SEVERITY[state])}
                  fillOpacity={state === 'idle' ? IDLE_ALPHA : 1}
                />
              ))}
            </svg>
          ) : (
            <AgentMapCanvas grid={grid} pitch={pitch} dotSize={dotSize} />
          )}

          {/* 引线：标签被上下错开时，从圆点拉到标签最近的边。 */}
          <svg
            aria-hidden
            width={width}
            height={height}
            className="pointer-events-none absolute inset-0 block overflow-visible"
          >
            {live.map((a) => {
              const entry = placement.get(a.id)
              if (!entry) return null
              const show = entry.shown ? entry.p.stagger !== 0 : active === a.id
              const end = leaderEnd(entry.p)
              return (
                <motion.line
                  key={a.id}
                  data-slot="agent-map-leader"
                  initial={false}
                  animate={{
                    x1: a.cx,
                    y1: a.cy,
                    x2: end.x,
                    y2: end.y,
                    opacity: show ? (active && active !== a.id ? 0.35 : 1) : 0,
                  }}
                  transition={{ default: move, opacity: reduced ? INSTANT : hover }}
                  stroke="var(--k-content-secondary-foreground)"
                  strokeWidth={1}
                />
              )
            })}
          </svg>

          {/* 圆点：每个参与者一个按钮（Tab 依次走、回车 / 空格选中）。 */}
          {live.map((a) => {
            const dim = active !== null && active !== a.id
            return (
              <motion.button
                key={a.id}
                type="button"
                data-slot="agent-map-agent"
                data-agent={a.id}
                data-state={a.state}
                data-dim={dim ? '' : undefined}
                data-active={active === a.id ? '' : undefined}
                aria-label={`${a.name}, ${labels.states[a.state]}`}
                aria-pressed={selected === a.id}
                className={cn(
                  'k-press-flat absolute top-0 left-0 z-10 grid cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0',
                  'transition-opacity duration-(--dur-hover) ease-(--ease-hover) data-[dim]:opacity-35',
                  focusRing,
                )}
                style={{ width: HIT, height: HIT }}
                initial={false}
                animate={{ x: a.cx - HIT / 2, y: a.cy - HIT / 2 }}
                transition={move}
                onClick={() => select(selected === a.id ? null : a.id)}
                onPointerEnter={() => setHovered(a.id)}
                onFocus={() => setFocused(a.id)}
                onBlur={() => setFocused((id) => (id === a.id ? null : id))}
              >
                <span
                  aria-hidden
                  className="block rounded-full"
                  style={{
                    width: DOT_R * 2,
                    height: DOT_R * 2,
                    background: statusColor(AGENT_STATE_SEVERITY[a.state]),
                    boxShadow: '0 0 0 2px var(--k-surface-raised-background)',
                  }}
                />
              </motion.button>
            )
          })}

          {/* 名字胶囊：显示的照布局放；折叠的只在亮着时临时画在首选位置（盖在上面）。 */}
          {live.map((a) => {
            const entry = placement.get(a.id)
            if (!entry) return null
            const isActive = active === a.id
            if (!entry.shown && !isActive) return null
            const dim = active !== null && !isActive
            return (
              <motion.span
                key={a.id}
                aria-hidden
                data-slot="agent-map-label"
                data-agent={a.id}
                data-dim={dim ? '' : undefined}
                data-active={isActive ? '' : undefined}
                data-collapsed={entry.shown ? undefined : ''}
                className={cn(
                  'absolute top-0 left-0 block cursor-pointer truncate rounded-full border text-center k-text-caption font-semibold whitespace-nowrap select-none',
                  'border-transparent bg-(--k-surface-overlay-background) text-(--k-content-primary-foreground) shadow-(--k-overlay-compact-shadow)',
                  'transition-[opacity,border-color] duration-(--dur-hover) ease-(--ease-hover) data-[dim]:opacity-35',
                  'data-[active]:z-20 data-[active]:border-(--k-content-secondary-foreground)',
                )}
                style={{
                  width: entry.p.rect.w,
                  height: LABEL_H,
                  lineHeight: `${LABEL_H - 2}px`,
                  paddingInline: LABEL_PAD_X - 1,
                }}
                initial={false}
                animate={{ x: entry.p.rect.x, y: entry.p.rect.y }}
                transition={move}
                onClick={() => select(selected === a.id ? null : a.id)}
                onPointerEnter={() => setHovered(a.id)}
              >
                {a.name}
              </motion.span>
            )
          })}

          {layout.overflow ? (
            <span
              data-slot="agent-map-more"
              className="absolute block rounded-full border border-line bg-(--k-surface-sunken-background) text-center k-text-caption font-semibold text-(--k-content-secondary-foreground) tabular-nums"
              style={{
                left: layout.overflow.rect.x,
                top: layout.overflow.rect.y,
                width: layout.overflow.rect.w,
                height: LABEL_H,
                lineHeight: `${LABEL_H - 2}px`,
              }}
            >
              {labels.more(layout.overflow.count)}
            </span>
          ) : null}
        </div>
      )}

      {shownCounters.length > 0 ? (
        <ul
          data-slot="agent-map-counters"
          className="m-0 flex max-w-full list-none flex-wrap gap-x-4 gap-y-1 p-0"
          style={{ width: columnWidth }}
        >
          {shownCounters.map((c) => {
            const text = formatValue(c.value)
            return (
              <li key={c.id} data-slot="agent-map-counter" className="flex max-w-full min-w-0 items-center gap-1.5">
                {c.icon ? (
                  <span
                    aria-hidden
                    className="grid flex-none place-items-center text-(--k-content-tertiary-foreground) [&>svg]:size-3.5"
                  >
                    {c.icon}
                  </span>
                ) : null}
                <span
                  data-slot="agent-map-counter-value"
                  className="inline-block flex-none text-right k-text-data font-semibold text-(--k-content-primary-foreground) tabular-nums"
                  style={{ minWidth: `${Math.max(VALUE_RESERVE_CH, Array.from(text).length)}ch` }}
                >
                  <RollingText text={text} value={c.value} animate resize />
                </span>
                <span
                  data-slot="agent-map-counter-label"
                  className="min-w-0 truncate k-text-caption text-(--k-content-secondary-foreground)"
                >
                  {c.label}
                </span>
              </li>
            )
          })}
        </ul>
      ) : null}

      <div
        role="log"
        aria-live="polite"
        aria-label={labels.activity}
        data-slot="agent-map-activity"
        className={cn('max-w-full', shownActivity.length > 0 && 'border-t border-line pt-2')}
        style={{ width: columnWidth }}
      >
        <ul className="relative m-0 flex list-none flex-col p-0">
          <AnimatePresence initial={false} mode="popLayout">
            {shownActivity.map((item, index) => (
              <motion.li
                key={item.id}
                layout="position"
                data-slot="agent-map-activity-item"
                className="flex min-w-0 items-baseline gap-1.5 py-0.5 k-text-caption"
                initial={{ opacity: 0, y: still ? 0 : -ENTER_RISE }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: still ? INSTANT : exit }}
                transition={
                  still
                    ? INSTANT
                    : {
                        default: { ...settle, delay: staggerDelay(index) },
                        opacity: { ...hover, delay: staggerDelay(index) },
                        layout: settle,
                      }
                }
              >
                <span className="max-w-[45%] flex-none truncate font-semibold text-(--k-content-primary-foreground)">
                  {item.who}
                </span>
                <span className="flex-none text-(--k-content-secondary-foreground)">{item.verb}</span>
                <span className="min-w-0 flex-1 truncate text-(--k-content-body-foreground)">{item.what}</span>
                <span className="flex-none text-(--k-content-secondary-foreground) tabular-nums">{item.at}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}

/** 大网格画法（格数超过 CANVAS_THRESHOLD = 64 × 64）：canvas，跟 devicePixelRatio 建缓冲，方点按设备像素取整（同 DotField）。
 * 颜色不写死：四个隐藏的 span 各带一个状态的语义色，画之前读它们的 computed color；根元素的 data-theme 变了重画。 */
function AgentMapCanvas({ grid, pitch, dotSize }: { grid: CellGrid; pitch: number; dotSize: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const swatches = useRef<(HTMLSpanElement | null)[]>([])
  const width = grid.cols * pitch
  const height = grid.rows * pitch

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const paint = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 4)
      el.width = Math.round(width * ratio)
      el.height = Math.round(height * ratio)
      const colors = AGENT_CELL_STATES.map((_, i) =>
        swatches.current[i] ? getComputedStyle(swatches.current[i]!).color : 'currentColor',
      )
      const side = Math.max(1, Math.round(dotSize * ratio))
      const inset = (pitch - dotSize) / 2
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      for (let code = 0; code < 4; code++) {
        ctx.fillStyle = colors[code]!
        ctx.globalAlpha = code === 0 ? IDLE_ALPHA : 1
        for (let y = 0; y < grid.rows; y++)
          for (let x = 0; x < grid.cols; x++)
            if (grid.codes[y * grid.cols + x] === code)
              ctx.fillRect(Math.round((x * pitch + inset) * ratio), Math.round((y * pitch + inset) * ratio), side, side)
      }
      ctx.globalAlpha = 1
    }
    paint()
    // 主题（data-theme）变了重画。
    const observer = new MutationObserver(paint)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
    return () => observer.disconnect()
  }, [grid, pitch, dotSize, width, height])

  return (
    <>
      {AGENT_CELL_STATES.map((state, i) => (
        <span
          key={state}
          ref={(node) => {
            swatches.current[i] = node
          }}
          hidden
          style={{ color: statusColor(AGENT_STATE_SEVERITY[state]) }}
        />
      ))}
      <canvas
        ref={canvas}
        aria-hidden
        data-slot="agent-map-canvas"
        className="absolute inset-0 block"
        style={{ width, height }}
      />
    </>
  )
}
