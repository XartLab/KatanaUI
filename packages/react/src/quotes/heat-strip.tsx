// SPDX-License-Identifier: MIT
// 行内热力条（XartLab/KatanaUI A 股分析格子模式页补的通用件）：一行等宽小格，一格一天（或一期），格的深浅是这一天的量。
// 放在表格的一格里看「近 20 日热度」这类节奏：哪几天热、热到什么程度、今天在哪；比迷你线更适合「有几天是零」「一天一个强度」的计数类数据。
// 颜色照设计稿 dataviz.md §2「颜色的四种工作」：大小用中性前景色的五档浓度 --k-heat-1..5（暗 → 亮，低值接近面板色；不用橙 seq-*，橙只给焦点，#50），有正负用发散色 --div-*（跟 data-updown 换红绿）；
// 量用格子深浅分五档（不是连续色），五档在 domain 里等分（对数刻度可选，照 dataviz.md「热度、成交量映射用对数」）。缺的那天（停牌、没数据）只画空心格，不当成 0。
// 最后一格是「今天」，顶上一道 2px 标记（不改它的颜色）。件不交互：一行一根时扫读归表格，悬停一格给原生提示（cellTitle）。数与文字都由调用方给，包里不带语言。
import { cn } from '../lib/cn.ts'

export type HeatStripProps = {
  /** One value per period, oldest first; null is a missing period (drawn hollow, not as zero). 一期一个值，从旧到新；null 是缺的一期。 */
  values: readonly (number | null)[]
  /** Accessible sentence for the whole strip (role=img), written by the caller. 整条的读屏名（调用方写，如「近 20 日热度，今天 7」）。 */
  label: string
  /**
   * 'sequential' (default): magnitude, five neutral steps --k-heat-1..5. 'diverging': sign, --div-neg / --div-pos around zero (follows data-updown).
   * 顺序（默认，大小）或发散（正负，跟 data-updown）。
   */
  mode?: 'sequential' | 'diverging'
  /** Top of the scale; the largest |value| when omitted. 刻度上限；不给取 |值| 的最大。 */
  max?: number
  /** Log scale for counts and volumes (sequential only). 对数刻度（只对顺序色）。 */
  log?: boolean
  /** Native tooltip of a cell. 每格的悬停提示。 */
  cellTitle?: (value: number | null, index: number) => string
  /** Mark the last cell as today (default true). 最后一格标成今天（默认开）。 */
  markLast?: boolean
  /** Cell width in px (default 6). 格宽（默认 6）。 */
  cellWidth?: number
  /** Strip height in px (default 14). 高度（默认 14）。 */
  height?: number
  /** Extra class name on the root. */
  className?: string
}

/** 档位数：五档（加上 0 档「没有」）。依据：tokens 的 --k-heat-1..5 正好五级，与 CalendarHeatmap、ThemeHeatMatrix 的分档同数。 */
export const HEAT_LEVELS = 5

/**
 * 一个值落在第几档。顺序：0 是「没有」（≤ 0），1..5 在 (0, max] 里等分（log 时按 log1p 等分）。
 * 发散：符号带方向，-3..3（三档一边：div-*-100、div-*-200、div-*），0 是零。不是有限数返回 null（缺）。纯函数。
 */
export function heatLevel(
  value: number | null,
  max: number,
  mode: 'sequential' | 'diverging' = 'sequential',
  log = false,
): number | null {
  if (value === null || !Number.isFinite(value)) return null
  if (!(max > 0)) return 0
  if (mode === 'diverging') {
    if (value === 0) return 0
    const step = Math.min(3, Math.max(1, Math.ceil((Math.abs(value) / max) * 3)))
    return value > 0 ? step : -step
  }
  if (value <= 0) return 0
  const share = log ? Math.log1p(value) / Math.log1p(max) : value / max
  return Math.min(HEAT_LEVELS, Math.max(1, Math.ceil(share * HEAT_LEVELS)))
}

/** 刻度上限：给了用给的，没给取 |值| 的最大（全缺或全零是 0）。纯函数。 */
export function heatMax(values: readonly (number | null)[], max?: number): number {
  if (max !== undefined && Number.isFinite(max)) return max
  return values.reduce<number>((top, v) => (v !== null && Number.isFinite(v) ? Math.max(top, Math.abs(v)) : top), 0)
}

export function HeatStrip({
  values,
  label,
  mode = 'sequential',
  max,
  log = false,
  cellTitle,
  markLast = true,
  cellWidth = 6,
  height = 14,
  className,
}: HeatStripProps) {
  const top = heatMax(values, max)
  return (
    <span
      className={cn('k-hstrip', className)}
      data-slot="heat-strip"
      data-mode={mode}
      role="img"
      aria-label={label}
      style={{ height, gridAutoColumns: `${cellWidth}px` }}
    >
      {values.map((value, index) => {
        const level = heatLevel(value, top, mode, log)
        return (
          <i
            // 一期一格，位置就是身份（数据按期滚动时整条换）。
            key={index}
            className="k-hstrip-cell"
            data-level={level ?? undefined}
            data-missing={level === null || undefined}
            data-last={(markLast && index === values.length - 1) || undefined}
            title={cellTitle?.(level === null ? null : value, index)}
          />
        )
      })}
    </span>
  )
}
