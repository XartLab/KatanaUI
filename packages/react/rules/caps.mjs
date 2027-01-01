// SPDX-License-Identifier: MIT
import { prune } from '../scripts/rule-ast.mjs'
import { matches } from '../scripts/rule-find.mjs'
export const CAPS = [/text-transform\s*:\s*uppercase/g, /(?<![\w-])uppercase(?![\w-])/g]

export default {
  id: 'caps',
  why: '全大写影响阅读',
  find: (input) => matches(input, CAPS),
  fix(input, hits = this.find(input)) {
    return prune(
      input,
      hits,
      (d, next) => d.prop === 'text-transform' && d.value === 'uppercase' && next.value === 'none',
    )
  },
  bad: '.x{text-transform:uppercase;text-transform:none}',
  good: '.x{text-transform:none}',
}
