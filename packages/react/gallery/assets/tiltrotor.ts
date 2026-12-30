// SPDX-License-Identifier: MIT
// 文档站演示素材：双翼尖倾转旋翼炮艇的俯视切片（#470），机头朝 +x，翼展沿 y；14 层，56 × 56 格。
// 程序生成：机身、座舱、机鼻炮塔、上单翼、两个翼尖发动机舱、双垂尾平尾、侧挂炮舱。旋翼桨叶不在切片里，场景按 HUB 自己画。
import type { SliceLayer } from '../../src/index'

const SIZE = 56
const C = SIZE / 2
export const TILTROTOR_LAYERS = 14
/** 发动机舱顶层与旋翼毂（局部格坐标，以外接框中心为原点）、桨叶半径（格）。 */
export const HUB = { layer: 11, x: 0, y: 22, radius: 19 } as const

export const TILTROTOR_PALETTE = {
  b: '#6b7074',
  h: '#a3a9ad',
  d: '#3b3f42',
  w: '#878d91',
  n: '#585c60',
  g: '#2e4d55',
  a: '#eebd30',
  k: '#1f2123',
} as const

/** 机身半宽随 X（机头 +）变化：圆机鼻、直段、收窄的尾梁。 */
function bodyHalfWidth(X: number) {
  if (X > 20 || X < -22) return 0
  if (X > 14) return 4 * Math.sqrt(1 - ((X - 14) / 6) ** 2)
  if (X > -8) return 4
  return 4 - (2.5 * (-8 - X)) / 14
}

function cell(X: number, Y: number, k: number): string {
  // 双垂尾（高）
  if (k >= 8 && k <= 12 && X >= -22 && X <= -18 && Math.abs(Math.abs(Y) - 9) <= 0.6) return k === 12 ? 'h' : 'b'
  // 发动机舱：翼尖圆柱，截面随层收圆，舱顶亮、前端有进气口
  const ny = Math.abs(Y) - 22
  if (k >= 4 && k <= 11 && X >= -7 && X <= 7) {
    const r = 3.2 * Math.sqrt(Math.max(0, 1 - ((k - 7.5) / 4.2) ** 2))
    if (Math.abs(ny) <= r) return k === 11 ? 'h' : X >= 6 ? 'k' : 'n'
  }
  // 上单翼与平尾
  if (k >= 7 && k <= 8 && X >= -3 && X <= 4 && Math.abs(Y) <= 22) return k === 8 ? (X <= -2 ? 'b' : 'w') : 'd'
  if (k === 7 && X >= -22 && X <= -17 && Math.abs(Y) <= 9.6) return 'w'
  // 座舱玻璃
  if (k >= 7 && k <= 9 && X >= 8 && X <= 16 && Math.abs(Y) <= 3 - Math.max(0, X - 14) * 0.8 - (k - 7) * 0.7) return 'g'
  // 侧挂炮舱
  if (k === 4 && X >= 0 && X <= 11 && Math.abs(Math.abs(Y) - 6) <= 0.6) return 'k'
  // 机鼻炮塔与炮管
  if (k <= 2 && Math.hypot(X - 17, Y) <= 2) return 'k'
  if (k === 2 && X >= 19 && X <= 25 && Math.abs(Y) <= 0.5) return 'k'
  // 机身：截面随层收圆
  const half = bodyHalfWidth(X) * Math.sqrt(Math.max(0, 1 - ((k - 4) / 3.8) ** 2))
  if (k >= 1 && k <= 7 && Math.abs(Y) <= half) {
    if (k >= 6 && X >= -6 && X <= -3) return 'a'
    if (k === 7) return 'h'
    return k <= 2 ? 'd' : 'b'
  }
  return '.'
}

function build(): SliceLayer[] {
  return Array.from({ length: TILTROTOR_LAYERS }, (_, k) =>
    Array.from({ length: SIZE }, (_, y) =>
      Array.from({ length: SIZE }, (_, x) => cell(x - C + 0.5, y - C + 0.5, k)).join(''),
    ),
  )
}

export const TILTROTOR = build()
