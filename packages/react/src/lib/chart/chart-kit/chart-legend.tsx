// SPDX-License-Identifier: MIT
// 图例（图表契约「图例」，XartLab/KatanaUI#281 模块 A）：一个共用件，各图不再各写一份。
// - 位置 auto / right / bottom（ChartLegendLayout）：auto 在容器够宽时放右侧，窄了移到下方；纯 CSS 容器查询，没有 JS 量宽，所以拖宽拖窄不抖。右侧最多占容器宽的 25%（Dynatrace 的默认图例占比，TimeseriesChart 页 2026-12-02 读）。
// - 每项是带 aria-pressed 的按钮，Tab 可达，Enter / 空格操作；点一项显隐，Alt 加点（键盘上 Alt 加 Enter 同效）只看这一项，再 Alt 加点一次全部回来。
// - 隐去后其余序列不重新上色：颜色由调用方按完整列表分配（series-colors.assignSeries），图例只收 color。
// - 超过 7 条折进「其他」（chart-legend-model.foldLegend）；调用方没给「其他」的文字就不折。「其他」是展开钮（aria-expanded）：点开后被折的每一条接在它后面，
//   各自能显隐、Alt 加点、长按；再点「其他」收回（#289）。收回不改显隐：点开时隐去的仍隐去，色块照旧显示它们合起来的状态。展开与收回不加动效（一天点几十次的开关，照 emil-design-eng 的频率表）。
// - 触屏上「只看这一项」：长按 500ms（LEGEND_LONG_PRESS_MS，Android / iOS 的默认长按时长），手指移动超过 10px 就作废；只认 touch 与 pen，鼠标仍是 Alt 加点。长按以后跟着来的那次 click 吞掉，不再切显隐。
// - 名字过长中间截断，真被截断时悬停与聚焦出全文（用 lib/truncation-title 的 isTruncated 判断，不依赖应用装全局监听）；按钮的读屏名始终是全名。
// 文字（组名、「其他」、操作提示）全由调用方传，包里不带语言。样式在 theme/chart-legend.css。
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { cn } from '../../cn.ts'
import { clockTimeout } from '../../motion-driver/timers.ts'
import { isTruncated } from '../../truncation-title.ts'
import {
  entryState,
  expandLegend,
  LEGEND_LONG_PRESS_MS,
  LEGEND_LONG_PRESS_SLOP,
  LEGEND_MAX_ITEMS,
  soloEntry,
  splitLabel,
  toggleEntry,
  type LegendEntry,
  type LegendItem,
} from './chart-legend-model.ts'

export type { LegendItem } from './chart-legend-model.ts'

export type ChartLegendPosition = 'auto' | 'right' | 'bottom'

export type ChartLegendLabels = {
  /** 这一组开关的读屏名（role=group）。 */
  group: string
  /** 折叠项的名字，参数是被折的序列条数，如「其他（13）」；不给就不折叠。 */
  other?: (count: number) => string
  /** 操作提示，如「Alt 加点或长按只看这一项」；给了就挂在每个按钮的读屏描述上。 */
  hint?: string
}

export type ChartLegendProps = {
  /** 全部序列，次序就是图上的次序（含已隐去的）。 */
  items: readonly LegendItem[]
  /** 已隐去的序列的键。受控：改它要在 onHiddenChange 里自己存。 */
  hidden: readonly string[]
  /** 点或 Alt 加点以后新的 hidden（按 items 的次序）。调用方可以拒绝，比如「至少留一条」就不存。 */
  onHiddenChange: (hidden: string[]) => void
  labels: ChartLegendLabels
  /** 最多几项有名字，超过的折进「其他」。默认 7。 */
  maxItems?: number
  /** 色块的形状：line 是 12×2 的线段（折线图），square 是 8×8 的方块（面、柱），dot 是 8px 圆点（散点）。默认 line；单项可用 LegendItem.swatch 改。 */
  swatch?: 'line' | 'square' | 'dot'
  /** 「其他」一开始是否点开（不受控）。默认收着。 */
  defaultExpanded?: boolean
  className?: string
}

/** 悬停或聚焦时才量：名字真被截断才补 title，放得下就不补（同 truncation-title）。 */
function titleIfTruncated(button: HTMLButtonElement, full: string) {
  const head = button.querySelector<HTMLElement>('[data-part="head"]')
  const tail = button.querySelector<HTMLElement>('[data-part="tail"]')
  const clipped =
    (head !== null &&
      isTruncated({
        textOverflow: 'ellipsis',
        scrollWidth: head.scrollWidth,
        clientWidth: head.clientWidth,
      })) ||
    // 尾巴不收缩；连尾巴都放不下（整个按钮比它窄）时 scrollWidth 超过按钮宽。
    (tail !== null && tail.offsetLeft + tail.offsetWidth > button.clientWidth + 1)
  if (clipped) button.title = full
  else button.removeAttribute('title')
}

