// SPDX-License-Identifier: MIT
/**
 * Data types of SentimentCycle and the pure helpers that turn days into band segments.
 * 情绪周期读数（#11）的数据形状与纯函数。情绪分与阶段都由调用方算好传进来，件里不带口径：这里只把逐日的阶段并成连续的段，算昨日差。
 */
import type { RegimeSegment } from '../regime-strip/regime-strip-model.ts'
import type { Severity } from '../../lib/severity.ts'
import { wholePercents } from '../../cn/sentiment-levels.ts'

/** One stage of the sentiment cycle (冰点、修复、发酵、高潮…), defined by the caller. 一个阶段：名字与状态语气。 */
export type SentimentStage = {
  id: string
  name: string
  /**
   * Severity tone of the stage: colors the band, the legend swatch and the gauge needle (--k-status-*).
   * 阶段的语气（--k-status-*，Graphite 的油画颜料信号色）：带、图例色块与仪表指针都用它；不用类别色，也不用涨跌色。
   */
  tone: Severity
}

/** One trading day: the caller's score and the stage the caller assigned. 一个交易日：调用方算的情绪分与调用方判的阶段。 */
export type SentimentDay = {
  /** Day label, already formatted (「11-18」). 日期，调用方写好。 */
  date: string
  score: number
  /** SentimentStage.id. */
  stage: string
}

/** A side metric drawn as a small line (limit-ups, streak height, losers, seal rate). 旁边的一项小线图。 */
export type SentimentMetric = {
  key: string
  label: string
  /** One value per day, same order as days. 跟 days 一一对应。 */
  values: readonly number[]
  /** How a value of this metric is written (count, percent…). 这一项的写法。 */
  format: (value: number) => string
}

/** Consecutive days with the same stage merged into band segments; day i spans [i, i + 1]. 逐日阶段并成连续段（第 i 天占 [i, i+1]）。 */
export function stageSegments(days: readonly SentimentDay[]): RegimeSegment[] {
  const out: RegimeSegment[] = []
  days.forEach((day, index) => {
    const last = out.at(-1)
    if (last && last.state === day.stage && last.to === index) last.to = index + 1
    else out.push({ from: index, to: index + 1, state: day.stage })
  })
  return out
}

/** Today minus yesterday; null without two finite scores. 今天比昨天：不够两天或不是有限数给 null。 */
export function scoreDelta(days: readonly SentimentDay[]): number | null {
  const today = days.at(-1)?.score
  const prev = days.at(-2)?.score
  if (today === undefined || prev === undefined || !Number.isFinite(today) || !Number.isFinite(prev)) return null
  return today - prev
}

/**
 * 当前阶段的规律（#433，TSP E07）：今天所处阶段连续了几天（streak）、窗口里这个阶段出现过几段、平均与最长段长、本段是否已超过平均；
 * 各阶段占的天数（shares，按 stages 次序的整数百分比，相加 100）；当前阶段历史上每一段之后转去哪个阶段（transitions，次数从多到少，同次数按 stages 次序）。
 * 口径照 TSP 市场环境页「当前阶段的历史规律」（frontend/src/custom/market-regime/Page.tsx 的 phaseStreak、phaseStats，MIT，读于 11a52d3）：
 * 平均段长含正在走的这一段；最后一段没有后继，不计入转移。只取口径，实现在这里重写。没有天返回 null。
 */
export type StageStats = {
  stage: string
  streak: number
  segments: number
  averageDays: number
  maxDays: number
  overAverage: boolean
  shares: { stage: string; days: number; percent: number }[]
  transitions: { stage: string; count: number; percent: number }[]
}

export function stageStats(days: readonly SentimentDay[], order: readonly string[] = []): StageStats | null {
  const today = days.at(-1)
  if (!today) return null
  const segments = stageSegments(days)
  const current = segments.at(-1)!
  const mine = segments.filter((segment) => segment.state === today.stage)
  const lengths = mine.map((segment) => segment.to - segment.from)
  const averageDays = lengths.reduce((sum, n) => sum + n, 0) / lengths.length
  const ids = [...new Set([...order, ...days.map((day) => day.stage)])]
  const counts = ids.map((id) => days.filter((day) => day.stage === id).length)
  const percents = wholePercents(counts)
  const next = new Map<string, number>()
  segments.forEach((segment, index) => {
    const after = segments[index + 1]
    if (segment.state === today.stage && after) next.set(after.state, (next.get(after.state) ?? 0) + 1)
  })
  const moves = [...next.values()].reduce((sum, n) => sum + n, 0)
  const nextPercents = wholePercents(ids.map((id) => next.get(id) ?? 0))
  const streak = current.to - current.from
  return {
    stage: today.stage,
    streak,
    segments: mine.length,
    averageDays,
    maxDays: Math.max(...lengths),
    overAverage: streak > averageDays,
    shares: ids.map((stage, i) => ({ stage, days: counts[i]!, percent: percents[i]! })),
    transitions:
      moves === 0
        ? []
        : ids
            .map((stage, i) => ({ stage, count: next.get(stage) ?? 0, percent: nextPercents[i]! }))
            .filter((item) => item.count > 0)
            .sort((a, b) => b.count - a.count),
  }
}
