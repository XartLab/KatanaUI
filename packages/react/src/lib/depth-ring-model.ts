// SPDX-License-Identifier: MIT
// DepthRing 的数学：N 张卡绕 y 轴等角分布（第 i 张在 2π·(i − pos)/N），pos 是以「张」为单位的连续转位。
// 深度 depth = (R − z)/(2R) ∈ [0, 1]：正前方 0、正后方 1；模糊与暗度都 ∝ depth（即 ∝ 离前景平面的 |Δz|）。

export type RingPose = { angle: number; x: number; z: number; depth: number }

const TAU = Math.PI * 2

/** 环半径：相邻两张卡（宽 cardWidth、间隔 gap）的中心弦长等于 cardWidth + gap。N < 3 时取一张卡宽。 */
export function ringRadius(count: number, cardWidth: number, gap: number): number {
  if (count < 3) return cardWidth
  return (cardWidth + gap) / 2 / Math.sin(Math.PI / count)
}

/** 第 i 张在转位 pos 时的位姿：x 横向、z 朝观者为正（正前方 z = R）。 */
export function cardPose(index: number, count: number, pos: number, radius: number): RingPose {
  const angle = (TAU * (index - pos)) / count
  const z = radius * Math.cos(angle)
  return { angle, x: radius * Math.sin(angle), z, depth: radius > 0 ? (radius - z) / (2 * radius) : 0 }
}

/** 景深模糊（px）：∝ depth。 */
export const depthBlur = (depth: number, maxBlur: number) => maxBlur * Math.min(1, Math.max(0, depth))
/** 暗度（0–1，叠在卡上的遮罩不透明度）：∝ depth。 */
export const depthDim = (depth: number, maxDim: number) => maxDim * Math.min(1, Math.max(0, depth))

/** 取模到 [0, n)。 */
export const wrapIndex = (value: number, count: number) => ((Math.round(value) % count) + count) % count

/** 最近的一张：转位四舍五入后取模。 */
export const nearestIndex = (pos: number, count: number) => wrapIndex(pos, count)

/** 吸附目标（不取模的连续转位，转得连贯）：离 pos 最近的整数。 */
export const snapPosition = (pos: number) => Math.round(pos)

/** 从 pos 转到第 index 张的最短路线终点（不取模）：差值折到 (−N/2, N/2]。 */
export function positionFor(index: number, pos: number, count: number): number {
  let delta = (index - pos) % count
  if (delta > count / 2) delta -= count
  if (delta <= -count / 2) delta += count
  return pos + delta
}
