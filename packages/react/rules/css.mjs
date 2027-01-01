// SPDX-License-Identifier: MIT
import { exempt } from '../scripts/rule-find.mjs'
import { rewriteValues } from '../scripts/rule-ast.mjs'
import { equivalent } from '../scripts/rule-tokens.mjs'
// 去掉令牌引用（连同后备值，后备值里写数字是兜底，不算绕过）：var(--x) 与 var(--x, 333ms)；嵌一层括号的后备值也去掉。
const stripVars = (s) => s.replace(/var\(--[\w-]+(?:\s*,\s*(?:[^()]|\([^()]*\))*)?\)/g, (v) => ' '.repeat(v.length))

const CSS_DECL =
  /\b(transition|transition-duration|transition-timing-function|transition-delay|animation|animation-duration|animation-timing-function|animation-delay)\s*:\s*([^;{}]*)/g
const CSS_TIME = /(?<![\w-])(?:\d*\.)?\d+m?s\b/g
const CSS_CURVE = /cubic-bezier\(|(?<![\w-])(?:ease|ease-in|ease-out|ease-in-out)(?![\w-])/g

function find({ text }) {
  const lines = text.split('\n')
  const hits = []
  for (const m of text.matchAll(CSS_DECL)) {
    const line = text.slice(0, m.index).split('\n').length
    if (exempt(lines, line - 1, 'motion')) continue
    const value = stripVars(m[2].replace(/\/\*[\s\S]*?\*\//g, (v) => ' '.repeat(v.length)))
    for (const pattern of [CSS_TIME, CSS_CURVE])
      for (const token of value.matchAll(pattern)) {
        if (parseFloat(token[0]) === 0) continue
        const index = m.index + m[0].length - m[2].length + token.index
        hits.push({
          line,
          index,
          value: token[0].endsWith('(') ? text.slice(index, text.indexOf(')', index) + 1) : token[0],
        })
      }
  }
  return hits
}
export default {
  id: 'css',
  why: '动效时长与缓动使用令牌',
  find,
  fix(input, hits = find(input)) {
    return rewriteValues(input, hits, (v, p) => {
      const token = equivalent(v, p)
      if (
        token &&
        /^--(?:dur|ease)-/.test(token) &&
        /^(?:animation|transition)\b/.test(p) &&
        !input.text.includes(token + ':')
      )
        return 'var(' + token + ')'
    })
  },
  bad: '.a{transition:color 120ms ease-out}',
  good: '.a{transition:color var(--dur-hover) var(--ease-hover)}',
}
