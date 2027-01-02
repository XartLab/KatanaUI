// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-11 用 `shadcn add` 生成（#1777），行为底座是 Radix；
// 拷进来以后归我们改：样子（尺寸、颜色、动效）按 OpenMarket 实测样式与我们的 token 重写（决策记录 0049）。
import {
  Popover as PopoverRoot,
  PopoverClose as PopoverCloseButton,
  PopoverContent as PopoverPanel,
  PopoverTrigger as PopoverButton,
} from '@ui-sdk/react/popover'
import { createContext, useContext, useState, type ComponentProps, type ReactNode, type Ref } from 'react'
import { cn } from '../lib/cn.ts'
import { useInlineOverlays } from '../lib/overlay.tsx'
import {
  allowsClose,
  childrenOf,
  HandlersContext,
  partRender,
  slotOf,
  useFocusCompat,
  useRegisterHandlers,
  type CompatContent,
  useHandlerStore,
} from '../lib/radix-compat.tsx'
import { OVERLAY_OFFSET, useOverlayRoom } from '../lib/overlay-room.ts'
import { AnchorContext, useAnchorRef, useDismissableOpen } from '../lib/scroll-dismiss.ts'
import { menuContainerClass } from './menu-parts.tsx'

// 弹层：跟菜单同一块材质（OpenMarket tb-interval-dropdown：圆角 overlay · 7% 白边 · 0 16 48 + 0 2 8 阴影）。三种皮肤，variant 选：
//   panel（默认）：宽 288 · 内边 12，放一小段说明、一组控件。
//   menu：就是菜单的容器（最小宽 180 · 内边 6 · 超高自己滚），应用里「弹出一列东西」的弹层用它，跟菜单一个样。
//   bare：不带皮肤，只有位置、层级与入场动效；外观全由调用方的类名给（快速换品种那种自带整套样式的浮层）。
// 行为底座是 UI SDK 的 Popover（#263 从 Radix 换来）：它渲染在顶层（top layer），不进 Portal；对外仍是 Radix 的写法（asChild、onOpenAutoFocus、onEscapeKeyDown 等），见 lib/radix-compat.tsx。
// 锚点（触发钮或 PopoverAnchor）登记在 lib/scroll-dismiss.ts 的 AnchorContext，滚动即关（#125）看的是装着它的滚动容器。
// PopoverAnchor 的节点：内容按它定位（不给就按触发钮）。
const AnchorNodeContext = createContext<{ node: Element | null; set: (node: Element | null) => void }>({
  node: null,
  set: () => {},
})

function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnScroll = true,
  modal,
  children,
}: {
  /** Whether the popover is open (controlled). */
  open?: boolean
  /** Whether it starts open (uncontrolled). */
  defaultOpen?: boolean
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Closes the popover when the page or a container holding its trigger scrolls, so it never floats away open. */
  closeOnScroll?: boolean
  /** Whether the rest of the page is inert while it is open; false by default. */
  modal?: boolean
  /** The content. */
  children?: ReactNode
}) {
  const { open, setOpen, anchor } = useDismissableOpen(openProp, defaultOpen, onOpenChange, closeOnScroll)
  const [anchorNode, setAnchorNode] = useState<Element | null>(null)
  const handlers = useHandlerStore()
  return (
    <AnchorContext value={anchor}>
      <AnchorNodeContext value={{ node: anchorNode, set: setAnchorNode }}>
        <HandlersContext value={handlers}>
          <PopoverRoot
            open={open}
            modal={modal}
            onOpenChange={(next, details) => {
              if (!next && !allowsClose(handlers.get(), details)) return
              setOpen(next)
            }}
          >
            {children}
          </PopoverRoot>
        </HandlersContext>
      </AnchorNodeContext>
    </AnchorContext>
  )
}

function PopoverTrigger({
  asChild,
  children,
  ref,
  ...props
}: Omit<ComponentProps<typeof PopoverButton>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child instead of rendering a button. */
  asChild?: boolean
  /** The content. */
  children?: ReactNode
}) {
  return (
    <PopoverButton
      ref={useAnchorRef(ref)}
      render={partRender(slotOf(props, 'popover-trigger'), 'button', asChild, children)}
      {...props}
    >
      {childrenOf(asChild, children)}
    </PopoverButton>
  )
}

function PopoverClose({
  asChild,
  children,
  ...props
}: Omit<ComponentProps<typeof PopoverCloseButton>, 'render' | 'children'> & {
  /** Merge the close button's props onto its only child. */
  asChild?: boolean
  /** The content. */
  children?: ReactNode
}) {
  return (
    <PopoverCloseButton render={partRender(slotOf(props, 'popover-close'), 'button', asChild, children)} {...props}>
      {childrenOf(asChild, children)}
    </PopoverCloseButton>
  )
}

