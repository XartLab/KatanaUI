// SPDX-License-Identifier: MIT
// 拖拽重排（#391，vibedesign.tips 005）：横排或竖排的一列项，按住拖起——被拖项跟手、离开原列（竖排往旁边让、缩到 0.9；横排往上抬），
// 原槽位收起；落点线画在要落的缝里（文字色 15%），落点两侧的项按离线远近涟漪让位（A × 0.7^n，晚 n 个 --stagger）。
// 松手：重排并用 useFlipList 从看到的位置弹到新位置（--dur-reorder / --ease-snappy）；Esc 或放到框外取消，全部弹回。
// 键盘：空格拿起、方向键挪、空格放下、Esc 取消，aria-live 播报。数在 lib/drag-ripple-model.ts。
// 拖拽的细节照 DataGrid 的 use-row-drag（阈值 4px、只认主键、行内的按钮与输入框上按下不起拖、触屏不起拖）。
// 抓手（labels.handle，#545）：只从抓手起拖、触屏也能拖、抓手上按方向键直接挪一格、Home / End 挪到头尾。行为照 Arc reorderable-list
//（https://github.com/kuratlielia/uiarc ，提交 f2e04c3，MIT，Copyright (c) 2026 Elia Kuratli），重排仍走这里的引擎。
import { GripVerticalIcon } from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { cn } from '../../lib/cn.ts'
import { useClockFrame } from '../../lib/use-clock-frame.ts'
import {
  DRAG_THRESHOLD,
  dragShifts,
  dropIndex,
  LIFT_ASIDE,
  LIFT_RAISE,
  LIFT_SCALE,
  linePosition,
  outside,
  reorder,
  RIPPLE_CARD,
  stepTarget,
  type AxisLayout,
} from '../../lib/drag-ripple-model.ts'
import { useFlipList } from '../../lib/live.ts'

export type DragRippleOrientation = 'vertical' | 'horizontal'

export type DragRippleLabels = {
  /** How to reorder with the keyboard, read when an item gets focus. */
  instructions: string
  /** Announced when an item is picked up. */
  lifted: (item: string, position: number, total: number) => string
  /** Announced while a picked-up item moves. */
  moved: (item: string, position: number, total: number) => string
  /** Announced when an item is dropped. */
  dropped: (item: string, position: number, total: number) => string
  /** Announced when a move is cancelled. */
  cancelled: (item: string, position: number, total: number) => string
  /**
   * Accessible name of an item's drag handle. When given, every item gets a handle: only it starts a drag (touch too),
   * and on it the arrow keys move the item one place at once, Home and End to either end.
   */
  handle?: (item: string, position: number, total: number) => string
}

const HANDLE_INSTRUCTIONS = 'Drag, or press the arrow keys to move, Home or End to go to either end.'

const DEFAULT_LABELS: DragRippleLabels = {
  instructions: 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.',
  lifted: (item, p, n) => `${item} picked up, position ${p} of ${n}.`,
  moved: (item, p, n) => `${item}, position ${p} of ${n}.`,
  dropped: (item, p, n) => `${item} dropped, position ${p} of ${n}.`,
  cancelled: (item, p, n) => `Move cancelled, ${item} back at position ${p} of ${n}.`,
}

export type DragRippleProps<T> = {
  /** The items in order (controlled). */
  value?: readonly T[]
  /** Initial items when uncontrolled. */
  defaultValue?: readonly T[]
  /** Called with the new order after a drop. */
  onValueChange?: (next: T[]) => void
  /** Stable key of an item. */
  getKey: (item: T) => string
  /** Draws one item. */
  renderItem: (item: T, index: number) => ReactNode
  /** Name of an item read in announcements (default its key). */
  getLabel?: (item: T) => string
  /** Accessible name of the list. */
  label: string
  /** Lay items out in a column (default) or a row. */
  orientation?: DragRippleOrientation
  /** Gap between items in px (default 8). */
  gap?: number
  /** How far the item next to the drop line leans away, in px (default 8; about 10 suits icons). */
  amplitude?: number
  /** Hold a picked-up frame (item from, drop slot to) instead of waiting for input: for docs and screenshots. */
  still?: { from: number; to: number }
  /** Announcement and instruction texts. */
  labels?: Partial<DragRippleLabels>
  /** Extra class on the list. */
  className?: string
}

