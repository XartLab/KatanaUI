// SPDX-License-Identifier: MIT
// 选择器分析改自 XartLab/design-pipeline 的 skill/tools/design-lint/selector-cost.cjs（MIT）。
import { rewriteCss } from '../scripts/rule-ast.mjs'
import { selectorHits, cssRules } from '../scripts/rule-find.mjs'
const STATE = /:(?:hover|focus|focus-within|focus-visible|active)(?![\w-])/
const SUBSTRING = /^\[\s*([\w-]+)\s*[\^*$]=[^\]]*\]$/

function splitTop(text, isBreak) {
  const parts = ['']
  let depth = 0,
    quote = null
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = null
    } else if (c === '"' || c === "'") quote = c
    else if (c === '(' || c === '[') depth += 1
    else if (c === ')' || c === ']') depth -= 1
    if (depth === 0 && !quote && isBreak(c)) parts.push('')
    else parts[parts.length - 1] += c
  }
  return parts.map((p) => p.trim()).filter(Boolean)
}
const alternatives = (selector) => splitTop(selector, (c) => c === ',')
const compounds = (selector) => splitTop(selector, (c) => /[\s>+~]/.test(c))

// The functional pseudo-classes of one compound, with where each starts, and what is left without them.
function takeCalls(compound) {
  const calls = []
  let rest = ''
  for (let i = 0; i < compound.length; i += 1) {
    const m = /^:([\w-]+)\(/.exec(compound.slice(i))
    if (!m) {
      rest += compound[i]
      continue
    }
    let depth = 1,
      end = i + m[0].length
    for (; end < compound.length && depth > 0; end += 1) {
      if (compound[end] === '(') depth += 1
      if (compound[end] === ')') depth -= 1
    }
    calls.push({ name: m[1], inside: compound.slice(i + m[0].length, end - 1), lead: rest })
    i = end - 1
  }
  return { rest, calls }
}

// What a compound is known by: named (class, id, attribute, pseudo-element), tag, or any (nothing).
function kindOf(compound) {
  const { rest, calls } = takeCalls(compound)
  // There is one root and one body, so they name an element as well as an id does.
  if (/[.#[]|::|:root(?![\w-])|^(?:html|body)(?![\w-])/.test(rest)) return 'named'
  let best = /^[a-z]/i.test(rest) ? 'tag' : 'any'
  for (const { name, inside } of calls) {
    if (name !== 'is' && name !== 'where') continue
    const kinds = alternatives(inside).map((one) => kindOf(compounds(one).at(-1) || ''))
    if (kinds.every((k) => k === 'named')) return 'named'
    if (kinds.every((k) => k !== 'any')) best = 'tag'
  }
  return best
}

// The attribute an `:is()` / `:where()` list tests by substring in every one of its two or more alternatives.
function listAttribute({ name, inside }) {
  if (name !== 'is' && name !== 'where') return null
  const names = alternatives(inside).map((one) => (SUBSTRING.exec(one) || [])[1])
  return names.length > 1 && names[0] && names.every((n) => n === names[0]) ? names[0] : null
}
const guarded = (lead, attribute, calls) =>
  new RegExp(`\\[\\s*${attribute}\\s*[\\]=~|^$*]`).test(lead) ||
  calls.some(
    (c) => (c.name === 'where' || c.name === 'is') && new RegExp(`^\\s*\\[\\s*${attribute}\\s*\\]\\s*$`).test(c.inside),
  )

function hasBareList(compound) {
  const { calls } = takeCalls(compound)
  return calls.some((c, i) => {
    const a = listAttribute(c)
    return a !== null && !guarded(c.lead, a, calls.slice(0, i))
  })
}

function reasonOf(selector) {
  const parts = compounds(selector)
  // A selector that is one `:is()` / `:where()` holds whole selectors: judge each.
  if (parts.length === 1) {
    const { rest, calls } = takeCalls(parts[0])
    if (!rest && calls.length === 1 && (calls[0].name === 'is' || calls[0].name === 'where')) {
      for (const one of alternatives(calls[0].inside)) {
        const r = reasonOf(one)
        if (r) return r
      }
      return null
    }
  }
  const subject = parts.at(-1) || '',
    before = parts.slice(0, -1),
    kind = kindOf(subject)
  if (before.some((p) => p.includes(':has(')) && kind !== 'named')
    return {
      shape: 'invalidation',
      message: 'after :has() the last part is `*`, :not(…) or a bare tag, so any insert restyles every such element',
    }
  if (before.some((p) => p.includes(':has(') && kindOf(p) !== 'named'))
    return {
      shape: 'invalidation',
      message: ':has() hangs on a part with no class, id or attribute, so every level of the page is asked',
    }
  if (subject.includes(':has(') && kind === 'any')
    return { shape: 'invalidation', message: ':has() with nothing before it asks every element about its descendants' }
  if (before.some((p) => STATE.test(p)) && kind === 'any')
    return {
      shape: 'invalidation',
      message:
        'after a hover, focus or active state the last part is `*` or :not(…), so every move restyles the whole subtree',
    }
  if (before.some(hasBareList) && kind !== 'named')
    return {
      shape: 'ancestor-list',
      message:
        'a list of substring attribute tests on an ancestor, before `*` or a bare tag, runs at every ancestor of every element',
    }
  return null
}

// Put the attribute test in front of every unguarded list. `:where()` keeps the specificity; a type selector stays first.
function guard(text) {
  let out = ''
  for (let i = 0; i < text.length; i += 1) {
    const m = /^:(?:is|where)\(/.exec(text.slice(i))
    if (m) {
      const [call] = takeCalls(text.slice(i)).calls
      const attribute = listAttribute(call)
      const lead = /[^\s>+~,(]*$/.exec(out)[0]
      if (attribute && !guarded(lead, attribute, []) && !out.endsWith(`:where([${attribute}])`))
        out += `:where([${attribute}])`
    }
    out += text[i]
  }
  return out
}

function find(input) {
  const hits = []
  for (const node of cssRules(input)) {
    for (const selector of node.selectors) {
      const reason = reasonOf(selector)
      if (!reason) continue
      const edit = reason.shape === 'ancestor-list' && guard(node.raw) !== node.raw
      hits.push({ index: node.index, selector, ...reason, edit })
      break
    }
  }
  return selectorHits(input, 'selector-cost', hits)
}
export default {
  id: 'selector-cost',
  why: '限制全页重算样式的选择器',
  find,
  fix(input, hits = find(input)) {
    return rewriteCss(input, (root) =>
      root.walkRules((node) => {
        if (
          hits.some((h) => h.edit && h.index === node.source.start.offset) &&
          !node.raws.selector &&
          !node.selector.includes('\\')
        )
          node.selector = guard(node.selector)
      }),
    )
  },
  bad: ':is([a^="a"],[a^="b"]) *{}',
  good: ':where([a]):is([a^="a"],[a^="b"]) *{}',
}
