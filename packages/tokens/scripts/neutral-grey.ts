// SPDX-License-Identifier: MIT

// 「Console 与 Graphite 不带暖色」的判定（#399，#390 / #389 的决定：不用泥土色）。
// 纯函数：把 token 源头里这两个主题的不透明十六进制色逐个量 OKLab 彩度，近灰（彩度低于阈值）却 r、g、b 不相等的就是带色的灰。

export const NEUTRAL_THEMES = ['console', 'graphite'] as const
/** OKLab 彩度低于它算「想当灰色用」的颜色；高于它是有意的信号色、油画色。 */
export const NEAR_GREY_CHROMA = 0.03

const linear = (channel: number) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function parseHex(hex: string): [number, number, number] {
  const body = hex.slice(1)
  const full =
    body.length === 3
      ? body
          .split('')
          .map((char) => char + char)
          .join('')
      : body
  return [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16)) as [number, number, number]
}

/** OKLab 彩度 √(a²+b²)。 */
export function oklabChroma(hex: string): number {
  const [r, g, b] = parseHex(hex).map(linear) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return Math.hypot(a, bb)
}

/** 近灰却不是纯灰（r、g、b 不全等）。 */
export function isTintedGrey(hex: string): boolean {
  const [r, g, b] = parseHex(hex)
  return !(r === g && g === b) && oklabChroma(hex) < NEAR_GREY_CHROMA
}

/** 一段值里所有不透明的十六进制色（#rgb、#rrggbb；rgba() 不算）。 */
export const hexColors = (value: string): string[] => value.match(/#(?:[\da-f]{6}|[\da-f]{3})(?![\da-f\w])/gi) ?? []

type Token = { name: string; value?: unknown }
type Source = Record<string, unknown>

export interface TintedGrey {
  token: string
  theme: string
  hex: string
}

/** 扫 token 源头里 Console、Graphite 两个主题的值，列出带色的灰。 */
export function tintedGreys(source: Source, themes: readonly string[] = NEUTRAL_THEMES): TintedGrey[] {
  const found: TintedGrey[] = []
  for (const group of Object.values(source)) {
    const tokens = (group as { tokens?: Token[] } | null)?.tokens
    if (!Array.isArray(tokens)) continue
    for (const token of tokens) {
      const value = token.value
      if (!value || typeof value !== 'object') continue
      for (const theme of themes) {
        const themed = (value as Record<string, unknown>)[theme]
        if (typeof themed !== 'string') continue
        for (const hex of new Set(hexColors(themed))) {
          if (isTintedGrey(hex)) found.push({ token: token.name, theme, hex })
        }
      }
    }
  }
  return found
}
