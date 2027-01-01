// SPDX-License-Identifier: MIT
// 研究类热力件（周期收益表、参数曲面）共用的涨跌发散色：两端是主题的发散色 token，零附近落在中性灰，不用彩虹色阶。
// 涨跌色不直接上面，用中档 --div-pos-200 / --div-neg-200 与中点灰 --div-mid 混合（和日历热力图同一套端点）。

/** 值在 [-limit, limit] 里的位置，夹到 -1..1；limit 不是正数或值不是有限数时是 0。 */
export function divergingShare(value: number, limit: number): number {
  if (!Number.isFinite(value) || !(limit > 0)) return 0
  return Math.min(1, Math.max(-1, value / limit))
}

/** 零附近的死区（占 limit 的比例）：落在里面的格子一律是中性灰，免得 0.01% 的差别被染成涨或跌。 */
export const NEUTRAL_SHARE = 0.06

// 高档减缓加深，避免正值端点压低文字对比度。
export const DIVERGING_MAX = 0.65

/** 位置换成 CSS 颜色：死区内是中点灰，其余按距离把端点色混进中点灰（最多 DIVERGING_MAX）。 */
export function divergingColor(share: number): string {
  const size = Math.abs(share)
  if (size < NEUTRAL_SHARE) return 'var(--div-mid)'
  const end = share > 0 ? 'var(--div-pos-200)' : 'var(--div-neg-200)'
  const weight = Math.min(size * 0.7, DIVERGING_MAX - (1 - size) * 0.6)
  return `color-mix(in srgb, ${end} ${Math.round(weight * 100)}%, var(--div-mid))`
}

export const DIVERGING_GRADIENT = `linear-gradient(90deg, ${divergingColor(-1)}, ${divergingColor(-0.5)}, var(--div-mid), ${divergingColor(0.5)}, ${divergingColor(1)})`

export const SEQUENTIAL_DARK_INK = 0.6

export function sequentialColor(share: number): string {
  const size = Math.min(1, Math.max(0, share))
  if (size === 0) return 'var(--k-heat-0)'
  if (size < SEQUENTIAL_DARK_INK) {
    return `color-mix(in srgb, var(--k-heat-3) ${Math.round((size / SEQUENTIAL_DARK_INK) * 100)}%, var(--k-heat-1))`
  }
  return `color-mix(in srgb, var(--k-heat-5) ${Math.round(((size - SEQUENTIAL_DARK_INK) / (1 - SEQUENTIAL_DARK_INK)) * 100)}%, var(--k-heat-4))`
}

export function sequentialInk(share: number): string {
  return share >= SEQUENTIAL_DARK_INK ? 'var(--k-heat-fg-high)' : 'var(--k-heat-fg-low)'
}

export const SEQUENTIAL_GRADIENT = `linear-gradient(90deg, var(--k-heat-0), var(--k-heat-1) 1%, var(--k-heat-3) ${SEQUENTIAL_DARK_INK * 100}%, var(--k-heat-4) ${SEQUENTIAL_DARK_INK * 100}%, var(--k-heat-5))`
