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

const stops = [
  'var(--k-heat-0)',
  'var(--k-heat-1)',
  'var(--k-heat-2)',
  'var(--k-heat-3)',
  'var(--k-heat-4)',
  'var(--k-heat-5)',
]

export function sequentialColor(share: number): string {
  const pos = Math.min(1, Math.max(0, share)) * (stops.length - 1)
  const i = Math.min(Math.floor(pos), stops.length - 2)
  return `color-mix(in srgb, ${stops[i + 1]} ${Number(((pos - i) * 100).toFixed(4))}%, ${stops[i]})`
}

// 线性 sRGB 下的 WCAG 相对亮度。黑白对比相等时 L = √(1.05 × 0.05) − 0.05。
// 在浏览器里用实际底色算，每个通道向上取整到 0 或 1，切换主题也无需重新渲染。
export function heatInk(fill: string): string {
  const channel = 'round(up, 0.179128785 - 0.2126 * r - 0.7152 * g - 0.0722 * b, 1)'
  return `color(from ${fill} srgb-linear ${channel} ${channel} ${channel})`
}

export const SEQUENTIAL_GRADIENT = `linear-gradient(90deg in srgb, ${stops.join(', ')})`
