// SPDX-License-Identifier: MIT
// 本地学习（实验，#396，纯函数）：每类图一份偏好，记的只是「用户往哪一档推过几次」，不记数据、品种与时间。
// 软约束是学出来的分数：分数 = 先验 + 衰减后的反馈计数，取分数最高的档，并列取默认档（Draco 2 的「软约束带权重」，只取思路）。
// 硬约束永远压在学到的东西上面：变矮三档里不画标注的档，层级一律是 0（图表契约 #281），学到什么都不越过。
import { DENSITIES, EXPLAIN_LEVELS, type Density, type ExplainLevel } from './explain-model.ts'
import type { ChartTierParts } from '../chart-kit/use-chart-tier.ts'

/** 每次反馈先把旧计数乘这个数：大约 35 次反馈后旧的一次只剩一半，近来的习惯说了算。 */
export const DECAY = 0.98

/** 默认档：只有直接标注、中等密度（同图表契约 full 档的默认样子）。 */
export const DEFAULT_LEVEL: ExplainLevel = 1
export const DEFAULT_DENSITY: Density = 'medium'

/** 先验：默认档 2，其余 1。要两次同向的反馈才离开默认档，一次误点不改样子。 */
const PRIOR_LEVEL = EXPLAIN_LEVELS.map((l) => (l === DEFAULT_LEVEL ? 2 : 1))
const PRIOR_DENSITY = DENSITIES.map((d) => (d === DEFAULT_DENSITY ? 2 : 1))

export type Preference = { level: number[]; density: number[]; n: number }

export const emptyPreference = (): Preference => ({
  level: EXPLAIN_LEVELS.map(() => 0),
  density: DENSITIES.map(() => 0),
  n: 0,
})

/**
 * 用户的反馈：
 * - setLevel：自己把解释展开或收起到某一层（最强的信号）；
 * - dismiss：关掉一个标注（嫌多，往低一档推）；
 * - more：要更多标注（往高一档推）；
 * - keep：钉住或在标注上停留够久（认可现在这档，加半分）。
 */
export type Signal =
  | { type: 'setLevel'; level: ExplainLevel }
  | { type: 'dismiss' }
  | { type: 'more' }
  | { type: 'keep' }

const decayed = (xs: number[]) => xs.map((x) => x * DECAY)

/** 记一次反馈。current 是这次反馈发生时用户看到的档。 */
export function learn(
  pref: Preference,
  signal: Signal,
  current: { level: ExplainLevel; density: Density },
): Preference {
  const level = decayed(pref.level)
  const density = decayed(pref.density)
  const di = DENSITIES.indexOf(current.density)
  switch (signal.type) {
    case 'setLevel':
      level[signal.level] = level[signal.level]! + 1
      break
    case 'dismiss':
      density[Math.max(0, di - 1)] = density[Math.max(0, di - 1)]! + 1
      break
    case 'more':
      density[Math.min(DENSITIES.length - 1, di + 1)] = density[Math.min(DENSITIES.length - 1, di + 1)]! + 1
      break
    case 'keep':
      density[di] = density[di]! + 0.5
      level[current.level] = level[current.level]! + 0.5
      break
  }
  return { level, density, n: pref.n + 1 }
}

function argmax<T>(options: readonly T[], prior: readonly number[], counts: readonly number[], fallback: T): T {
  let best = fallback
  let bestScore = prior[options.indexOf(fallback)]! + counts[options.indexOf(fallback)]!
  options.forEach((option, i) => {
    const score = prior[i]! + counts[i]!
    if (score > bestScore) {
      best = option
      bestScore = score
    }
  })
  return best
}

/** 学到的档（还没压硬约束）。 */
export function learned(pref: Preference): { level: ExplainLevel; density: Density } {
  return {
    level: argmax(EXPLAIN_LEVELS, PRIOR_LEVEL, pref.level, DEFAULT_LEVEL),
    density: argmax(DENSITIES, PRIOR_DENSITY, pref.density, DEFAULT_DENSITY),
  }
}

/** 压上硬约束：这一档不画标注就是 0 层。 */
export function constrain(
  choice: { level: ExplainLevel; density: Density },
  parts: ChartTierParts,
): { level: ExplainLevel; density: Density } {
  return parts.annotations ? choice : { level: 0, density: choice.density }
}

/** 存档读出来的东西形状对不对（存档坏了当没学过）。 */
export function isPreference(value: unknown): value is Preference {
  if (value === null || typeof value !== 'object') return false
  const v = value as Partial<Preference>
  const ok = (xs: unknown, len: number) =>
    Array.isArray(xs) && xs.length === len && xs.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0)
  return ok(v.level, EXPLAIN_LEVELS.length) && ok(v.density, DENSITIES.length) && typeof v.n === 'number'
}
