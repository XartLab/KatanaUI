// SPDX-License-Identifier: MIT
/**
 * Data types and span layout of RegimeStrip.
 * RegimeStrip 的数据类型与段的排布（纯函数，G6 从 regime-strip.tsx 拆出）。
 */
import type { Severity } from '../../lib/severity.ts'
import { levelRuns, levelStep } from '../../lib/level-band.ts'

/** 状态的色：series-1…7 之一（≤ 6 态，挑色距大的几个，如 1、2、4、7）。 */
export type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type RegimeState = {
  id: string
  name: string
  color: RegimeColor
  /** 有好坏之分的状态（情绪周期的冰点、过热这类）改用状态语气色（--k-status-*），给了就盖掉 color；类别状态不给。 */
  tone?: Severity
  /**
   * 档位色（#433）：五级发散色的第几级（0 冷 · 2 中 · 4 热，跟情绪温度色带同一套，lib/level-band.ts）；给了盖掉 tone 与 color。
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

/**
 * 逐日档位 → 状态带的段与状态（#433「序列按档位画背景色带」）：连续同档并成一段，段是 [ats[from], ats[to])，最后一段的右端是最后一天再加 step（默认相邻两天的间隔，只有一天时是 1）；
 * null 的日子不进段（留空）。状态 id 是档号的字符串，名字取 names，颜色是档位色。纯函数。
 */
export function levelRegimes(
  levels: readonly (number | null)[],
  ats: readonly number[],
  names: readonly string[],
): { segments: RegimeSegment[]; states: RegimeState[] } {
  const n = Math.min(levels.length, ats.length)
  const last = ats[n - 1] ?? 0
  const step = n >= 2 ? last - ats[n - 2]! : 1
  const segments = levelRuns(levels.slice(0, n)).map((run) => ({
    from: ats[run.from]!,
    to: run.to < n ? ats[run.to]! : last + step,
    state: String(run.level),
  }))
  const states = names.map((name, i) => ({ id: String(i), name, color: 1 as const, level: levelStep(i, names.length) }))
  return { segments, states }
}
