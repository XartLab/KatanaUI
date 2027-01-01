// SPDX-License-Identifier: MIT
import { colors, cssRules, splitTop } from '../scripts/rule-find.mjs'
import { fixColor } from './literal.mjs'
const HUE_SHADOW_TOKEN =
  /var\(\s*--(?:k-accent|k-status-(?:ok|warn|danger|up|down)|signal-(?:up|down|warn|danger|info|accent)|accent|ok|warn|danger)\b/
function pxNumber(token) {
  const m = /^(-?(?:\d+\.?\d*|\.\d+))(px)?$/.exec(token.trim())
  if (!m) return null
  if (!m[2] && Number(m[1]) !== 0) return null
  return Number(m[1])
}

/** Tern shadows.ts：非内阴影的负 spread (< -blur/3) 与带色相 token 的投射阴影（不含已由 COLOR_FN 计数的裸色字面量）。 */
function countShadowShapeInRules(rules) {
  const out = []
  for (const rule of rules) {
    if (rule.allowed) continue
    for (const d of rule.decls) {
      if (d.allowed || d.prop !== 'box-shadow') continue
      for (const layerText of splitTop(d.value, ',')) {
        const tokens = splitTop(layerText, ' ')
        if (tokens.includes('inset')) continue
        const lengths = []
        const colors = []
        let skip = false
        for (const t of tokens) {
          const val = pxNumber(t)
          if (val !== null) lengths.push(val)
          else if (/^(calc|max|min|clamp)\(/.test(t)) {
            skip = true
            break
          } else colors.push(t)
        }
        if (skip || lengths.length < 2) continue
        const [x, y, blur = 0, spread = 0] = lengths
        if (blur > 0 && spread < -blur / 3 - 1e-6) {
          out.push({ line: d.line, value: layerText })
        } else if ((x !== 0 || y !== 0 || blur !== 0) && HUE_SHADOW_TOKEN.test(colors.join(' '))) {
          out.push({ line: d.line, value: layerText })
        }
      }
    }
  }
  return out
}

export default {
  id: 'shadow',
  why: '阴影颜色和形状应复用令牌',
  find: (input) => [...colors(input, true), ...countShadowShapeInRules(cssRules(input))],
  fix(input, hits = this.find(input)) {
    return fixColor(input, hits)
  },
  bad: '.x{box-shadow:inset 0 1px #fff}',
  good: '.x{box-shadow:inset 0 1px var(--k-color-white)}',
}
