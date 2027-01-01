// SPDX-License-Identifier: MIT
import { rewriteCss } from '../scripts/rule-ast.mjs'
import { cssRules } from '../scripts/rule-find.mjs'

export default {
  id: 'important',
  why: '强制优先级影响层叠',
  find: (input) =>
    cssRules(input)
      .filter((r) => !r.allowed)
      .flatMap((r) =>
        r.decls
          .filter((d) => !d.allowed && d.important)
          .map((d) => ({ line: d.line, value: d.prop + ': ' + d.value + ' !important' })),
      ),
  fix(input, hits = this.find(input)) {
    return rewriteCss(input, (root) =>
      root.walkDecls((d) => {
        if (!d.important || !hits.some((h) => h.line === d.source.start.line)) return
        const media = d.parent.parent
        if (media?.type === 'atrule' && media.name === 'media' && media.params === 'not all') d.important = false
        else if (d.next()?.important && d.next().prop === d.prop && d.next().value === d.value) d.remove()
      }),
    )
  },
  bad: '@media not all{.x{color:red!important}}',
  good: '@media not all{.x{color:red}}',
}
