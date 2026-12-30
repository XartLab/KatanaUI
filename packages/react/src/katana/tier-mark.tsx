// SPDX-License-Identifier: MIT
// 分档信号条（#537）：几格由低到高的竖条，亮几格就是第几档；不分档（数据不足）一格不亮、画虚线框。
// 搬自 KATANAview #2995 的 src/analysis/adapters/AuctionTierMark.tsx 与 auction-score.css 的 .kc-as-mark*（同一作者，按 KatanaUI #537 以 MIT 收进来）；
// 收进来时改了：档位到格数的映射（strong 4 / firm 3 …）留在调用方，件只收 level 与 steps；总格数可调；不亮的格与虚线改读 characteristics；
// 亮格颜色默认 currentColor，调用方传 color（一般是 CSS 变量，按档给一套单色相明度，不用涨跌色）；可选 label 时改成 role=img。
// 为什么要格数：8px 的色块上同一色相不同明度的前两档几乎分不出，格数把次序直接说出来，不只靠颜色深浅。皮肤在 ../theme/tier-mark.css。
import type { CSSProperties } from 'react'
import { cn } from '../lib/cn.ts'

/** 总高（px）：最高一格的高；最矮一格 MIN_BAR_PX，中间按格数线性分，取整到整像素免得发虚。 */
export const TIER_MARK_HEIGHT = 10
const MIN_BAR_PX = 4

export type TierMarkProps = {
  /**
   * How many bars are lit, from 0 to steps; null means the item is not tiered (no data): no bar is lit and every bar is dashed.
   * 亮几格（0 到 steps）；null 是不分档（数据不足），一格不亮、每格画虚线框。超出范围的数按边界取。
   */
  level: number | null
  /**
   * Total number of bars, 4 by default.
   * 总格数，默认 4。
   */
  steps?: number
  /**
   * Color of the lit bars, usually a CSS variable the caller sets per tier; currentColor by default.
   * 亮格的颜色，一般是调用方按档给的 CSS 变量；默认 currentColor。
   */
  color?: string
  /**
   * Accessible name. Without it the mark is decorative (aria-hidden) and the tier name must be in the text next to it.
   * 读屏名。不给时件只是装饰（aria-hidden），档名由旁边的字给；给了改成 role=img。
   */
  label?: string
  /** Extra class names on the root. */
  className?: string
}

/** 第 index 格（0 起）的高：从 MIN_BAR_PX 线性升到 TIER_MARK_HEIGHT，取整。只有一格时就是全高。 */
export function tierBarHeight(index: number, steps: number): number {
  if (steps <= 1) return TIER_MARK_HEIGHT
  return Math.round(MIN_BAR_PX + ((TIER_MARK_HEIGHT - MIN_BAR_PX) * index) / (steps - 1))
}

/** 把 level 压进 [0, steps] 并取整；null 与 NaN 都算不分档（null）。纯函数。 */
export function tierLevel(level: number | null, steps: number): number | null {
  if (level === null || Number.isNaN(level)) return null
  return Math.min(steps, Math.max(0, Math.round(level)))
}

/** A few bars rising from low to high; the lit ones tell which tier an item is in. */
export function TierMark({ level, steps = 4, color, label, className }: TierMarkProps) {
  const count = Math.max(1, Math.round(steps))
  const lit = tierLevel(level, count)
  const style = color ? ({ '--k-tier-mark-on': color } as CSSProperties) : undefined
  return (
    <span
      data-slot="tier-mark"
      data-level={lit ?? 'none'}
      className={cn('k-tier-mark', className)}
      style={style}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          data-on={lit !== null && index < lit ? '' : undefined}
          style={{ height: tierBarHeight(index, count) }}
        />
      ))}
    </span>
  )
}
