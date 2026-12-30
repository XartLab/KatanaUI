// SPDX-License-Identifier: MIT
// ColorPicker 的纯逻辑：写法转换、存色的增删挪、与底色的对比度分级。颜色换算用 UI SDK 的 color，不自己写矩阵。
import { contrastRatio, convertColor, formatColor, parseColor, type Color, type ColorFormat } from '@ui-sdk/react/color'

export const COLOR_FORMATS = ['hex', 'srgb', 'hsl', 'oklch'] as const satisfies readonly ColorFormat[]
export type ColorTextFormat = (typeof COLOR_FORMATS)[number]
export const FORMAT_NAMES: Record<ColorTextFormat, string> = { hex: 'Hex', srgb: 'RGB', hsl: 'HSL', oklch: 'OKLCH' }

/** 任何 CSS 颜色换一种写法；读不懂返回 null。 */
export function writeColor(text: string, format: ColorTextFormat): string | null {
  const color = parseColor(text)
  // 6 位有效数字才来回不丢色：4 位时 OKLCH 约两成的颜色读回来差一级。
  return color && formatColor(color, format, { precision: 6 })
}

/** 回调与存色一律用小写 hex（不透明 6 位，带透明 8 位）。 */
export const toHex = (text: string) => writeColor(text, 'hex')?.toLowerCase() ?? null

export function sameColor(a: string, b: string): boolean {
  const hex = toHex(a)
  return hex !== null && hex === toHex(b)
}

/** 新存的放最前；已有同色就挪到最前，满了丢最后一个。 */
export function saveSwatch(swatches: readonly string[], color: string, max: number): string[] {
  const hex = toHex(color)
  if (!hex) return [...swatches]
  return [hex, ...swatches.filter((swatch) => !sameColor(swatch, hex))].slice(0, max)
}

export function moveSwatch(swatches: readonly string[], from: number, delta: 1 | -1): string[] {
  const to = from + delta
  const item = swatches[from]
  if (item === undefined || to < 0 || to >= swatches.length) return [...swatches]
  return swatches.toSpliced(from, 1).toSpliced(to, 0, item)
}

export type ContrastGrade = 'AAA' | 'AA' | 'large' | 'fail'

function over(front: Color, back: Color): Color {
  const a = convertColor(front, 'srgb').coords
  const b = convertColor(back, 'srgb').coords
  const mix = (i: 0 | 1 | 2) => (a[i] ?? 0) * front.alpha + (b[i] ?? 0) * (1 - front.alpha)
  return { space: 'srgb', coords: [mix(0), mix(1), mix(2)], alpha: 1 }
}

/** 颜色叠在底色上以后与底色的 WCAG 对比度；有一个读不懂就 null。 */
export function contrastOn(color: string, background: string): { ratio: number; grade: ContrastGrade } | null {
  const front = parseColor(color)
  const back = parseColor(background)
  if (!front || !back) return null
  const ratio = contrastRatio(over(front, back), back)
  return { ratio, grade: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'large' : 'fail' }
}
