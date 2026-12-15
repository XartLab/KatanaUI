// SPDX-License-Identifier: MIT
/**
 * Small inline label with a tone, a size and an outlined or filled look: the base of badges and marks.
 * 小标签的底座（G3，体检 §1「徽标六个无底座」）：BadgeGroup 的上标徽标、EstimateBadge 的估算标记都是它，别的批次的 SymbolMark、NewsSymbolChip、PriceTag 之后也往它上靠。
 * 颜色只读 characteristics 与语义 token：状态语气（lib/severity.ts 的 Severity，加 info）读 --k-status-*；涨跌语气（up / down，#468）读
 * --pnl-up-text / --pnl-down-text（涨跌色的小字版，各主题过 4.5:1），跟着最近的 data-updown 换红涨绿跌或绿涨红跌。
 * 字是 foreground；填充（默认）底是 background（涨跌是字色 10%），描边（outlined）底透明、边取字色。
 * 尺寸两档：sm 是 micro 字号、行高 1（品种名后的上标）；md 是 caption 字号 500（行内标记）。皮肤在 ../theme/tag.css。
 * maxWidth（#468）：超出截断加省略号，字是纯文本时全名进 title；截断用 overflow: clip，不把基线挪到底边（overflow: hidden 的行内块会）。
 * 照 Salt 的 Tag / Pill 只取结构（语气 × 尺寸 × 描边与否三个维度），没有搬代码。
 */
import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'
import type { Severity } from '../lib/severity.ts'

/** Size of a tag: sm is the micro superscript size, md the caption size. */
export type TagSize = 'sm' | 'md'

/**
 * Tone of a tag: a status (neutral, ok, warn, danger, info) or a price direction (up, down). Direction tones follow `data-updown`.
 * 状态语气或涨跌语气；涨跌跟着 data-updown 换色。告警、提示这类不是方向的标记用状态语气，不用 up / down。
 */
export type TagTone = Severity | 'info' | 'up' | 'down'

export type TagProps = ComponentProps<'span'> & {
  /** Tone of the text, and of the fill or the edge: neutral (default), ok, warn, danger, info, or the direction tones up and down. */
  tone?: TagTone
  /** sm is micro text with line height 1 (marks after a symbol name); md is caption text (inline marks). Defaults to md. */
  size?: TagSize
  /** Draw a 1px edge in the text color on a transparent fill instead of a tinted fill. */
  outlined?: boolean
  /**
   * Widest the tag may get (px number or any CSS length, e.g. `'7em'`); longer text is cut with an ellipsis and, when the
   * children are plain text, the full text goes into `title` (unless you give one).
   * 最大宽度；超出截断，字是纯文本时全名进 title（自己给了 title 用自己的）。
   */
  maxWidth?: number | string
}

/** A small inline label: the text says what it is; color only repeats the tone. */
export function Tag({
  tone = 'neutral',
  size = 'md',
  outlined = false,
  maxWidth,
  className,
  style,
  title,
  children,
  ...props
}: TagProps) {
  const capped = maxWidth !== undefined
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined
  const merged: CSSProperties | undefined = capped ? { ...style, maxWidth } : style
  return (
    <span
      data-slot="tag"
      data-tone={tone}
      data-size={size}
      data-outlined={outlined || undefined}
      data-capped={capped || undefined}
      className={cn('k-tag', className)}
      style={merged}
      title={title ?? (capped ? text : undefined)}
      {...props}
    >
      {children}
    </span>
  )
}
