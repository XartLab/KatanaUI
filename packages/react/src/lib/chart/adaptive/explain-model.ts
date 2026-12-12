// SPDX-License-Identifier: MIT
// 解释分层（实验，#396，纯函数）：从语义与序列算出结构化事实，按层级与密度挑出要画的。
// 层级：0 只有图；1 直接标注（最新值、极值、越过基准、出了正常区间）；2 再加一句结论；3 再加口径。
// 包里不带语言：事实只有类型与数，文字由调用方按事实写。每个事实带 index，能回溯到输入序列的哪一点。
import { sentimentOf, type ChartSemantics, type Sentiment } from './semantics.ts'

export type ExplainLevel = 0 | 1 | 2 | 3
export const EXPLAIN_LEVELS: readonly ExplainLevel[] = [0, 1, 2, 3]

export type Density = 'low' | 'medium' | 'high'
export const DENSITIES: readonly Density[] = ['low', 'medium', 'high']

/** 每档密度最多画几个直接标注。low 只留最新值；high 的 6 是标注轨道 3 条轨各两个的量级。 */
export const DENSITY_LIMIT: Record<Density, number> = { low: 1, medium: 3, high: 6 }

export type Fact =
  | { type: 'latest'; index: number; value: number; sentiment: Sentiment }
  | { type: 'extreme'; which: 'max' | 'min'; index: number; value: number; sentiment: Sentiment }
  | { type: 'cross'; direction: 'up' | 'down'; index: number; value: number; sentiment: Sentiment }
  | { type: 'outside'; side: 'above' | 'below'; index: number; value: number; run: number; sentiment: Sentiment }

/** 一句结论：从第一个有效点到最后一个有效点变了多少。 */
export type Headline = {
  from: number
  to: number
  fromIndex: number
  toIndex: number
  delta: number
  sentiment: Sentiment
}

export type Explanation = {
  level: ExplainLevel
  annotations: readonly Fact[]
  headline: Headline | null
  /** 层级 3：调用方画口径说明。 */
  method: boolean
}

type Point = { index: number; value: number }

const valid = (values: readonly (number | null)[]): Point[] =>
  values.flatMap((value, index) => (value !== null && Number.isFinite(value) ? [{ index, value }] : []))

/** 全部候选事实，按重要性排好（越前越先画）。 */
export function collectFacts(semantics: ChartSemantics, values: readonly (number | null)[]): Fact[] {
  const points = valid(values)
  if (points.length === 0) return []
  const last = points.at(-1)!
  const ref = semantics.baseline ?? points[0]!.value
  const facts: Fact[] = [
    { type: 'latest', index: last.index, value: last.value, sentiment: sentimentOf(semantics, last.value - ref) },
  ]

  const { normal } = semantics
  if (normal) {
    const side = last.value > normal.to ? 'above' : last.value < normal.from ? 'below' : null
    if (side) {
      let run = 0
      let start = last
      for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i]!
        if (side === 'above' ? p.value > normal.to : p.value < normal.from) {
          run++
          start = p
        } else break
      }
      const bound = side === 'above' ? normal.to : normal.from
      facts.push({
        type: 'outside',
        side,
        index: start.index,
        value: start.value,
        run,
        sentiment: sentimentOf(semantics, start.value - bound),
      })
    }
  }

  if (semantics.baseline !== undefined) {
    const base = semantics.baseline
    for (let i = points.length - 1; i > 0; i--) {
      const prev = points[i - 1]!
      const cur = points[i]!
      const before = Math.sign(prev.value - base)
      const after = Math.sign(cur.value - base)
      if (before !== after && after !== 0) {
        facts.push({
          type: 'cross',
          direction: after > 0 ? 'up' : 'down',
          index: cur.index,
          value: cur.value,
          sentiment: sentimentOf(semantics, after),
        })
        break
      }
    }
  }

  if (points.length > 1) {
    let max = points[0]!
    let min = points[0]!
    for (const p of points) {
      if (p.value > max.value) max = p
      if (p.value < min.value) min = p
    }
    if (max.index !== last.index)
      facts.push({
        type: 'extreme',
        which: 'max',
        index: max.index,
        value: max.value,
        sentiment: sentimentOf(semantics, 1),
      })
    if (min.index !== last.index && min.index !== max.index)
      facts.push({
        type: 'extreme',
        which: 'min',
        index: min.index,
        value: min.value,
        sentiment: sentimentOf(semantics, -1),
      })
  }
  return facts
}

export function headlineOf(semantics: ChartSemantics, values: readonly (number | null)[]): Headline | null {
  const points = valid(values)
  if (points.length < 2) return null
  const first = points[0]!
  const last = points.at(-1)!
  const delta = last.value - first.value
  return {
    from: first.value,
    to: last.value,
    fromIndex: first.index,
    toIndex: last.index,
    delta,
    sentiment: sentimentOf(semantics, delta),
  }
}

export function explain(
  semantics: ChartSemantics,
  values: readonly (number | null)[],
  level: ExplainLevel,
  density: Density,
): Explanation {
  return {
    level,
    annotations: level >= 1 ? collectFacts(semantics, values).slice(0, DENSITY_LIMIT[density]) : [],
    headline: level >= 2 ? headlineOf(semantics, values) : null,
    method: level >= 3,
  }
}
