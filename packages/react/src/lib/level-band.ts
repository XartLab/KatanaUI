// SPDX-License-Identifier: MIT
/**
 * Equal-width level bands over [0, max] and what is computed from them: runs of days, shares of the last N days, a historic percentile.
 * 档位的纯函数（#433）：0 到 max 等分成 count 档（情绪温度是 100 分五档，各 20 分），情绪雷达、日历着色、序列背景带、阶段占比共用这一套，跟 SentimentGauge 的档一致。
 * 历史分位照 tick-stock-panel 的 pctRank（frontend/src/custom/market-regime/Page.tsx，MIT，读于提交 f7d48054）：小于等于当前值的天数占比，四舍五入到整数，样本少于 20 不给。
 */

/** 第几档（0 起），每档宽 max / count；越界按边算，max 落在最高档；不是有限数、count 或 max 不是正数返回 null。 */
export function bandLevel(value: number | null | undefined, count = 5, max = 100): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  if (!(count >= 1) || !(max > 0)) return null
  const n = Math.floor(count)
  return Math.min(n - 1, Math.max(0, Math.floor((value / max) * n)))
}

/** 档界：count + 1 个值，从 0 到 max 等距（[0, 20, 40, 60, 80, 100]）。 */
export function levelBounds(count = 5, max = 100): number[] {
  const n = Math.max(1, Math.floor(count))
  return Array.from({ length: n + 1 }, (_, i) => (i * max) / n)
}

/** 色阶：count 档映射到五级发散色（0 冷 · 2 中 · 4 热），两端总是 0 与 4，中间按位置四舍五入；只有一档时是 2。 */
export function levelStep(level: number, count = 5): 0 | 1 | 2 | 3 | 4 {
  const n = Math.max(1, Math.floor(count))
  if (n === 1) return 2
  const at = Math.min(n - 1, Math.max(0, Math.round(level)))
  return Math.round((at * 4) / (n - 1)) as 0 | 1 | 2 | 3 | 4
}

/**
 * 五级色：冷端跌色、热端涨色（读 --k-tone-*，跟 data-updown 换红绿），中间经平色逐级混，与情绪温度的色带同一套。
 * 写成内联样式用：在元素上解析，局部换了 data-updown 的子树也对。
 */
export const LEVEL_COLOR: readonly [string, string, string, string, string] = [
  'var(--k-tone-down-foreground)',
  'color-mix(in srgb, var(--k-tone-down-foreground) 55%, var(--k-tone-flat-foreground))',
  'var(--k-tone-flat-foreground)',
  'color-mix(in srgb, var(--k-tone-up-foreground) 55%, var(--k-tone-flat-foreground))',
  'var(--k-tone-up-foreground)',
]

/** 第 level 档（共 count 档）的颜色。 */
export const levelColor = (level: number, count = 5): string => LEVEL_COLOR[levelStep(level, count)]

/** 一段连续同档的日子：[from, to) 是下标。 */
export type LevelRun = { from: number; to: number; level: number }

/** 逐日档位并成连续段；null（那天没算出来）断开，不进任何段。 */
export function levelRuns(levels: readonly (number | null)[]): LevelRun[] {
  const out: LevelRun[] = []
  levels.forEach((level, index) => {
    if (level === null) return
    const last = out.at(-1)
    if (last && last.level === level && last.to === index) last.to = index + 1
    else out.push({ from: index, to: index + 1, level })
  })
  return out
}

/** 各档的天数与占比：percents 是整数百分数，用最大余数法分，有数的天数大于 0 时合计正好 100。 */
export type LevelShares = { counts: number[]; known: number; percents: number[] }

/** 最后 lastN 天（不给就全部）里各档的天数与占比；null 不计入，越界的档位不计。 */
export function levelShares(levels: readonly (number | null)[], count = 5, lastN?: number): LevelShares {
  const n = Math.max(1, Math.floor(count))
  const take = lastN === undefined ? levels : levels.slice(Math.max(0, levels.length - Math.max(0, Math.floor(lastN))))
  const counts = Array.from({ length: n }, () => 0)
  for (const level of take)
    if (level !== null && Number.isInteger(level) && level >= 0 && level < n) counts[level]! += 1
  const known = counts.reduce((sum, c) => sum + c, 0)
  if (known === 0) return { counts, known, percents: counts.map(() => 0) }
  const raw = counts.map((c) => (c * 100) / known)
  const percents = raw.map(Math.floor)
  let left = 100 - percents.reduce((sum, p) => sum + p, 0)
  const order = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).toSorted((a, b) => b.rest - a.rest || a.i - b.i)
  for (const { i } of order) {
    if (left <= 0) break
    percents[i]! += 1
    left -= 1
  }
  return { counts, known, percents }
}

/** 样本不到这么多天不给分位（tick-stock-panel 同一条）。 */
export const PERCENTILE_MIN_SAMPLES = 20

/**
 * 当前值在窗口里的历史分位（0 到 100 的整数）：窗口是 history 加上当前值，分位 = 小于等于当前值的天数占比。
 * history 里的 null 与非有限数不算样本；当前值取不到或样本不够 minSamples 返回 null。
 */
export function historicPercentile(
  history: readonly (number | null | undefined)[],
  value: number | null | undefined,
  minSamples = PERCENTILE_MIN_SAMPLES,
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  const samples = history.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  samples.push(value)
  if (samples.length < minSamples) return null
  const below = samples.filter((v) => v <= value).length
  return Math.round((100 * below) / samples.length)
}
