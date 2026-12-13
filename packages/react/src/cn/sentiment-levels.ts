// SPDX-License-Identifier: MIT
/**
 * Shared sentiment levels and the small statistics around them (pure functions).
 * 情绪档位与周边的小统计（#433，纯函数）：SentimentGauge、情绪雷达（RadarChart 的 level）、序列图的档位背景（SeriesExplorer 的 regimes.backdrop）、
 * 日历的档位着色（CalendarHeatmap 的 view="level"）都用这一套五档：每档 20 分，冰点 [0, 20) … 高潮 [80, 100]。
 * 分位的口径照 TSP 市场环境页的「指标历史分位」（frontend/src/custom/market-regime/Page.tsx 的 pctRank，MIT，读于 11a52d3）：
 * 窗口里 ≤ 当前值的天数占比，取整；样本少于 20 天不给（小样本分位没意义）。只取口径，实现在这里重写。
 */
import type { RegimeSegment, RegimeState } from '../blocks/regime-strip/regime-strip-model.ts'

export type SentimentLevel = 0 | 1 | 2 | 3 | 4

/** 五档的边：第 k 档是 [EDGES[k], EDGES[k+1])，最高档含 100。也是情绪雷达的刻度环。 */
export const SENTIMENT_EDGES = [0, 20, 40, 60, 80, 100] as const

/** 情绪雷达用的刻度环：跟色带的档边一致（20、40、60、80、100）。 */
export const SENTIMENT_RINGS: readonly number[] = SENTIMENT_EDGES.slice(1)

/** 档位 0 到 4（冰点…高潮），每档 20 分，100 分落在最高档；越界按边算；不是有限数返回 null。 */
export function sentimentLevel(score: number | null | undefined): SentimentLevel | null {
  if (typeof score !== 'number' || !Number.isFinite(score)) return null
  return Math.min(4, Math.max(0, Math.floor(score / 20))) as SentimentLevel
}

/** 一档的分数区间 [from, to)；最高档的 to 是 100（含）。 */
export function sentimentLevelRange(level: SentimentLevel): { from: number; to: number } {
  return { from: SENTIMENT_EDGES[level], to: SENTIMENT_EDGES[level + 1]! }
}

/**
 * 逐日分数并成档位段（给 RegimeStrip / SeriesExplorer 的 regimes）：同档相邻的天并成一段，段的 state 是档位号的字符串（'0'…'4'）。
 * ats 是每天的时间（跟序列的 at 同单位），第 i 天占 [ats[i], ats[i+1])，最后一天占到 ats[last] + 1（不给 ats 就用下标）；
 * 分数取不到的那天不出段（留空，不拿相邻档补）。
 */
export function levelSegments(
  scores: readonly (number | null | undefined)[],
  ats?: readonly number[],
): RegimeSegment[] {
  const at = (i: number) => (ats ? (ats[i] ?? (ats.at(-1) ?? 0) + (i - ats.length + 1)) : i)
  const out: RegimeSegment[] = []
  scores.forEach((score, i) => {
    const level = sentimentLevel(score)
    if (level === null) return
    const state = String(level)
    const from = at(i)
    const to = i + 1 < scores.length ? at(i + 1) : at(i) + (ats && i > 0 ? at(i) - at(i - 1) : 1)
    const last = out.at(-1)
    if (last && last.state === state && last.to === from) last.to = to
    else out.push({ from, to, state })
  })
  return out
}

/**
 * 五档写成 RegimeStrip 的状态（id '0'…'4'，跟 levelSegments 的 state 对上），颜色取 SentimentGauge 色带；
 * 给了 shares 就把各档占比写进图例的 detail（「35%」）。
 */
export function sentimentLevelStates(
  names: readonly [string, string, string, string, string],
  shares?: LevelShares,
): RegimeState[] {
  return names.map((name, level) => ({
    id: String(level),
    name,
    color: 1,
    level: level as SentimentLevel,
    ...(shares && shares.total > 0 ? { detail: `${shares.percents[level]}%` } : {}),
  }))
}

/** 近 N 天各档的天数与占比：counts 五项相加是有分数的天数；percents 是整数，有天数时相加正好 100（最大余数法）。 */
export type LevelShares = {
  counts: [number, number, number, number, number]
  total: number
  percents: [number, number, number, number, number]
}

/** 取最后 lastN 天（不给取全部），分数取不到的天不计入。 */
export function levelShares(scores: readonly (number | null | undefined)[], lastN?: number): LevelShares {
  return sharesOfLevels(scores.map(sentimentLevel), lastN)
}

/** 同 levelShares，但直接给逐日档位（0–4，取不到是 null）：日历按档位着色时用。 */
export function sharesOfLevels(levels: readonly (number | null | undefined)[], lastN?: number): LevelShares {
  const window =
    lastN === undefined ? levels : levels.slice(Math.max(0, levels.length - Math.max(0, Math.floor(lastN))))
  const counts: LevelShares['counts'] = [0, 0, 0, 0, 0]
  for (const level of window) {
    if (typeof level === 'number' && Number.isInteger(level) && level >= 0 && level <= 4) counts[level] += 1
  }
  const total = counts.reduce((sum, n) => sum + n, 0)
  return { counts, total, percents: wholePercents(counts) as LevelShares['percents'] }
}

/** 一组非负计数写成整数百分比，相加正好 100（最大余数法，余数相同按下标先后）；全是 0 时全给 0。 */
export function wholePercents(counts: readonly number[]): number[] {
  const total = counts.reduce((sum, n) => sum + n, 0)
  if (!(total > 0)) return counts.map(() => 0)
  const raw = counts.map((n) => (n / total) * 100)
  const floor = raw.map(Math.floor)
  let left = 100 - floor.reduce((sum, n) => sum + n, 0)
  const order = raw.map((value, i) => ({ i, rest: value - floor[i]! })).sort((a, b) => b.rest - a.rest || a.i - b.i)
  for (const { i } of order) {
    if (left <= 0) break
    floor[i]! += 1
    left -= 1
  }
  return floor
}

/** 分位要的最少样本（TSP 同口径）。 */
export const PERCENTILE_MIN_SAMPLES = 20

/**
 * 当前值在历史样本里的分位：≤ 它的样本占比 ×100 取整（0 到 100）；当前值不是有限数、有效样本少于 minSamples 给 null。
 * 样本里的非有限数不计入。
 */
export function historyPercentile(
  value: number | null | undefined,
  samples: readonly (number | null | undefined)[],
  minSamples = PERCENTILE_MIN_SAMPLES,
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const valid = samples.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  if (valid.length === 0 || valid.length < minSamples) return null
  const below = valid.filter((v) => v <= value).length
  return Math.round((100 * below) / valid.length)
}

/** 今天减昨天；任一边不是有限数给 null。 */
export function signedChange(today: number | null | undefined, yesterday: number | null | undefined): number | null {
  if (typeof today !== 'number' || typeof yesterday !== 'number') return null
  if (!Number.isFinite(today) || !Number.isFinite(yesterday)) return null
  return today - yesterday
}

/** 变化量的涨跌语气：正 up、负 down、零或取不到不给（主文字色）。 */
export const deltaTone = (change: number | null): 'up' | 'down' | undefined =>
  change === null || change === 0 ? undefined : change > 0 ? 'up' : 'down'

/** 变化量写成带号的字：+12、−3（减号用 U+2212）、0；取不到写「—」。digits 是小数位。 */
export function deltaText(change: number | null, digits = 0): string {
  if (change === null) return '—'
  const abs = Math.abs(change).toFixed(digits)
  if (Number(abs) === 0) return (0).toFixed(digits)
  return `${change > 0 ? '+' : '−'}${abs}`
}

/** 一组涨跌幅的平均与中位（停牌、取不到的不计入）；一个都没有给 null。中位：偶数个取中间两个的平均。 */
export function changeStats(
  changes: readonly (number | null | undefined)[],
): { mean: number; median: number; count: number } | null {
  const valid = changes
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .toSorted((a, b) => a - b)
  const count = valid.length
  if (count === 0) return null
  const mean = valid.reduce((sum, v) => sum + v, 0) / count
  const mid = count >> 1
  const median = count % 2 === 1 ? valid[mid]! : (valid[mid - 1]! + valid[mid]!) / 2
  return { mean, median, count }
}