export function ChartLegend({
  items,
  hidden,
  onHiddenChange,
  labels,
  maxItems = LEGEND_MAX_ITEMS,
  swatch = 'line',
  defaultExpanded = false,
  className,
}: ChartLegendProps) {
  const hintId = useId()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [hovered, setHovered] = useState<string | null>(null)
  const all = items.map((item) => item.key)
  const entries = expandLegend(items, maxItems, labels.other, expanded)
  const shapeOf = new Map(items.map((item) => [item.key, item.swatch]))
  const valueOf = new Map(items.map((item) => [item.key, item.value]))
  const toggle = (entry: LegendEntry) => onHiddenChange(toggleEntry(all, hidden, entry.keys))
  const solo = (entry: LegendEntry) => onHiddenChange(soloEntry(all, hidden, entry.keys))
  const press = useLongPress(solo)

  const moveFocus = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const key = event.key
    if (
      key !== 'ArrowRight' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowUp' &&
      key !== 'Home' &&
      key !== 'End'
    )
      return
    const group = event.currentTarget.closest('[data-slot="chart-legend"]')
    if (!group) return
    const buttons = Array.from(
      group.querySelectorAll<HTMLButtonElement>('[data-slot="chart-legend-item"]:not(:disabled)'),
    )
    const idx = buttons.indexOf(event.currentTarget)
    if (idx < 0 || buttons.length < 2) return
    event.preventDefault()
    let next = idx
    if (key === 'ArrowRight' || key === 'ArrowDown') next = (idx + 1) % buttons.length
    else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (idx - 1 + buttons.length) % buttons.length
    else if (key === 'Home') next = 0
    else if (key === 'End') next = buttons.length - 1
    buttons[next]?.focus()
  }

  return (
    <div
      className={cn('k-clegend', className)}
      role="group"
      aria-label={labels.group}
      data-slot="chart-legend"
      data-swatch={swatch}
      data-hovering={hovered !== null ? '' : undefined}
      onPointerLeave={() => setHovered(null)}
    >
      {entries.map((entry) => {
        const state = entryState(entry, hidden)
        const { head, tail } = splitLabel(entry.label)
        const full = entry.members ? `${entry.label}: ${entry.members.join(', ')}` : entry.label
        const other = entry.kind === 'other'
        const shape = entry.kind === 'series' ? shapeOf.get(entry.id) : undefined
        const value = entry.kind === 'series' ? valueOf.get(entry.id) : undefined
        const pressHandlers = other ? null : press.bind(entry)
        return (
          <button
            key={entry.id}
            type="button"
            className="k-clegend-item k-press-flat"
            // 「其他」是展开钮，不是开关：读屏报 expanded，不报 pressed；它的色块仍按被折序列合起来的显隐画。
            aria-pressed={other ? undefined : state === 'on' ? true : state === 'off' ? false : 'mixed'}
            aria-expanded={other ? expanded : undefined}
            aria-label={value === undefined ? entry.label : `${entry.label} ${value}`}
            aria-describedby={labels.hint === undefined || other ? undefined : hintId}
            data-slot="chart-legend-item"
            data-key={entry.id}
            data-kind={entry.kind}
            data-state={state}
            data-hovered={hovered === entry.id ? '' : undefined}
            data-folded={entry.folded ? '' : undefined}
            data-swatch={shape}
            data-emphasis={entry.emphasis ? '' : undefined}
            // 收着的折叠项给 title（里面有被折的名字）；普通项真被截断才给。
            title={other && !expanded ? full : undefined}
            onClick={(event) => {
              if (press.swallow()) return
              if (other) setExpanded((open) => !open)
              else if (event.altKey) solo(entry)
              else toggle(entry)
            }}
            // Alt 加 Enter：Chromium 里 Alt 加 Enter 不会激活按钮（不发 click），所以自己接一次，等于 Alt 加点。
            onKeyDown={(event) => {
              if (!other && event.altKey && event.key === 'Enter') {
                event.preventDefault()
                solo(entry)
                return
              }
              moveFocus(event)
            }}
            {...(pressHandlers ?? {})}
            onPointerEnter={
              other
                ? undefined
                : (event) => {
                    titleIfTruncated(event.currentTarget, full)
                    if (event.pointerType !== 'touch') setHovered(entry.id)
                  }
            }
            onPointerLeave={
              other
                ? undefined
                : () => {
                    pressHandlers?.onPointerLeave()
                    setHovered((cur) => (cur === entry.id ? null : cur))
                  }
            }
            onFocus={
              other
                ? undefined
                : (event) => {
                    titleIfTruncated(event.currentTarget, full)
                    try {
                      if (event.currentTarget.matches(':focus-visible')) setHovered(entry.id)
                    } catch {
                      // 非标准选择器环境忽略
                    }
                  }
            }
            onBlur={other ? undefined : () => setHovered((cur) => (cur === entry.id ? null : cur))}
          >
            <i
              className="k-clegend-swatch"
              style={state === 'off' ? undefined : { background: entry.color }}
              aria-hidden="true"
            />
            <span className="k-clegend-name" aria-hidden="true">
              <span className="k-clegend-head" data-part="head">
                {head}
              </span>
              {tail === '' ? null : (
                <span className="k-clegend-tail" data-part="tail">
                  {tail}
                </span>
              )}
            </span>
            {value === undefined ? null : (
              <>
                {' '}
                <span className="k-clegend-value" aria-hidden="true">
                  {value}
                </span>
              </>
            )}
            {other ? <ChevronDownIcon className="k-clegend-chevron" size={12} aria-hidden="true" /> : null}
          </button>
        )
      })}
      {labels.hint === undefined ? null : (
        <span id={hintId} className="k-clegend-hint">
          {labels.hint}
        </span>
      )}
    </div>
  )
}

