// SPDX-License-Identifier: MIT
// 改自 SmoothUI menubar（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
import { Menubar as MenubarPrimitive } from 'radix-ui'
import { useState, type ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'
import { useOverlayRoom } from '../lib/overlay-room.ts'
import { OverlayPortal, useOverlayHost } from '../lib/overlay.tsx'
import { assignRef, useScrollDismiss } from '../lib/scroll-dismiss.ts'
import { MENU_SIDE_OFFSET, menuContainerClass, menuRowClass, menuSeparatorClass } from './menu-parts.tsx'

// 菜单栏：一排顶层菜单（文件、视图…），方向键在它们之间走，一个开着时划到别的自动换开。菜单容器与行直接用下拉菜单那一套皮肤（menu-parts），
// 入场动效在 theme/sui-motion.css 与下拉菜单同一条 snappy 弹簧。行为底座是 Radix Menubar。
function Menubar({
  className,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  ref,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Root>) {
  // 菜单开着时页面（或装着菜单栏的容器）一滚，菜单即刻收起（#382，vibedesign 026）；菜单栏自己是锚点。
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const change = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }
  const anchor = useScrollDismiss<HTMLDivElement>(value !== '', () => change(''))
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      ref={(node) => {
        assignRef(anchor, node)
        return assignRef(ref, node)
      }}
      value={value}
      onValueChange={change}
      className={cn(
        'flex h-(--k-size-base) items-center gap-0.5 rounded-[var(--radius-control)] border border-(color:--k-container-subtle-borderColor) bg-(--k-surface-base-background) p-0.5',
        className,
      )}
      {...props}
    />
  )
}

function MenubarMenu({ ...props }: ComponentProps<typeof MenubarPrimitive.Menu>) {
  return <MenubarPrimitive.Menu {...props} />
}

function MenubarTrigger({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        'k-text-data inline-flex h-[calc(var(--k-size-base)-6px)] cursor-pointer items-center rounded-[var(--radius-md)] px-2 text-(color:--k-content-body-foreground) select-none',
        'transition-colors duration-(--dur-hover) ease-(--ease-hover) hover:bg-(--k-selectable-background-hover) hover:text-(color:--k-content-primary-foreground) data-[state=open]:bg-(--k-selectable-background-active) data-[state=open]:text-(color:--k-content-primary-foreground)',
        focusRingInset,
        className,
      )}
      {...props}
    />
  )
}

function MenubarContent({
  className,
  sideOffset = MENU_SIDE_OFFSET,
  align = 'start',
  ref,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Content>) {
  const overlay = useOverlayHost()
  const { attach: roomRef, collisionPadding: roomPadding } = useOverlayRoom<HTMLDivElement>(ref)
  return (
    <OverlayPortal portal={MenubarPrimitive.Portal} host={overlay}>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={roomPadding}
        hideWhenDetached={!overlay.inTopLayer}
        className={cn(menuContainerClass, className)}
        {...props}
        ref={roomRef}
      />
    </OverlayPortal>
  )
}

function MenubarItem({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Item>) {
  return <MenubarPrimitive.Item data-slot="menubar-item" className={cn(menuRowClass, className)} {...props} />
}

function MenubarSeparator({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      data-slot="menubar-separator"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  )
}

export { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator }
