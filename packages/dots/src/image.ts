// SPDX-License-Identifier: MIT
// 图片转点阵：把图（logo、头像、桌宠）缩到 cols×rows 取亮度或不透明度，可选抖动成 0/1，喂给 matrix 图案。
// 抖动用的是公开的标准算法：Bayer 4×4 有序抖动、Floyd–Steinberg 误差扩散（1976）；实现为本仓库原创。

export type ImageToGridOptions = {
  /** 取亮度（luma，默认）还是不透明度（alpha：透明底的 logo 用它）。 */
  channel?: 'luma' | 'alpha'
  /** 反相：深色的地方亮（白底黑字的图）。 */
  invert?: boolean
  /** none：保留 0 到 1 的灰度；bayer：有序抖动；floyd：误差扩散；threshold：按阈值二值。 */
  dither?: 'none' | 'bayer' | 'floyd' | 'threshold'
  /** threshold 用的阈值，默认 0.5。 */
  threshold?: number
}

/** 像素（RGBA，0 到 255）→ 0 到 1 的灰度格子。 */
export function pixelsToGray(
  data: ArrayLike<number>,
  width: number,
  height: number,
  { channel = 'luma', invert = false }: ImageToGridOptions = {},
): number[][] {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      const i = (y * width + x) * 4
      const alpha = data[i + 3] / 255
      // Rec. 709 亮度，乘上不透明度（透明处当暗）。
      const value =
        channel === 'alpha' ? alpha : ((0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255) * alpha
      return invert ? (channel === 'alpha' ? 1 - value : alpha * (1 - value / Math.max(alpha, 1e-9))) : value
    }),
  )
}

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const

/** 灰度格子抖动成 0/1（或原样返回）。 */
export function ditherGrid(
  gray: readonly (readonly number[])[],
  mode: ImageToGridOptions['dither'] = 'none',
  threshold = 0.5,
): number[][] {
  if (mode === 'none') return gray.map((row) => [...row])
  if (mode === 'threshold') return gray.map((row) => row.map((v) => (v >= threshold ? 1 : 0)))
  if (mode === 'bayer') return gray.map((row, y) => row.map((v, x) => (v > (BAYER4[y % 4][x % 4] + 0.5) / 16 ? 1 : 0)))
  const work = gray.map((row) => [...row])
  const out = work.map((row) => row.map(() => 0))
  const h = work.length
  for (let y = 0; y < h; y++) {
    const w = work[y].length
    for (let x = 0; x < w; x++) {
      const old = work[y][x]
      const next = old >= 0.5 ? 1 : 0
      out[y][x] = next
      const err = old - next
      if (x + 1 < w) work[y][x + 1] += (err * 7) / 16
      if (y + 1 < h) {
        if (x > 0) work[y + 1][x - 1] += (err * 3) / 16
        work[y + 1][x] += (err * 5) / 16
        if (x + 1 < w) work[y + 1][x + 1] += err / 16
      }
    }
  }
  return out
}

/** 浏览器里：把图画到 cols×rows 的画布上取像素，再转灰度、抖动。图要已加载完（img.decode() 之后）。 */
export function imageToGrid(
  source: CanvasImageSource,
  cols: number,
  rows: number,
  options: ImageToGridOptions = {},
): number[][] {
  const w = Math.max(1, Math.round(cols))
  const h = Math.max(1, Math.round(rows))
  const canvas =
    typeof OffscreenCanvas === 'undefined'
      ? Object.assign(document.createElement('canvas'), { width: w, height: h })
      : new OffscreenCanvas(w, h)
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!ctx) return Array.from({ length: h }, () => Array.from({ length: w }, () => 0))
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)
  return ditherGrid(pixelsToGray(data, w, h, options), options.dither, options.threshold)
}
