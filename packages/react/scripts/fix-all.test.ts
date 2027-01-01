// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
// @ts-expect-error 批修脚本直接交给 Node 运行
import { rules, inputs, ROOT } from './rules.mjs'
// @ts-expect-error 同上
import { transaction, plan, pendingOnly } from './fix-all.mjs'
// @ts-expect-error 同上
import { nearest, equivalent } from './rule-tokens.mjs'
// @ts-expect-error 同上
import { compareCounts, lower } from './rule-baselines.mjs'

describe('批修清单', () => {
  it('一个规则一个文件，不漏登记', () => {
    expect(new Set(rules.map(({ id }: { id: string }) => id + '.mjs'))).toEqual(
      new Set(readdirSync(join(ROOT, 'rules'))),
    )
  })
  for (const rule of rules) {
    it(rule.id, () => {
      const example = (v: unknown) => ({ file: rule.file ?? 'x.css', text: v, props: v, peers: rule.peers })
      const bad = example(rule.bad)
      const good = example(rule.good)
      expect(rule.why.trim()).toBeTruthy()
      expect(rule.find(bad).length).toBeGreaterThan(0)
      expect(rule.find(good)).toEqual([])
      if (!rule.fix) {
        expect(rule.manual.trim()).toBeTruthy()
        return
      }
      expect(rule.fix(bad)).toEqual(rule.good)
      expect(rule.fix(good)).toEqual(rule.good)
    })
  }

  it('所有规则在真实源码和坏例上连跑两遍，第二遍零改动', () => {
    const sources = inputs()
    const changed = new Map<string, string>()
    function pass() {
      let count = 0
      for (const [rule, files] of sources) {
        for (const file of [
          ...files,
          { file: rule.file ?? 'x.css', path: rule.id, text: rule.bad, props: rule.bad, peers: rule.peers },
        ]) {
          const input = changed.has(file.path) ? { ...file, text: changed.get(file.path) } : file
          const hits = rule.find(input)
          if (!hits.length) continue
          for (const [path, { next }] of plan(rule, [{ rule, input, hits }])) {
            changed.set(path, next)
            count++
          }
        }
      }
      return count
    }
    expect(pass()).toBeGreaterThan(0)
    expect(pass()).toBe(0)
  }, 30000)

  it('一条规则失败只还原自己的源码与基线，保留先前的结果', () => {
    const dir = mkdtempSync(join(ROOT, '.fix-all-test-'))
    try {
      const path = join(dir, 'a.css')
      const baseline = join(dir, 'base')
      writeFileSync(path, '已有修改')
      writeFileSync(baseline, '2')
      const change = (before: string, next: string) => new Map([[path, { before, next }]])
      transaction(change('已有修改', '已修色阶'), () => {})
      expect(() =>
        transaction(change('已修色阶', '改坏了'), (write: (path: string, before: string, next: string) => void) => {
          write(baseline, '2', '1')
          throw new Error('单测失败')
        }),
      ).toThrow('单测失败')
      expect(readFileSync(path, 'utf8')).toBe('已修色阶')
      expect(readFileSync(baseline, 'utf8')).toBe('2')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('两条规则一起超限时，只容许仍待处理的计数断言，新增失败仍退回', () => {
    const over = [{ kind: 'nudge', key: 'x.css', n: 1, base: 0 }]
    const suite = {
      name: 'src/design-ratchet.test.ts',
      status: 'failed',
      assertionResults: [{ title: '没有比基线多的：视觉', status: 'failed' }],
    }
    const results = { testResults: [suite] }
    expect(pendingOnly(results, over)).toBe(true)
    expect(pendingOnly(results, [])).toBe(false)
    expect(pendingOnly(results, [{ kind: 'js' }])).toBe(false)
    suite.assertionResults.push({ title: '组件行为', status: 'failed' })
    expect(pendingOnly(results, over)).toBe(false)
  })

  it('新文件、回升都报错，降低时保留例外和原来的上限', () => {
    const base = { scale: { a: 2, b: 1, c: 1 }, allow: [{ kind: 'scale', key: 'd', why: '例外' }] }
    const now = { scale: { a: 1, b: 2, d: 1, e: 1 } }
    expect(compareCounts(now, base).over).toEqual([
      { kind: 'scale', key: 'b', base: 1, n: 2 },
      { kind: 'scale', key: 'e', base: 0, n: 1 },
    ])
    expect(lower(base, now)).toEqual({ scale: { a: 1, b: 1 }, allow: base.allow })
  })
  it('单个主题相等、关闭动画后不等、近似色都保留', () => {
    expect(equivalent('var(--signal-blue)')).toBeUndefined()
    expect(equivalent('240ms')).toBeUndefined()
    expect(nearest('var(--alpha-white-2_5)').delta).toBeCloseTo(1.275)
    expect(equivalent('var(--alpha-white-2_5)')).toBeUndefined()
  })
  it('只改样式节点，保留注释内容以外的应用名和非样式字符串', () => {
    const byId = Object.fromEntries(rules.map((rule: { id: string }) => [rule.id, rule]))
    const text = 'const label = \'KATANAview text-ink\'; // KATANAview\nconst x = <b className="text-ink"/>'
    const file = 'x.tsx'
    expect(byId.appname.fix({ file, text })).toBe(text.replace('// KATANAview', '// 宿主工作台'))
    expect(byId.scale.fix({ file, text })).toBe(
      text.replace('"text-ink"', '"text-(color:--k-content-primary-foreground)"'),
    )
    const css = '.x{content:"#fff";color:var(--x,#fff);/* #fff */}'
    expect(byId.literal.fix({ file: 'x.css', text: css })).toBe(css)
  })
})
