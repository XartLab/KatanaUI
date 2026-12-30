// SPDX-License-Identifier: MIT
// 时段条（#534）：一天切成几段，每段一小格（段名、时间范围、迷你走势、主读数、一个词、一行脚注），格子是按钮，点一格展开（展开的内容由调用方画在条下面）。
// 搬自 KATANAview #2980 的 src/ui/PeriodStrip.tsx 与 src/styles/recap-periods.css 的 .kc-period-*（同一作者，按 KatanaUI #534 以 MIT 收进来）；
// 收进来时改了：选中按全库的约定叫 value / defaultValue / onValueChange（受控或不受控）；compact 布尔改成 variant 枚举；
// 格子的字段除 id、label、value、description 外都可选；没有读数的格用 aria-disabled（仍能 Tab 到、读屏能读到「未到」），不用 disabled；
// 颜色改读 characteristics 与 lib/tone（涨跌跟 data-updown 走），三级墨色不再当字色（#524 对比度），段名与脚注的层次靠字号。
// 迷你走势用本层的 Sparkline：baseline 画法以段首为界，段首之上涨色、之下跌色；null 是缺的分钟，线在那里断开。
// 读数是高频刷新的面，不加装饰动效；格子可点，按下照共用的 k-press-flat 下沉 2px。皮肤在 ../theme/period-strip.css。
import { useState, type CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'
import type { Tone } from '../lib/tone.ts'
import { Sparkline } from './sparkline.tsx'

/** One period of the day. */
export type PeriodStripCell = {
  /** Stable id; it is what value and onValueChange carry. */
  id: string
  /** Period name, e.g. "Open". 段名（「开盘」）。 */
  label: string
  /** Time range, e.g. "09:30–10:00"; hidden when the strip is narrower than 480px (still in description). 时间范围；条宽不到 480px 时收起。 */
  range?: string
  /** Mini trend from old to new; null is a missing point and breaks the line. Fewer than two numbers draw no line. 迷你走势，从旧到新，null 是缺。 */
  values?: readonly (number | null)[]
  /** Baseline of the mini trend (the period's first price): above it is the up color, below it the down color. 基准（段首）。 */
  baseline?: number | null
  /** The main reading, already formatted by the caller, e.g. "+0.25%". 主读数（调用方格式化好）。 */
  value: string
  /** Direction of the reading; only the reading is colored. Defaults to flat. 读数的涨跌，只上在读数上。 */
  tone?: Tone
  /** One word: the shape of the period, or "Not yet" / "No data". 一个词（形态，或「未到」「无数据」）。 */
  word?: string
  /** Footnote, e.g. "Volume 30%"; omitted when empty. 脚注，空串不画。 */
  foot?: string
  /** No reading (not reached yet, no data): the cell is dimmed, dashed and cannot be opened. 没有读数：调暗、虚线边、不能展开。 */
  muted?: boolean
  /** Accessible name of the cell, a whole sentence. 读屏名（整句）。 */
  description: string
}

/** full draws every part; compact only the reading and the word (for strips stacked to compare, with period names in a header). */
export type PeriodStripVariant = 'full' | 'compact'

export type PeriodStripProps = {
  /**
   * The periods, left to right; they share the width equally.
   * 几段，从左到右，等宽。
   */
  cells: readonly PeriodStripCell[]
  /**
   * The open cell's id (controlled); null when none is open.
   * 展开着的那一格（受控）；null 是都没展开。
   */
  value?: string | null
  /**
   * The open cell's id at first (uncontrolled). Defaults to null.
   * 不受控时一开始展开哪一格，默认 null。
   */
  defaultValue?: string | null
  /**
   * Called with the cell id when a cell is opened, or null when the open cell is clicked again.
   * 点一格交出它的 id；再点开着的那一格交出 null。
   */
  onValueChange?: (value: string | null) => void
  /**
   * Accessible name of the whole strip (role=group).
   * 整条的读屏名（role=group）。
   */
  label: string
  /**
   * full (default) draws the name, range, mini trend, reading, word and footnote; compact only the reading and the word.
   * full（默认）画全；compact 只画读数与词（几条并排比时用，段名由调用方在表头写一次）。
   */
  variant?: PeriodStripVariant
  /** Extra class names on the root. */
  className?: string
}

/** 有效值（不是 null、是有限数）够两个、且有基准，才画迷你走势。纯函数。 */
export function periodHasTrend(cell: Pick<PeriodStripCell, 'values' | 'baseline'>): boolean {
  if (cell.baseline === null || cell.baseline === undefined || !Number.isFinite(cell.baseline)) return false
  return (cell.values ?? []).filter((value) => value !== null && Number.isFinite(value)).length > 1
}

/** A day cut into periods: each cell shows a name, a mini trend and a reading; click one to open its details below. */
export function PeriodStrip({
  cells,
  value,
  defaultValue = null,
  onValueChange,
  label,
  variant = 'full',
  className,
}: PeriodStripProps) {
  const [inner, setInner] = useState<string | null>(defaultValue)
  const open = value === undefined ? inner : value
  const pick = (next: string | null) => {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }
  const style = { '--k-period-count': cells.length } as CSSProperties
  return (
    <div className={cn('k-period', className)} data-slot="period-strip" data-variant={variant}>
      <div className="k-period-strip" role="group" aria-label={label} style={style}>
        {cells.map((cell) => {
          const isOpen = !cell.muted && open === cell.id
          return (
            <button
              key={cell.id}
              type="button"
              className="k-period-cell k-press-flat"
              data-tone={cell.tone ?? 'flat'}
              data-state={cell.muted ? 'muted' : isOpen ? 'open' : 'closed'}
              aria-expanded={cell.muted ? undefined : isOpen}
              aria-disabled={cell.muted || undefined}
              aria-label={cell.description}
              onClick={() => {
                if (!cell.muted) pick(isOpen ? null : cell.id)
              }}
            >
              {variant === 'full' ? (
                <span className="k-period-head">
                  <span className="k-period-name">{cell.label}</span>
                  {cell.range ? <span className="k-period-range">{cell.range}</span> : null}
                </span>
              ) : null}
              {variant === 'full' ? (
                <span className="k-period-spark" aria-hidden="true">
                  {periodHasTrend(cell) ? (
                    <Sparkline
                      values={cell.values ?? []}
                      baseline={cell.baseline as number}
                      variant="baseline"
                      showLast={false}
                      label={cell.description}
                      height={22}
                    />
                  ) : null}
                </span>
              ) : null}
              <span className="k-period-value">{cell.value}</span>
              <span className="k-period-word">{cell.word}</span>
              {variant === 'full' && cell.foot ? <span className="k-period-foot">{cell.foot}</span> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
