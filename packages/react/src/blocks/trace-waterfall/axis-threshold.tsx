// SPDX-License-Identifier: MIT
// 横向累计轴上的阈值（#291，图表契约「阈值」在瀑布类件里的接法）：链路瀑布的超时线（SLA）、花费瀑布的预算线。
// 契约的点阈值是横线（chart-threshold.tsx，纵轴是数值）；瀑布的数值轴是横轴，所以这里是竖线：1px 虚线穿过每一行的轨道，悬停那一列变实线，
// 数值写在列头下面的一行里（不跟刻度字抢位置）。超出轴的阈值不撑大轴（同契约），在轴的那一端留一个带箭头的记号。颜色走 lib/severity。
// 区间阈值在瀑布里没有用处（预算、超时都是一个数），不做。样式在 theme/chart-threshold.css 的「竖线」一节。
import type { CSSProperties } from 'react'
import { statusColor, type Severity } from '../../lib/severity.ts'

export type AxisThreshold = {
  key: string
  /** 轴上的数值（毫秒、花费、token，跟轴同单位）。 */
  value: number
  /** 写在列头下面的字（调用方写好单位，如「SLA 800 ms」「预算 ¥2.00」）。 */
  label?: string
  /** 颜色：lib/severity 的状态色；默认 warn。 */
  tone?: Severity
}

export type AxisThresholdItem = {
  key: string
  label?: string
  tone: Severity
  /** 在轴上的位置，0..1（超出的贴边）。 */
  at: number
  /** 在轴外：before 是小于起点，after 是大于终点。 */
  edge?: 'before' | 'after'
}

/** 排到 [lo, hi] 的轴上。非有限数丢掉；轴退化（hi ≤ lo）时都贴在起点。纯函数。 */
export function axisThresholds(items: readonly AxisThreshold[], lo: number, hi: number): AxisThresholdItem[] {
  const span = hi - lo
  return items
    .filter((item) => Number.isFinite(item.value))
    .map((item) => {
      const raw = span > 0 ? (item.value - lo) / span : 0
      const edge = raw < 0 ? 'before' : raw > 1 ? 'after' : undefined
      return {
        key: item.key,
        label: item.label,
        tone: item.tone ?? 'warn',
        at: Math.min(1, Math.max(0, raw)),
        ...(edge ? { edge } : {}),
      }
    })
}

const styleOf = (item: AxisThresholdItem): CSSProperties => ({
  left: `${(item.at * 100).toFixed(3)}%`,
  ['--th-color' as string]: statusColor(item.tone),
})

/** 一行轨道里的竖线（放进每一行的轨道元素里，轨道要 position: relative）。轴外的不画线。 */
export function AxisThresholdLines({ items }: { items: readonly AxisThresholdItem[] }) {
  return items.map((item) =>
    item.edge ? null : (
      <b
        key={item.key}
        className="k-th-vline"
        data-slot="axis-threshold"
        data-key={item.key}
        data-tone={item.tone}
        style={styleOf(item)}
        aria-hidden="true"
      />
    ),
  )
}

/** 列头下面那一行里的数值字；轴外的写在那一端，带箭头。 */
export function AxisThresholdLabels({ items }: { items: readonly AxisThresholdItem[] }) {
  return items.map((item) =>
    item.label === undefined ? null : (
      <span
        key={item.key}
        className="k-th-vlabel"
        data-slot="axis-threshold-label"
        data-key={item.key}
        data-tone={item.tone}
        data-edge={item.edge}
        data-align={item.at > 0.6 ? 'end' : 'start'}
        style={styleOf(item)}
      >
        {item.edge === 'before' ? '← ' : ''}
        {item.label}
        {item.edge === 'after' ? ' →' : ''}
      </span>
    ),
  )
}
