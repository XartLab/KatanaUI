// SPDX-License-Identifier: MIT
// 浮层避让的共用一处（#382，用户 2026-12-10 指定参照 vibedesign 026「浮层避让」，https://vibedesign.tips/zh/026-overlay-avoidance/ ）。
// 各件（Popover、Tooltip、菜单、Select、HoverCard、Combobox、Dialog、Toast、图表气泡）只用这里的数，不各写各的：
//   可用范围   视窗四边各内缩 OVERLAY_EDGE（16px）；锚定的浮层（没有背板的，Popover、菜单、Tooltip 等）再扣吸顶 / 吸底的固定栏——
//              固定栏自己在元素上写 data-overlay-inset="top" 或 "bottom"，这里量它的高度，折成 Radix 的 collisionPadding。
//   离触发器   OVERLAY_OFFSET（8px），翻转后同样。
//   放不下     先翻转、再平移（Radix 的 avoidCollisions），再限高：max-height 取 --radix-popper-available-height，内部滚动，
//              被截断的那一边渐隐（overflowFade / useOverflowFade，只在内容真的溢出、没滚到那头时出现）。
//   跟随光标   图表气泡默认在光标右边（让出光标），靠右放不下翻到左边；换回来要多退 FOLLOW_HYSTERESIS（24px，回差），不在换边线上来回抖（followSide）。
//   触发器在固定栏里时，那根栏不扣（栏盖不住自己的按钮），也不会因为「触发器在栏下面」把浮层藏掉。
// 数学部分（insetsOf、collisionPaddingOf、availableRoom、overflowFade、followSide）是纯函数，有单测；钩子只做量与接线。
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type Ref,
  type RefCallback,
} from 'react'

/** 浮层离视窗四边的最小距离（px）。 */
export const OVERLAY_EDGE = 16
/** 浮层离触发器的距离（px），翻转后同样（Radix 的 sideOffset）。 */
export const OVERLAY_OFFSET = 8
/** 跟随光标的气泡换边的回差（px）：翻到左边以后，光标要退回换边线左边再多 24px 才换回右边。 */
export const FOLLOW_HYSTERESIS = 24
/** 固定栏在元素上登记的属性名：值是 top 或 bottom。 */
export const OVERLAY_INSET_ATTR = 'data-overlay-inset'

// ---------------------------------------------------------------- 可用范围（纯函数）

/** 一根固定栏相对视窗的竖向范围（px，视窗顶为 0）。 */
export type OverlayBar = { readonly side: 'top' | 'bottom'; readonly top: number; readonly bottom: number }
/** 固定栏占去的高度：顶上多少、底下多少（px）。 */
export type OverlayInsets = { readonly top: number; readonly bottom: number }
export const NO_INSETS: OverlayInsets = { top: 0, bottom: 0 }
/** Radix 的 collisionPadding 形状。 */
export type CollisionPadding = {
  readonly top: number
  readonly right: number
  readonly bottom: number
  readonly left: number
}
export type Room = { readonly top: number; readonly left: number; readonly right: number; readonly bottom: number }

const finite = (n: number) => (Number.isFinite(n) ? n : 0)

/**
 * 吸顶栏占去视窗顶上多少、吸底栏占去底下多少：同一边有几根取最大的。栏量到视窗外（滚走了、没高度）算 0。
 * viewportHeight 是视窗高（px）。
 */
export function insetsOf(bars: readonly OverlayBar[], viewportHeight: number): OverlayInsets {
  let top = 0
  let bottom = 0
  for (const bar of bars) {
    if (!(bar.bottom > bar.top)) continue
    if (bar.side === 'top') top = Math.max(top, Math.min(viewportHeight, finite(bar.bottom)))
    else bottom = Math.max(bottom, Math.min(viewportHeight, viewportHeight - finite(bar.top)))
  }
  return { top: Math.max(0, top), bottom: Math.max(0, bottom) }
}

/** 浮层避让用的 collisionPadding：四边各 edge，上下再加上固定栏占去的。 */
export function collisionPaddingOf(insets: OverlayInsets = NO_INSETS, edge = OVERLAY_EDGE): CollisionPadding {
  return { top: edge + insets.top, right: edge, bottom: edge + insets.bottom, left: edge }
}

/** 视窗扣掉 collisionPadding 以后浮层能待的范围（给测试与限高算术用）。 */
export function availableRoom(viewport: { width: number; height: number }, padding: CollisionPadding): Room {
  return {
    top: padding.top,
    left: padding.left,
    right: viewport.width - padding.right,
    bottom: viewport.height - padding.bottom,
  }
}

/** 范围的高（px），不会是负的。 */
export const roomHeight = (room: Room) => Math.max(0, room.bottom - room.top)

