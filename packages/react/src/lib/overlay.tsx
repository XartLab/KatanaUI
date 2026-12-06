// SPDX-License-Identifier: MIT
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
import { useMotionPreferenceValue } from './motion-preference.tsx'

// 浮层默认进 Portal（挂到 body 上）。服务端渲染没有 Portal，静态预览里浮层就看不见：
// 包在 InlineOverlays 里的浮层内容原地渲染，不进 Portal，设计系统包的预览靠它摆出「打开的样子」（#1862）。应用里不用。
const InlineContext = createContext(false)

/** 渲染静态预览用：里面的浮层内容（Tooltip、Popover、Dialog、菜单、Select 的内容）原地渲染，不进 Portal。 */
export function InlineOverlays({ children }: { children: ReactNode }) {
  return <InlineContext value={true}>{children}</InlineContext>
}

/**
 * 浮层内容的 Portal：平时就是 Radix 的 Portal，在 InlineOverlays 里原地渲染。
 * 进了 Portal 就挂在 body 下，继承不到 MotionPreference 写在包装节点上的 data-motion：在最近的 MotionPreference 里时，
 * Portal 里再包一层同值的 data-motion（display: contents），CSS 变量与 React 上下文一致（#327 审查）。
 */
export function OverlayPortal({
  portal: Portal,
  children,
}: {
  portal: ComponentType<{ children?: ReactNode }>
  children: ReactNode
}) {
  const motion = useMotionPreferenceValue()
  if (useContext(InlineContext)) return <>{children}</>
  return (
    <Portal>
      {motion === null ? (
        children
      ) : (
        <div data-motion={motion} data-slot="overlay-motion" style={{ display: 'contents' }}>
          {children}
        </div>
      )}
    </Portal>
  )
}
