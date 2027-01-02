// SPDX-License-Identifier: MIT
// 浮层避让的共用一处（#382，用户 2026-12-10 指定参照 vibedesign 026「浮层避让」，https://vibedesign.tips/zh/026-overlay-avoidance/ ）。
// 各件（Popover、Tooltip、菜单、Select、HoverCard、Combobox、Dialog、Toast、图表气泡）只用这里的数，不各写各的：
//   可用范围   视窗四边各内缩 OVERLAY_EDGE（16px）；锚定的浮层（没有背板的，Popover、菜单、Tooltip 等）再扣吸顶 / 吸底的固定栏——
//              固定栏自己在元素上写 data-overlay-inset="top" 或 "bottom"，这里量它的高度，折成 collisionPadding：
//              Radix 的件（菜单、Select、Menubar）分边给；UI SDK 的件（Popover、Tooltip、HoverCard、RichPopover，#269）只收一个数，取四边最大（uniformPadding）。
//   离触发器   OVERLAY_OFFSET（8px），翻转后同样。
//   放不下     先翻转、再平移（Radix 的 avoidCollisions；UI SDK 的定位同样），再限高：max-height 取可用高度（Radix 的 --radix-popper-available-height、
//              UI SDK 的 --available-height），内部滚动，
//              被截断的那一边渐隐（overflowFade / useOverflowFade，只在内容真的溢出、没滚到那头时出现）。
//   跟随光标   图表气泡默认在光标右边（让出光标），靠右放不下翻到左边；换回来要多退 FOLLOW_HYSTERESIS（24px，回差），不在换边线上来回抖（followSide）。
//   触发器在固定栏里时，那根栏不扣（栏盖不住自己的按钮），也不会因为「触发器在栏下面」把浮层藏掉。
//   UI SDK 没有的两样在这里补：触发器滚走就藏（anchorDetached + useOverlayRoom 的 detach，等于 Radix 的 hideWhenDetached）、
//   Tooltip 跨轴择优（pickPlacement；UI SDK 与 Radix 都只在同轴对面翻）。
// 数学部分（insetsOf、collisionPaddingOf、uniformPadding、availableRoom、anchorDetached、overflowFade、followSide、pickPlacement）是纯函数，有单测；钩子只做量与接线。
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
import { flushSync } from 'react-dom'
import { promoteTopLayer, useInlineOverlays } from './overlay.tsx'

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

/**
 * 跟随光标的气泡的换边线（和光标同一个单位）：光标右侧剩余不够放下气泡（宽 bubbleWidth）加 gap（默认 16）时翻到左边，
 * 即 x > 绘图区宽 - 气泡宽 - gap。绘图区窄到左右都放不下时退回正中（总得翻在某一处）。纯函数。
 */
export function followLine(plotWidth: number, bubbleWidth: number, gap = OVERLAY_EDGE): number {
  return Math.max(plotWidth - bubbleWidth - gap, plotWidth / 2)
}

/** 气泡在光标哪一边（带回差的记忆）：x 为 null（光标不在图上）时忘掉，下次出现从右边起。 */
export function useFollowSide(x: number | null, line: number, hysteresis = FOLLOW_HYSTERESIS): FollowSide {
  const [side, setSide] = useState<FollowSide>('right')
  const next: FollowSide = x === null ? 'right' : followSide(side, x, line, hysteresis)
  if (next !== side) setSide(next)
  return next
}

// ---------------------------------------------------------------- Tooltip 的 8 方位择优（纯函数）

export type Side = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'
export type Placement = { readonly side: Side; readonly align: Align }
export type Box = { readonly top: number; readonly left: number; readonly right: number; readonly bottom: number }

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const horizontal = (side: Side) => side === 'left' || side === 'right'

/** 触发器在 side 一侧、离它 offset 的地方还剩多少主轴方向的地方（范围内，可以是负的）。 */
function mainSpace(trigger: Box, room: Room, side: Side, offset: number): number {
  switch (side) {
    case 'top':
      return trigger.top - offset - room.top
    case 'bottom':
      return room.bottom - (trigger.bottom + offset)
    case 'left':
      return trigger.left - offset - room.left
    case 'right':
      return room.right - (trigger.right + offset)
  }
}

