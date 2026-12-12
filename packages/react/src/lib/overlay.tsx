// SPDX-License-Identifier: MIT
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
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

/** 每一档一个挂到 body 上的容器（data-motion 写在容器上）；不在 MotionPreference 里时用 Radix 默认的 body。 */
const motionContainers = new Map<string, HTMLElement>()
function motionContainer(motion: string): HTMLElement | undefined {
  if (typeof document === 'undefined') return undefined
  let node = motionContainers.get(motion)
  if (!node || !node.isConnected) {
    node = document.createElement('div')
    node.dataset.motion = motion
    node.dataset.slot = 'overlay-motion'
    document.body.append(node)
    motionContainers.set(motion, node)
  }
  return node
}

/**
 * 还留在 Radix 上的浮层（菜单、Select、导航菜单）的 Portal：平时就是 Radix 的 Portal，在 InlineOverlays 里原地渲染。
 * 进了 Portal 就挂在 body 下，继承不到 MotionPreference 写在包装节点上的 data-motion：在最近的 MotionPreference 里时，
 * 把 Portal 的 container 换成「这一档」的容器（body 下一个写了同值 data-motion 的 div），CSS 变量与 React 上下文一致（#327 审查）。
 * 不能在 Portal 里多包一层元素：Radix 的 Presence 要直接量浮层内容的退场动画，多一层它量不到，退场时当场卸载（#333 审查）。
 */
export function OverlayPortal({
  portal: Portal,
  children,
}: {
  portal: ComponentType<{ children?: ReactNode; container?: Element | DocumentFragment | null }>
  children: ReactNode
}) {
  const motion = useMotionPreferenceValue()
  if (useContext(InlineContext)) return <>{children}</>
  return motion === null ? <Portal>{children}</Portal> : <Portal container={motionContainer(motion)}>{children}</Portal>
}