/** 一个矩形是否整个落在范围内（容差 tolerance 像素，亚像素取整用）。 */
export function insideRoom(
  rect: { top: number; left: number; right: number; bottom: number },
  room: Room,
  tolerance = 1,
): boolean {
  return (
    rect.top >= room.top - tolerance &&
    rect.left >= room.left - tolerance &&
    rect.right <= room.right + tolerance &&
    rect.bottom <= room.bottom + tolerance
  )
}

// ---------------------------------------------------------------- 渐隐（纯函数）

export type FadeEdges = { readonly top: boolean; readonly bottom: boolean }

/**
 * 内部滚动的浮层哪一头要渐隐：只在内容真的溢出、而且那一头还有没露出来的内容时才有。
 * 顶上：已经往下滚过（scrollTop > 0）；底下：下面还有（还没滚到底）。eps 吃掉亚像素的取整。
 */
export function overflowFade(
  metrics: { scrollTop: number; scrollHeight: number; clientHeight: number },
  eps = 1,
): FadeEdges {
  const { scrollTop, scrollHeight, clientHeight } = metrics
  if (!(scrollHeight > clientHeight + eps)) return { top: false, bottom: false }
  return { top: scrollTop > eps, bottom: scrollTop + clientHeight < scrollHeight - eps }
}

// ---------------------------------------------------------------- 跟随光标的气泡（纯函数）

export type FollowSide = 'left' | 'right'

/**
 * 跟随光标的气泡在光标哪一边：默认右边（让出光标），光标越过换边线 line（x > line）翻到左边；
 * 翻到左边以后，光标要退到 line - hysteresis 的左边才换回右边。线与光标同一个单位（调用方的 px 或比例都行，回差也要同单位）。
 * prev 是上一次的结果：带记忆才有回差，所以是 (上一次, 现在) → 这一次。x 不是有限数时保持原样。纯函数。
 */
export function followSide(prev: FollowSide, x: number, line: number, hysteresis = FOLLOW_HYSTERESIS): FollowSide {
  if (!Number.isFinite(x) || !Number.isFinite(line)) return prev
  if (prev === 'right') return x > line ? 'left' : 'right'
  return x < line - hysteresis ? 'right' : 'left'
}

/** 气泡在光标哪一边（带回差的记忆）：x 为 null（光标不在图上）时忘掉，下次出现从右边起。 */
export function useFollowSide(x: number | null, line: number, hysteresis = FOLLOW_HYSTERESIS): FollowSide {
  const [side, setSide] = useState<FollowSide>('right')
  const next: FollowSide = x === null ? 'right' : followSide(side, x, line, hysteresis)
  if (next !== side) setSide(next)
  return next
}

// ---------------------------------------------------------------- 量固定栏（DOM）

type MeasuredBar = OverlayBar & { readonly el: Element }

function readBars(): MeasuredBar[] {
  if (typeof document === 'undefined') return []
  const bars: MeasuredBar[] = []
  for (const el of document.querySelectorAll(`[${OVERLAY_INSET_ATTR}]`)) {
    const side = el.getAttribute(OVERLAY_INSET_ATTR)
    if (side !== 'top' && side !== 'bottom') continue
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) continue
    bars.push({ side, top: Math.round(rect.top), bottom: Math.round(rect.bottom), el })
  }
  return bars
}

const sameBars = (a: readonly MeasuredBar[], b: readonly MeasuredBar[]) =>
  a.length === b.length &&
  a.every(
    (bar, i) => bar.el === b[i]!.el && bar.side === b[i]!.side && bar.top === b[i]!.top && bar.bottom === b[i]!.bottom,
  )

let barsCache: readonly MeasuredBar[] = []
function barsSnapshot(): readonly MeasuredBar[] {
  const now = readBars()
  if (!sameBars(barsCache, now)) barsCache = now
  return barsCache
}
const NO_BARS: readonly MeasuredBar[] = []

function subscribeBars(notify: () => void) {
  window.addEventListener('resize', notify)
  const resize = new ResizeObserver(notify)
  for (const bar of barsSnapshot()) resize.observe(bar.el)
  return () => {
    window.removeEventListener('resize', notify)
    resize.disconnect()
  }
}

/**
 * 页面上登记过的固定栏（带 data-overlay-inset 的元素）此刻占去视窗顶上与底下多少。
 * trigger 给了就不扣装着它的那根栏（栏盖不住自己里面的按钮）。浮层开着时随窗口与栏的尺寸变化重算。
 */
export function useOverlayInsets(trigger?: Element | null): OverlayInsets {
  const bars = useSyncExternalStore(subscribeBars, barsSnapshot, () => NO_BARS)
  const top = useMemo(() => {
    const viewport = typeof document === 'undefined' ? 0 : document.documentElement.clientHeight
    return insetsOf(trigger ? bars.filter((bar) => !bar.el.contains(trigger)) : bars, viewport)
  }, [bars, trigger])
  return top
}

