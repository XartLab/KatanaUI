// SPDX-License-Identifier: MIT
// 尺寸线（工程图的尺寸标注）：两点之间水平或竖直的一段，两端止挡，中间是读数；读数把线截断（两侧各留 4px），线不穿过字。
// 读数的宽是量出来的（svg-text-measure）；两端之间放不下读数时，读数挪到线外（横向在右端外、竖向在上端外），线不断开。
// 坐标由调用方给，在它的 <svg> 坐标系里画；读数文字由调用方格式化好（数与单位），缺值画「—」。样式在 theme/dimension.css。
import { useRef } from 'react'
import { cn } from '../lib/cn.ts'
import { boxOf, shownText, useTextBoxes } from './svg-text-measure.ts'

export type DimensionStop = 'tick' | 'arrow' | 'slash'

export type DimensionProps = {
  /** First measured point, in the user units of the parent SVG. 被量的第一个点（用户坐标）。 */
  from: readonly [number, number]
  /** Second measured point. 被量的第二个点。 */
  to: readonly [number, number]
  /** Measure the horizontal or the vertical distance. 量横向距离还是竖向距离。默认 horizontal。 */
  orientation?: 'horizontal' | 'vertical'
  /** Distance of the dimension line from the points; negative is above (horizontal) or left (vertical). 尺寸线离被量的点多远：横向时负数在上、正数在下；竖向时负数在左、正数在右。不为 0 时画两条界线。默认 0。 */
  offset?: number
  /** The reading, formatted by the caller (number and unit); null draws a dash. 读数（调用方格式化好的数与单位）；null 画「—」。 */
  label: string | null
  /** End stops: tick, arrow or slash. 两端的止挡：tick 垂直短线、arrow 实心箭头、slash 45° 斜线。默认 tick。 */
  stop?: DimensionStop
  /** Accessible name; defaults to the label. 读屏名；省略用 label。 */
  'aria-label'?: string
  /** Extra class name on the group. */
  className?: string
}

/** 读数两侧的留白（px）。 */
export const DIMENSION_LABEL_GAP = 4
const STOP = 4
const EXT_GAP = 2
const EXT_OVER = 3

function Stop({
  kind,
  x,
  y,
  dir,
  vertical,
}: {
  kind: DimensionStop
  x: number
  y: number
  dir: 1 | -1
  vertical: boolean
}) {
  // dir：止挡朝外的方向（起点 -1，终点 +1），沿尺寸线。
  const p = (along: number, across: number): string =>
    vertical ? `${x + across},${y + along}` : `${x + along},${y + across}`
  if (kind === 'arrow')
    return <path className="k-dim-arrow" d={`M${p(0, 0)} L${p(-dir * 7, -2.5)} L${p(-dir * 7, 2.5)} Z`} />
  if (kind === 'slash') return <path className="k-dim-stop" d={`M${p(-STOP, STOP)} L${p(STOP, -STOP)}`} />
  return <path className="k-dim-stop" d={`M${p(0, -STOP)} L${p(0, STOP)}`} />
}

export function Dimension({
  from,
  to,
  orientation = 'horizontal',
  offset = 0,
  label,
  stop = 'tick',
  'aria-label': ariaLabel,
  className,
}: DimensionProps) {
  const ref = useRef<SVGGElement>(null)
  const text = shownText(label)
  const boxes = useTextBoxes(ref, text)
  if (![...from, ...to, offset].every(Number.isFinite)) return null
  const vertical = orientation === 'vertical'
  // 沿尺寸线的坐标 a、垂直于它的坐标 c。
  const [a1, c1] = vertical ? [from[1], from[0]] : from
  const [a2, c2] = vertical ? [to[1], to[0]] : to
  const lo = Math.min(a1, a2)
  const hi = Math.max(a1, a2)
  const line = offset < 0 ? Math.min(c1, c2) + offset : Math.max(c1, c2) + offset
  const at = (along: number, across: number): [number, number] => (vertical ? [across, along] : [along, across])
  const box = boxOf(boxes, 'label', text)
  const need = box.width + 2 * DIMENSION_LABEL_GAP + 2 * STOP
  const outside = hi - lo < need
  const mid = (lo + hi) / 2
  const cutLo = mid - box.width / 2 - DIMENSION_LABEL_GAP
  const cutHi = mid + box.width / 2 + DIMENSION_LABEL_GAP
  const segments: [number, number][] = outside
    ? [[lo, hi]]
    : [
        [lo, cutLo],
        [cutHi, hi],
      ]
  // 放到线外时，读数从止挡外 4px 起往外写：横向在终点右边，竖向（字转了 -90°，往上写）在上端之上。
  const labelAt = outside
    ? at(vertical ? lo - STOP - DIMENSION_LABEL_GAP : hi + STOP + DIMENSION_LABEL_GAP, line)
    : at(mid, line)
  const extension = (along: number, across: number) => {
    const span = line - across
    if (Math.abs(span) <= EXT_GAP) return null
    const sign = Math.sign(span)
    const [x1, y1] = at(along, across + sign * EXT_GAP)
    const [x2, y2] = at(along, line + sign * EXT_OVER)
    return <line className="k-dim-ext" x1={x1} y1={y1} x2={x2} y2={y2} />
  }
  return (
    <g
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? text}
      className={cn('k-dim', className)}
      data-slot="dimension"
      data-orientation={orientation}
      data-label-place={outside ? 'outside' : 'inline'}
    >
      {extension(a1, c1)}
      {extension(a2, c2)}
      {segments.map(([s, e]) => {
        const [x1, y1] = at(s, line)
        const [x2, y2] = at(e, line)
        return <line key={s} className="k-dim-line" data-slot="dimension-line" x1={x1} y1={y1} x2={x2} y2={y2} />
      })}
      <Stop kind={stop} x={at(lo, line)[0]} y={at(lo, line)[1]} dir={-1} vertical={vertical} />
      <Stop kind={stop} x={at(hi, line)[0]} y={at(hi, line)[1]} dir={1} vertical={vertical} />
      <text
        data-measure="label"
        data-slot="dimension-label"
        className="k-dim-label"
        x={labelAt[0]}
        y={labelAt[1]}
        textAnchor={outside ? 'start' : 'middle'}
        dominantBaseline="central"
        transform={vertical ? `rotate(-90 ${labelAt[0]} ${labelAt[1]})` : undefined}
      >
        {text}
      </text>
    </g>
  )
}
