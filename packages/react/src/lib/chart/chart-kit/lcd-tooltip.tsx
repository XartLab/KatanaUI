// SPDX-License-Identifier: MIT
// 图的 tooltip（dataviz.md §4）：一个 LCD 窗——bg-000 底、recess 凹陷、数值等宽（num）。叠在图上，位置由调用方定（left 百分比、top 像素）。
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../../cn.ts'
import { followLine, useFollowSide } from '../../overlay-room.ts'

export type LcdTooltipRow = {
  key: string
  label: string
  value: ReactNode
  /** 标记色块（序列的颜色）；不给就不画。 */
  swatch?: string
}

export type LcdTooltipProps = {
  /** 标题行：日期、品种等。 */
  title?: ReactNode
  rows: readonly LcdTooltipRow[]
  style?: CSSProperties
  className?: string
  /**
   * 靠哪一边放：框在锚点右边（默认，让出光标）还是左边（锚点靠右时用）。
   * 'auto'：气泡自己跟着光标换边（#382，vibedesign 026）——光标右侧剩余不够放下气泡加 16px 就翻到左边（换边线按气泡实际宽算，followLine），
   * 换回来要再多退 24px（回差，FOLLOW_HYSTERESIS），不在换边线上来回抖；量的是它在绘图区（offsetParent）里的实际 px，不管图缩放到多宽。图表一律用它。
   */
  side?: 'right' | 'left' | 'auto'
}

/** 锚点的目标位置（px）。气泡是滑过去的，量 offsetLeft 拿到的是半路的位置，换边会慢一拍，所以从 left 直接算。 */
export function anchorX(left: CSSProperties['left'], width: number): number | null {
  if (typeof left === 'number') return left
  const parsed = /^(-?[\d.]+)(%|px)$/.exec(left ?? '')
  if (!parsed) return null
  return parsed[2] === '%' ? (Number(parsed[1]) * width) / 100 : Number(parsed[1])
}

export function LcdTooltip({ title, rows, style, className, side = 'right' }: LcdTooltipProps) {
  const ref = useRef<HTMLDivElement>(null)
  // 锚点在绘图区里的 px 位置、绘图区宽与气泡宽；变了才更新（在绘制前改完，不闪）。
  const [box, setBox] = useState<{ x: number; width: number; bubble: number } | null>(null)
  const left = style?.left
  useLayoutEffect(() => {
    const el = ref.current
    const parent = el?.offsetParent
    if (side !== 'auto' || !el || !parent) return
    const measure = () => {
      const next = {
        x: anchorX(left, parent.clientWidth) ?? el.offsetLeft,
        width: parent.clientWidth,
        bubble: el.offsetWidth,
      }
      setBox((prev) =>
        prev && prev.x === next.x && prev.width === next.width && prev.bubble === next.bubble ? prev : next,
      )
    }
    measure()
    // 图缩放时锚点的 px 位置随绘图区宽度变（left 是百分比），行数与数值变了气泡宽也变：两个都盯着。
    const resize = new ResizeObserver(measure)
    resize.observe(parent)
    resize.observe(el)
    return () => resize.disconnect()
  }, [side, left])
  const followed = useFollowSide(side === 'auto' && box ? box.x : null, box ? followLine(box.width, box.bubble) : 0)
  const placed = side === 'auto' ? followed : side
  return (
    <div ref={ref} className={cn('k-ck-tip', className)} data-slot="lcd-tooltip" data-side={placed} style={style}>
      {title === undefined ? null : <div className="k-ck-tip-title">{title}</div>}
      {rows.map((row) => (
        <div key={row.key} className="k-ck-tip-row">
          {row.swatch === undefined ? null : <i className="k-ck-tip-swatch" style={{ background: row.swatch }} />}
          <span className="k-ck-tip-label">{row.label}</span>
          <span className="k-ck-tip-value">{row.value}</span>
        </div>
      ))}
    </div>
  )
}
