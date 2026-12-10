// SPDX-License-Identifier: MIT
// DotReveal 的数：等待时点阵的相位波（从中心往外的环形波），出图时按亮度阈值逐点显影。
// 阈值 θ(p) 随进度单调下降、终点低于 0；每格的「显影键」默认是暗度 1 − 亮度（从暗到亮：暗部先显、高光最后），
// order=bright-first 时是亮度本身。p = 1 时全部显影。

/** 等待波：每秒几圈、一个波长占几格。 */
export const WAVE_HZ = 0.8
export const WAVE_CELLS = 9
/** 等待时点的亮度范围（不透明度）。 */
export const WAIT_MIN = 0.06
export const WAIT_MAX = 0.4
/** 阈值越过亮度后，那一点从暗到亮用的亮度区间（软边）。 */
export const REVEAL_SOFT = 0.12

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** 等待时第 (ix, iy) 格在 t 秒的不透明度：以 (cx, cy) 为心向外传的余弦波，周期 1 / WAVE_HZ。 */
export function waitLevel(ix: number, iy: number, cx: number, cy: number, t: number): number {
  const r = Math.hypot(ix - cx, iy - cy)
  const wave = 0.5 + 0.5 * Math.cos(2 * Math.PI * (WAVE_HZ * t - r / WAVE_CELLS))
  return WAIT_MIN + (WAIT_MAX - WAIT_MIN) * wave
}

/** 显影阈值：p 0 时高于最亮（1 + 软边），p 1 时低于最暗（−软边）。单调下降。 */
export function revealThreshold(progress: number): number {
  const p = clamp01(progress)
  return (1 + REVEAL_SOFT) * (1 - p) - REVEAL_SOFT * p
}

/** 显影键为 key 的点在阈值 θ 下的显影程度 0–1：key 刚越过 θ 时 0，越过 REVEAL_SOFT 后 1。 */
export const revealAmount = (key: number, threshold: number) => clamp01((key - threshold) / REVEAL_SOFT)

/** sRGB 0–255 → 感知亮度 0–1（Rec. 709 权重作用在 gamma 编码值上，即 luma Y'）：显影的先后跟眼睛看到的明暗一致。 */
export const luminance = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

export type RevealOrder = 'dark-first' | 'bright-first'
/** 显影键：越大越先显。 */
export const revealKey = (lum: number, order: RevealOrder = 'dark-first') => (order === 'dark-first' ? 1 - lum : lum)

/** 有几格已经完全显影。 */
export const revealedCount = (lums: ArrayLike<number>, progress: number, order: RevealOrder = 'dark-first') => {
  const th = revealThreshold(progress)
  let n = 0
  for (let i = 0; i < lums.length; i += 1) if (revealAmount(revealKey(lums[i]!, order), th) >= 1) n += 1
  return n
}
