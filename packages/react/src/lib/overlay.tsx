// SPDX-License-Identifier: MIT
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
  type RefCallback,
} from 'react'
import { useMotionPreferenceValue } from './motion-preference.tsx'

// UI SDK 的浮层渲染在顶层（top layer），不进 Portal。服务端渲染也能直接出标记，但静态预览里浮层默认是「关」的；
// 包在 InlineOverlays 里的浮层内容改成原地渲染（UI SDK 的 inline：不浮在页面上方，位置交给样式），
// 设计系统包的预览与组件截图靠它摆出「打开的样子」（#1862）。应用里不用。
const InlineContext = createContext(false)

/** 渲染静态预览用：里面的浮层内容（Tooltip、Popover、Dialog、菜单、Select 的内容）原地渲染。 */
export function InlineOverlays({ children }: { children: ReactNode }) {
  return <InlineContext value={true}>{children}</InlineContext>
}

/** 是否在 InlineOverlays 里；浮层内容据此给 UI SDK 的 inline。 */
export function useInlineOverlays() {
  return useContext(InlineContext)
}

/** 顶层容器选择器：原生 `<dialog>` 与 `[popover]`（含 UI SDK Dialog / Popover）都会进入浏览器顶层。 */
const TOP_LAYER_HOST = 'dialog, [popover]'
const OPEN_TOP_LAYER = 'dialog[open], [popover]'

/**
 * 把 Radix 浮层的定位包装（`[data-radix-popper-content-wrapper]`）升到浏览器顶层（`popover="manual"`）：
 * 当浮层挂在 `<dialog>` 或 `[popover]` 内时，宿主常带有 `overflow: hidden` 或 `transform: translate(-50%, -50%)`
 * （如本库的 `DialogContent`）；不升进顶层就会被宿主裁切或整体偏移。
 * 升进顶层后节点仍留在宿主 DOM 子树里（点击选项不触发外层遮罩关闭，也不被 `showModal()` 的 `inert` 挡住），
 * 定位坐标系回到视窗（initial containing block），位置仍由 Radix 按触发器算。
 */
export function promoteTopLayer(content: HTMLElement | null) {
  if (!content) return
  const layer = content.closest<HTMLElement>('[data-radix-popper-content-wrapper]')
  if (!layer || typeof layer.showPopover !== 'function') return
  if (!layer.parentElement?.closest(OPEN_TOP_LAYER)) return
  if (layer.hasAttribute('popover') || layer.matches(':popover-open')) return
  layer.popover = 'manual'
  // 去掉浏览器给 popover 的居中、边框、底色；left、top、transform 由 Radix 写着
  Object.assign(layer.style, {
    right: 'auto',
    bottom: 'auto',
    margin: '0',
    border: '0',
    padding: '0',
    background: 'none',
    color: 'inherit',
    overflow: 'visible',
  })
  layer.showPopover()
}

export type OverlayHostState = {
  inline: boolean
  host: HTMLElement | null | undefined
  resolvedHost: Element | DocumentFragment | null | undefined
  inTopLayer: boolean
  anchorRef: RefCallback<HTMLSpanElement>
}

/**
 * 探测调用方是否位于顶层容器（`<dialog>` 或 `[popover]`）内：
 * - `resolvedHost` 作为 Portal 挂载点（允许 `container` 显式覆盖）
 * - `inTopLayer` 为真时调用方可关掉 Radix `hideWhenDetached`（嵌套顶层弹窗里滚动锁着，防止被误判为滚出视窗而藏掉列表）
 * - 查完立刻撤掉锚点 `<span>`，不打乱调用方的 `:last-child` 或 `gap`。
 */
