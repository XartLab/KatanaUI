// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
import { rewriteStrings, rewriteValues } from '../scripts/rule-ast.mjs'
import { utilityColor, equivalent } from '../scripts/rule-tokens.mjs'
export const SCALE = [
  /var\(\s*--(?:bg|ink|signal|alpha-white)-[\w-]+/g,
  /(?<![\w-])(?:bg|text|border|ring|outline|decoration|fill|stroke|divide|shadow|from|via|to|caret|accent)-(?:alpha-white-\d+(?:_\d)?|ink(?:-[1-4])?|surface-\d|signal-[a-z-]+)(?![\w-])/g,
]

function find(input) {
  return matches(input, SCALE).map((hit) => {
    if (hit.value.startsWith('var(')) {
      if (input.text[hit.index + hit.value.length] === ')') hit.value += ')'
      hit.current = hit.value
    } else hit.current = utilityColor(hit.value.slice(hit.value.indexOf('-') + 1))
    return hit
  })
}
function fix(input, hits = find(input)) {
  function variable(value, prop) {
    const name = equivalent(value, prop)
    if (name && name !== prop && !input.text.includes(name + ':') && !input.text.includes(value.slice(4, -1) + ':'))
      return 'var(' + name + ')'
  }
  if (input.file.endsWith('.css')) return rewriteValues(input, hits, variable)
  return rewriteStrings(input, hits, (value, context, hit) => {
    if (context !== 'className') return variable(value, context)
    const prefix = value.split('-')[0]
    const name = equivalent(hit.current, prefix === 'border' ? 'border' : 'background')
    if (name && ['text', 'bg', 'border', 'ring', 'fill', 'stroke'].includes(prefix))
      return prefix + '-(color:' + name + ')'
  })
}
export default {
  id: 'scale',
  why: '组件读取语义令牌，避免绑定调色层',
  find,
  fix,
  bad: '.x{color:var(--ink-100)}',
  good: '.x{color:var(--k-content-primary-foreground)}',
}