const skin = {
  // 放不下时限高、内部滚动，被截断的一边渐隐（#382 浮层避让）；高度取 UI SDK 写在内容上的可用高度 --available-height（已扣 16px 边距与固定栏）。
  panel:
    'k-mat-overlay k-fade k-text-body z-50 max-h-(--available-height) w-72 overflow-y-auto p-3 text-(color:--k-content-body-foreground) outline-0',
  menu: menuContainerClass,
  bare: 'z-50 outline-0',
} as const

/**
 * Surface of a popover or hover card: `glass` follows the theme (Graphite draws translucent blurred glass, Console a solid fill);
 * `solid` always draws the opaque overlay fill with no blur, for data cards over tables where numbers would show through.
 */
type OverlayMaterial = 'glass' | 'solid' | 'window'

/** Radix 式的内容口子（见 lib/radix-compat.tsx），加两个 Radix Popper 的选项：不再起作用，留着是为了调用方不用改。 */
type PopoverCompat = CompatContent & {
  /** Hide while the anchor is scrolled under a sticky bar or out of view (only matters with closeOnScroll off); on by default. */
  hideWhenDetached?: boolean
  /** Whether the popover flips to stay on screen; always on. */
  avoidCollisions?: boolean
}

function PopoverContent({
  className,
  align = 'center',
  sideOffset = OVERLAY_OFFSET,
  appearance,
  onEscapeKeyDown,
  onPointerDownOutside,
  onFocusOutside,
  onInteractOutside,
  onOpenAutoFocus,
  onCloseAutoFocus,
  forceMount,
  asChild,
  hideWhenDetached = true,
  avoidCollisions: _avoidCollisions,
  children,
  ref,
  ...props
}: Omit<
  ComponentProps<typeof PopoverPanel>,
  'render' | 'children' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'inline' | 'anchor'
> &
  PopoverCompat & {
    /**
     * How the popup looks: `variant` is its skin (`panel` default, `menu`, `bare`); `material` is its surface —
     * `glass` follows the theme, `solid` always draws the opaque overlay fill with no blur (data cards over tables);
     * `window` is the denser glass of dialogs, for large settings windows.
     */
    appearance?: { variant?: keyof typeof skin; material?: OverlayMaterial }
    /** The content. */
    children?: ReactNode
  }) {
  const { variant = 'panel', material = 'glass' } = appearance ?? {}
  const handlers = useContext(HandlersContext)
  useRegisterHandlers(handlers, { onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside })
  const { attach, initialFocus, finalFocus } = useFocusCompat({ onOpenAutoFocus, onCloseAutoFocus })
  const inline = useInlineOverlays()
  const { node } = useContext(AnchorNodeContext)
  // 浮层避让（#382）：离视窗 16、扣固定栏（UI SDK 的 collisionPadding 只收一个数，取四边最大）；触发器滚进吸顶栏下面时藏起来（UI SDK 没有 hideWhenDetached，lib/overlay-room.ts 补）；
  // 截断边渐隐挂在内容上（k-fade）。
  const room = useOverlayRoom<HTMLDivElement>(attach, ref, undefined, { detach: hideWhenDetached, anchor: node })
  return (
    <PopoverPanel
      ref={room.attach}
      data-variant={variant}
      // 材质（#469）：只在 solid 时写属性，默认的 DOM 不变；规则在 theme/materials.css（换掉 Graphite 玻璃的底色变量、去掉模糊）。
      data-material={material === 'glass' ? undefined : material}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={room.edge}
      anchor={node ?? undefined}
      initialFocus={initialFocus}
      finalFocus={finalFocus}
      keepMounted={forceMount}
      inline={inline || undefined}
      render={partRender(slotOf(props, 'popover-content'), 'div', asChild, children)}
      className={cn(skin[variant], className)}
      {...props}
    >
      {childrenOf(asChild, children)}
    </PopoverPanel>
  )
}

function PopoverAnchor({ asChild, children, ref, ...props }: ComponentProps<'div'> & { asChild?: boolean }) {
  const { set } = useContext(AnchorNodeContext)
  const scroll = useAnchorRef(ref as Ref<Element> | undefined)
  const attach = (node: Element | null) => {
    set(node)
    return scroll(node)
  }
  const render = partRender(slotOf(props, 'popover-anchor'), 'div', asChild, children)
  return render({ ...props, ref: attach, children: childrenOf(asChild, children) })
}

function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="popover-header" className={cn('mb-2 flex flex-col gap-1', className)} {...props} />
}

function PopoverTitle({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-title"
      className={cn('k-text-data text-(color:--k-content-primary-foreground)', className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="popover-description"
      className={cn('k-text-caption text-(color:--k-content-secondary-foreground)', className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverClose,
  PopoverContent,
  PopoverAnchor,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  type OverlayMaterial,
}
