// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { postcss } from './rule-ast.mjs'

const parse = (path) => postcss.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
function declarations(rule) {
  return Object.fromEntries(
    rule.nodes.filter((d) => d.type === 'decl' && d.prop.startsWith('--')).map((d) => [d.prop, d.value]),
  )
}
const themes = new Map()
const overrides = []
postcss
  .parse(readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8'))
  .walkRules((rule) => {
    const selector = rule.selector
    const theme = /^:root\[data-theme=['"]([\w-]+)['"]\]$/.exec(selector)?.[1]
    if (selector === ':root' || theme) themes.set(theme ?? 'graphite', declarations(rule))
    else overrides.push({ selector, props: declarations(rule) })
  })
const aliases = {}
parse('../src/theme/theme.css').walkAtRules('theme', (r) => Object.assign(aliases, declarations(r)))
export const utilityColor = (name) => aliases['--color-' + name]

const base = themes.get('graphite')
export const modes = []
for (const [name, props] of themes) {
  const tokens = { ...base, ...props }
  modes.push({ name, tokens })
  for (const { selector, props: extra } of overrides) {
    if (
      selector.includes('data-theme') &&
      !selector.includes("data-theme='" + name + "'") &&
      !selector.includes(':not(')
    )
      continue
    if (selector.includes(':not(') && name !== 'graphite') continue
    modes.push({ name: name + ' ' + selector, tokens: { ...tokens, ...extra } })
  }
}

function resolve(value, tokens, seen = new Set()) {
  const key = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  if (!key) return value
  if (seen.has(key)) return
  return resolve(tokens[key], tokens, seen.add(key))
}

function color(value) {
  const hex = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(value)?.[1]
  if (hex) {
    const parts = (
      hex.length < 5
        ? hex
            .split('')
            .map((c) => c + c)
            .join('')
        : hex
    )
      .match(/../g)
      .map((x) => parseInt(x, 16))
    if (parts.length === 3) parts.push(255)
    return parts
  }
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(value)
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3], (rgb[4] ?? 1) * 255]
}
const curves = {
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
  ease: [0.25, 0.1, 0.25, 1],
}
function measure(value) {
  if (!value) return
  const rgba = color(value)
  if (rgba) return ['RGBA(0–255)', rgba]
  if (/^[\d.]+m?s$/.test(value)) return ['ms', [parseFloat(value) * (value.endsWith('ms') ? 1 : 1000)]]
  if (/^-?[\d.]+px$/.test(value)) return ['px', [parseFloat(value)]]
  const curve = curves[value] ?? /^cubic-bezier\(([\d.,\s-]+)\)$/.exec(value)?.[1].split(',').map(Number)
  if (curve?.length === 4) return ['贝塞尔控制点', curve]
}
const names = Object.keys(base).filter((k) =>
  /^--(k-|dur-|ease-|space-|shadow-|accent$|link-|poc$|status-|action-danger$|chart-|pnl-|side-|group-|glass-|recess$)/.test(
    k,
  ),
)
const candidates = names.map((name) => ({
  name,
  values: modes.map((m) => measure(resolve('var(' + name + ')', m.tokens))),
}))
const cache = new Map()

// 取所有模式、所有通道中最大的绝对差。只有原始差为零才允许写回。
export function nearest(value, prop = '') {
  if (!value) return
  if (prop === 'spacing' && value.startsWith('-')) {
    const positive = nearest(value.slice(1), prop)
    if (positive) return { ...positive, name: 'calc(-1 * var(' + positive.name + '))' }
    return
  }
  const key = value + ' ' + prop
  if (cache.has(key)) return cache.get(key)
  const values = modes.map((m) => measure(resolve(value, m.tokens)))
  const unit = values[0]?.[0]
  if (!unit || values.some((v) => v?.[0] !== unit)) return
  const source = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
  let best
  for (const candidate of candidates) {
    const { name } = candidate
    if (candidate.values[0]?.[0] !== unit) continue
    if (prop === 'spacing' && !name.startsWith('--space-')) continue
    let delta = 0
    let worst = 0
    for (let i = 0; i < values.length; i++) {
      const other = candidate.values[i]
      if (other?.[0] !== unit) {
        delta = Infinity
        break
      }
      const diff = Math.max(...values[i][1].map((n, j) => Math.abs(n - other[1][j])))
      if (diff > delta) {
        delta = diff
        worst = i
      }
    }
    if (!Number.isFinite(delta)) continue
    const priority =
      (source === name ? 100 : 0) +
      (name.startsWith('--k-') ? 10 : 0) +
      (base[name] === value ? 5 : 0) +
      (/^--k-(content-(primary|secondary|body|tertiary)-foreground|surface-|container-|color-white)/.test(name)
        ? 3
        : 0) +
      (prop.includes('border') && name.includes('borderColor') ? 4 : 0) +
      (prop.includes('background') && name.endsWith('background') ? 4 : 0) +
      (name === '--dur-hover' ? 1 : 0)
    if (!best || delta < best.delta || (delta === best.delta && priority > best.priority))
      best = { name, delta, unit, mode: modes[worst].name, priority }
  }
  cache.set(key, best)
  return best
}

export function equivalent(value, prop) {
  const match = nearest(value, prop)
  if (match?.delta !== 0 || (match.name === '--k-content-tertiary-foreground' && prop === 'color')) return
  return match.name
}