/** 浮层靠触发器的那条边（离触发器 offset）本身要在范围里：触发器整个落在范围外（被固定栏盖着）时，那一侧不算放得下。 */
function nearEdgeInside(trigger: Box, room: Room, side: Side, offset: number): boolean {
  switch (side) {
    case 'top':
      return trigger.top - offset <= room.bottom
    case 'bottom':
      return trigger.bottom + offset >= room.top
    case 'left':
      return trigger.left - offset <= room.right
    case 'right':
      return trigger.right + offset >= room.left
  }
}

/** 按 side / align 放，不做平移时浮层的矩形（size 是浮层的宽高）。 */
export function placedBox(
  trigger: Box,
  size: { width: number; height: number },
  { side, align }: Placement,
  offset = OVERLAY_OFFSET,
): Box {
  const { width, height } = size
  if (horizontal(side)) {
    const left = side === 'left' ? trigger.left - offset - width : trigger.right + offset
    const top =
      align === 'start'
        ? trigger.top
        : align === 'end'
          ? trigger.bottom - height
          : (trigger.top + trigger.bottom) / 2 - height / 2
    return { top, left, right: left + width, bottom: top + height }
  }
  const top = side === 'top' ? trigger.top - offset - height : trigger.bottom + offset
  const left =
    align === 'start'
      ? trigger.left
      : align === 'end'
        ? trigger.right - width
        : (trigger.left + trigger.right) / 2 - width / 2
  return { top, left, right: left + width, bottom: top + height }
}

const insideBox = (box: Box, room: Room) =>
  box.top >= room.top && box.left >= room.left && box.right <= room.right && box.bottom <= room.bottom

/**
 * Tooltip 的方位择优（四个 side × 三个 align）：从偏好的 side 起，依次试对面、两个侧轴（空地多的先），取第一个放得下的 side——
 * 放得下 = 主轴方向触发器那一侧够放（含 offset）、靠触发器的那条边在范围里，交叉轴方向浮层不比范围宽（交叉轴上放歪了由 Radix 平移推回范围里）；
 * 这个 side 上 align 取第一个不用平移就整个在范围内的（center → start → end），都不行取 center（平移）。
 * 四个 side 都放不下：取可见面积最大的那个 side（面积 = 主轴上放得下的那部分 × 交叉轴上放得下的那部分），面积相同按偏好顺序，align 取 center。
 * room 是扣过 16px 边距与固定栏的可用范围（availableRoom）。纯函数。
 */
export function pickPlacement({
  trigger,
  size,
  room,
  side,
  offset = OVERLAY_OFFSET,
}: {
  trigger: Box
  size: { width: number; height: number }
  room: Room
  /** 偏好的 side（Tooltip 默认 top）。 */
  side: Side
  offset?: number
}): Placement & { fits: boolean } {
  const perpendicular = (horizontal(side) ? (['top', 'bottom'] as const) : (['left', 'right'] as const)).toSorted(
    (a, b) => mainSpace(trigger, room, b, offset) - mainSpace(trigger, room, a, offset),
  )
  const order: Side[] = [side, OPPOSITE[side], ...perpendicular]
  const mainSize = (s: Side) => (horizontal(s) ? size.width : size.height)
  const crossRoom = (s: Side) => (horizontal(s) ? room.bottom - room.top : room.right - room.left)
  const crossSize = (s: Side) => (horizontal(s) ? size.height : size.width)
  for (const s of order) {
    if (
      mainSpace(trigger, room, s, offset) < mainSize(s) ||
      crossSize(s) > crossRoom(s) ||
      !nearEdgeInside(trigger, room, s, offset)
    )
      continue
    const align = (['center', 'start', 'end'] as const).find((a) =>
      insideBox(placedBox(trigger, size, { side: s, align: a }, offset), room),
    )
    return { side: s, align: align ?? 'center', fits: true }
  }
  const visible = (s: Side) =>
    Math.min(mainSize(s), Math.max(0, mainSpace(trigger, room, s, offset))) *
    Math.min(crossSize(s), Math.max(0, crossRoom(s)))
  let best = order[0]!
  for (const s of order) if (visible(s) > visible(best)) best = s
  return { side: best, align: 'center', fits: false }
}

// ---------------------------------------------------------------- 量固定栏（DOM）

type MeasuredBar = OverlayBar & { readonly el: Element }

