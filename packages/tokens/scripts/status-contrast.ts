// SPDX-License-Identifier: MIT

// 状态 Tag 的字色对比度（#217，接 #205、#215 的中性档）：每个主题 × 四种语气 × 五个面（bg-000 到 bg-400，含浮层 bg-400）× 填充 / 描边，
// 字对它所在的底都要 ≥ 4.5:1（WCAG 1.4.3）。纯函数，按 token 源头解析引用与 color-mix，不开浏览器。

export const MIN_CONTRAST = 4.5
export const TONES = ['neutral', 'ok', 'warn', 'danger', 'info'] as const
export const SURFACES = ['bg-000', 'bg-100', 'bg-200', 'bg-300', 'bg-400'] as const

type Token = { name: string; value?: unknown }
export type TokenSource = Record<string, unknown> & { color: { themes: { id: string }[] } }
type Rgba = { r: number; g: number; b: number; a: number }

function lookup(source: TokenSource, name: string): Token {
  for (const group of Object.values(source)) {
    const tokens = (group as { tokens?: Token[] } | null)?.tokens
    const found = Array.isArray(tokens) ? tokens.find((token) => token.name === name) : undefined
    if (found) return found
  }
  throw new Error(`token 源头里没有 ${name}`)
}

/** 把 token 在某个主题里的值解析成颜色：十六进制、rgb(a)、`{引用}`、color-mix(in srgb, 颜色 p%, transparent)。 */
export function resolveColor(source: TokenSource, name: string, theme: string): Rgba {
  const { value } = lookup(source, name)
  const text = String(value && typeof value === 'object' ? (value as Record<string, string>)[theme] : value).trim()
  return parseColor(source, text, theme)
}

function parseColor(source: TokenSource, text: string, theme: string): Rgba {
  const ref = /^\{([^}]+)\}$/.exec(text)
  if (ref) return resolveColor(source, ref[1]!, theme)
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(text)
  if (hex) {
    const body =
      hex[1]!.length === 3
        ? hex[1]!
            .split('')
            .map((char) => char + char)
            .join('')
        : hex[1]!
    const [r, g, b] = [0, 2, 4].map((at) => Number.parseInt(body.slice(at, at + 2), 16)) as [number, number, number]
    return { r, g, b, a: 1 }
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/i.exec(text)
  if (rgb) return { r: +rgb[1]!, g: +rgb[2]!, b: +rgb[3]!, a: rgb[4] === undefined ? 1 : +rgb[4] }
  const mix = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*transparent\)$/i.exec(text)
  if (mix) {
    const base = parseColor(source, mix[1]!, theme)
    return { ...base, a: base.a * (+mix[2]! / 100) }
  }
  throw new Error(`认不出的颜色写法：${text}`)
}

const over = (top: Rgba, bottom: Rgba): Rgba => {
  const a = top.a + bottom.a * (1 - top.a)
  const mixed = (key: 'r' | 'g' | 'b') => (top[key] * top.a + bottom[key] * bottom.a * (1 - top.a)) / a
  return { r: mixed('r'), g: mixed('g'), b: mixed('b'), a }
}

const luminance = ({ r, g, b }: Rgba) => {
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(foreground: Rgba, background: Rgba): number {
  const [hi, lo] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

export interface StatusContrast {
  theme: string
  tone: (typeof TONES)[number]
  surface: (typeof SURFACES)[number]
  variant: 'filled' | 'outlined'
  ratio: number
}

/** 所有主题、语气、面、填充 / 描边的字色对比度。字取 --k-status-*-foreground，底取 --k-status-*-background 叠在面上。 */
export function statusContrasts(source: TokenSource): StatusContrast[] {
  const rows: StatusContrast[] = []
  for (const { id: theme } of source.color.themes) {
    for (const tone of TONES) {
      const fg = resolveColor(source, `k-status-${tone}-foreground`, theme)
      const tint = resolveColor(source, `k-status-${tone}-background`, theme)
      for (const surface of SURFACES) {
        const ground = resolveColor(source, surface, theme)
        rows.push({ theme, tone, surface, variant: 'outlined', ratio: contrastRatio(over(fg, ground), ground) })
        const filled = over(tint, ground)
        rows.push({ theme, tone, surface, variant: 'filled', ratio: contrastRatio(over(fg, filled), filled) })
      }
    }
  }
  return rows
}

export const failing = (rows: StatusContrast[]) => rows.filter((row) => row.ratio < MIN_CONTRAST)
