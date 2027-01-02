// SPDX-License-Identifier: MIT
// 起步代码取自 shadcn/ui（https://ui.shadcn.com ，MIT，Copyright (c) 2023 shadcn），2026-11-13 用 `shadcn add` 生成（#1796），行为底座是 Radix；
// 拷进来以后归我们改：样子照改前的皮肤（OpenMarket 实测，数值取自改前 src/ui/ui.css 的 .k-sel*）与我们的 token 重写（决策记录 0049）。
import { cva } from 'class-variance-authority'
import { ChevronDown } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { OVERLAY_OFFSET, useOverflowFade, useOverlayRoom } from '../lib/overlay-room.ts'
import { OverlayPortal, useOverlayHost } from '../lib/overlay.tsx'
import { focusRing } from '../lib/focus.ts'

// 下拉：照 OpenMarket combo-box（2026-10-05 实测）。
// 触发 30 高 · 圆角 control · 2.4% 白底 · 9% 白边 · 字 12px 500 · 10px 箭头开时翻转；
// 列表 4px 内边 · 圆角 7 · 9% 白边 · 0 8 24 阴影，选项 6px 8px · 圆角 inner · 11px，停留底与勾选标记见 theme.css。
const selectTriggerVariants = cva([
  'k-text-data box-border inline-flex h-(--k-size-base) min-w-[min(120px,100%)] max-w-full cursor-pointer items-center justify-between gap-1.5 [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:truncate [&_[data-slot=select-value]]:-my-[2px] [&_[data-slot=select-value]]:py-[2px]',
  'rounded-[var(--radius-control)] border border-(color:--k-editable-subtle-borderColor) bg-(--k-editable-subtle-background) px-2 leading-none whitespace-nowrap text-(color:--k-content-primary-foreground)',
  'transition-[background-color] duration-(--dur-hover) ease-(--ease-hover)',
  'disabled:cursor-not-allowed disabled:opacity-45',
  '[&_[data-slot=select-icon]]:transition-transform [&_[data-slot=select-icon]]:duration-(--dur-snappy) [&_[data-slot=select-icon]]:ease-(--ease-snappy)',
  'data-[state=open]:[&_[data-slot=select-icon]]:rotate-180 data-[open]:[&_[data-slot=select-icon]]:rotate-180',
  focusRing,
])

/** 触发器上的小箭头：单选与多选共用，开时翻转（触发器 data-state=open）。 */
function SelectArrow() {
  return (
    <span data-slot="select-icon" className="inline-flex shrink-0 text-(color:--k-content-secondary-foreground)">
      <ChevronDown className="size-[10px]" aria-hidden="true" />
    </span>
  )
}

const selectItemClass =
  'k-text-caption relative flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-inner)] px-2 py-1.5 leading-[1.4] whitespace-nowrap text-(color:--k-content-secondary-foreground) outline-0 transition-[background-color] duration-(--dur-hover) ease-(--ease-hover) select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:data-[state=unchecked]:bg-(--k-selectable-background-hover) data-[state=checked]:bg-(--k-selectable-background-selected) data-[state=checked]:font-semibold data-[state=checked]:text-(color:--k-content-primary-foreground)'

function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root {...props} />
}

function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger data-slot="select-trigger" className={cn(selectTriggerVariants(), className)} {...props}>
      {children}
      <SelectPrimitive.Icon asChild>
        <SelectArrow />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

// 列表贴在触发器下面（popper 定位，离触发器 8px，#382），不是 Radix 默认的「盖住当前项」：改前 Base UI 也是 alignItemWithTrigger=false。
function SelectContent({
  className,
  children,
  container,
  ref,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content> & {
  /** Optional portal container; defaults to nearest ancestor `<dialog>` when inside one, otherwise `document.body`. */
  container?: ComponentProps<typeof SelectPrimitive.Portal>['container']
}) {
  const overlay = useOverlayHost(container)
  const { attach: roomRef, collisionPadding: roomPadding } = useOverlayRoom<HTMLDivElement>(ref)
  const fade = useOverflowFade<HTMLDivElement>()
  return (
    <OverlayPortal portal={SelectPrimitive.Portal} host={overlay}>
      <SelectPrimitive.Content
        data-slot="select-content"
        position="popper"
        align="start"
        sideOffset={OVERLAY_OFFSET}
        collisionPadding={roomPadding}
        hideWhenDetached={!overlay.inTopLayer}
        className={cn(
          'k-text-body z-50 box-border max-h-(--radix-select-content-available-height) min-w-[var(--radix-select-trigger-width)] overflow-y-auto rounded-[var(--radius-overlay)] border border-(color:--k-overlay-compact-borderColor) bg-(--k-surface-overlay-background) p-1 text-(color:--k-content-body-foreground) shadow-(--k-overlay-compact-shadow) outline-0',
          className,
        )}
        {...props}
        ref={roomRef}
      >
        {/* 滚动的是 Viewport（Radix 给它 overflow:auto），渐隐挂在它上面。 */}
        <SelectPrimitive.Viewport ref={fade} className="k-fade">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </OverlayPortal>
  )
}

function SelectItem({
  className,
  leading,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item> & {
  /**
   * Content before the label (a color swatch, say); it is not shown in the trigger value.
   * 文字前面的东西（色带之类）；不进触发器上的值。
   */
  leading?: ReactNode
}) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn(selectItemClass, className)} {...props}>
      {leading}
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export {
  Select,
  SelectArrow,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  selectItemClass,
  selectTriggerVariants,
}
