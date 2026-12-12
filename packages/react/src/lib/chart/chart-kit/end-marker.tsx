// SPDX-License-Identifier: MIT
// 末点 / 最优点 / 当前点（dataviz.md §3）：ink-100 的圆点（不发光），旁边标数值；其余点不标。HTML 叠层，位置由调用方定（left 百分比、top 像素）。
import type { CSSProperties } from 'react'
import type { ValueFlash } from '../../live.ts'
import { pct } from '../series-geometry.ts'

/** 末点前面看几个点来判断线是从上来还是从下来。 */
const LIFT_WINDOW = 8
/** 末点离绘图区上下边不到这么多（px）就不往那边抬，免得数值出图。一行数值 12px 加 3px 间隔。 */
const LIFT_ROOM = 16

/**
 * 末点数值放在点的上方还是下方（#294：放在点的左边正中时压在线的右端上，窄屏更明显）。
 * ys 是末点和它前面几个点的 y（px，从绘图区顶起，末点在最后；没有值的写 NaN）：前面的点大多在末点下面（线是涨上来的），数值放上面；反之放下面。
 * 贴着顶边放不下就放下面，贴着底边就放上面。纯函数。
 */
export function endLabelLift(ys: readonly number[], plotHeight: number): 'above' | 'below' {
  const end = ys.at(-1)
  if (end === undefined || !Number.isFinite(end)) return 'above'
  if (end < LIFT_ROOM) return 'below'
  if (end > plotHeight - LIFT_ROOM) return 'above'
  const before = ys.slice(-1 - LIFT_WINDOW, -1).filter((y) => Number.isFinite(y))
  if (before.length === 0) return 'above'
  const mean = before.reduce((sum, y) => sum + y, 0) / before.length
  return mean >= end ? 'above' : 'below'
}

export type EndMarkerProps = {
  /** 横向位置（viewBox 里的 x，0..PLOT_W）。 */
  x: number
  /** 纵向位置（px，从图顶起）。 */
  y: number
  /** 旁标的数值；不给就只有点。 */
  value?: string
  /** 数值标在点的哪一边（靠右的点标在左边，免得出图）。 */
  side?: 'left' | 'right'
  /**
   * 数值抬到点的上方或下方（endLabelLift 算），让开从左边进来的线；不给就跟点在同一高度（同以前，旁边没有线时用）。
   */
  lift?: 'above' | 'below'
  style?: CSSProperties
  /** 实时刷新：新点来了在点外闪一圈光晕（useValueFlash 的结果）；不给就不画。 */
  flash?: ValueFlash
}

export function EndMarker({ x, y, value, side = 'left', lift, style, flash }: EndMarkerProps) {
  return (
    <span
      className="k-ck-end"
      data-slot="end-marker"
      data-side={side}
      data-lift={lift}
      style={{ left: pct(x), top: Math.round(y), ...style }}
    >
      {flash?.flash && (
        <i key={flash.key} className="k-ck-end-halo k-live-flash" data-flash={flash.flash} aria-hidden="true" />
      )}
      <i className="k-ck-end-dot" />
      {value === undefined ? null : <span className="k-ck-end-value">{value}</span>}
    </span>
  )
}