/**
 * 长按（触屏、笔）：按住 LEGEND_LONG_PRESS_MS 不动就调 onLongPress；松手、取消或移动超过 LEGEND_LONG_PRESS_SLOP 作废。
 * 长按触发后浏览器还会补一次 click，swallow() 吞掉它（只吞一次）。鼠标不走这里（pointerType === 'mouse'）。按住期间不画进度、不加动效。
 */
function useLongPress(onLongPress: (entry: LegendEntry) => void) {
  const timer = useRef<(() => void) | undefined>(undefined)
  const start = useRef<{ x: number; y: number } | null>(null)
  const fired = useRef(false)
  const cancel = () => {
    timer.current?.()
    timer.current = undefined
    start.current = null
  }
  return {
    swallow: () => {
      if (!fired.current) return false
      fired.current = false
      return true
    },
    bind: (entry: LegendEntry) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        // 新的一次按下：上一次长按没等来 click（手指滑出按钮再抬起）的话，这里清掉，不吞错。
        fired.current = false
        if (event.pointerType === 'mouse') return
        cancel()
        start.current = { x: event.clientX, y: event.clientY }
        timer.current = clockTimeout(() => {
          timer.current = undefined
          start.current = null
          fired.current = true
          onLongPress(entry)
        }, LEGEND_LONG_PRESS_MS)
      },
      onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => {
        const from = start.current
        if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > LEGEND_LONG_PRESS_SLOP) cancel()
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      // 触屏长按会弹系统菜单（Android 的 contextmenu、iOS 的预览）；图例按钮上不要它。
      onContextMenu: (event: ReactMouseEvent<HTMLButtonElement>) => {
        if (fired.current || timer.current !== undefined) event.preventDefault()
      },
    }),
  }
}

export type ChartLegendLayoutProps = {
  /** 图例放哪：auto（默认）容器够宽放右侧、窄了移到下方；也可以指定 right / bottom。 */
  position?: ChartLegendPosition
  /** 图例元素；不给（比如图太矮不画图例）就只剩 children，布局不留空位。 */
  legend?: ReactNode
  /** 图本身（绘图区与轴）。 */
  children: ReactNode
  /** 外框定高、图要填满它时给（图的 height='fill'）：布局盒与图那一格都吃满高度。 */
  fill?: boolean
  className?: string
}

/**
 * 图与图例的排布。DOM 次序是图在前、图例在后（键盘先走到图再走到图例）；右侧时并排，下方时上下叠。
 * 它自己是容器查询的容器（只看宽度；排布写在里面一层，容器查询改不了容器自己），所以放在谁里面都按它自己的宽度定位置，不看整页。
 */
export function ChartLegendLayout({ position = 'auto', legend, children, fill, className }: ChartLegendLayoutProps) {
  return (
    <div
      className={cn('k-clegend-layout', className)}
      data-slot="chart-legend-layout"
      data-position={position}
      data-fill={fill ? '' : undefined}
    >
      <div className="k-clegend-box">
        <div className="k-clegend-plot">{children}</div>
        {legend}
      </div>
    </div>
  )
}
