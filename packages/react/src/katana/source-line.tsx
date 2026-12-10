// SPDX-License-Identifier: MIT
// 来源 / 口径行（#376，GRAMMAR.md §4：「数据过期不清空：保留最后的值，在来源行标『过期 · 时刻 · 来源』」）。
// - 平时一行 12px 的来源与口径（「来源 / 模拟 L2 · 固定种子 20261210」），字色 body（Graphite 下 ink-200 那一级，≥ 4.5:1）。
// - 给了 stale：前面多一段「● 过期 · 时:分:秒 · 源」；颜色只上灯（6px，status-warn），字照旧 body 色——异常永远带词，不只靠颜色。
//   灯对齐第一行（16px 行高里居中，上边距 5px），换行时不跑到两行中间。这一段是 role=status，后来才过期时读屏会读出来。时刻用等宽数字，时分秒按本地时间写（传字符串就原样用）。
// 文案（「过期」这个词）由 labels.stale 传，包里不带字。
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export type SourceLineStale = {
  /** When the data went stale: a Date or epoch ms is written as local HH:MM:SS; a string is shown as given. */
  since: Date | number | string
  /** Which feed went stale (for example L2-B); left out when not given. */
  source?: ReactNode
}

export type SourceLineLabels = {
  /** Word for stale data, shown after the amber light (for example "Stale"). */
  stale: string
}

export type SourceLineProps = Omit<ComponentProps<'p'>, 'children'> & {
  /** Source and basis of the numbers on the page, one short line. */
  children?: ReactNode
  /** Data is stale: shows an amber light and "stale · HH:MM:SS · source" before the source line. */
  stale?: SourceLineStale | null
  /** Texts; required with stale (the package ships no words). */
  labels?: SourceLineLabels
}

const pad = (n: number) => String(n).padStart(2, '0')
/** 过期时刻：Date / 毫秒数写成本地的 时:分:秒；字符串原样；不合法的日期写成 --:--:--。 */
export function staleClock(since: Date | number | string): string {
  if (typeof since === 'string') return since
  const date = since instanceof Date ? since : new Date(since)
  if (Number.isNaN(date.getTime())) return '--:--:--'
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** One line naming the data source and basis; with stale, an amber light and "stale · time · source" in front. */
export function SourceLine({ children, stale, labels, className, ...rest }: SourceLineProps) {
  return (
    <p
      data-slot="source-line"
      data-stale={stale ? '' : undefined}
      className={cn('k-text-data m-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-ink-2', className)}
      {...rest}
    >
      {stale ? (
        <span role="status" data-slot="source-line-stale" className="inline-flex min-w-0 items-start gap-1.5">
          <span
            aria-hidden="true"
            className="mt-[5px] size-1.5 flex-none rounded-full bg-(--k-status-warn-foreground)"
          />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {labels?.stale}
            {' · '}
            <span className="tabular-nums">{staleClock(stale.since)}</span>
            {stale.source ? (
              <>
                {' · '}
                {stale.source}
              </>
            ) : null}
          </span>
        </span>
      ) : null}
      {children ? <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span> : null}
    </p>
  )
}
