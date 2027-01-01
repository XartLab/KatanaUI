// SPDX-License-Identifier: MIT
import { postcss, rewriteCss } from '../scripts/rule-ast.mjs'
import { selectorHits } from '../scripts/rule-find.mjs'

export default {
  id: 'scroll-snap',
  why: '滚动吸附默认关',
  find(input) {
    const hits = []
    postcss.parse(input.text).walkDecls('scroll-snap-type', (d) => {
      if (!/^none\b/.test(d.value))
        hits.push({ index: d.source.start.offset, selector: d.toString(), message: this.why, edit: true })
    })
    return selectorHits(input, this.id, hits)
  },
  fix(input, hits = this.find(input)) {
    return rewriteCss(input, (root) =>
      root.walkDecls('scroll-snap-type', (d) => {
        if (!hits.some((h) => h.index === d.source.start.offset)) return
        // 旧命令 --fix 明确要求去掉吸附，批修仅清理被下一条声明覆盖的值。
        const next = d.next()
        if (input.disableSnap || (next?.prop === d.prop && next.value === 'none' && (!d.important || next.important)))
          d.remove()
      }),
    )
  },
  bad: '.a{scroll-snap-type:x mandatory;scroll-snap-type:none}',
  good: '.a{scroll-snap-type:none}',
}
