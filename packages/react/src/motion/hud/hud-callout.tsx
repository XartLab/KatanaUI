// SPDX-License-Identifier: MIT
// HudCallout（#373）：把一个读数钉在图上——锚点画圆环，从环外斜上拉一条引线再横拉，字写在横线上；字会伸出右边就整条往左翻。
// 从 HoloDepth（#371）的 LAST 引线与墙引线抽出来，几何在 hud-model.ts 的 calloutGeometry，数值照旧。
// 两种用法：HudCallout 是盖在父元素（要 position: relative）上的一张 svg，自己量宽度决定往哪边翻；HudCalloutMark 是 svg 片段，放进你自己的 <svg>（图表、HoloDepth）。
// 无障碍：单独用时 svg 是 role=img、读屏名就是 label，圆环与引线不再单独读；片段由宿主 svg 决定（HoloDepth 的线框层整层 aria-hidden）。
import { cn } from '../../lib/cn.ts'
import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
import { calloutGeometry } from './hud-model.ts'
import { useHudTone, type HudTone } from './hud-stage.tsx'

/** 锚点圆环的半径与引线起点离锚点的距离（像素，乘 scale）：环 10、引线从 24 处出（转圈的虚线环也在 24）。 */
const RING_R = 10
const SPIN_R = 24

export type HudCalloutMarkProps = {
  /** Anchor x, in the host svg's pixels. 锚点横坐标（宿主 svg 的像素）。 */
  x: number
  /** Anchor y, in the host svg's pixels. 锚点纵坐标（宿主 svg 的像素）。 */
  y: number
  /** Text on the leader line. 引线上的字。 */
  label: string
  /** Width of the host, to flip the leader left when the label would overflow. 宿主宽度：字会伸出就往左翻。 */
  width: number
  /** Draw the ring at the anchor; the leader then starts outside it. 锚点画圆环（引线从环外出）；false 时引线从锚点出。 */
  ring?: boolean
  /** Size of the ring and its gap. 圆环与间距的倍数，默认 1。 */
  scale?: number
  /** ink (default): bright label; accent: the accent colour, line at half opacity (for highlights such as a wall). 配色。 */
  variant?: 'ink' | 'accent'
  /**
   * Which part to draw. `all` (default); `static` leaves out the spinning dashed ring, `spin` draws only it
   * (put it in its own svg layer so its every-frame repaint does not touch the rest).
   * 画哪部分：all（默认）；static 不画转圈的虚线环；spin 只画它（单独一层，转圈的重绘不牵动别的）。
   */
  part?: 'all' | 'static' | 'spin'
  /**
   * HoloDepth's original layout (#371): every character counts 8px, a flipped leader still leaves from the right of the ring,
   * and a flipped label is not kept inside the left edge. Off by default; HoloDepth turns it on to look unchanged.
   * HoloDepth 原来的排法：每字一律 8px 估宽、往左翻时引线仍从环的右侧出、字不夹在左边以内。默认关；HoloDepth 为外观不变打开。
   */
  legacy?: boolean
  /** Extra class on the group. 加在 g 上的类名。 */
  className?: string
}

/** The callout as an svg fragment, for your own `<svg>`. 引线的 svg 片段。 */
export function HudCalloutMark({
  x,
  y,
  label,
  width,
  ring = true,
  scale = 1,
  variant = 'ink',
  part = 'all',
  legacy = false,
  className,
}: HudCalloutMarkProps) {
  const spin =
    ring && part !== 'static' ? (
      <circle className="k-hud-callout-spin" cx={x} cy={y} r={scale * SPIN_R} strokeDasharray="6 6" />
    ) : null
  if (part === 'spin') return spin
  // 先按引线从环的右侧出算往哪边翻；往左翻时引线改从环的左侧出，不横穿到环的右边再折回来（legacy 除外）。
  const right = ring ? { x: x + scale * SPIN_R, y } : { x, y }
  const first = calloutGeometry(right, label, width, legacy)
  const g =
    ring && !legacy && first.dir < 0
      ? calloutGeometry({ x: x - scale * SPIN_R, y }, label, Number.NEGATIVE_INFINITY)
      : first
  return (
    <g className={cn('k-hud-callout-mark', className)} data-variant={variant}>
      {ring ? <circle className="k-hud-callout-ring" cx={x} cy={y} r={scale * RING_R} strokeWidth={1.6} /> : null}
      <path className="k-hud-callout-line" d={g.d} strokeOpacity={1} />
      <text className="k-hud-callout-label" textAnchor={g.text.anchor} x={g.text.x} y={g.text.y}>
        {label}
      </text>
      {spin}
    </g>
  )
}

export type HudCalloutProps = Omit<ComponentPropsWithoutRef<'svg'>, 'x' | 'y' | 'children'> & {
  /** Anchor x inside the parent: px, or a 0–1 fraction of the parent's width with `units="fraction"`. 锚点横坐标：像素，或父元素宽度的比例。 */
  x: number
  /** Anchor y inside the parent: px, or a 0–1 fraction of the parent's height with `units="fraction"`. 锚点纵坐标：像素，或父元素高度的比例。 */
  y: number
  /** How x and y are read: px (default) or fraction. x、y 的单位：px（默认）或 fraction（比例）。 */
  units?: 'px' | 'fraction'
  /** Text on the leader line; also the accessible name. 引线上的字，也是读屏名。 */
  label: string
  /** Draw the ring at the anchor (default true). 锚点画圆环（默认画）。 */
  ring?: boolean
  /** Spinning dashed ring around the anchor (decorative loop, stops under reduced motion). 锚点外转圈的虚线环。 */
  spin?: boolean
  /** Size of the ring and its gap. 圆环与间距的倍数，默认 1。 */
  scale?: number
  /** ink (default): bright label; accent: the accent colour with the line at half opacity. 配色：ink（默认）或 accent。 */
  variant?: 'ink' | 'accent'
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage，都没有是青。 */
  tone?: HudTone
}

/**
 * A callout pinned over its parent (which must be positioned). It measures its own box to place fractions and to flip the leader.
 * 钉在父元素上的引线（父元素要 position: relative）。
 */
export function HudCallout({
  x,
  y,
  units = 'px',
  label,
  ring = true,
  spin = false,
  scale = 1,
  variant = 'ink',
  tone,
  className,
  ...rest
}: HudCalloutProps) {
  const t = useHudTone(tone)
  const ref = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const width = Math.round(r.width)
      const height = Math.round(r.height)
      setBox((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const ax = units === 'fraction' ? x * box.width : x
  const ay = units === 'fraction' ? y * box.height : y
  const ready = box.width > 0 && Number.isFinite(ax) && Number.isFinite(ay)
  return (
    <svg
      ref={ref}
      aria-label={label}
      className={cn('k-hud k-hud-callout', className)}
      data-slot="hud-callout"
      data-tone={t}
      role="img"
      {...rest}
    >
      {ready ? (
        <g aria-hidden="true">
          <HudCalloutMark
            label={label}
            part={spin ? 'all' : 'static'}
            ring={ring}
            scale={scale}
            variant={variant}
            width={box.width}
            x={ax}
            y={ay}
          />
        </g>
      ) : null}
    </svg>
  )
}
