// SPDX-License-Identifier: MIT
// 雷达图的几何（RadarChart 用，纯函数）。第 i 根轴从正上方起顺时针排；值按 [0, max] 映射到半径，越界按边算。
// 缺数的轴（null、非有限数）不画点，多边形在它两边断开：不把缺数当 0 拉回圆心，也不跳过它直接连两边（那样会画出一个不存在的形状）。
// 画法参照 tick-stock-panel 的 EmotionRadar（frontend/src/components/dashboard/widgets.tsx，MIT，2026-12-05 读：轴从正上方起、多边形网格、
// 中心写总分），只取画法，没有抄代码；断开、对照多边形、窄格降级是我们加的。

/** 一根轴：读数 value 落在 [0, max]；null 是缺数。 */
export type RadarAxis = { key: string; label: string; value: number | null }

export type RadarPoint = { x: number; y: number }

/** 第 i 根轴（共 n 根）的角度：正上方是 −π/2，顺时针。 */
export const radarAngle = (index: number, count: number): number => -Math.PI / 2 + (index * 2 * Math.PI) / count

/** 有限数才算有值。 */
export const radarHasValue = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** 值 → [0, 1] 的半径比例；越界按边算。 */
export const radarRatio = (value: number, max: number): number => (max > 0 ? Math.min(1, Math.max(0, value / max)) : 0)

/** 第 i 根轴上、半径比例 ratio 处的点。 */
export function radarPoint(index: number, count: number, ratio: number, cx: number, cy: number, r: number): RadarPoint {
  const angle = radarAngle(index, count)
  return { x: cx + Math.cos(angle) * r * ratio, y: cy + Math.sin(angle) * r * ratio }
}

/** 一圈刻度环（多边形）的顶点：每根轴上半径比例 ratio 的点。 */
export function ringPoints(count: number, ratio: number, cx: number, cy: number, r: number): RadarPoint[] {
  return Array.from({ length: count }, (_, i) => radarPoint(i, count, ratio, cx, cy, r))
}

/**
 * 一组读数连成的线：全部有值时是一个闭合多边形（closed）；有缺数时按环形顺序切成几段连续有值的轴，各自是一条折线，
 * 只有一根轴的段是一个孤点（画点不画线）。每段的 indexes 是轴号，points 与之一一对应。
 */
export type RadarShape = { closed: boolean; runs: { indexes: number[]; points: RadarPoint[] }[] }

export function radarShape(
  values: readonly (number | null | undefined)[],
  max: number,
  cx: number,
  cy: number,
  r: number,
): RadarShape {
  const n = values.length
  const point = (i: number) => radarPoint(i, n, radarRatio(values[i] as number, max), cx, cy, r)
  const present = values.map(radarHasValue)
  if (n > 0 && present.every(Boolean)) {
    const indexes = values.map((_, i) => i)
    return { closed: true, runs: [{ indexes, points: indexes.map(point) }] }
  }
  // 从一根缺数的轴后面起走一圈，这样跨过末尾接回开头的那段不会被切成两半。
  const start = present.indexOf(false)
  const runs: RadarShape['runs'] = []
  let current: number[] = []
  for (let step = 1; step <= n; step++) {
    const i = (start + step) % n
    if (present[i]) current.push(i)
    else if (current.length) {
      runs.push({ indexes: current, points: current.map(point) })
      current = []
    }
  }
  if (current.length) runs.push({ indexes: current, points: current.map(point) })
  return { closed: false, runs }
}

/** 轴名的对齐：在右半边从左往右写，左半边从右往左写，上下两头居中。界线 0.3 是 cos 72°：五轴、六轴的上下顶点都落在居中那档。 */
export function radarLabelAnchor(index: number, count: number): 'start' | 'middle' | 'end' {
  const cos = Math.cos(radarAngle(index, count))
  return cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
}

/** 点串写成 SVG 的 points 属性。 */
export const toPoints = (points: readonly RadarPoint[]): string =>
  points.map((p) => `${round(p.x)},${round(p.y)}`).join(' ')

const round = (value: number) => Math.round(value * 100) / 100
