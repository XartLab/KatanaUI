// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-11 用 `shadcn add` 生成（#1777），行为底座是 Radix；
// 拷进来以后归我们改：样子（尺寸、颜色、动效）按 OpenMarket 实测样式与我们的 token 重写（决策记录 0049）。
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import { useContext, type ComponentProps } from 'react'
import { MenuKindContext } from './menu-kind.ts'
import { cn } from '../lib/cn.ts'
import { useOverlayRoom } from '../lib/overlay-room.ts'
import { OverlayPortal, useOverlayHost } from '../lib/overlay.tsx'
import { AnchorContext, useAnchorRef, useDismissableOpen } from '../lib/scroll-dismiss.ts'
import { useTriggerMorph } from '../lib/trigger-morph.ts'
import {
  MENU_SIDE_OFFSET,
  MenuCheckColumn,
  MenuShortcut,
  SUBMENU_ALIGN_OFFSET,
  SUBMENU_SIDE_OFFSET,
  SubmenuArrow,
  SubStateContext,
  CascadeContext,
  useCascade,
  closeSubOnEscape,
  useSubState,
  keepMovedFocus,
  menuCheckRowClass,
  menuContainerClass,
  menuGroupLabelClass,
  menuRowClass,
  menuSeparatorClass,
} from './menu-parts.tsx'

// 下拉菜单的样子与二级菜单的规矩（#1832）都在 menu-parts.tsx，下拉菜单与右键菜单共用一份。
// 菜单名：调用方给了 aria-label 就用它。Radix 默认给内容挂 aria-labelledby 指向触发器，而 aria-labelledby 压过 aria-label，
// 读屏器与 getByRole('menu', { name }) 读到的就成了触发器的名字（2026-11-13 实测），所以给了 aria-label 就把 aria-labelledby 去掉。

// 菜单外滚动页面（装着触发器的容器一滚），菜单即刻收起（#382，vibedesign 026）；模态菜单（默认）Radix 本来就锁了滚动，这条管 modal={false} 的。
function DropdownMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnScroll = true,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Root> & {
  /** Closes the menu when the page or a container holding its trigger scrolls. */
  closeOnScroll?: boolean
}) {
  const { open, setOpen, anchor } = useDismissableOpen(openProp, defaultOpen, onOpenChange, closeOnScroll)
  return (
    <AnchorContext value={anchor}>
      <DropdownMenuPrimitive.Root data-slot="dropdown-menu" open={open} onOpenChange={setOpen} {...props} />
    </AnchorContext>
  )
}

function DropdownMenuPortal({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ref, ...props }: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger ref={useAnchorRef(ref)} data-slot="dropdown-menu-trigger" {...props} />
}

/**
 * morph：菜单从触发按钮本身长出来、盖住按钮，收起时缩回按钮（图标按钮展开成菜单，theme/continuity.css、lib/trigger-morph.ts）。
 * 给工具条上的单个图标按钮用；带文字的按钮、表格里一排的按钮照常从下面弹出。
 */
