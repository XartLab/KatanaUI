// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-14 用 `shadcn add` 生成（#1870），行为底座是 Radix；
// 拷进来以后归我们改：尺寸、颜色、动效按我们的 token 重写（决策记录 0049）。
import {
  ScrollArea as ScrollAreaRoot,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from '@ui-sdk/react/scroll-area'
import { useLayoutEffect, useRef, type ComponentProps, type Ref } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'

// 滚动区：UI SDK 的自绘滚动条（#263 从 Radix 换来），4px 宽，平时不出现，指针到了这一块才出一条淡线（18% 墨色，指到滚动条上 32%），跟全应用原生滚动条的写法同一个样（#1799）。
// 调用方要给 Root 一个确定的高（或 max-height）：内容比它高才滚。键盘：Viewport 可聚焦（tabIndex 0），内容里没有可聚焦的东西时方向键、PageDown 也能滚。
// type 默认 hover；always 是一直显示、scroll 是滚动时显示、auto 是内容溢出就显示。
function ScrollArea({
  className,
  children,
  viewportClassName,
  type = 'hover',
  ...props
}: ComponentProps<typeof ScrollAreaRoot> & {
  /** Extra class name on the scrolling viewport inside. */
  viewportClassName?: string
}) {
  return (
    <ScrollAreaRoot
      data-slot="scroll-area"
      type={type}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      <ScrollAreaViewport
        data-slot="scroll-area-viewport"
        tabIndex={0}
        className={cn('size-full rounded-[inherit]', focusRingInset, viewportClassName)}
      >
        {children}
      </ScrollAreaViewport>
      <ScrollBar />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaCorner />
    </ScrollAreaRoot>
  )
}

/**
 * 迁移前的滚动条带 data-state（visible / hidden），样式与选择器读它。UI SDK 的 data-visible 是它直接写在 DOM 上的（不经过 React 渲染），
 * 所以不能在渲染里推，用 MutationObserver 盯着 data-visible 把 data-state 同步过来。
 */
function LegacyScrollbar({ ref, ...props }: ComponentProps<'div'> & { ref?: Ref<HTMLDivElement> }) {
  const own = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const element = own.current
    if (!element) return
    const sync = () => element.setAttribute('data-state', element.hasAttribute('data-visible') ? 'visible' : 'hidden')
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(element, { attributes: true, attributeFilter: ['data-visible'] })
    return () => observer.disconnect()
  }, [])
  return (
    <div
      {...props}
      data-slot="scroll-area-scrollbar"
      ref={(node) => {
        own.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
    />
  )
}

function ScrollBar({ className, orientation = 'vertical', ...props }: ComponentProps<typeof ScrollAreaScrollbar>) {
  return (
    <ScrollAreaScrollbar
      render={(props) => <LegacyScrollbar {...(props as ComponentProps<'div'>)} />}
      orientation={orientation}
      className={cn(
        'flex touch-none select-none',
        orientation === 'vertical' && 'h-full w-1',
        orientation === 'horizontal' && 'h-1 flex-col',
        className,
      )}
      {...props}
    >
      <ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-[var(--radius-sm)] bg-(--k-content-primary-foreground)/18 transition-colors duration-(--dur-hover) ease-(--ease-hover) hover:bg-(--k-content-primary-foreground)/32"
      />
    </ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
