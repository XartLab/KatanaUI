// SPDX-License-Identifier: MIT
// FluidGradient 的场：种子梯度噪声（lib/contour-math 的 fbm）做两层域扭曲（Inigo Quilez「domain warping」的写法：f(p + k·q(p + k·r(p)))），
// 时间只平移采样坐标，所以同 (seed, t) 永远同一帧、t 连续则画面连续。值映到 2–4 个调色点的分段线性插值，输出永远是调色点的凸组合。
import { fbm } from './contour-math.ts'

export type Rgb = [number, number, number]

export type FluidOptions = {
  seed: number
  /** 扭曲强度：0 是没扭曲的 fbm，越大越像流体卷起来。 */
  warp: number
  /** 一个特征尺寸里有几个噪声周期（越大越碎）。 */
  frequency: number
}

const OCTAVES = 2
const ROUGHNESS = 0.45
/** fbm 的值多在 ±0.3：经 tanh(CONTRAST·v) 压到 (−1, 1) 再平移到 (0, 1)，调色板两端都用得上，又不会有截断的平台。 */
const CONTRAST = 2.4

/** (x, y) 是以短边为 1 的坐标，t 是秒数×速度。返回 [0, 1]。 */
export function fluidValue(x: number, y: number, t: number, { seed, warp, frequency }: FluidOptions): number {
  const px = x * frequency
  const py = y * frequency
  const qx = fbm(px + 0.3 * t, py, seed, OCTAVES, ROUGHNESS)
  const qy = fbm(px + 5.2, py + 1.3 - 0.2 * t, seed + 1, OCTAVES, ROUGHNESS)
  const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2 + 0.15 * t, seed + 2, OCTAVES, ROUGHNESS)
  const ry = fbm(px + warp * qx + 8.3 - 0.12 * t, py + warp * qy + 2.8, seed + 3, OCTAVES, ROUGHNESS)
  const v = fbm(px + warp * rx, py + warp * ry, seed + 4, OCTAVES, ROUGHNESS)
  return 0.5 + 0.5 * Math.tanh(v * CONTRAST)
}

/** 分段线性：v 在 [0, 1] 上均分到 n − 1 段，段内用 smoothstep 过渡（段端连续、一阶导为 0，看不出接缝）。 */
export function paletteAt(v: number, palette: readonly Rgb[]): Rgb {
  if (palette.length === 0) return [0, 0, 0]
  if (palette.length === 1) return [...palette[0]!]
  const span = palette.length - 1
  const s = Math.min(1, Math.max(0, v)) * span
  const i = Math.min(span - 1, Math.floor(s))
  const f = s - i
  const k = f * f * (3 - 2 * f)
  const a = palette[i]!
  const b = palette[i + 1]!
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

/** 画一帧到 RGBA 缓冲（columns × rows 个采样点，短边为 1 的坐标）。 */
export function fluidFrame(
  columns: number,
  rows: number,
  t: number,
  options: FluidOptions,
  palette: readonly Rgb[],
  out = new Uint8ClampedArray(columns * rows * 4),
): Uint8ClampedArray {
  const short = Math.max(1, Math.min(columns, rows))
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < columns; i += 1) {
      const [r, g, b] = paletteAt(fluidValue(i / short, j / short, t, options), palette)
      const o = (j * columns + i) * 4
      out[o] = r
      out[o + 1] = g
      out[o + 2] = b
      out[o + 3] = 255
    }
  return out
}
