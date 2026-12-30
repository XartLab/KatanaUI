// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
// @ts-expect-error 纯 .mjs 脚本，没有类型声明
import { fixCss, lintCss, run } from '../scripts/selector-cost-lint.mjs'

const LIST = ":is([data-slot^='a'], [data-slot^='b'])"
const rules = (css: string): string[] => lintCss(css).map((hit: { rule: string }) => hit.rule)

describe('选择器代价（scripts/selector-cost-lint.mjs）', () => {
  it('src 里一处都没有', () => {
    expect(run()).toEqual([])
  })

  it('写坏的报得出来', () => {
    expect(rules(`:where(${LIST} *) { box-sizing: border-box; }`)).toEqual(['lint.selector-cost'])
    expect(rules('.a:has(.b) > * { flex: 1; }')).toEqual(['lint.selector-cost'])
    expect(rules('.a { scroll-snap-type: x proximity; }')).toEqual(['lint.scroll-snap'])
  })

  it('自动改完再查是干净的，注释原样留着', () => {
    const fixed = fixCss(
      `/* 说明 */ :where(${LIST} *) { box-sizing: border-box; }\n.a { scroll-snap-type: x proximity; }`,
    )
    expect(fixed).toContain(`/* 说明 */ :where(:where([data-slot])${LIST} *)`)
    expect(rules(fixed)).toEqual([])
  })

  it('写了原因的例外放行，没写原因的不放', () => {
    const css = (why: string) =>
      `/* design-lint-disable-next-line lint.scroll-snap -- ${why}*/\n.a { scroll-snap-type: x mandatory; }`
    expect(rules(css('用户在设置里打开了 '))).toEqual([])
    expect(rules(css(''))).toEqual(['lint.scroll-snap'])
  })
})
