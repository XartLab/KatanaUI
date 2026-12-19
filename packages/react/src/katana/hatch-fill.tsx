// SPDX-License-Identifier: MIT
// 斜线填充：把 children 里的任意 SVG 形状（rect、path、polygon……）填成剖面线，节奏同 token --hatch（45°、1px 线、6px 周期，色取分隔线 tertiary）。
// 线的 display 读自己的 --hatch-fill-display（不跟 DotFill 的 --chart-fill-hatch 共用），缺省显示；颜色可用 --hatch-fill-color 覆盖。纯装饰，对读屏隐藏。样式在 theme/hatch-fill.css。
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useDotId } from '../lib/chart/chart-kit/dot-fill.tsx'

const PITCH = 6

export type HatchFillProps = {
  /** Shapes to fill; give them no fill of their own. 要填的形状；不要给它们写 fill。 */
  children: ReactNode
  /** Line angle in degrees from horizontal: 45, -45, 0 or 90. 线与水平方向的夹角（度，逆时针）：45 是「/」同 --hatch，-45 是「\」给相邻的第二种剖面，0 横线，90 竖线。默认 45。 */
  angle?: 45 | -45 | 0 | 90
  /** Extra class name on the group. */
  className?: string
}

export function HatchFill({ children, angle = 45, className }: HatchFillProps) {
  const id = useDotId('hatch')
  return (
    <g className={cn('k-hatchfill', className)} data-slot="hatch-fill" aria-hidden="true">
      <defs>
        <pattern
          id={id}
          width={PITCH}
          height={PITCH}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${90 - angle})`}
        >
          <line className="k-hatchfill-line" x1={0.5} y1={0} x2={0.5} y2={PITCH} />
        </pattern>
      </defs>
      <g fill={`url(#${id})`}>{children}</g>
    </g>
  )
}
