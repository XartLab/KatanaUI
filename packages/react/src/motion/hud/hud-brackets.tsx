// SPDX-License-Identifier: MIT
// HudBrackets（#373）：四角括号取景框，照 design/katana-console/project/gamefeel.md §8「HUD 框住当前对象」：
// 换目标（lockKey 变了）时四个角括号从外侧 8px 收拢到位，像锁定目标（--dur-snappy / --ease-snappy），锁定后静止；第一次出现直接在位。
// 括号绝对定位在内容的四角，只动 translate，框自己的尺寸与位置不变；括号 aria-hidden，里面的内容照常读。
// 一屏只放一组（gamefeel §8 / signature.md 的预算）。减少动态效果时位移乘 --k-motion 归零，不收拢。
import { cn } from '../../lib/cn.ts'
import { useState, type ComponentPropsWithoutRef } from 'react'
import { useHudTone, type HudTone } from './hud-stage.tsx'

export type HudBracketsProps = ComponentPropsWithoutRef<'span'> & {
  /** Change it when the framed target changes (e.g. the symbol); the brackets close in once. 目标的标识，变了就收拢一次。 */
  lockKey?: string | number
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage，都没有是青。 */
  tone?: HudTone
}

const CORNERS = ['tl', 'tr', 'bl', 'br'] as const

/** Corner brackets that lock onto their content. 四角括号取景框。 */
export function HudBrackets({ lockKey, tone, className, children, ...rest }: HudBracketsProps) {
  const t = useHudTone(tone)
  // 渲染期跟着 lockKey 计数（React 的「随 props 调整 state」写法）：第一次是 0（不收拢），每换一次加 1，括号层按计数重新挂载、动画重播。
  const [lock, setLock] = useState({ key: lockKey, n: 0 })
  if (lock.key !== lockKey) setLock({ key: lockKey, n: lock.n + 1 })
  return (
    <span className={cn('k-hud k-hud-brackets', className)} data-slot="hud-brackets" data-tone={t} {...rest}>
      {children}
      <span key={lock.n} aria-hidden="true" className="k-hud-brackets-frame" data-lock={lock.n > 0 ? '' : undefined}>
        {CORNERS.map((c) => (
          <span key={c} className="k-hud-bracket" data-corner={c} />
        ))}
      </span>
    </span>
  )
}
