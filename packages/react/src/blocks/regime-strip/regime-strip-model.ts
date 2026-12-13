// SPDX-License-Identifier: MIT
/**
 * Data types and span layout of RegimeStrip.
 * RegimeStrip 的数据类型与段的排布（纯函数，G6 从 regime-strip.tsx 拆出）。
 */
import type { Severity } from '../../lib/severity.ts'

/** 状态的色：series-1…7 之一（≤ 6 态，挑色距大的几个，如 1、2、4、7）。 */
export type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type RegimeState = {
  id: string
  name: string
  color: RegimeColor
  /** 有好坏之分的状态（情绪周期的冰点、过热这类）改用状态语气色（--k-status-*），给了就盖掉 color；类别状态不给。 */
  tone?: Severity
  /**
   * Sentiment level 0–4: the state takes the SentimentGauge band colour of that level and wins over color and tone (#433; build the states with sentimentLevelStates).
   * 情绪档位 0–4：取 SentimentGauge 色带同一档的颜色，盖掉 color 与 tone（#433；可用 sentimentLevelStates 生成）。
   */
  level?: 0 | 1 | 2 | 3 | 4
  /** 图例里名字后面的小字（如占比「47%」），已格式化。 */
  detail?: string
}

export type RegimeSegment = {
  /** 起止时间（调用方的时间单位，毫秒、序号都行，只要跟 scale 一致）。 */
  from: number
  to: number
  /** 对应 RegimeState.id。 */
  state: string
  /** 还没被后面的数据确认（最后一段常见）。 */
  estimated?: boolean
}

/** 每段的 left 与 width（0 到 1 的比例，越界裁到带内）；起止倒过来或在带外的段不画。纯函数。 */
export function regimeSpans(
  segments: readonly RegimeSegment[],
  scale?: (time: number) => number,
): ({ segment: RegimeSegment; left: number; width: number } | null)[] {
  const times = segments.flatMap((s) => [s.from, s.to])
  const lo = Math.min(...times)
  const hi = Math.max(...times)
  const at = scale ?? ((t: number) => (hi > lo ? (t - lo) / (hi - lo) : 0))
  return segments.map((segment) => {
    const left = Math.min(1, Math.max(0, at(segment.from)))
    const right = Math.min(1, Math.max(0, at(segment.to)))
    return right > left ? { segment, left, width: right - left } : null
  })
}

/**
 * 联动时刻在带上的位置（0 到 1）与它落在哪个状态里（#291）：位置用同一把 scale（不给就在段的最早与最晚之间线性排，同 regimeSpans）；
 * 状态取左闭右开 [from, to) 包住它的那一段，落在段之间的空隙里 state 是 null；时刻在带外返回 null。纯函数。
 */
export function regimeAtTime(
  segments: readonly RegimeSegment[],
  time: number,
  scale?: (time: number) => number,
): { position: number; state: string | null } | null {
  if (!Number.isFinite(time) || segments.length === 0) return null
  const times = segments.flatMap((s) => [s.from, s.to])
  const lo = Math.min(...times)
  const hi = Math.max(...times)
  const position = scale ? scale(time) : hi > lo ? (time - lo) / (hi - lo) : 0
  if (!(position >= 0 && position <= 1)) return null
  const hit = segments.find((segment) => segment.from <= time && time < segment.to)
  return { position, state: hit?.state ?? null }
}
