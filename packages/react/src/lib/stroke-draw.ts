// SPDX-License-Identifier: MIT
// IconMotionCard 的描边绘入：每条几何的 dasharray = 它的路径长度，dashoffset 从长度降到 0；
// 第 i 条晚起步（错峰占总时长的 lag 比例）。长度在浏览器里用 getTotalLength()，这里给常见图元的闭式解对账。

export type StrokeShape =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'polyline'; points: readonly (readonly [number, number])[]; closed?: boolean }
  | { kind: 'circle'; r: number }
  | { kind: 'rect'; width: number; height: number }

/** 相邻两条起步错开的比例（占单条时长）。 */
export const DRAW_LAG = 0.25

export function shapeLength(shape: StrokeShape): number {
  switch (shape.kind) {
    case 'line':
      return Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1)
    case 'polyline': {
      const pts = shape.closed ? [...shape.points, shape.points[0]!] : shape.points
      let sum = 0
      for (let i = 1; i < pts.length; i += 1)
        sum += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1])
      return sum
    }
    case 'circle':
      return 2 * Math.PI * shape.r
    case 'rect':
      return 2 * (shape.width + shape.height)
  }
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** 第 i 条（共 count 条）在总进度 progress 时的局部进度：0 全为 0，1 全为 1，单调不减。 */
export function drawProgress(progress: number, index: number, count: number, lag = DRAW_LAG): number {
  const span = 1 + Math.max(count - 1, 0) * lag
  return clamp01(clamp01(progress) * span - index * lag)
}

/** 每条的 dasharray 与 dashoffset：array = 长度，offset = 长度 × (1 − 局部进度)。 */
export function strokeDash(lengths: readonly number[], progress: number, lag = DRAW_LAG) {
  return lengths.map((length, i) => ({
    array: length,
    offset: length * (1 - drawProgress(progress, i, lengths.length, lag)),
  }))
}

/** 总时长是单条时长的几倍（错峰拉长的部分）。 */
export const drawSpan = (count: number, lag = DRAW_LAG) => 1 + Math.max(count - 1, 0) * lag