// ---------------------------------------------------------------- 找触发器（DOM）

const OPEN_STATES = '[data-state="open"],[data-state="delayed-open"],[data-state="instant-open"]'

/**
 * 浮层内容对应的触发器：先看 aria-controls / aria-describedby 指向内容的 id，找不到取页面上开着的、写着 data-slot=*-trigger 的那一个。
 * Radix 的 Tooltip 把 id 挂在读屏专用的子节点上，内容本身没有，所以要有后一条。找不到是 null。
 */
export function findOverlayTrigger(content: HTMLElement): Element | null {
  const ids = [content.id, ...Array.from(content.querySelectorAll('[role="tooltip"]'), (el) => el.id)].filter(Boolean)
  for (const id of ids) {
    const hit = document.querySelector(`[aria-controls="${CSS.escape(id)}"],[aria-describedby~="${CSS.escape(id)}"]`)
    if (hit) return hit
  }
  const open = [...document.querySelectorAll(OPEN_STATES)].filter(
    (el) => el.getAttribute('data-slot')?.endsWith('-trigger') && !content.contains(el),
  )
  return open.at(-1) ?? null
}

// ---------------------------------------------------------------- 渐隐（DOM）

const FADE_ATTR = 'data-overlay-fade'

function fadeValue(edges: FadeEdges) {
  return [edges.top ? 'top' : '', edges.bottom ? 'bottom' : ''].filter(Boolean).join(' ')
}

function watchOverflow(el: HTMLElement) {
  const update = () => {
    const value = fadeValue(overflowFade(el))
    if (value) el.setAttribute(FADE_ATTR, value)
    else el.removeAttribute(FADE_ATTR)
  }
  update()
  el.addEventListener('scroll', update, { passive: true })
  const resize = new ResizeObserver(update)
  resize.observe(el)
  // 内容增减（搜索过滤、行变多）不改容器的尺寸，只改 scrollHeight：另盯子节点。
  const mutate = new MutationObserver(update)
  mutate.observe(el, { childList: true, subtree: true })
  return () => {
    el.removeEventListener('scroll', update)
    resize.disconnect()
    mutate.disconnect()
    el.removeAttribute(FADE_ATTR)
  }
}

/**
 * 给内部滚动的容器挂渐隐判断：返回一个 ref，容器溢出且没滚到头 / 底时在它上面写 data-overlay-fade="top" / "bottom" / "top bottom"
 * （theme/overlay-room.css 里带 k-fade 类的容器据此画 mask-image；Dialog 的正文不加 k-fade，只用这个属性出分隔线）。ref 是稳定的。
 */
export function useOverflowFade<T extends HTMLElement>(): RefCallback<T> {
  // 经 mergeRefs 之类的合成函数转手时拿不到清理函数、卸载只会收到 null：把清理记在这里，两种调法都收得干净。
  const stop = useRef<(() => void) | null>(null)
  return useCallback((node: T | null) => {
    stop.current?.()
    stop.current = node ? watchOverflow(node) : null
    return () => {
      stop.current?.()
      stop.current = null
    }
  }, [])
}

// ---------------------------------------------------------------- 浮层内容一次接好

function assign<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') return ref(node)
  if (ref) ref.current = node
}

/**
 * 浮层内容（Radix 的 Content）一次接好避让：返回要放到内容上的 attach（接到 Content 的 ref 上）与 collisionPadding。
 *   attach：量触发器（用来决定哪根固定栏不扣）、给内部滚动的内容挂渐隐；调用方自己的 ref 也由它转交，传进来就行。
 *   collisionPadding：四边 16px，上下再加固定栏；触发器在某根栏里就不扣那一根。
 * 调用方要换掉任一项就在 Content 的属性里后写（props 展开放在后面）。
 */
export function useOverlayRoom<T extends HTMLElement>(forward?: Ref<T>, extra?: Ref<T>) {
  const [trigger, setTrigger] = useState<Element | null>(null)
  const fade = useOverflowFade<T>()
  const forwardRef = useRef(forward)
  const extraRef = useRef(extra)
  useLayoutEffect(() => {
    forwardRef.current = forward
    extraRef.current = extra
  })
  const ref = useCallback(
    (node: T | null) => {
      setTrigger(node ? findOverlayTrigger(node) : null)
      const own = [assign(forwardRef.current, node), assign(extraRef.current, node), fade(node)]
      return () => {
        for (const cleanup of own) if (typeof cleanup === 'function') cleanup()
        assign(forwardRef.current, null)
        assign(extraRef.current, null)
      }
    },
    [fade],
  )
  const insets = useOverlayInsets(trigger)
  const collisionPadding = useMemo(() => collisionPaddingOf(insets), [insets])
  return { attach: ref, collisionPadding }
}
