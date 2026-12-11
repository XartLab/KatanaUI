// SPDX-License-Identifier: MIT
// 图标动效卡（#387，灵感 designeer.xyz 上 Dash 的 IconMCP 卡）：一张可选的卡，图标由调用方给（任意描边 SVG，如 lucide）。
// 挂上时、悬停或聚焦时，图标按路径长度描边绘入：每条几何 stroke-dasharray = getTotalLength()，dashoffset 从长度降到 0，
// 第 i 条晚 i × DRAW_LAG 个 --dur-gentle（lib/stroke-draw.ts）。点一下切换选中（aria-pressed），卡的描边、底色与角标跟着换，过渡 --dur-hover。
// 按下走 k-press-flat。减少动态效果时不绘入，图标直接画完。
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { DRAW_LAG, strokeDash } from '../../lib/stroke-draw.ts'

export type IconMotionCardVariant = 'outline' | 'solid' | 'ghost'
export type IconMotionCardDraw = 'mount' | 'hover' | 'both' | 'none'

export type IconMotionCardProps = {
  /** A stroked SVG icon (e.g. a lucide icon). Its paths, lines, circles… are drawn in. */
  icon: ReactNode
  /** Card title. */
  label: ReactNode
  /** One line under the title. */
  description?: ReactNode
  /** Card surface: outline, solid or ghost. */
  variant?: IconMotionCardVariant
  /** When to draw the icon in. */
  draw?: IconMotionCardDraw
  /** Controlled selected state. */
  selected?: boolean
  /** Initial selection when uncontrolled. */
  defaultSelected?: boolean
  /** Called with the new selection when the card is clicked. */
  onSelectedChange?: (selected: boolean) => void
  /** Hold the draw-in at a fixed progress (0–1): for docs and screenshots. */
  still?: number
  /** Extra class on the card. */
  className?: string
}

const GEOMETRY = 'path, line, polyline, polygon, circle, rect, ellipse'

export function IconMotionCard({
  icon,
  label,
  description,
  variant = 'outline',
  draw = 'both',
  selected,
  defaultSelected = false,
  onSelectedChange,
  still,
  className,
}: IconMotionCardProps) {
  const [own, setOwn] = useState(defaultSelected)
  const on = selected ?? own
  const reduced = useMotionReduced()
  const iconRef = useRef<HTMLSpanElement>(null)
  const [round, setRound] = useState(draw === 'mount' || draw === 'both' ? 1 : 0)
  const animated = !reduced && draw !== 'none'

  useEffect(() => {
    const host = iconRef.current
    if (!host) return
    const shapes = [...host.querySelectorAll<SVGGeometryElement>(GEOMETRY)].filter((el) => 'getTotalLength' in el)
    const lengths = shapes.map((el) => el.getTotalLength())
    shapes.forEach((el, i) => {
      el.style.setProperty('--k-len', String(lengths[i]))
      el.style.setProperty('--k-draw-i', String(i))
    })
    if (still !== undefined) {
      const dash = strokeDash(lengths, still)
      shapes.forEach((el, i) => {
        el.style.strokeDasharray = String(dash[i]!.array)
        el.style.strokeDashoffset = String(dash[i]!.offset)
      })
      host.dataset.draw = 'still'
      return () => {
        shapes.forEach((el) => {
          el.style.removeProperty('stroke-dasharray')
          el.style.removeProperty('stroke-dashoffset')
        })
        delete host.dataset.draw
      }
    }
    if (!animated || round === 0) {
      delete host.dataset.draw
      return
    }
    // 先瞬间藏起（offset = 长度），下一帧再画：同一帧里改两次，过渡没有起点。
    host.dataset.draw = 'reset'
    host.getBoundingClientRect()
    host.dataset.draw = 'run'
  }, [round, still, animated])

  const replay = () => {
    if (draw === 'hover' || draw === 'both') setRound((n) => n + 1)
  }

  return (
    <button
      aria-pressed={on}
      className={cn('k-icon-card k-press-flat', className)}
      data-selected={on ? '' : undefined}
      data-slot="icon-motion-card"
      data-variant={variant}
      onClick={() => {
        if (selected === undefined) setOwn(!on)
        onSelectedChange?.(!on)
      }}
      onFocus={replay}
      onPointerEnter={replay}
      style={{ '--k-draw-lag': DRAW_LAG } as CSSProperties}
      type="button"
    >
      <span aria-hidden="true" className="k-icon-card-icon" ref={iconRef}>
        {icon}
      </span>
      <span className="k-icon-card-text">
        <span className="k-icon-card-label">{label}</span>
        {description ? <span className="k-icon-card-desc">{description}</span> : null}
      </span>
      <svg aria-hidden="true" className="k-icon-card-check" viewBox="0 0 16 16">
        <path d="M4 8.5 7 11.5 12 5" />
      </svg>
    </button>
  )
}
