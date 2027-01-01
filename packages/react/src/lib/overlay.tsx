// SPDX-License-Identifier: MIT
import { createContext, useCallback, useContext, useState, type ComponentType, type ReactNode } from 'react'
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

/**
 * 每一档一个挂到宿主容器（默认 body，或在原生 <dialog> 顶层内时挂到该 dialog）的包装节点（data-motion 写在容器上）；
 * 不在 MotionPreference 且不在 <dialog> 内时用 Radix 默认的 body。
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
 * - 若调用方位于原生 `<dialog>` 内（如 `showModal()` 打开的顶层对话框），自动挂入最近的祖先 `<dialog>`，避免浮层落到
 *   `document.body` 被顶层与 `inert` 遮挡、点击选项误关对话框（#542）。也允许通过 `container` 显式覆盖。
 * - 进了 Portal 继承不到 MotionPreference 写在包装节点上的 data-motion：在最近的 MotionPreference 里时，
 *   把 Portal 的 container 换成对应宿主下写了同值 data-motion 的 div，CSS 变量与 React 上下文一致（#327 审查）。
 * - 不能在 Portal 里多包一层元素：Radix 的 Presence 要直接量浮层内容的退场动画，多一层它量不到，退场时当场卸载（#333 审查）。
 */
export function OverlayPortal({
  portal: Portal,
  container,
  children,
}: {
  portal: ComponentType<{ children?: ReactNode; container?: Element | DocumentFragment | null }>
  container?: Element | DocumentFragment | null
  children: ReactNode
}) {
  const inline = useContext(InlineContext)
  const motion = useMotionPreferenceValue()
  // undefined：还没查过。查完就撤掉锚点：留着会多出一个兄弟节点，使用方写的 :last-child、gap 都会被它打乱。
  const [hostDialog, setHostDialog] = useState<HTMLDialogElement | null | undefined>(undefined)
  const anchorRef = useCallback((node: HTMLSpanElement | null) => {
    if (node) setHostDialog(node.closest('dialog'))
  }, [])

  if (inline) return <>{children}</>

  const resolvedHost = container !== undefined ? container : hostDialog
  const portalContainer =
    motion !== null
      ? resolvedHost instanceof Element
        ? motionContainer(motion, resolvedHost)
        : (resolvedHost ?? motionContainer(motion))
      : (resolvedHost ?? undefined)

  return (
    <>
      {hostDialog === undefined && <span ref={anchorRef} hidden aria-hidden="true" />}
      {portalContainer === undefined ? (
        <Portal>{children}</Portal>
      ) : (
        <Portal container={portalContainer}>{children}</Portal>
      )}
    </>
  )
}
