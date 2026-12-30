// SPDX-License-Identifier: MIT
// 引线：锚点一个实心小圆点，折线拉到标签。Leader 是一条（标签位置由调用方给）；Leaders 是一组：量每个标签的宽高，交给 layoutLeaders 排开，
// 标签框两两不相交、都在 bounds 里，放不下的不画（个数写在 data-overflow 上）。坐标都是调用方 <svg> 的用户坐标。样式在 theme/leader.css。
import { useRef } from 'react'
import { cn } from '../lib/cn.ts'
import { layoutLeaders, type LeaderBounds, type LeaderLayoutOptions, type LeaderSide } from './leader-model.ts'
import { boxOf, shownText, useTextBoxes } from './svg-text-measure.ts'

/** 标签字与框边的横向内距、竖向内距（px）。 */
const PAD_X = 4
const PAD_Y = 2
/** 折线贴着标签那一段（肩）的长度。 */
const SHOULDER = 8
const DOT_R = 2

export type LeaderProps = {
  /** Anchor point (a small filled dot). 锚点（实心小圆点）。 */
  anchor: readonly [number, number]
  /** Label end of the line; the label is written outward from here. 标签那一端：引线停在这一点，标签从这里往外写（at 在锚点右边就往右写，否则往左）。 */
  at: readonly [number, number]
  /** Label text; null draws a dash. 标签文字；null 画「—」。 */
  label: string | null
  /** Accessible name; defaults to the label. 读屏名；省略用 label。 */
  'aria-label'?: string
  /** Extra class name on the group. */
  className?: string
}

function LeaderMark({
  anchor,
  at,
  text,
  side,
  ariaLabel,
  className,
  measure,
}: {
  anchor: readonly [number, number]
  at: readonly [number, number]
  text: string
  side: LeaderSide
  ariaLabel: string
  className?: string
  measure?: string
}) {
  const dir = side === 'right' ? 1 : -1
  const elbow = [at[0] - dir * SHOULDER, at[1]] as const
  return (
    <g role="img" aria-label={ariaLabel} className={cn('k-leader', className)} data-slot="leader" data-side={side}>
      <polyline
        className="k-leader-line"
        points={`${anchor[0]},${anchor[1]} ${elbow[0]},${elbow[1]} ${at[0]},${at[1]}`}
      />
      <circle className="k-leader-dot" cx={anchor[0]} cy={anchor[1]} r={DOT_R} />
      <text
        data-measure={measure}
        data-slot="leader-label"
        className="k-leader-label"
        x={at[0] + dir * PAD_X}
        y={at[1]}
        textAnchor={side === 'right' ? 'start' : 'end'}
        dominantBaseline="central"
      >
        {text}
      </text>
    </g>
  )
}

export function Leader({ anchor, at, label, 'aria-label': ariaLabel, className }: LeaderProps) {
  if (![...anchor, ...at].every(Number.isFinite)) return null
  const text = shownText(label)
  return (
    <LeaderMark
      anchor={anchor}
      at={at}
      text={text}
      side={at[0] >= anchor[0] ? 'right' : 'left'}
      ariaLabel={ariaLabel ?? text}
      className={className}
    />
  )
}

export type LeadersItem = {
  /** 稳定且唯一的键。 */
  id: string
  anchor: readonly [number, number]
  label: string | null
  /** 标签放哪一侧；省略按锚点在 bounds 的左半边还是右半边。 */
  side?: LeaderSide | 'auto'
  'aria-label'?: string
}

export type LeadersProps = {
  /** The leaders; ids must be unique. 引线，id 要唯一。 */
  items: readonly LeadersItem[]
  /** Labels are kept inside this rectangle. 标签框只能放在这个矩形里（一般是绘图区或图纸正文）。 */
  bounds: LeaderBounds
  /** Accessible name of the group. 这一组的读屏名。 */
  'aria-label': string
  /** Gap to the anchors and spacing between labels. 标签与锚点列的空隙、标签之间的竖向间隔（px）；默认 12 与 4。 */
  layout?: LeaderLayoutOptions
  /** Extra class name on the group. */
  className?: string
}

export function Leaders({ items, bounds, 'aria-label': ariaLabel, layout, className }: LeadersProps) {
  const ref = useRef<SVGGElement>(null)
  const texts = items.map((item) => shownText(item.label))
  const boxes = useTextBoxes(ref, items.map((item, i) => `${item.id}\u0000${texts[i]}`).join('\u0001'))
  const placed = layoutLeaders(
    items.map((item, i) => {
      const box = boxOf(boxes, item.id, texts[i]!)
      return {
        id: item.id,
        anchor: item.anchor,
        width: box.width + PAD_X * 2,
        height: box.height + PAD_Y * 2,
        side: item.side,
      }
    }),
    bounds,
    { gap: layout?.gap ?? 12, spacing: layout?.spacing ?? 4 },
  )
  const overflow = placed.filter((p) => p.hidden).length
  return (
    <g
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      className={cn('k-leaders', className)}
      data-slot="leaders"
      data-overflow={overflow || undefined}
    >
      {items.map((item, i) => {
        const p = placed[i]!
        const text = texts[i]!
        // 藏起的也画一个看不见的字，好量宽（量不到就排不了）。
        if (p.hidden)
          return (
            <text
              key={item.id}
              data-measure={item.id}
              className="k-leader-label"
              visibility="hidden"
              aria-hidden="true"
            >
              {text}
            </text>
          )
        const at = [p.side === 'right' ? p.x : p.x + p.width, p.y + p.height / 2] as const
        return (
          <LeaderMark
            key={item.id}
            anchor={item.anchor}
            at={at}
            text={text}
            side={p.side}
            ariaLabel={item['aria-label'] ?? text}
            measure={item.id}
          />
        )
      })}
    </g>
  )
}
