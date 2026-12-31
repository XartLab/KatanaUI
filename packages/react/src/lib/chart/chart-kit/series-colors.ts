// SPDX-License-Identifier: MIT
// 图表配色的分配（dataviz.md §2，纯函数）：类别用 series-1..7 固定顺序、第 8 个起折进「其他」、筛选后不重新上色；大小用 --k-heat-*（中性灰浓度，#50 后不用 seq 橙）；正负用 div。
// 颜色只在这里写成 token 名，件里不用模板字符串拼：主题检查要求 token 以字面量出现。

const SERIES = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
  'var(--series-7)',
] as const

const SERIES_OTHER = 'var(--series-other)'
export const seriesColor = (index: number): string => SERIES[index] ?? SERIES_OTHER
/** 有名字的序列最多这么多条；再多的折进「其他」（dataviz §2、EquityCurve 卡：超过 7 条折进「其他」或拆小多图）。 */

/**
 * 给一列序列的键分配颜色：按它们在**完整列表**里的次序取 series-1..7，第 8 个起一律 series-other。
 * 传完整列表而不是筛选后的列表：筛选后幸存的序列不重新上色。
 */
export function assignSeries(keys: readonly string[]): Record<string, string> {
  return Object.fromEntries(keys.map((key, index) => [key, seriesColor(index)]))
}

/**
 * 跟涨跌色放在一起时的分类色顺序（KatanaUI #484，KATANAview #2857 审阅）：红涨绿跌、绿涨红跌两种设置下都不会被读成涨跌。
 * 量法：OKLab 距离，跟三套主题（Graphite、Console、Paper）里的涨跌色（signal-red / signal-green）比，取最近的那个。
 * series-1 橙红（离红 0.07–0.10）、series-7 玫红（0.06–0.09）、series-3 绿（离绿 0.04–0.13）不用；
 * 留下的按「离涨跌色最近距离」与「前后两色彼此分得开」排：蓝 series-2（≥ 0.19）、黄 series-5（≥ 0.147）、紫 series-4（≥ 0.21）、
 * 浅灰 --k-content-body-foreground（≥ 0.18）；青 series-6 排第 5：Console、Paper 里离绿 ≥ 0.18，但 Graphite 离铬绿 #5fae8c 只有 0.092
 * （色相差 50°，跟 series-3 的 0.083 差不多），不到五类别用它。第 6 个起一律 series-other（深灰，≥ 0.18），当「其他」。
 * 平盘灰 --k-tone-flat-foreground 不在里面：那是「平」的意思。数值与理由也写在文档站「基础 → 颜色」页。
 */
export const TONE_SAFE_SERIES = [
  'var(--series-2)',
  'var(--series-5)',
  'var(--series-4)',
  'var(--k-content-body-foreground)',
  'var(--series-6)',
] as const

/** 跟 assignSeries 一样按完整列表的次序分色，但只用 TONE_SAFE_SERIES：第 6 个起折进 series-other。 */
export function assignToneSafeSeries(keys: readonly string[]): Record<string, string> {
  return Object.fromEntries(keys.map((key, index) => [key, TONE_SAFE_SERIES[index] ?? SERIES_OTHER]))
}

const SEQ = ['var(--k-heat-1)', 'var(--k-heat-2)', 'var(--k-heat-3)', 'var(--k-heat-4)', 'var(--k-heat-5)'] as const

/** 大小的顺序档（暗到亮，中性灰浓度）：level 0..4 对应 --k-heat-1..5，越界取两端。品牌橙的 seq-* 不给数据用（#50）。 */
export const seqColor = (level: number): string => SEQ[Math.max(0, Math.min(SEQ.length - 1, Math.round(level)))]!

/** 一列数的第 q 分位（0..1，线性插值）；忽略非有限数，没有数返回 0。 */
export function quantile(values: readonly number[], q: number): number {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (sorted.length === 0) return 0
  const at = Math.max(0, Math.min(1, q)) * (sorted.length - 1)
  const lo = Math.floor(at)
  const hi = Math.ceil(at)
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (at - lo)
}

/** 「超 80 分位」的分位：dataviz 与 Calendar 卡写的是 80 分位，用 |值| 算。 */
const DIV_HOT_QUANTILE = 0.8

/** 一组值里 |值| 的 80 分位：超过它的值才用 -200 档，其余用 -100 档（全饱和不出现）。 */
export const divHotThreshold = (values: readonly number[]): number =>
  quantile(
    values.map((v) => Math.abs(v)),
    DIV_HOT_QUANTILE,
  )

/** 正负的发散色：0 取中点灰；正负各两档，-200 只给 hot（超 80 分位）的格。面积与格子用它，不用涨跌色。 */
export function divColor(value: number, hot = false): string {
  if (!(value !== 0) || !Number.isFinite(value)) return 'var(--div-mid)'
  if (value > 0) return hot ? 'var(--div-pos-200)' : 'var(--div-pos-100)'
  return hot ? 'var(--div-neg-200)' : 'var(--div-neg-100)'
}