type Drag = {
  from: number
  k: number
  layout: AxisLayout
  cross: number
  /** 指针模式下跟手的位移；键盘模式为 null，被拖项停在落点线上。 */
  pointer: { dx: number; dy: number } | null
}

const NO_DRAG = 'button, a, input, select, textarea, [data-no-drag]'
const DEFAULT_GAP = 8

function measure(list: HTMLElement, vertical: boolean): { layout: AxisLayout; cross: number[] } {
  const items = [...list.querySelectorAll<HTMLElement>(':scope > [data-live-id]')]
  return {
    layout: {
      starts: items.map((el) => (vertical ? el.offsetTop : el.offsetLeft)),
      sizes: items.map((el) => (vertical ? el.offsetHeight : el.offsetWidth)),
    },
    cross: items.map((el) => (vertical ? el.offsetWidth : el.offsetHeight)),
  }
}

export function DragRipple<T>({
  value,
  defaultValue,
  onValueChange,
  getKey,
  renderItem,
  getLabel,
  label,
  orientation = 'vertical',
  gap = DEFAULT_GAP,
  amplitude = RIPPLE_CARD,
  still,
  labels,
  className,
}: DragRippleProps<T>) {
  const texts = { ...DEFAULT_LABELS, ...labels }
  const handleName = texts.handle
  const instructions = labels?.instructions ?? (handleName ? HANDLE_INSTRUCTIONS : texts.instructions)
  const vertical = orientation === 'vertical'
  const [own, setOwn] = useState<readonly T[]>(defaultValue ?? [])
  const scheduleFrame = useClockFrame()
  const items = value ?? own
  const keys = items.map(getKey)
  const nameOf = (i: number) => (getLabel ?? getKey)(items[i]!)
  const listRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [focus, setFocus] = useState(0)
  const [announce, setAnnounce] = useState('')
  const [, setTick] = useState(0)
  const hintId = useId()
  useFlipList(listRef, keys)

  const stillKey = still ? `${still.from}:${still.to}:${items.length}:${orientation}` : ''
  useLayoutEffect(() => {
    const list = listRef.current
    if (!still || !list || items.length === 0) return
    const m = measure(list, vertical)
    const from = Math.min(items.length - 1, Math.max(0, still.from))
    setDrag({
      from,
      k: Math.min(items.length - 1, Math.max(0, still.to)),
      layout: m.layout,
      cross: m.cross[from]!,
      pointer: null,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在定格参数变时重量
  }, [stillKey])

  const commit = (from: number, k: number, say = texts.dropped) => {
    const next = reorder(items, from, k)
    // 先记下此刻看到的位置（含涟漪与跟手的位移），再在同一次提交里换顺序、去掉位移，FLIP 从看到的地方弹过去。
    flushSync(() => setTick((n) => n + 1))
    const list = listRef.current
    list?.setAttribute('data-settling', '')
    flushSync(() => {
      if (value === undefined) setOwn(next)
      onValueChange?.(next)
      setDrag(null)
      setFocus(k)
      setAnnounce(say(nameOf(from), k + 1, items.length))
    })
    scheduleFrame(() => list?.removeAttribute('data-settling'))
    const moved = list?.querySelectorAll<HTMLElement>(':scope > [data-live-id]')[k]
    // 换顺序会挪 DOM 节点，焦点可能丢：抓手模式下还给挪动的那一项的抓手。
    if (handleName) moved?.querySelector<HTMLElement>(':scope > [data-drag-handle]')?.focus()
    return moved
  }

  const cancel = (from: number) => {
    setDrag(null)
    setAnnounce(texts.cancelled(nameOf(from), from + 1, items.length))
  }

  const onPointerDown = (event: React.PointerEvent<HTMLElement>, index: number) => {
    if (still || event.button !== 0) return
    if (!handleName && (event.pointerType === 'touch' || (event.target as HTMLElement).closest(NO_DRAG))) return
    const list = listRef.current
    if (!list) return
    const pointerId = event.pointerId
    const x0 = event.clientX
    const y0 = event.clientY
    const el = event.currentTarget
    let state: Drag | null = null
    const end = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onAbort)
      window.removeEventListener('keydown', onKey, true)
      if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      const dx = e.clientX - x0
      const dy = e.clientY - y0
      if (!state) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        const m = measure(list, vertical)
        state = { from: index, k: index, layout: m.layout, cross: m.cross[index]!, pointer: { dx, dy } }
        el.setPointerCapture(pointerId)
        setFocus(index)
        setAnnounce(texts.lifted(nameOf(index), index + 1, items.length))
      }
      e.preventDefault()
      const { layout, from } = state
      const at = layout.starts[from]! + layout.sizes[from]! / 2 + (vertical ? dy : dx)
      state = { ...state, k: dropIndex(layout, from, at), pointer: { dx, dy } }
      setDrag(state)
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      end()
      if (!state) return
      const box = list.getBoundingClientRect()
      if (outside(box, e.clientX, e.clientY, state.cross)) cancel(state.from)
      else if (state.k === state.from) setDrag(null)
      else commit(state.from, state.k)
    }
    const onAbort = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      end()
      if (state) cancel(state.from)
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || !state) return
      e.preventDefault()
      e.stopPropagation()
      end()
      cancel(state.from)
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onAbort)
    window.addEventListener('keydown', onKey, true)
  }

  const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft'
  const nextKey = vertical ? 'ArrowDown' : 'ArrowRight'
  const focusItem = (i: number) => listRef.current?.querySelectorAll<HTMLElement>(':scope > [data-live-id]')[i]?.focus()

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    if (still || event.target !== event.currentTarget) return
    const n = items.length
    const lifted = drag && drag.pointer === null ? drag : null
    if (event.key === ' ' || (lifted && event.key === 'Enter')) {
      event.preventDefault()
      if (!lifted) {
        const list = listRef.current
        if (!list) return
        const m = measure(list, vertical)
        setDrag({ from: index, k: index, layout: m.layout, cross: m.cross[index]!, pointer: null })
        setAnnounce(texts.lifted(nameOf(index), index + 1, n))
      } else if (lifted.k === lifted.from) {
        setDrag(null)
        setAnnounce(texts.dropped(nameOf(lifted.from), lifted.from + 1, n))
      } else commit(lifted.from, lifted.k)?.focus()
      return
    }
    if (event.key === 'Escape' && lifted) {
      event.preventDefault()
      cancel(lifted.from)
      return
    }
    const delta =
      event.key === prevKey ? -1 : event.key === nextKey ? 1 : event.key === 'Home' ? -n : event.key === 'End' ? n : 0
    if (delta === 0) return
    event.preventDefault()
    if (lifted) {
      const k = stepTarget(lifted.k, delta, n)
      setDrag({ ...lifted, k })
      setAnnounce(texts.moved(nameOf(lifted.from), k + 1, n))
    } else {
      const i = stepTarget(index, delta, n)
      setFocus(i)
      focusItem(i)
    }
  }

  const onHandleKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    const n = items.length
    const delta = { [prevKey]: -1, [nextKey]: 1, Home: -n, End: n }[event.key]
    if (still || drag || delta === undefined) return
    event.preventDefault()
    const k = stepTarget(index, delta, n)
    if (k !== index) commit(index, k, texts.moved)
  }

  const shifts = drag ? dragShifts(drag.layout, drag.from, drag.k, amplitude) : null
  const line = drag ? linePosition(drag.layout, drag.from, drag.k) : null
  // 线没显示时停在被拖项原处：第一次出现只从这里滑到相邻的缝，不从列表开头滑过来。
  const lineHome = (d: Drag) => d.layout.starts[d.from]! + d.layout.sizes[d.from]! / 2
  const liftStyle = (d: Drag): CSSProperties => {
    const size = d.layout.sizes[d.from]!
    const home = d.layout.starts[d.from]! + size / 2
    const along = d.pointer ? (vertical ? d.pointer.dy : d.pointer.dx) : line === null ? 0 : line - home
    const across = d.pointer ? (vertical ? d.pointer.dx : d.pointer.dy) : 0
    const aside = vertical ? LIFT_ASIDE : -d.cross * LIFT_RAISE
    const [x, y] = vertical ? [across + aside, along] : [along, across + aside]
    return {
      '--k-in-dr-x': `${x}px`,
      '--k-in-dr-y': `${y}px`,
      '--k-in-dr-scale': vertical ? LIFT_SCALE : 1,
    } as CSSProperties
  }

  return (
    <>
      <div
        aria-label={label}
        className={cn('k-drag-ripple', className)}
        data-dragging={drag ? '' : undefined}
        data-handles={handleName ? '' : undefined}
        data-orientation={orientation}
        data-slot="drag-ripple"
        ref={listRef}
        // 空的时候不能叫 list：list 里必须有 listitem（axe aria-required-children）。
        role={items.length ? 'list' : 'group'}
        style={{ '--k-in-dr-gap': `${gap}px` } as CSSProperties}
      >
        {items.map((item, i) => {
          const lifted = drag?.from === i
          const shift = shifts?.[i]
          return (
            <div
              aria-describedby={handleName ? undefined : hintId}
              className="k-drag-ripple-item"
              data-lifted={lifted && drag ? (drag.pointer ? 'pointer' : 'keyboard') : undefined}
              data-live-id={keys[i]}
              key={keys[i]}
              onBlur={() => {
                if (lifted && drag?.pointer === null && !still) cancel(i)
              }}
              onKeyDown={handleName ? undefined : (e) => onKeyDown(e, i)}
              onPointerDown={handleName ? undefined : (e) => onPointerDown(e, i)}
              role="listitem"
              style={
                lifted && drag
                  ? liftStyle(drag)
                  : shift
                    ? ({
                        '--k-in-dr-shift': `${shift.offset - shift.ripple}px`,
                        '--k-in-dr-ripple': `${shift.ripple}px`,
                        '--k-in-dr-step': shift.step,
                      } as CSSProperties)
                    : undefined
              }
              tabIndex={still || handleName ? undefined : i === Math.min(focus, items.length - 1) ? 0 : -1}
            >
              {handleName ? (
                <>
                  <button
                    aria-describedby={hintId}
                    aria-label={handleName(nameOf(i), i + 1, items.length)}
                    className="k-drag-ripple-handle k-press-flat"
                    data-drag-handle=""
                    onKeyDown={(e) => onHandleKeyDown(e, i)}
                    onPointerDown={(e) => onPointerDown(e, i)}
                    type="button"
                  >
                    <GripVerticalIcon aria-hidden="true" size={14} />
                  </button>
                  <div className="k-drag-ripple-body">{renderItem(item, i)}</div>
                </>
              ) : (
                renderItem(item, i)
              )}
            </div>
          )
        })}
        <span
          aria-hidden="true"
          className="k-drag-ripple-line"
          data-shown={line === null ? undefined : ''}
          style={drag ? ({ '--k-in-dr-line': `${line ?? lineHome(drag)}px` } as CSSProperties) : undefined}
        />
        <span className="sr-only" id={hintId}>
          {instructions}
        </span>
      </div>
      <span className="sr-only" role="status">
        {announce}
      </span>
    </>
  )
}
