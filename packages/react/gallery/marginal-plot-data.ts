// SPDX-License-Identifier: MIT
// MarginalPlot 文档页与截图用的中性数据：几个高斯峰叠加（对称的与拉长的），加最坏情况（#460 M2）。没有随机数，同参数同输出。
import type { MarginalData } from '../src/index.ts'

export type Peak = { x: number; y: number; sx: number; sy: number; a: number }

/** cols × rows 的格，x、y 刻度各是 0..1 的等分点；每格是几个高斯峰的和。 */
export function peaks(cols: number, rows: number, list: readonly Peak[]): MarginalData {
  const x = Array.from({ length: cols }, (_, i) => (cols === 1 ? 0.5 : i / (cols - 1)))
  const y = Array.from({ length: rows }, (_, j) => (rows === 1 ? 0.5 : j / (rows - 1)))
  const z = y.map((yy) =>
    x.map((xx) =>
      list.reduce(
        (s, p) => s + p.a * Math.exp(-((xx - p.x) ** 2 / (2 * p.sx ** 2) + (yy - p.y) ** 2 / (2 * p.sy ** 2))),
        0,
      ),
    ),
  )
  return { z, x, y }
}

/** 一个对称峰、一个拉长的峰、一个小的对称峰。 */
export const PEAKS: readonly Peak[] = [
  { x: 0.3, y: 0.35, sx: 0.08, sy: 0.08, a: 10 },
  { x: 0.68, y: 0.62, sx: 0.16, sy: 0.05, a: 7 },
  { x: 0.78, y: 0.2, sx: 0.05, sy: 0.05, a: 4 },
]

export const DEMO = peaks(64, 48, PEAKS)
export const LARGE = peaks(500, 500, PEAKS)

const withHoles = (data: MarginalData): MarginalData => ({
  ...data,
  z: data.z.map((row, j) =>
    row.map((v, i) =>
      i === 5 || (j >= 6 && j < 10 && i >= 14 && i < 22) || (i * 7 + j * 3) % 23 === 0 ? Number.NaN : v,
    ),
  ),
})

const fill = (cols: number, rows: number, v: number): MarginalData => ({
  z: Array.from({ length: rows }, () => Array.from({ length: cols }, () => v)),
})

/** 最坏情况：缺值、全零、全相同、单行、单列、1 × 1000、负值。 */
export const WORST: readonly { key: string; name: string; data: MarginalData }[] = [
  { key: 'missing', name: '缺值：整列、整块与散点', data: withHoles(peaks(32, 24, PEAKS)) },
  { key: 'zero', name: '全零', data: fill(24, 16, 0) },
  { key: 'flat', name: '全相同（等高线退化，退回格子）', data: fill(24, 16, 3.2) },
  { key: 'row', name: '单行 1 × 24', data: peaks(24, 1, PEAKS) },
  { key: 'col', name: '单列 24 × 1', data: peaks(1, 24, PEAKS) },
  { key: 'wide', name: '极端不对称 1 × 1000', data: peaks(1000, 1, PEAKS) },
  {
    key: 'negative',
    name: '负值',
    data: peaks(32, 24, [
      { x: 0.3, y: 0.4, sx: 0.1, sy: 0.1, a: -6 },
      { x: 0.7, y: 0.6, sx: 0.12, sy: 0.06, a: 4 },
    ]),
  },
]
