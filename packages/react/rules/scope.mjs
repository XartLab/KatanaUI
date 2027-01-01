// SPDX-License-Identifier: MIT
import { cssRules, acrossSheets } from '../scripts/rule-find.mjs'
import { rewriteCss } from '../scripts/rule-ast.mjs'
const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
/** Tern scopes.ts：跨样式表检查裸类名冲突；记录位置。 */
function scan(sheets) {
  const uses = new Map()
  for (const sheet of sheets) {
    const owner = sheet.file.replace(/\.css$/, '')
    for (const rule of cssRules(sheet)) {
      if (rule.allowed || !rule.decls.length) continue
      for (const sel of rule.selectors) {
        const positive = sel.replace(/:not\([^()]*\)/g, '').replace(/\[[^\]]*\]/g, '')
        const classes = new Set([...positive.matchAll(/\.([_a-zA-Z][\w-]*)/g)].map((m) => m[1]))
        const bareMatch = /^\.([_a-zA-Z][\w-]*)(?::[\w-]+(?:\([^()]*\))?)*$/.exec(sel)
        const parts = positive.split(/[\s>+~]+/)
        for (const name of classes) {
          const compound = parts.some((part) => {
            const names = [...part.matchAll(/\.([_a-zA-Z][\w-]*)/g)].map((m) => m[1])
            return names.includes(name) && new Set(names).size > 1
          })
          const list = uses.get(name) ?? []
          list.push({ name, line: rule.line, file: sheet.file, owner, bare: bareMatch?.[1] === name, compound })
          uses.set(name, list)
        }
      }
    }
  }
  const out = []
  for (const list of uses.values()) {
    const seen = new Set()
    for (const bare of list.filter((u) => u.bare)) {
      for (const other of list) {
        if (bare.owner === other.owner || (!other.bare && !other.compound)) continue
        const key = other.bare
          ? [bare.owner, other.owner].toSorted(byCodePoint).join(':')
          : `${bare.owner}:${other.owner}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({ file: bare.file, line: bare.line, value: bare.name, other: other.file })
        if (other.bare) out.push({ file: other.file, line: other.line, value: other.name, other: bare.file })
      }
    }
  }
  return out
}

export default {
  id: 'scope',
  why: '跨表同名的类可能互相污染',
  find: acrossSheets(scan),
  fix(input, hits = this.find(input)) {
    return rewriteCss(input, (root) =>
      root.walkRules((r) => {
        if (!hits.some((h) => h.line === r.source.start.line && r.selector === '.' + h.value)) return
        // 只处理永远不匹配的媒体条件，不猜组件或调用方依赖的类名。
        if (
          r.parent.type === 'atrule' &&
          r.parent.name === 'media' &&
          r.parent.params === 'not all' &&
          r.nodes.every((n) => n.type === 'decl')
        )
          r.remove()
      }),
    )
  },
  peers: [{ file: 'other.css', text: '.foo.bar{opacity:1}' }],
  bad: '@media not all{.foo{opacity:0}}',
  good: '@media not all{}',
}
