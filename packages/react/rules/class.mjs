// SPDX-License-Identifier: MIT
import { matches } from '../scripts/rule-find.mjs'
import { rewriteStrings } from '../scripts/rule-ast.mjs'
import { equivalent } from '../scripts/rule-tokens.mjs'
const CLASS = /(?<![\w-])(?:duration-(?:\d+|\[[^\]]+\])|delay-(?:\d+|\[[^\]]+\])|ease-\[[^\]]+\]|ease-in-out)(?![\w-])/g

export default {
  id: 'class',
  why: '动效类名使用令牌',
  file: 'x.tsx',
  find: (input) => matches(input, [CLASS], 'motion'),
  fix(input, hits = this.find(input)) {
    return rewriteStrings(input, hits, (v, p) => {
      if (p !== 'className') return
      const [name, arg] = v.split(/-(.*)/)
      const token = equivalent(arg.startsWith('[') ? arg.slice(1, -1) : arg + 'ms')
      if (token && (name === 'ease' ? token.startsWith('--ease-') : token.startsWith('--dur-')))
        return name + '-(' + token + ')'
    })
  },
  bad: '<div className="duration-120"/>',
  good: '<div className="duration-(--dur-hover)"/>',
}
