// SPDX-License-Identifier: MIT
import { postcss } from './rule-ast.mjs'

const ok = { design: /design-ok:\s*\S/, motion: /motion-ok:\s*\S/ }
export function exempt(lines, i, group) {
  return ok[group].test(lines[i]) || (i > 0 && ok[group].test(lines[i - 1]))
}

export function matches({ text }, patterns, group = 'design', filter = () => true) {
  const lines = text.split('\n')
  let offset = 0
  const out = []
  lines.forEach((line, i) => {
    if (!exempt(lines, i, group) && !/^\s*(\/\/|\*|\/\*)/.test(line) && filter(line, i, lines)) {
      for (const re of patterns)
        for (const m of line.matchAll(re)) {
          out.push({ index: offset + m.index, line: i + 1, value: m[0] })
        }
    }
    offset += line.length + 1
  })
  return out
}
/** 按顶层分隔符切分字符串（忽略括号、方括号与引号内部）。 */
export function splitTop(text, sep) {
  const out = []
  let depth = 0
  let quote = ''
  let cur = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      cur += ch
      if (ch === '\\' && i + 1 < text.length) cur += text[++i]
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      cur += ch
      continue
    }
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1)
    const isSep = sep === ' ' ? /\s/.test(ch) : ch === sep
    if (depth === 0 && isSep) {
      const trimmed = cur.trim()
      if (trimmed) out.push(trimmed)
      cur = ''
      continue
    }
    cur += ch
  }
  const tail = cur.trim()
  if (tail) out.push(tail)
  return out
}

function nestSelectors(parents, sel) {
  const own = splitTop(sel, ',')
  if (!parents.length) return own
  const out = []
  for (const p of parents) for (const c of own) out.push(c.includes('&') ? c.replaceAll('&', p) : `${p} ${c}`)
  return out
}

const parsed = new WeakMap()
export function cssRules(input) {
  if (parsed.has(input)) return parsed.get(input)
  const { file, text } = input
  if (!file.endsWith('.css') || !text.includes('{')) return []
  const lines = text.split('\n')
  const allowed = (node) =>
    exempt(lines, node.source.start.line - 1, 'design') ||
    (node.prev()?.type === 'comment' && ok.design.test(node.prev().text))
  const rules = []
  function walk(container, parents) {
    for (const node of container.nodes ?? []) {
      if (node.type === 'atrule' && /^(media|supports|layer|container|scope|document)$/i.test(node.name))
        walk(node, parents)
      if (node.type !== 'rule') continue
      const selectors = nestSelectors(parents, node.selector.replace(/\s+/g, ' '))
      const decls = node.nodes
        .filter((n) => n.type === 'decl')
        .map((d) => ({
          prop: d.prop.toLowerCase(),
          value: d.value,
          important: d.important,
          line: d.source.start.line,
          allowed: allowed(d),
        }))
      rules.push({
        file,
        raw: node.selector,
        index: node.source.start.offset,
        line: node.source.start.line,
        selectors,
        decls,
        allowed: allowed(node),
      })
      walk(node, selectors)
    }
  }
  walk(postcss.parse(text, { from: file }), [])
  parsed.set(input, rules)
  return rules
}

export function acrossSheets(scan) {
  const cache = new WeakMap()
  return (input) => {
    const sheets = input.sheets ?? [input, ...(input.peers ?? [])]
    if (!cache.has(sheets))
      cache.set(
        sheets,
        Object.groupBy(scan(sheets), (h) => h.file),
      )
    return cache.get(sheets)[input.file] ?? []
  }
}
// 3、4 位的 #xyz 要带 a–f 的字母或是同一个字符重复（#000、#fff），免得把「#353」这种 issue 号当颜色。
const COLOR_FN =
  /(?<![\w-])(?:rgba?|hsla?)\(|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#(?=[0-9]*[a-fA-F])[0-9a-fA-F]{3,4}(?![\w-])|#([0-9a-fA-F])\1{2,3}(?![\w-])/g
/** 去掉行内注释再数（注释里常写 issue 号与旧值）：块注释与前面有空白的 //。 */
const stripComments = (line) => line.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/.*$/, '$1')
const SHADOW_DECL =
  /(?<![\w-])(?:box-shadow|text-shadow|filter|drop-shadow|backdrop-filter)\b|(?<![\w-])(?:drop-)?shadow-\[|\bboxShadow\b/
export function colors(input, shadow) {
  const lines = input.text.split('\n')
  return matches(input, [COLOR_FN], 'design', (line, i) => {
    const decl = SHADOW_DECL.test(line) || (i > 0 && SHADOW_DECL.test(lines[i - 1]) && !/;\s*$/.test(lines[i - 1]))
    return decl === shadow
  })
    .filter((hit) => {
      const line = lines[hit.line - 1]
      const index = hit.index - input.text.lastIndexOf('\n', hit.index - 1) - 1
      return (
        stripComments(line.slice(0, index + hit.value.length)).endsWith(hit.value) &&
        line.lastIndexOf('/*', index) <= line.lastIndexOf('*/', index)
      )
    })
    .map((hit) => {
      const end = input.text.indexOf(')', hit.index)
      if (hit.value.endsWith('(') && end !== -1) hit.value = input.text.slice(hit.index, end + 1)
      return hit
    })
}

export function selectorHits(input, id, hits) {
  const lines = input.text.split('\n')
  const disabled = new RegExp('design-lint-disable-next-line\\s+lint\\.' + id + '\\s+--\\s+[^\\s*]')
  return hits
    .map((h) => ({
      ...h,
      rule: 'lint.' + id,
      line: input.text.slice(0, h.index).split('\n').length,
      value: h.selector,
    }))
    .filter((h) => !disabled.test(lines[h.line - 2] ?? ''))
}