function readBars(): MeasuredBar[] {
  if (typeof document === 'undefined') return []
  const bars: MeasuredBar[] = []
  for (const el of document.querySelectorAll(BAR_SELECTOR)) {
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

const BAR_SELECTOR = `[${OVERLAY_INSET_ATTR}]`

/** 这批 DOM 变化里有没有固定栏进出页面（节点本身是栏，或它的子树里有栏）。行情跳字这类文本节点的变化直接跳过，不去量布局。 */
const touchesBars = (records: readonly MutationRecord[]) =>
  records.some(
    (record) =>
      record.type === 'attributes' ||
      [...record.addedNodes, ...record.removedNodes].some(
        (node) => node instanceof Element && (node.matches(BAR_SELECTOR) || node.querySelector(BAR_SELECTOR) !== null),
      ),
  )

function subscribeBars(notify: () => void) {
  window.addEventListener('resize', notify)
  const resize = new ResizeObserver(notify)
  // 盯所有登记了的栏，含此刻量出来是 0 尺寸、没进快照的（它长出来时 ResizeObserver 才会报）。
  const observeAll = () => {
    resize.disconnect()
    for (const el of document.querySelectorAll(BAR_SELECTOR)) resize.observe(el)
  }
  observeAll()
  // 订阅建立之后才出现、消失或改了 data-overlay-inset 的栏（评审 #422）：长期挂着的 ToastViewport 也要跟上，不等窗口 resize。
  const mutate = new MutationObserver((records) => {
    if (!touchesBars(records)) return
    observeAll()
    notify()
  })
  mutate.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [OVERLAY_INSET_ATTR],
  })
  return () => {
    window.removeEventListener('resize', notify)
    resize.disconnect()
    mutate.disconnect()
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

/** 按此刻的视窗、固定栏（触发器所在的那根不扣）与浮层的布局尺寸，给 el 择优（pickPlacement）。 */
function pickFor(el: HTMLElement, trigger: Element, side: Side): Placement {
  const viewport = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }
  const bars = readBars().filter((bar) => !bar.el.contains(trigger))
  return pickPlacement({
    trigger: trigger.getBoundingClientRect(),
    size: { width: el.offsetWidth, height: el.offsetHeight },
    room: availableRoom(viewport, collisionPaddingOf(insetsOf(bars, viewport.height))),
    side,
  })
}

// ---------------------------------------------------------------- UI SDK 浮层的补丁（纯函数）

/**
 * UI SDK 的 collisionPadding 只收一个数（四边同一个），不像 Radix 能分边：取四边里最大的。
 * 没有固定栏时就是 16；有固定栏时左右也跟着让出那么多（浮层可能离左右边比 16 远，不会更近）。纯函数。
 */
export const uniformPadding = (padding: CollisionPadding) =>
  Math.max(padding.top, padding.right, padding.bottom, padding.left)

/**
 * 触发器整个落在范围外（滚进吸顶栏下面、滚出视窗）：浮层该藏起来（Radix 的 hideWhenDetached，floating-ui 的 referenceHidden 判法）。
 * room 用只扣固定栏、不扣 16px 边距的范围（availableRoom(视窗, collisionPaddingOf(固定栏, 0))），贴边的小按钮不会被误藏。纯函数。
 */
export function anchorDetached(trigger: Box, room: Room): boolean {
  return (
    trigger.bottom <= room.top || trigger.top >= room.bottom || trigger.right <= room.left || trigger.left >= room.right
  )
}

// ---------------------------------------------------------------- 浮层内容一次接好

function assign<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') return ref(node)
  if (ref) ref.current = node
}

const DETACHED_ATTR = 'data-overlay-detached'

/** 页面一滚、窗口一变就量一次触发器：整个在固定栏下面或视窗外时在浮层上写 data-overlay-detached（theme/overlay-room.css 把它藏起来）。 */
function watchDetached(el: HTMLElement, anchor: () => Element | null) {
  let frame = 0
  const update = () => {
    frame = 0
    const trigger = anchor()
    if (!trigger) return
    const viewport = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }
    const bars = readBars().filter((bar) => !bar.el.contains(trigger))
    const room = availableRoom(viewport, collisionPaddingOf(insetsOf(bars, viewport.height), 0))
    el.toggleAttribute(DETACHED_ATTR, anchorDetached(trigger.getBoundingClientRect(), room))
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update)
  }
  update()
  window.addEventListener('scroll', schedule, { capture: true, passive: true })
  window.addEventListener('resize', schedule)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule, { capture: true })
    window.removeEventListener('resize', schedule)
    el.removeAttribute(DETACHED_ATTR)
  }
}

