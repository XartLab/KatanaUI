// SPDX-License-Identifier: MIT
// BookCard 的铰链：封面绕书脊转 θ（0 合上 → maxAngle 翻开）。阴影都由 θ 的闭式算出，组件与单测同一套数。
// 书脊阴影 ∝ (1 − cos θ)/2：翻得越开，书脊那道折痕越深（0 → 1，θ ≤ 180° 时单调增）。
// 封面投在内页上的影 ∝ (1 + cos θ)/2：封面越贴近内页影越重（1 → 0，单调减）。
// 封面朝光（正面法线与视线夹角 θ）的亮度按 Lambert：|cos θ|，过 90° 后看到的是封面背面。

export type HingePose = {
  /** 实际转角（度），已夹在 [0, maxAngle]。 */
  angle: number
  /** 书脊折痕阴影 0–1。 */
  spine: number
  /** 封面投在内页的影 0–1。 */
  cast: number
  /** 封面（看得到的那一面）的暗度 0–1：1 − |cos θ|。 */
  shade: number
  /** 封面在屏幕上的投影宽度占原宽的比例：|cos θ|（正交近似）。 */
  projected: number
  /** 看到的是封面背面（θ > 90°）。 */
  back: boolean
}

export const BOOK_MAX_ANGLE = 160
const RAD = Math.PI / 180

export function hingePose(angle: number, maxAngle = BOOK_MAX_ANGLE): HingePose {
  const limit = Math.min(180, Math.max(0, maxAngle))
  const a = Math.min(limit, Math.max(0, angle))
  const c = Math.cos(a * RAD)
  return {
    angle: a,
    spine: (1 - c) / 2,
    cast: (1 + c) / 2,
    shade: 1 - Math.abs(c),
    projected: Math.abs(c),
    back: a > 90,
  }
}

/** 翻过 90° 后封面伸出盒外 |cos θ| 个宽度；整本平移它的一半（占宽度的比例），让摊开的书仍居中。90° 处为 0，连续、单调不减。 */
export function spreadShift(angle: number, maxAngle = BOOK_MAX_ANGLE): number {
  const { angle: a } = hingePose(angle, maxAngle)
  return a > 90 ? -Math.cos(a * RAD) / 2 : 0
}
