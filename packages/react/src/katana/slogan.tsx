// SPDX-License-Identifier: MIT
// 宽字距标语（#376，GRAMMAR.md §3：参照约 +0.9em，套件用 0.6em、一屏只出现一次、标 data-deco）。
// 纯装饰：aria-hidden、data-deco；等宽 12px、大写、字距 0.6em、secondary 字色，一行放不下就截掉（不换行、不出省略号）。
// 文案由调用方传（品牌 · 口号 · 数据源这类），包里不带字。
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'

export type SloganProps = Omit<ComponentProps<'p'>, 'children'> & {
  /** The slogan; shown upper-case with 0.6em tracking. Decoration only: hidden from screen readers. */
  children: string
}

/** One-line wide-tracked monospace slogan; decoration, hidden from screen readers. */
export function Slogan({ children, className, style, ...rest }: SloganProps) {
  return (
    <p
      data-slot="slogan"
      data-deco=""
      aria-hidden="true"
      className={cn('m-0 min-w-0 overflow-hidden whitespace-nowrap text-ink-3 uppercase', className)}
      style={{ font: 'var(--text-data) var(--font-lcd)', letterSpacing: '0.6em', ...style }}
      {...rest}
    >
      {children}
    </p>
  )
}