/**
 * Tooltip 的择优要等浮层真的有了尺寸再量：UI SDK 的内容先挂上、再进顶层（showPopover）才有布局，挂上那一刻量到的是 0。
 * 第一次量到非零尺寸时择优一次（flushSync，在绘制前定下方位），之后不再改（打开期间不跳边）。
 */
function watchFirstSize(el: HTMLElement, onSize: () => void) {
  let done = false
  const observer = new ResizeObserver(() => {
    if (done || el.offsetWidth === 0) return
    done = true
    observer.disconnect()
    onSize()
  })
  observer.observe(el)
  return () => observer.disconnect()
}

/**
 * 浮层内容一次接好避让：返回要放到内容上的 attach（接到内容的 ref 上）、collisionPadding（Radix 用，分边）与 edge（UI SDK 用，一个数）。
 *   attach：量触发器（用来决定哪根固定栏不扣）、给内部滚动的内容挂渐隐；调用方自己的 ref 也由它转交，传进来就行。
 *   collisionPadding：四边 16px，上下再加固定栏；触发器在某根栏里就不扣那一根。edge 是它的四边最大值（uniformPadding）。
 * options（UI SDK 的件用，它没有这两样，在这里补）：
 *   pick：偏好的 side，打开时量一次浮层与触发器，按 pickPlacement 在 side × align 里选一个放得下的（Tooltip 用）。
 *   detach：触发器滚进吸顶栏下面 / 滚出视窗时把浮层藏起来（等于 Radix 的 hideWhenDetached）。
 *   anchor：定位用的锚点（PopoverAnchor）；不给就找触发器（findOverlayTrigger）。
 * 调用方要换掉任一项就在内容的属性里后写（props 展开放在后面）。
 */
export function useOverlayRoom<T extends HTMLElement>(
  forward?: Ref<T>,
  extra?: Ref<T>,
  pick?: Side,
  options: { detach?: boolean; anchor?: Element | null } = {},
) {
  const { detach = false, anchor = null } = options
  const inline = useInlineOverlays()
  const [trigger, setTrigger] = useState<Element | null>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const fade = useOverflowFade<T>()
  const forwardRef = useRef(forward)
  const extraRef = useRef(extra)
  const anchorRef = useRef(anchor)
  useLayoutEffect(() => {
    forwardRef.current = forward
    extraRef.current = extra
    anchorRef.current = anchor
  })
  const ref = useCallback(
    (el: T | null) => {
      if (el && inline === false) promoteTopLayer(el)
      const found = el ? (anchorRef.current ?? findOverlayTrigger(el)) : null
      setTrigger(found)
      const cleanups: unknown[] = [assign(forwardRef.current, el), assign(extraRef.current, el), fade(el)]
      if (el && found && pick !== undefined) {
        // 已经有尺寸（Radix：挂上就在布局里）就立刻择优；还没有（UI SDK：进顶层之前）就等第一次有尺寸。
        if (el.offsetWidth > 0) setPlacement(pickFor(el, found, pick))
        else cleanups.push(watchFirstSize(el, () => flushSync(() => setPlacement(pickFor(el, found, pick)))))
      } else setPlacement(null)
      if (el && detach) cleanups.push(watchDetached(el, () => anchorRef.current ?? found))
      return () => {
        for (const cleanup of cleanups) if (typeof cleanup === 'function') cleanup()
        assign(forwardRef.current, null)
        assign(extraRef.current, null)
      }
    },
    [fade, inline, pick, detach],
  )
  const insets = useOverlayInsets(anchor ?? trigger)
  const collisionPadding = useMemo(() => collisionPaddingOf(insets), [insets])
  return {
    attach: ref,
    collisionPadding,
    edge: uniformPadding(collisionPadding),
    placement: placement ?? undefined,
  }
}

/** 在已扣除固定栏和内边距的区域里择边，超出边界时移回可用区域。 */
export function placeInRoom(anchor: Box, size: { width: number; height: number }, room: Room, side: Side = 'bottom') {
  const picked = pickPlacement({ trigger: anchor, size, room, side, offset: OVERLAY_OFFSET })
  const box = placedBox(anchor, size, picked, OVERLAY_OFFSET)
  // 平移回范围里；范围比卡还窄时贴左上（卡的头一行总看得见）。
  const left = Math.max(room.left, Math.min(box.left, room.right - size.width))
  const top = Math.max(room.top, Math.min(box.top, room.bottom - size.height))
  return { left: Math.round(left), top: Math.round(top), side: picked.side }
}
