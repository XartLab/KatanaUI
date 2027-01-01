// SPDX-License-Identifier: MIT
import { cssRules, acrossSheets, splitTop } from '../scripts/rule-find.mjs'
const CLOSING_RE = /\.closing(?![\w-])|\[data-closed\]|\[data-state=['"]?closed['"]?\]|\[data-ending-style\]/

function skipIdent(s, i) {
  let pos = i
  while (pos < s.length && (/[\w-]/.test(s[pos]) || s[pos] === '\\')) pos += s[pos] === '\\' ? 2 : 1
  return pos
}

function parenGroup(s, open) {
  let depth = 0
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++
    else if (s[i] === ')' && --depth === 0) return [s.slice(open + 1, i), i + 1]
  }
  return [s.slice(open + 1), s.length]
}

const specVal = (a, b, c) => a * 1_000_000 + b * 1_000 + c

function specificity(sel) {
  let total = 0
  let i = 0
  while (i < sel.length) {
    const ch = sel[i]
    if (ch === '#') {
      total += specVal(1, 0, 0)
      i = skipIdent(sel, i + 1)
    } else if (ch === '.') {
      total += specVal(0, 1, 0)
      i = skipIdent(sel, i + 1)
    } else if (ch === '[') {
      total += specVal(0, 1, 0)
      const end = sel.indexOf(']', i)
      i = end >= 0 ? end + 1 : sel.length
    } else if (ch === ':') {
      const element = sel[i + 1] === ':'
      const start = i + (element ? 2 : 1)
      const end = skipIdent(sel, start)
      const name = sel.slice(start, end).toLowerCase()
      let args = null
      i = end
      if (sel[i] === '(') [args, i] = parenGroup(sel, i)
      if (element || ['before', 'after', 'first-line', 'first-letter'].includes(name)) total += specVal(0, 0, 1)
      else if (name === 'where') total += 0
      else if (['is', 'not', 'has', 'matches'].includes(name) && args !== null) {
        total += Math.max(0, ...splitTop(args, ',').map(specificity))
      } else total += specVal(0, 1, 0)
    } else if (/[a-zA-Z_-]/.test(ch) || ch.charCodeAt(0) > 127) {
      total += specVal(0, 0, 1)
      i = skipIdent(sel, i)
    } else {
      i++
    }
  }
  return total
}

function compounds(sel) {
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (depth === 0 && /[\s>+~]/.test(ch)) {
      if (cur) out.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  if (cur) out.push(cur)
  return out
}

const closesCompound = (comp) => CLOSING_RE.test(comp.replace(/:not\([^)]*\)/g, ''))

function subjectTokens(comp) {
  const out = []
  let i = 0
  while (i < comp.length) {
    const ch = comp[i]
    if (ch === '.' || ch === '#') {
      const end = skipIdent(comp, i + 1)
      const tok = comp.slice(i, end)
      if (tok !== '.closing' && tok !== '.leaving') out.push(tok)
      i = end
    } else if (ch === '[') {
      const end = comp.indexOf(']', i)
      const attr = comp.slice(i, end < 0 ? comp.length : end + 1)
      const m = /^\[data-slot=['"]?([^'"\]]+)['"]?\]$/.exec(attr)
      if (m) out.push(`[data-slot=${m[1]}]`)
      i = end >= 0 ? end + 1 : comp.length
    } else if (ch === ':') {
      const start = i + (comp[i + 1] === ':' ? 2 : 1)
      const end = skipIdent(comp, start)
      const name = comp.slice(start, end).toLowerCase()
      i = end
      if (comp[i] === '(') {
        const [args, next] = parenGroup(comp, i)
        if (name === 'is' || name === 'matches') {
          for (const alt of splitTop(args, ',')) out.push(...subjectTokens(alt))
        }
        i = next
      }
    } else {
      i++
    }
  }
  return out
}

const MUTEX_ATTR_PAIRS = [
  ['data-open', 'data-closed'],
  ['data-starting-style', 'data-ending-style'],
]

function normalizeAttr(raw) {
  const m = /^\[\s*([a-zA-Z0-9_-]+)(?:\s*=\s*(?:'([^']*)'|"([^"]*)"|([^\s\]]+))(?:\s+[is])?)?\s*\]$/.exec(raw)
  if (!m) return null
  return { name: m[1].toLowerCase(), value: m[2] ?? m[3] ?? m[4] ?? null }
}

function parseCompound(comp) {
  let tag = null
  const classes = new Set()
  const ids = new Set()
  const attrs = new Map()
  const negated = []
  let i = 0
  while (i < comp.length) {
    const ch = comp[i]
    if (ch === '.') {
      const end = skipIdent(comp, i + 1)
      classes.add(comp.slice(i, end))
      i = end
    } else if (ch === '#') {
      const end = skipIdent(comp, i + 1)
      ids.add(comp.slice(i, end))
      i = end
    } else if (ch === '[') {
      const end = comp.indexOf(']', i)
      const parsed = normalizeAttr(comp.slice(i, end < 0 ? comp.length : end + 1))
      if (parsed) {
        const set = attrs.get(parsed.name) ?? new Set()
        set.add(parsed.value)
        attrs.set(parsed.name, set)
      }
      i = end >= 0 ? end + 1 : comp.length
    } else if (ch === ':') {
      const start = i + (comp[i + 1] === ':' ? 2 : 1)
      const end = skipIdent(comp, start)
      const name = comp.slice(start, end).toLowerCase()
      i = end
      if (comp[i] === '(') {
        const [args, next] = parenGroup(comp, i)
        if (name === 'not') {
          for (const alt of splitTop(args, ',')) {
            const trimmed = alt.trim()
            if (/^\.[_a-zA-Z][\w-]*$/.test(trimmed)) negated.push({ kind: 'class', name: trimmed, value: null })
            else if (/^#[_a-zA-Z][\w-]*$/.test(trimmed)) negated.push({ kind: 'id', name: trimmed, value: null })
            else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
              const parsed = normalizeAttr(trimmed)
              if (parsed) negated.push({ kind: 'attr', name: parsed.name, value: parsed.value })
            }
          }
        }
        i = next
      }
    } else if (i === 0 && /[a-zA-Z_-]/.test(ch)) {
      const end = skipIdent(comp, i)
      tag = comp.slice(i, end).toLowerCase()
      i = end
    } else {
      i++
    }
  }
  return { tag, classes, ids, attrs, negated }
}

function satisfiesNegation(neg, info) {
  if (neg.kind === 'class') return info.classes.has(neg.name)
  if (neg.kind === 'id') return info.ids.has(neg.name)
  const vals = info.attrs.get(neg.name)
  if (!vals) return false
  return neg.value === null ? true : vals.has(neg.value)
}

function compoundsCanCoMatch(a, b) {
  if (a.tag && b.tag && a.tag !== b.tag) return false
  for (const [x, y] of MUTEX_ATTR_PAIRS) {
    if ((a.attrs.has(x) && b.attrs.has(y)) || (a.attrs.has(y) && b.attrs.has(x))) return false
  }
  for (const [name, valsA] of a.attrs) {
    const valsB = b.attrs.get(name)
    if (!valsB) continue
    const exactA = [...valsA].filter((v) => v !== null)
    const exactB = [...valsB].filter((v) => v !== null)
    if (exactA.length && exactB.length && !exactA.some((v) => exactB.includes(v))) return false
  }
  for (const neg of a.negated) if (satisfiesNegation(neg, b)) return false
  for (const neg of b.negated) if (satisfiesNegation(neg, a)) return false
  return true
}

function coversExit(broader, target) {
  if (broader.sel === target.sel) return true
  if (broader.parts.length > 1) return false
  const b = broader.info
  const t = target.info
  if (b.tag && b.tag !== t.tag) return false
  for (const c of b.classes) if (!t.classes.has(c)) return false
  for (const id of b.ids) if (!t.ids.has(id)) return false
  for (const [name, vals] of b.attrs) {
    const tVals = t.attrs.get(name)
    if (!tVals) return false
    for (const v of vals) if (v !== null && !tVals.has(v)) return false
  }
  return b.negated.length === 0
}

/** Tern exits.ts：跨表检查入场 animation 是否压过同一元素的退场规则；记录位置。 */
function scan(sheets) {
  const rules = []
  for (const sheet of sheets) rules.push(...cssRules(sheet))
  const exitRules = []
  rules.forEach((rule, order) => {
    const animates = rule.decls.some((d) => d.prop === 'animation' || d.prop === 'animation-name')
    if (!animates) return
    for (const sel of rule.selectors) {
      const parts = compounds(sel)
      if (!parts.length || !parts.some(closesCompound)) continue
      const tail = parts.at(-1)
      const sub = new Set(subjectTokens(tail))
      if (sub.size) {
        exitRules.push({
          sel,
          parts,
          info: parseCompound(tail),
          subject: sub,
          spec: specificity(sel),
          file: rule.file,
          order,
        })
      }
    }
  })
  const out = []
  rules.forEach((rule, order) => {
    if (rule.allowed || !rule.decls.some((d) => !d.allowed && (d.prop === 'animation' || d.prop === 'animation-name')))
      return
    for (const sel of rule.selectors) {
      const parts = compounds(sel)
      if (!parts.length || parts.some(closesCompound)) continue
      const tail = parts.at(-1)
      const sub = subjectTokens(tail)
      if (!sub.length) continue
      const entryInfo = parseCompound(tail)
      const applies = exitRules.filter(
        (e) =>
          ([...e.subject].every((t) => sub.includes(t)) || sub.every((t) => e.subject.has(t))) &&
          compoundsCanCoMatch(e.info, entryInfo),
      )
      if (!applies.length) continue
      const s = specificity(sel)
      const safe = (e) => e.spec > s || (e.spec === s && e.file === rule.file && e.order > order)
      const beaten = applies.some((e) => !safe(e) && !applies.some((e2) => safe(e2) && coversExit(e2, e)))
      if (!beaten) continue
      out.push({ file: rule.file, line: rule.line, value: sel })
      break
    }
  })
  return out
}

export default {
  id: 'exit',
  why: '入场不能压过退场',
  manual: '要核对组件的进出场状态和选择器优先级',
  find: acrossSheets(scan),
  bad: '.pop.closing{animation:out}.wrap .pop{animation:enter}',
  good: '.pop.closing{animation:out}.pop{animation:enter}',
}
