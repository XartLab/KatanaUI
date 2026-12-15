// SPDX-License-Identifier: MIT
// 字卡（#488）：黑底、明朝特粗压扁到 62%（TV 版标题卡），剧场版拉宽到 1.45；英文副行用窄体全大写。字号随卡宽（容器查询单位）走。
// 排法照字体包 @katana-icons/fonts 的 eva.css（.kt-eva-title / .kt-eva-wide / .kt-eva-caps）；仓库里没有这个包，字体栈是 --font-eva（Shippori Mincho B1）。
import { type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'

export type TitleCardVariant = 'card' | 'header' | 'wide'

export type TitleCardProps = {
  /** card: the full black title card; header: one squeezed line over a rule; wide: the stretched theatrical setting, centred. */
  variant?: TitleCardVariant
  /** The title; a line break starts a new line. */
  title: string
  /** Short text set vertically at the left of a card (an episode or chapter number); ignored by header and wide. */
  kicker?: string
  /** The narrow caps line under the title. */
  caption?: ReactNode
  /** Extra classes for the card; it sizes its type from its own width. */
  className?: string
}

export function TitleCard({ variant = 'card', title, kicker, caption, className }: TitleCardProps) {
  const lines = title.split('\n')
  return (
    <div className={cn('k-title-card', className)} data-slot="title-card" data-variant={variant}>
      {variant === 'card' && kicker ? <span className="k-title-card-kicker">{kicker}</span> : null}
      <div className="k-title-card-title">
        {lines.map((line, i) => (
          <span className="k-title-card-line" key={i}>
            {line}
          </span>
        ))}
      </div>
      {caption ? <div className="k-title-card-caption">{caption}</div> : null}
    </div>
  )
}
