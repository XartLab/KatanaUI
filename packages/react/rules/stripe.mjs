// SPDX-License-Identifier: MIT
import { rewriteLengths } from '../scripts/rule-ast.mjs'
import { equivalent } from '../scripts/rule-tokens.mjs'
import { matches } from '../scripts/rule-find.mjs'
export const STRIPE = [
  /(?<![\w-])border-(?:left|right|inline-start|inline-end)\s*:\s*(?:[2-9]|\d{2,})px\s+solid/g,
  /inset\s+-?(?:[2-9]|\d{2,})px\s+0\s+0/g,
  /(?<![\w-])border-[lr]-(?:[2-9]|\[[2-9]px\])(?![\w-])/g,
]

export default {
  id: 'stripe',
  why: '侧边条改变视觉层次',
  find: (input) => matches(input, STRIPE),
  fix(input, hits = this.find(input)) {
    return rewriteLengths(input, hits, (value) => equivalent(value, 'spacing'))
  },
  bad: '.x{border-left:2px solid red}',
  good: '.x{border-left:var(--space-hair) solid red}',
}
