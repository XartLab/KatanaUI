// SPDX-License-Identifier: MIT
// 联动读数（#288，图表契约「十字线与联动」补的一条）：联动组里别的图在走时，这张图不出浮窗，在自己绘图区的左上角写那一刻的数值，
// 照 TradingView 多窗格同步十字线（每个窗格更新自己左上角图例里的读数，不在别的窗格弹提示）。
// 一行：时刻，再接每条序列的「色块 名字 数值」；放不下就截断（整行一个 title 给全文）。不接指针，不压住十字线的操作；高频刷新，不加动效。
// 行的次序与提示框一样等于序列画的次序（tooltip-rows 产出的 LcdTooltipRow 直接给它）。样式在 theme/chart-kit.css 的「联动读数」一节。
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../cn.ts'
import type { LcdTooltipRow } from './lcd-tooltip.tsx'

/** 读数条高（px）：一行 num-sm（12px 行高）加上下 1px 内距与余量。 */
export const READOUT_HEIGHT = 16
/** 纵轴刻度字的半高（px）：刻度字以刻度线为中线，上下各占这么多。 */
const TICK_HALF = 7
/** 读数条离刻度字至少这么远（px）。 */
const READOUT_CLEAR = 2
/** 默认的位置：绘图区顶上 2px（同以前）。 */
export const READOUT_TOP = 2

/**
 * 读数条放在多高（px，从绘图区顶起）才不跟纵轴刻度字排在同一行（#294：水下图的第一个刻度「0.0%」就在顶上，读数条贴着它，读成「0.0% 2024-05-06 回撤 0.0%」一串）。
 * 刻度字在绘图区左边外面，不会真叠上，但跟读数条在同一行时读起来是一句话，所以按行错开：从顶上往下找第一段放得下读数条的空当。
 * 没有刻度（矮档、只画数据）或顶上本来就空着时是 READOUT_TOP。纯函数。
 */
export function readoutTop(tickYs: readonly number[], height = Number.POSITIVE_INFINITY): number {
  const bands = tickYs
    .filter((y) => Number.isFinite(y))
    .map((y) => [y - TICK_HALF - READOUT_CLEAR, y + TICK_HALF + READOUT_CLEAR] as const)
    .toSorted((a, b) => a[0] - b[0])
  let top = READOUT_TOP
  for (const [from, to] of bands) {
    if (top + READOUT_HEIGHT <= from) break
    if (to > top) top = to
  }
  if (top + READOUT_HEIGHT <= height) return Math.round(top)
  // 刻度太密、哪段空当都放不下一行（水下图 120px 高画 5 个刻度，间隔 26px）：放在头两个刻度的正中，
  // 跟哪个刻度字都不在同一条基线上（差半个刻度间隔），读起来就不连成一句。只有一个刻度时放回顶上。
  const ys = tickYs.filter((y) => Number.isFinite(y)).toSorted((a, b) => a - b)
  if (ys.length < 2) return READOUT_TOP
  return Math.max(READOUT_TOP, Math.round((ys[0]! + ys[1]!) / 2 - READOUT_HEIGHT / 2))
}

export type CrosshairReadoutProps = {
  /** 那一刻写成什么（调用方的时间格式）。 */
  title?: ReactNode
  rows: readonly LcdTooltipRow[]
  /** 给读屏的整句（数值是 ReactNode 时拼不出字，调用方给）；不给就不挂 title。 */
  text?: string
  /**
   * 纵轴刻度的 y（px，从绘图区顶起，plot.ticks 的 y）：给了就把读数条往下错开，不跟刻度字排在同一行（readoutTop）。不给就放在顶上 2px（同以前）。
   */
  ticks?: readonly number[]
  /** 绘图区高（px）：错开以后放不下就回到顶上。 */
  plotHeight?: number
  style?: CSSProperties
  className?: string
}

export function CrosshairReadout({ title, rows, text, ticks, plotHeight, style, className }: CrosshairReadoutProps) {
  const top = ticks === undefined ? undefined : readoutTop(ticks, plotHeight)
  return (
    <output
      className={cn('k-xread', className)}
      data-slot="crosshair-readout"
      aria-live="off"
      title={text}
      style={top === undefined || top === READOUT_TOP ? style : { top, ...style }}
    >
      {title === undefined ? null : <span className="k-xread-title">{title}</span>}
      {rows.map((row) => (
        <span key={row.key} className="k-xread-row">
          {row.swatch === undefined ? null : <i className="k-xread-swatch" style={{ background: row.swatch }} />}
          <span className="k-xread-label">{row.label}</span>
          <span className="k-xread-value">{row.value}</span>
        </span>
      ))}
    </output>
  )
}