function DropdownMenuContent({
  className,
  sideOffset = MENU_SIDE_OFFSET,
  morph = false,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content> & {
  /** Grow the menu out of its trigger button (covering it) and shrink it back on close, instead of popping up beside it. */
  morph?: boolean
}) {
  const overlay = useOverlayHost()
  const shape = useTriggerMorph(morph)
  const { attach: roomRef, collisionPadding: roomPadding } = useOverlayRoom<HTMLDivElement>(undefined, shape.ref)
  const cascade = useCascade(props, roomRef)
  return (
    // 两个上下文包在 Portal 外面：Radix 菜单的 Portal 用 Presence 包着它的直接子元素等退场动画（asChild 把 ref 挂到子元素上），
    // 子元素要是上下文 Provider 就挂不上 ref，Presence 量不到动画、收起时当场卸载，退场动画从来没播过（连续性审查 2026-12-06 实测）。
    <MenuKindContext value="dropdown">
      <CascadeContext value={cascade.controller}>
        <OverlayPortal portal={DropdownMenuPrimitive.Portal} host={overlay}>
          <DropdownMenuPrimitive.Content
            data-slot="dropdown-menu-content"
            data-morph={morph ? '' : undefined}
            sideOffset={shape.sideOffset ?? sideOffset}
            collisionPadding={roomPadding}
            hideWhenDetached={!overlay.inTopLayer}
            className={cn(menuContainerClass, className)}
            {...(props['aria-label'] ? { 'aria-labelledby': undefined } : {})}
            // role="presentation" 的容器（里面另有 role=menu 的列表，面板目录）不能带 aria-orientation（axe aria-allowed-attr）。
            {...(props.role === 'presentation' ? { 'aria-orientation': undefined } : {})}
            {...props}
            {...cascade.contentProps}
            onCloseAutoFocus={keepMovedFocus(props.onCloseAutoFocus)}
          />
        </OverlayPortal>
      </CascadeContext>
    </MenuKindContext>
  )
}

function DropdownMenuGroup({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

/** bare：不带菜单行的皮肤，样子全由调用方的类名给（右边的图钉列、布局缩略图这类不是文字行的项）。 */
function DropdownMenuItem({
  className,
  variant = 'default',
  bare,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  /** Style of the row: danger uses the danger text color. */
  variant?: 'default' | 'danger'
  /** Skip the row skin. */
  bare?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        !bare && menuRowClass,
        !bare && 'data-[variant=danger]:text-(color:--k-status-danger-foreground)',
        className,
      )}
      {...props}
    />
  )
}

/** 勾选项：默认带勾选列（勾是 ✓，未勾时留空占着宽度）；bare 不带皮肤也不带勾选列（图钉、星标这类用图标表示开关的项）。 */
function DropdownMenuCheckboxItem({
  className,
  children,
  bare,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  /** Skip the row skin. */
  bare?: boolean
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(!bare && menuCheckRowClass, className)}
      {...props}
    >
      {bare ? (
        children
      ) : (
        <>
          <MenuCheckColumn>
            <DropdownMenuPrimitive.ItemIndicator>✓</DropdownMenuPrimitive.ItemIndicator>
          </MenuCheckColumn>
          {children}
        </>
      )}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

/** variant="bare"：同勾选项的 bare，不带皮肤也不带勾选列（一排图标里选一个）。 */
function DropdownMenuRadioItem({
  className,
  children,
  variant = 'default',
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  /** bare skips the row skin and the check column. */
  variant?: 'default' | 'bare'
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(variant === 'default' && menuCheckRowClass, className)}
      {...props}
    >
      {variant === 'bare' ? (
        children
      ) : (
        <>
          <MenuCheckColumn>
            <DropdownMenuPrimitive.ItemIndicator>✓</DropdownMenuPrimitive.ItemIndicator>
          </MenuCheckColumn>
          {children}
        </>
      )}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(menuGroupLabelClass, className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ ...props }: ComponentProps<'kbd'>) {
  return <MenuShortcut data-slot="dropdown-menu-shortcut" {...props} />
}

function DropdownMenuSub({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  const sub = useSubState({ open, defaultOpen, onOpenChange })
  return (
    <SubStateContext value={sub.state}>
      <DropdownMenuPrimitive.Sub
        data-slot="dropdown-menu-sub"
        open={sub.open}
        onOpenChange={sub.onOpenChange}
        {...props}
      />
    </SubStateContext>
  )
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubTrigger>) {
  const sub = useContext(SubStateContext)
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(
        menuRowClass,
        'data-[state=open]:bg-(--k-selectable-background-active) data-[state=open]:text-(color:--k-content-primary-foreground)',
        className,
      )}
      {...props}
      ref={sub?.setTrigger}
    >
      {children}
      <SubmenuArrow />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  sideOffset = SUBMENU_SIDE_OFFSET,
  alignOffset = SUBMENU_ALIGN_OFFSET,
  onEscapeKeyDown,
  onFocusOutside,
  ref,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const sub = useContext(SubStateContext)
  const cascade = useContext(CascadeContext)
  const { attach: roomRef, collisionPadding: roomPadding } = useOverlayRoom<HTMLDivElement>(ref)
  return (
    <OverlayPortal portal={DropdownMenuPrimitive.Portal}>
      <DropdownMenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event)
          if (!event.defaultPrevented) closeSubOnEscape(sub, event)
        }}
        // 指针驱动的「焦点移到父菜单容器」不立刻收子菜单，由控制器按安全区与 360ms 延时定（menu-parts.tsx 头注释）。
        onFocusOutside={(event) => {
          onFocusOutside?.(event)
          if (!event.defaultPrevented) cascade?.holdFocusOutside(event)
        }}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={roomPadding}
        className={cn(menuContainerClass, className)}
        {...(props['aria-label'] ? { 'aria-labelledby': undefined } : {})}
        // role="presentation" 的容器（里面另有 role=menu 的列表，面板目录）不能带 aria-orientation（axe aria-allowed-attr）。
        {...(props.role === 'presentation' ? { 'aria-orientation': undefined } : {})}
        {...props}
        ref={roomRef}
      />
    </OverlayPortal>
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
