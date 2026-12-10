// SPDX-License-Identifier: MIT
// HUD 页头（#376，「终末地左线终端」语法，design-pipeline examples/arknights-endfield-ui-kit 的 GRAMMAR.md §1、§3 与 PageTitle）：
// 右对齐的三行——小号页名带 `//` 前缀（Lettering 画，装饰）、标题用 [ ] 包、meta 槽放连接灯 / 时钟 / 模式 pill。
// 字号：页名与 meta 12px（data 档），标题 28px（display 档，600），标题是标签的 2.3 倍（语法要求 ≤ 约 3 倍）。
// 颜色只读 characteristics：标题 primary、页名 / 括号 / meta secondary（Graphite 下 ≥ 4.5:1），不用 tertiary 当字。
// 括号对读屏隐藏，标题的可读名就是 title 本身；title 是空串或 null 时不出标题行（不留一个空的 h1 和一对空括号）。文案全由调用方传。
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Lettering } from './lettering.tsx'

export type HudTitleProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** Page name in small type above the title, drawn after a `//` mark. */
  page?: ReactNode
  /** The title, shown between [ and ] (the brackets are hidden from screen readers). */
  title: ReactNode
  /** Right-aligned row under the title: connection light, clock, mode pill. */
  meta?: ReactNode
  /** Heading element of the title. Defaults to h1. */
  as?: 'h1' | 'h2' | 'h3'
}

/** Right-aligned HUD page heading: `//` page name, [ title ], meta row. */
export function HudTitle({ page, title, meta, as: Heading = 'h1', className, ...rest }: HudTitleProps) {
  return (
    <div data-slot="hud-title" className={cn('flex min-w-0 flex-col items-end gap-1 text-right', className)} {...rest}>
      {page ? (
        <p
          data-slot="hud-title-page"
          className="k-text-data m-0 flex min-w-0 items-center justify-end gap-2 text-ink-3"
        >
          <Lettering text="//" height={9} decorative />
          <span className="min-w-0 [overflow-wrap:anywhere]">{page}</span>
        </p>
      ) : null}
      {title === '' || title == null ? null : (
        <Heading
          data-slot="hud-title-heading"
          className="m-0 max-w-full text-ink [overflow-wrap:anywhere] text-balance"
          style={{ font: 'var(--text-display) var(--font-sans)', fontWeight: 600 }}
        >
          <span aria-hidden="true" className="mr-[0.3em] font-normal text-ink-3">
            [
          </span>
          {title}
          <span aria-hidden="true" data-slot="hud-title-close" className="ml-[0.3em] font-normal text-ink-3">
            ]
          </span>
        </Heading>
      )}
      {meta ? (
        <div
          data-slot="hud-title-meta"
          className="k-text-data flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-ink-3"
        >
          {meta}
        </div>
      ) : null}
    </div>
  )
}
