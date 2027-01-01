// SPDX-License-Identifier: MIT
// 改自 SmoothUI navigation-menu（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
import { ChevronDown } from 'lucide-react'
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRingInset } from '../lib/focus.ts'

// 导航菜单：顶栏上一排带下拉面板的入口（行情、策略、研究…），面板共用一个视口：在入口间划动时面板按方向滑入滑出、宽高平滑过渡（原件的做法，
// 数值与曲线换成我们的 token，样式在 theme/sui-motion.css）。要一排动作用 Toolbar、要整页导航用 SideNav。行为底座是 Radix NavigationMenu。
function NavigationMenu({ className, children, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Root>) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={cn('relative flex max-w-max flex-1 justify-center', className)}
      {...props}
    >
      {children}
      <div className="absolute top-full left-0 flex w-full justify-center">
        <NavigationMenuPrimitive.Viewport
          data-slot="navigation-menu-viewport"
          className="k-mat-overlay relative mt-1 shrink-0 h-[var(--radix-navigation-menu-viewport-height)] origin-top overflow-hidden w-(--radix-navigation-menu-viewport-width) max-w-[100vw]"
        />
      </div>
    </NavigationMenuPrimitive.Root>
  )
}

function NavigationMenuList({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn('m-0 flex list-none items-center gap-0.5 p-0', className)}
      {...props}
    />
  )
}

function NavigationMenuItem({ ...props }: ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} />
}

const triggerClass = cn(
  'k-text-data group inline-flex h-(--k-size-base) cursor-pointer items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-(color:--k-content-body-foreground) select-none',
  'transition-colors duration-(--dur-hover) ease-(--ease-hover) hover:bg-(--k-selectable-background-hover) hover:text-(color:--k-content-primary-foreground) data-[state=open]:bg-(--k-selectable-background-active) data-[state=open]:text-(color:--k-content-primary-foreground)',
  focusRingInset,
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(triggerClass, className)}
      {...props}
    >
      {children}
      <ChevronDown
        aria-hidden="true"
        className="size-[13px] text-(color:--k-content-secondary-foreground) transition-transform duration-(--dur-snappy) ease-(--ease-snappy) group-data-[state=open]:rotate-180"
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn('p-2 md:absolute md:top-0 md:left-0 md:w-auto', className)}
      {...props}
    />
  )
}

function NavigationMenuLink({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        'k-text-body block cursor-pointer rounded-[var(--radius-inner)] p-2 text-(color:--k-content-body-foreground) no-underline select-none transition-colors duration-(--dur-hover) ease-(--ease-hover) hover:bg-(--k-selectable-background-hover) hover:text-(color:--k-content-primary-foreground)',
        'data-[active]:bg-(--k-selectable-background-active) data-[active]:text-(color:--k-content-primary-foreground)',
        focusRingInset,
        className,
      )}
      {...props}
    />
  )
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  triggerClass as navigationMenuTriggerClass,
}
