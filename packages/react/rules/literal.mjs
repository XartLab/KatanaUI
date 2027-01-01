// SPDX-License-Identifier: MIT
import { colors } from '../scripts/rule-find.mjs'
import { rewriteStrings, rewriteValues } from '../scripts/rule-ast.mjs'
import { equivalent } from '../scripts/rule-tokens.mjs'

export function fixColor(input, hits) {
  function token(value, prop) {
    const name = equivalent(value, prop)
    if (name && name !== prop && !input.text.includes(name + ':')) return 'var(' + name + ')'
  }
  if (input.file.endsWith('.css')) return rewriteValues(input, hits, token)
  return rewriteStrings(input, hits, (v, p) => (p === 'className' ? undefined : token(v, p)))
}
export default {
  id: 'literal',
  why: '固定颜色无法随主题变化',
  find: (input) => colors(input, false),
  fix(input, hits = this.find(input)) {
    return fixColor(input, hits)
  },
  bad: '.x{color:#fff}',
  good: '.x{color:var(--k-color-white)}',
}
