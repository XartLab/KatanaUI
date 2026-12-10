// SPDX-License-Identifier: MIT
// SlashWipe 的几何：`//` 斜条（x + y = c，屏幕 y 向下，正好是 45° 的 /）把矩形切成 count 条等宽的带，每条带按错峰的进度填满（in）或让开（out）。
// 覆盖面积有闭式解，组件与单测用同一套数。

export type SlashDirection = 'right' | 'left'
export type SlashPhase = 'in' | 'out'
export type SlashBand = { c0: number; c1: number }

/** 相邻两条带起步的错开量，占单条带时长的比例：0 是齐步，1 是一条走完下一条才起。 */
export const SLASH_LAG = 0.35

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** 第 i 条带（共 count 条）在总进度 progress 时的局部进度。progress 0 全为 0，1 全为 1，对 progress 单调不减。 */
export function bandProgress(progress: number, index: number, count: number, lag = SLASH_LAG): number {
  const span = 1 + (count - 1) * lag
  return clamp01(clamp01(progress) * span - index * lag)
}

/**
 * 某一刻盖住的部分：每条带一段 [c0, c1]（c = x + y）。
 * in：带从前沿往后长满；out：带从后沿让开，继续朝同一方向走。direction left 时整套镜像（从右下往左上）。
 */
export function slashBands(
  progress: number,
  phase: SlashPhase,
  count: number,
  w: number,
  h: number,
  direction: SlashDirection = 'right',
  lag = SLASH_LAG,
): SlashBand[] {
  const total = w + h
  const width = total / count
  const bands: SlashBand[] = []
  for (let i = 0; i < count; i += 1) {
    const f = bandProgress(progress, i, count, lag)
    const start = i * width
    let a = phase === 'in' ? start : start + f * width
    let b = phase === 'in' ? start + f * width : start + width
    if (b - a <= 0) continue
    if (direction === 'left') [a, b] = [total - b, total - a]
    bands.push({ c0: a, c1: b })
  }
  return bands
}

const tri = (t: number) => (t > 0 ? (t * t) / 2 : 0)
/** {x + y ≤ c} 与 [0, w] × [0, h] 的交的面积。 */
export const areaBelow = (c: number, w: number, h: number) => tri(c) - tri(c - w) - tri(c - h) + tri(c - w - h)

/** 盖住的面积占矩形的比例。 */
export function slashCoverage(bands: readonly SlashBand[], w: number, h: number): number {
  let sum = 0
  for (const { c0, c1 } of bands) sum += areaBelow(c1, w, h) - areaBelow(c0, w, h)
  return sum / (w * h)
}

/** 一条带的平行四边形（顶边在 y = 0、底边在 y = h，两条斜边都沿 (−1, 1)，即 45°）。 */
export function bandPolygon({ c0, c1 }: SlashBand, h: number): [number, number][] {
  return [
    [c0, 0],
    [c1, 0],
    [c1 - h, h],
    [c0 - h, h],
  ]
}
