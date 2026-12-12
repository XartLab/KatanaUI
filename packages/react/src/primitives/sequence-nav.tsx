// SPDX-License-Identifier: MIT
// 序列导航（#316）：「列表名 ‹ 第 n / N 只 ›」，在一串有序的东西里前后切（品种详情按自选此刻的顺序切上一只 / 下一只、复盘按日子切）。
// 搬自 KATANAview #2722 的 src/panels/symbol-details/SequenceNav.tsx（同一作者，按 KatanaUI #316 以 MIT 收进来），收成不认品种的通用件：
// 件只管第几个、一共几个，调用方拿位置换成自己的东西。思路参照 TSP 的 NavPager（tick-stock-panel，MIT，提交 51f0929，2026-12-06 读）：两个钮夹着计数；
// 跟它不同的是到头停住、那一边的钮禁用，不循环（KATANAview #2720 的实现决定）。
// 跟 Pagination 分开：Pagination 列页码、底块滑动，是翻页；这里只有前后两个钮和一个计数，放在面板头上一条细行里，计数是高频变的读数，不加动效。
// 快捷键（KATANAview 用 [ 与 ]）由调用方在自己那一格里接，件只在钮的提示里写出来（labels.previousHint / nextHint）。所有文字由调用方传。
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Button } from './button.tsx'
import { EnsureTooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from './tooltip.tsx'

export type SequenceNavLabels = {
  /** What screen readers call the navigation, e.g. 'Switch symbols in "Watchlist"'. */
  nav: string
  /** Accessible name of the previous button. */
  previous: string
  /** Accessible name of the next button. */
  next: string
  /** The visible count; position is null when the current item is not in the sequence (or the sequence is empty). */
  count: (position: number | null, total: number) => string
  /** Tooltip of the previous button, e.g. "Previous ([)"; defaults to `previous`. */
  previousHint?: string
  /** Tooltip of the next button; defaults to `next`. */
  nextHint?: string
}

export type SequenceNavProps = {
  /** Current position, counting from 1; null (or anything outside 1..total) means the current item is not in the sequence. */
  position: number | null
  /** How many items the sequence has. */
  total: number
  /** Called with the position the user moved to (always within 1..total). */
  onChange: (position: number) => void
  /** Name of the sequence shown on the left (the list name); truncated with a tooltip when it does not fit. */
  name?: string
  /** All visible and spoken text (required). */
  labels: SequenceNavLabels
  /** Extra classes for the root element. */
  className?: string
}

/** Where position sits in 1..total, or null when it is outside (including an empty sequence). */
export function sequenceAt(position: number | null, total: number): number | null {
  if (position === null || !Number.isInteger(position) || !Number.isInteger(total)) return null
  return position >= 1 && position <= total ? position : null
}

function Step({
  label,
  hint,
  disabled,
  onClick,
  children,
}: {
  label: string
  hint: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  // 到头用 aria-disabled 不用 disabled：键盘连按到最后一只时焦点留在钮上，不掉到 body；点击照样吞掉。
  // 不响应指针（pointer-events: none），悬停不提亮、不出提示，看着跟禁用一样（35% 不透明度，同 icon 变体的禁用）。
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant="icon"
          aria-label={label}
          aria-disabled={disabled || undefined}
          onClick={disabled ? undefined : onClick}
          className="size-6 flex-none aria-disabled:pointer-events-none aria-disabled:opacity-35 [&_svg]:size-3.5"
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{hint}</TooltipContent>
    </Tooltip>
  )
}

/** "List name ‹ n / N ›": steps through an ordered sequence and stops at both ends (no wrap-around). */
export function SequenceNav({ position, total, onChange, name, labels, className }: SequenceNavProps) {
  const at = sequenceAt(position, total)
  const count = Math.max(0, Number.isFinite(total) ? Math.floor(total) : 0)
  return (
    <EnsureTooltipProvider>
      <nav
        aria-label={labels.nav}
        data-slot="sequence-nav"
        className={cn(
          'k-text-caption flex min-w-0 items-center gap-0.5 text-(color:--k-content-secondary-foreground)',
          className,
        )}
      >
        {name ? (
          <span data-slot="sequence-nav-name" className="min-w-0 flex-1 truncate" title={name}>
            {name}
          </span>
        ) : null}
        <Step
          label={labels.previous}
          hint={labels.previousHint ?? labels.previous}
          disabled={at === null || at <= 1}
          onClick={() => at !== null && at > 1 && onChange(at - 1)}
        >
          <ChevronLeft />
        </Step>
        {/* 计数的宽度不随数字变（9 → 10 时「下一只」不往右跳，连点不落空）：看得见的计数与一份隐形的「最宽」计数叠在同一格里，
            格宽取两者大的。最宽的那份写 labels.count(total, total)：等宽数字下，位置与总数同位数时字最宽。 */}
        <span data-slot="sequence-nav-count-box" className="inline-grid flex-none justify-items-center tabular-nums">
          <span
            data-slot="sequence-nav-count"
            aria-live="polite"
            className="[grid-area:1/1] whitespace-nowrap text-(color:--k-content-primary-foreground)"
          >
            {labels.count(at, count)}
          </span>
          <span aria-hidden="true" className="invisible [grid-area:1/1] whitespace-nowrap">
            {count > 0 ? labels.count(count, count) : labels.count(null, 0)}
          </span>
        </span>
        <Step
          label={labels.next}
          hint={labels.nextHint ?? labels.next}
          disabled={at === null || at >= count}
          onClick={() => at !== null && at < count && onChange(at + 1)}
        >
          <ChevronRight />
        </Step>
      </nav>
    </EnsureTooltipProvider>
  )
}
