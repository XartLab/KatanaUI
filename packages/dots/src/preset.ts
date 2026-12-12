// SPDX-License-Identifier: MIT
// 预设存成 JSON、从 JSON 读回（Playground 的导出与导入、应用里把动效当配置存）。读的时候逐项校验：名字不认识、数不在范围内都报错，不悄悄改。
import { DOT_LOOK_NAMES, type DotLookName } from './looks.ts'
import {
  DOT_LAYOUTS,
  DOT_PATTERN_NAMES,
  DOT_SHAPES,
  DOT_TONE_COLOR,
  type DotLayout,
  type DotPattern,
  type DotShape,
  type DotTone,
} from './model.ts'

/** 存下来的一份点阵设定；只放能写成 JSON 的东西（自己写的图案存不了，存名字）。 */
export type DotPreset = {
  version: 1
  look?: DotLookName
  pattern: DotPattern
  layout: DotLayout
  shape: DotShape
  cols: number
  rows: number
  pitch?: number
  size?: number
  tone?: DotTone
  color?: string
  palette?: string[]
  ghost?: number
  glow?: number
  render?: 'alpha' | 'size'
  speed?: number
  seed?: number
  text?: string
}

const TONES = Object.keys(DOT_TONE_COLOR) as DotTone[]

/** 写成排好版的 JSON（键的顺序固定，没给的项不写）。 */
export function toPresetJson(preset: Omit<DotPreset, 'version'>): string {
  const ordered: Record<string, unknown> = { version: 1 }
  for (const key of PRESET_KEYS) {
    const value = preset[key as keyof typeof preset]
    if (value !== undefined) ordered[key] = value
  }
  return JSON.stringify(ordered, null, 2)
}

const PRESET_KEYS = [
  'look',
  'pattern',
  'layout',
  'shape',
  'cols',
  'rows',
  'pitch',
  'size',
  'tone',
  'color',
  'palette',
  'ghost',
  'glow',
  'render',
  'speed',
  'seed',
  'text',
] as const

/** 读一份 JSON；不合规时抛错，消息说哪一项错了。 */
export function fromPresetJson(json: string): DotPreset {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new Error('不是合法的 JSON')
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('预设要是一个对象')
  const obj = raw as Record<string, unknown>
  if (obj.version !== undefined && obj.version !== 1) throw new Error(`不认识的版本：${JSON.stringify(obj.version)}`)
  const pick = <T extends string>(key: string, names: readonly T[], fallback?: T): T => {
    const value = obj[key] ?? fallback
    if (typeof value !== 'string' || !names.includes(value as T))
      throw new Error(`${key} 不认识：${JSON.stringify(value)}`)
    return value as T
  }
  const num = (key: string, min: number, max: number, integer = false): number | undefined => {
    const value = obj[key]
    if (value === undefined) return undefined
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max)
      throw new Error(`${key} 要在 ${min} 到 ${max} 之间`)
    if (integer && !Number.isInteger(value)) throw new Error(`${key} 要是整数`)
    return value
  }
  const str = (key: string): string | undefined => {
    const value = obj[key]
    if (value === undefined) return undefined
    if (typeof value !== 'string') throw new Error(`${key} 要是字符串`)
    return value
  }
  const palette = obj.palette
  if (palette !== undefined && (!Array.isArray(palette) || palette.some((c) => typeof c !== 'string')))
    throw new Error('palette 要是颜色字符串的数组')
  const render = obj.render
  if (render !== undefined && render !== 'alpha' && render !== 'size') throw new Error('render 只能是 alpha 或 size')
  const preset: DotPreset = {
    version: 1,
    look: obj.look === undefined ? undefined : pick('look', DOT_LOOK_NAMES),
    pattern: pick('pattern', DOT_PATTERN_NAMES),
    layout: pick('layout', DOT_LAYOUTS, 'square'),
    shape: pick('shape', DOT_SHAPES, 'square'),
    cols: num('cols', 1, 256, true) ?? 9,
    rows: num('rows', 1, 256, true) ?? 9,
    pitch: num('pitch', 1, 64),
    size: num('size', 0.5, 64),
    tone: obj.tone === undefined ? undefined : pick('tone', TONES),
    color: str('color'),
    palette: palette as string[] | undefined,
    ghost: num('ghost', 0, 1),
    glow: num('glow', 0, 1),
    render: render as DotPreset['render'],
    speed: num('speed', 0, 10),
    seed: num('seed', 0, 2 ** 31, true),
    text: str('text'),
  }
  for (const key of Object.keys(preset) as (keyof DotPreset)[]) if (preset[key] === undefined) delete preset[key]
  return preset
}
