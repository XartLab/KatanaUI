// SPDX-License-Identifier: MIT
// 联动读数（#288，图表契约「十字线与联动」补的一条）：联动组里别的图在走时，这张图不出浮窗，在自己绘图区的左上角写那一刻的数值，
// 照 TradingView 多窗格同步十字线（每个窗格更新自己左上角图例里的读数，不在别的窗格弹提示）。
// 一行：时刻，再接每条序列的「色块 名字 数值」；放不下就截断（整行一个 title 给全文）。不接指针，不压住十字线的操作；高频刷新，不加动效。
// 行的次序与提示框一样等于序列画的次序（tooltip-rows 产出的 LcdTooltipRow 直接给它）。样式在 theme/chart-kit.css 的「联动读数」一节。
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../../cn.ts'
import type { LcdTooltipRow } from './lcd-tooltip.tsx'

export type CrosshairReadoutProps = {
  /** 那一刻写成什么（调用方的时间格式）。 */
  title?: ReactNode
  rows: readonly LcdTooltipRow[]
  /** 给读屏的整句（数值是 ReactNode 时拼不出字，调用方给）；不给就不挂 title。 */
  text?: string
  style?: CSSProperties
  className?: string
}

export function CrosshairReadout({ title, rows, text, style, className }: CrosshairReadoutProps) {
  return (
    <output
      className={cn('k-xread', className)}
      data-slot="crosshair-readout"
      aria-live="off"
      title={text}
      style={style}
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
