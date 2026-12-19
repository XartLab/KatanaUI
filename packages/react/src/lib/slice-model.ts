// SPDX-License-Identifier: MIT
// 切片叠层（sprite stacking，#470）：一组俯视的像素切片，从下往上每层上移一点，旋转后看起来有体积；拆层时层间距拉开。

/** 一层：字符行，`.` 和空格透明，其余字符是调色板的键。 */
export type SliceLayer = readonly string[]

export interface SlicePose {
  /** 朝向（弧度，0 朝右）。 */
  angle: number
  /** 每个像素多少 CSS px。 */
  scale: number
  /** 合拢时相邻两层在屏幕上的间距（px）。默认等于 scale。 */
  spacing?: number
  /** 拆层 0..1。 */
  explode?: number
  /** 拆满时每层额外拉开的距离（px）。默认 4 × scale。 */
  explodeGap?: number
  /** 整体抬高（px），影子不跟着抬。 */
  lift?: number
  /** 拆层时不动的那一层（其余层以它为中心上下拉开）。默认 0：只往上拉。 */
  explodePivot?: number
}

export const transparentCell = (ch: string | undefined) => ch === undefined || ch === '.' || ch === ' '

/** 第 i 层（0 在最下）相对落点的屏幕位移（只在 y 上，向上为负）。 */
export function sliceLayerOffset(i: number, pose: SlicePose) {
  const spacing = pose.spacing ?? pose.scale
  const gap = (pose.explodeGap ?? 4 * pose.scale) * (pose.explode ?? 0)
  return -(i * spacing + (i - (pose.explodePivot ?? 0)) * gap + (pose.lift ?? 0))
}

/** 一层要画几份把层间缝填实：合拢时按间距取整，拆满时只画一份，好看清每一片。 */
export function fillCopies(pose: SlicePose) {
  const spacing = pose.spacing ?? pose.scale
  return Math.max(1, Math.round(spacing * (1 - (pose.explode ?? 0))))
}

/** 每层的明暗：最下层 0.62，最上层 1。 */
export function layerShade(i: number, count: number) {
  return count <= 1 ? 1 : 0.62 + (0.38 * i) / (count - 1)
}

/** 所有层的外接尺寸（像素格）。 */
export function sliceSize(layers: readonly SliceLayer[]) {
  let width = 0
  let height = 0
  for (const layer of layers) {
    height = Math.max(height, layer.length)
    for (const row of layer) width = Math.max(width, row.length)
  }
  return { width, height }
}

/** 局部像素格坐标（以外接框中心为原点）在落点 at 处、按姿态转到屏幕上第 i 层的位置。 */
export function sliceToScreen(
  local: readonly [number, number],
  i: number,
  pose: SlicePose,
  at: readonly [number, number],
) {
  const cos = Math.cos(pose.angle)
  const sin = Math.sin(pose.angle)
  const x = local[0] * pose.scale
  const y = local[1] * pose.scale
  return [at[0] + x * cos - y * sin, at[1] + x * sin + y * cos + sliceLayerOffset(i, pose)] as const
}