export function useOverlayHost(container?: Element | DocumentFragment | null): OverlayHostState {
  const inline = useContext(InlineContext)
  const parentRef = useRef<Element | null>(null)
  const [host, setHost] = useState<HTMLElement | null | undefined>(undefined)
  const anchorRef = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return
    parentRef.current = node.parentElement
    setHost(node.closest<HTMLElement>(TOP_LAYER_HOST))
  }, [])
  // 父级顶层容器（如 UI SDK 的 Popover）可能在自身 ref / useLayoutEffect 里才写上 popover 属性，
  // 晚于子级 anchorRef 回调；挂载后的 effect 复查一次真实的父元素，既不留锚点节点，又能接住延迟写上的 [popover]。
  useEffect(() => {
    const parent = parentRef.current
    if (!parent) return
    const found = parent.closest<HTMLElement>(TOP_LAYER_HOST)
    setHost((prev) => (prev === found ? prev : found))
  }, [])
  const resolvedHost = container !== undefined ? container : host
  const inTopLayer =
    inline === false &&
    typeof Element !== 'undefined' &&
    resolvedHost instanceof Element &&
    resolvedHost.matches(TOP_LAYER_HOST)
  return { inline, host, resolvedHost, inTopLayer, anchorRef }
}

/**
 * 每一档一个挂到宿主容器（默认 body，或在 `<dialog>` / `[popover]` 顶层内时挂到该宿主）的包装节点（data-motion 写在容器上）；
 * 不在 MotionPreference 且不在顶层宿主内时用 Radix 默认的 body。
 */
const scopedMotionContainers = new WeakMap<Element, Map<string, HTMLElement>>()
function motionContainer(motion: string, root?: Element | null): HTMLElement | undefined {
  if (typeof document === 'undefined') return undefined
  const host = root ?? document.body
  let bucket = scopedMotionContainers.get(host)
  if (!bucket) {
    bucket = new Map()
    scopedMotionContainers.set(host, bucket)
  }
  let node = bucket.get(motion)
  if (!node || !node.isConnected || node.parentElement !== host) {
    node = document.createElement('div')
    node.dataset.motion = motion
    node.dataset.slot = 'overlay-motion'
    host.append(node)
    bucket.set(motion, node)
  }
  return node
}

/**
 * 还留在 Radix 上的浮层（菜单、Select、导航菜单）的 Portal：平时就是 Radix 的 Portal，在 InlineOverlays 里原地渲染。
 * - 若调用方位于 `<dialog>` 或 `[popover]` 顶层容器内（如本库的 `Dialog` / `Popover` 或原生 `showModal()`），
 *   自动挂入最近的顶层祖先，避免浮层落到 `document.body` 被顶层与 `inert` 遮挡、点击选项误关对话框（#542、#627）。
 *   也允许通过 `container` 显式覆盖。
 * - 进了 Portal 继承不到 MotionPreference 写在包装节点上的 data-motion：在最近的 MotionPreference 里时，
 *   把 Portal 的 container 换成对应宿主下写了同值 data-motion 的 div，CSS 变量与 React 上下文一致（#327 审查）。
 * - 不能在 Portal 里多包一层元素：Radix 的 Presence 要直接量浮层内容的退场动画，多一层它量不到，退场时当场卸载（#333 审查）。
 */
export function OverlayPortal({
  portal: Portal,
  container,
  host: hostProp,
  children,
}: {
  portal: ComponentType<{ children?: ReactNode; container?: Element | DocumentFragment | null }>
  container?: Element | DocumentFragment | null
  host?: OverlayHostState
  children: ReactNode
}) {
  const localHost = useOverlayHost(container)
  const state = hostProp ?? localHost
  const motion = useMotionPreferenceValue()

  if (state.inline) return <>{children}</>

  const resolvedHost = state.resolvedHost
  const portalContainer =
    motion !== null
      ? typeof Element !== 'undefined' && resolvedHost instanceof Element
        ? motionContainer(motion, resolvedHost)
        : (resolvedHost ?? motionContainer(motion))
      : (resolvedHost ?? undefined)

  return (
    <>
      {state.host === undefined && <span ref={state.anchorRef} hidden aria-hidden="true" />}
      {portalContainer === undefined ? (
        <Portal>{children}</Portal>
      ) : (
        <Portal container={portalContainer}>{children}</Portal>
      )}
    </>
  )
}
