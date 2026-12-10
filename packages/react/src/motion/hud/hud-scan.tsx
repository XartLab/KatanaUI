// SPDX-License-Identifier: MIT
// HudScan（#373）：全息的扫描线叠层——每 4px 一道暗线、一道从上往下扫的光（5 × --dur-spin 一轮），可选整层闪烁（3 × --dur-spin，steps 硬切）。
// 从 HoloDepth（#371）的扫描线与扫光抽出来，样子照旧。盖在父元素（要 position: relative）上，不挡指针，整层 aria-hidden。
// 减少动态效果时扫光停在上方看不见、闪烁停下，扫描线照画（静的）。
import { cn } from '../../lib/cn.ts'
import type { ComponentPropsWithoutRef } from 'react'
import { useHudTone, type HudTone } from './hud-stage.tsx'

export type HudScanProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /** Static scan lines. 扫描线（默认画）。 */
  lines?: boolean
  /** A band of light sweeping top to bottom. 从上往下扫的光（默认画）。 */
  sweep?: boolean
  /** Flicker the whole overlay. 整层闪烁（默认不闪）。 */
  flicker?: boolean
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage，都没有是青。 */
  tone?: HudTone
}

/** Scan-line overlay over its positioned parent. 扫描线叠层。 */
export function HudScan({ lines = true, sweep = true, flicker = false, tone, className, ...rest }: HudScanProps) {
  const t = useHudTone(tone)
  return (
    <div
      aria-hidden="true"
      className={cn('k-hud k-hud-scan', flicker && 'k-hud-flicker', className)}
      data-slot="hud-scan"
      data-tone={t}
      {...rest}
    >
      {lines ? <div className="k-hud-scan-lines" /> : null}
      {sweep ? <div className="k-hud-scan-sweep" /> : null}
    </div>
  )
}
