// SPDX-License-Identifier: MIT
import { rewriteLengths } from '../scripts/rule-ast.mjs'
import { equivalent } from '../scripts/rule-tokens.mjs'
import { matches } from '../scripts/rule-find.mjs'
export const NUDGE = [
  /(?<![\w-])(?:top|margin-top|padding-top|bottom)\s*:\s*-?[123]px\b/g,
  /(?<![\w-])(?:mt|pt|top)-\[-?[123]px\]/g,
  /(?<![\w-])-?(?:mt|pt|top)-px(?![\w-])/g,
  /translateY\(\s*-?[12]px\s*\)/g,
  /(?<![\w-])-?translate-y-\[-?[12]px\]/g,
  /vertical-align\s*:\s*-?\d+px/g,
]

export default {
  id: 'nudge',
  why: '像素偏移涉及几何对齐',
  find: (input) => matches(input, NUDGE),
  fix(input, hits = this.find(input)) {
    return rewriteLengths(input, hits, (value) => equivalent(value, 'spacing'))
  },
  bad: '.x{top:-2px}',
  good: '.x{top:calc(-1 * var(--space-hair))}',
}
