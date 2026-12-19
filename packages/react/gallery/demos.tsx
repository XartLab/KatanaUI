// SPDX-License-Identifier: MIT
import type { ComponentType } from 'react'
import {
  AlertDialogOpen,
  ContextMenuOpen,
  DialogOpen,
  DropdownMenuOpen,
  PopoverOpen,
  SelectOpen,
  TooltipOpen,
} from './pages/open.tsx'

const files = import.meta.glob('./docs/**/*.demo.tsx', { eager: true, import: 'default' }) as Record<
  string,
  ComponentType
>

/** 每一页的实时预览：gallery/docs/<分组>/<页 id>.demo.tsx 默认导出（#461 M1），键是页 id（registry.test 核对与页一一对应）。 */
export const DEMOS: Readonly<Record<string, ComponentType>> = Object.fromEntries(
  Object.entries(files).map(([path, Demo]) => [path.slice(path.lastIndexOf('/') + 1, -'.demo.tsx'.length), Demo]),
)

/**
 * 浮层类页的「打开的样子」（设计系统包的预览在页上的预览后面再摆一份）：Radix 的 open 加不进 Portal，高度是摆出来后在浏览器里量的（卡片里留给打开内容的高度）。
 * 页上的实时预览是触发器，打开靠点它；这里只给静态渲染用，所以不在 DEMOS 里（registry.test 的预览对账不看它）。
 */
export const OPEN_DEMOS: Readonly<Record<string, { Demo: ComponentType; height: number }>> = {
  tooltip: { Demo: TooltipOpen, height: 80 },
  popover: { Demo: PopoverOpen, height: 160 },
  dialog: { Demo: DialogOpen, height: 260 },
  'alert-dialog': { Demo: AlertDialogOpen, height: 260 },
  'dropdown-menu': { Demo: DropdownMenuOpen, height: 240 },
  'context-menu': { Demo: ContextMenuOpen, height: 220 },
  select: { Demo: SelectOpen, height: 160 },
}
