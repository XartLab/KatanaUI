// SPDX-License-Identifier: MIT
// WorkspaceTabs 与 PanelTabs 共用的溢出观察、键盘漫游、溢收下拉与新建按钮。
import { Ellipsis, Plus } from 'lucide-react'
import { cn } from '../../lib/cn.ts'
import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../primitives/dropdown-menu.tsx'

/** 监听容器尺寸与 Web 字体加载，每次渲染后同步最新 fit 并执行。 */
export function useTabStripFit(root: RefObject<HTMLElement | null>, fit: () => void) {
  const latest = useRef(fit)
  useLayoutEffect(() => {
    latest.current = fit
    fit()
  })
  useLayoutEffect(() => {
    const box = root.current
    if (!box) return
    const run = () => latest.current()
    const observer = new ResizeObserver(run)
    observer.observe(box)
    document.fonts?.addEventListener?.('loadingdone', run)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', run)
    }
  }, [root])
}

/** APG Tabs 共用按键：Alt+←/→ 排序、Enter/Space 选中、←/→/Home/End 移焦点。 */
export function handleTabStripKey(
  event: KeyboardEvent<HTMLElement>,
  {
    index,
    id,
    shown,
    onSelect,
    onReorder,
    focusTab,
    focusIndex,
  }: {
    index: number
    id: string
    shown: readonly { id: string }[]
    onSelect: (id: string) => void
    onReorder?: (id: string, targetId: string) => void
    focusTab: (id: string) => void
    focusIndex: (index: number) => void
  },
): boolean {
  if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') && onReorder) {
    const target = shown[index + (event.key === 'ArrowLeft' ? -1 : 1)]
    if (!target) return true
    event.preventDefault()
    onReorder(id, target.id)
    focusTab(id)
    return true
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    onSelect(id)
    return true
  }
  const last = shown.length - 1
  const to =
    event.key === 'ArrowRight'
      ? Math.min(index + 1, last)
      : event.key === 'ArrowLeft'
        ? Math.max(index - 1, 0)
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? last
            : null
  if (to === null) return false
  event.preventDefault()
  focusIndex(to)
  return true
}

export function TabOverflowMenu({
  folded,
  onSelect,
  triggerClassName,
  ariaLabel,
  dataSlot,
  align,
}: {
  folded: readonly { id: string; name: string }[]
  onSelect: (id: string) => void
  triggerClassName: string
  ariaLabel?: string
  dataSlot?: string
  align: 'start' | 'end'
}) {
  if (folded.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={triggerClassName} aria-label={ariaLabel} data-slot={dataSlot}>
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {folded.map((item) => (
          <DropdownMenuItem key={item.id} onSelect={() => onSelect(item.id)}>
            {item.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function TabAddButton({
  onClick,
  className,
  ariaLabel,
  title,
  dataSlot,
}: {
  onClick: () => void
  className: string
  ariaLabel?: string
  title?: string
  dataSlot?: string
}) {
  return (
    <button
      type="button"
      className={cn(className, 'k-press-flat')}
      aria-label={ariaLabel}
      title={title}
      data-slot={dataSlot}
      onClick={onClick}
    >
      <Plus aria-hidden="true" />
    </button>
  )
}
