// SPDX-License-Identifier: MIT
// 拆解悬停卡（KatanaUI #484）：一项得分是怎么来的——标题行（名字 · 总分与口径）、一张「项 / 原值 / 分 / 权重 / 贡献」的小表、卡底注释。
// 来自 KATANAview c094a44 src/analysis/adapters/BoardStrengthView.tsx 的 LeaderCard 与 board-strength.css 的 .kc-bs-card*（应用里叫 LeaderCard；
// 同一作者，按 KatanaUI #316 的先例以 MIT 收进来）。收进来时改了：
//   - 只管画，数与文字（原值怎么写、缺的原因、表头）都由调用方算好传进来，包里不带语言；
//   - 缺的项整行写调用方给的那句（如「缺，不进分：数据源没有量比」），用告警色 --k-status-warn-foreground；它的色块画成空心，表示条上没有这一段；
//   - 当前段那一行高亮（--k-selectable-background-selected，字换主文字色），行首的色块跟贡献条同色；
//   - 数字列等宽数字、右对齐，列头跟着右对齐；项名太长时省略号截断（读屏照样读全名）；卡宽跟着表走（原件写死最宽 320px，原值一长表就漏出卡外），
//     标题截在 14em、缺项原因一行最多 18em、注释一行最多 26em，谁宽听谁的；
//   - 位置：给 style（left / top）就照调用方的放；给 anchor（一个元素）就自己量、用 placeBreakdownCard 贴着它放，避开视窗四边与吸顶吸底的固定栏。
// 不是 LcdTooltip：LCD 窗只有「标签 · 值」两列、跟着图表的光标走；这张卡是表，挂在行情表的行上。皮肤在 ../theme/breakdown-card.css。
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'
import { useOverlayInsets, type Side } from '../lib/overlay-room.ts'
import { placeBreakdownCard } from './breakdown-card-model.ts'

/** The four number columns, as text the caller has already formatted. */
export type BreakdownValues = { raw: string; score: string; weight: string; contribution: string }

/** One row of the card. */
export type BreakdownRow = {
  /** Same key as the bar's part: the row whose key equals `active` is highlighted. */
  key: string
  /** Item name. */
  label: string
  /** Swatch color, the same as the bar's segment. */
  color: string
  /** The numbers; ignored when `missing` is given. */
  value?: BreakdownValues
  /** The whole text of a missing row (e.g. "Missing, not scored: no data"); when given the row spans the number columns. */
  missing?: string
}

export type BreakdownCardProps = {
  /** Heading on the left, e.g. the stock's name. */
  title: string
  /** Heading on the right, e.g. "Score 72 · from 5/6 items". */
  summary: string
  /** The table: rows in the bar's order, and column headings for the four number columns. */
  table: { rows: readonly BreakdownRow[]; heads: BreakdownValues }
  /** Key of the row to highlight (the segment under the pointer or keyboard). */
  active?: string | null
  /** Footnote under the table. */
  note?: string
  /**
   * Where to sit: `anchor` is the element to sit next to (the card measures it and itself and places itself with
   * `placeBreakdownCard`, fixed, 16 px inside the viewport), `side` the preferred side of the anchor, `id` for
   * `aria-describedby` on the bar. Without `anchor`, give `left` / `top` through `style`.
   */
  placement?: { anchor?: Element | null; side?: Side; id?: string }
  /** Extra class on the root element. */
  className?: string
  /** Inline style on the root element. */
  style?: CSSProperties
}

export function BreakdownCard({
  title,
  summary,
  table: { rows, heads },
  active = null,
  note,
  placement,
  className,
  style,
}: BreakdownCardProps) {
  const { anchor = null, side = 'bottom', id } = placement ?? {}
  const ref = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<{ left: number; top: number; side: Side } | null>(null)
  // 吸顶 / 吸底的固定栏（data-overlay-inset）也要让开，跟库里别的浮层一样（lib/overlay-room，#382）。
  const insets = useOverlayInsets(anchor ?? null)
  useLayoutEffect(() => {
    const card = ref.current
    if (!anchor || !card) {
      setPlaced(null)
      return
    }
    const place = () => {
      const rect = anchor.getBoundingClientRect()
      const next = placeBreakdownCard(
        rect,
        { width: card.offsetWidth, height: card.offsetHeight },
        { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
        side,
        insets,
      )
      setPlaced((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.side === next.side ? prev : next,
      )
    }
    place()
    window.addEventListener('scroll', place, { capture: true, passive: true })
    window.addEventListener('resize', place, { passive: true })
    return () => {
      window.removeEventListener('scroll', place, { capture: true })
      window.removeEventListener('resize', place)
    }
  }, [anchor, side, insets, rows, active, title, summary, note])
  const position: CSSProperties | undefined = placed
    ? { left: placed.left, top: placed.top }
    : anchor
      ? { visibility: 'hidden' }
      : undefined
  return (
    <div
      ref={ref}
      id={id}
      role="tooltip"
      className={cn('k-bdc', className)}
      data-slot="breakdown-card"
      data-side={placed?.side}
      style={{ ...style, ...position }}
    >
      <div className="k-bdc-head">
        <span className="k-bdc-title">{title}</span>
        <span className="k-bdc-summary">{summary}</span>
      </div>
      <table className="k-bdc-table">
        <thead>
          <tr>
            <th />
            <th scope="col">{heads.raw}</th>
            <th scope="col">{heads.score}</th>
            <th scope="col">{heads.weight}</th>
            <th scope="col">{heads.contribution}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const missing = row.missing !== undefined
            return (
              <tr
                key={row.key}
                data-key={row.key}
                data-state={active !== null && row.key === active ? 'active' : undefined}
                data-missing={missing || undefined}
              >
                <th scope="row">
                  <span className="k-bdc-item">
                    <i className="k-bdc-swatch" style={{ color: row.color }} aria-hidden="true" />
                    <span className="k-bdc-label">{row.label}</span>
                  </span>
                </th>
                {missing ? (
                  <td colSpan={4} className="k-bdc-why">
                    <div className="k-bdc-why-text">{row.missing}</div>
                  </td>
                ) : (
                  <>
                    <td>{row.value?.raw ?? ''}</td>
                    <td>{row.value?.score ?? ''}</td>
                    <td>{row.value?.weight ?? ''}</td>
                    <td>{row.value?.contribution ?? ''}</td>
                  </>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
      {note ? <p className="k-bdc-note">{note}</p> : null}
    </div>
  )
}
