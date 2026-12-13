// SPDX-License-Identifier: MIT
// 情绪阶段的「第几天」与「历史去向」性质测试（#433）：期望用朴素写法算。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { stageStreak, stageTransitions } from './sentiment-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const days = fc.array(fc.option(fc.constantFrom('ice', 'ignite', 'rally', 'climax', 'ebb', 'repair'), { nil: null }), {
  maxLength: 60,
})

describe('阶段：性质（fast-check）', () => {
  it('第几天：末尾 days 天都是这个阶段，再往前一天不是（或到头）', () => {
    fc.assert(
      fc.property(days, (d) => {
        const s = stageStreak(d)
        if (d.length === 0 || d.at(-1) === null) {
          expect(s).toBeNull()
          return
        }
        expect(s!.stage).toBe(d.at(-1))
        expect(s!.days).toBeGreaterThanOrEqual(1)
        for (let i = d.length - s!.days; i < d.length; i++) expect(d[i]).toBe(s!.stage)
        const before = d.length - s!.days - 1
        if (before >= 0) expect(d[before]).not.toBe(s!.stage)
      }),
      params,
    )
  })

  it('历史去向：不去向自己；次数合计 = 该阶段已结束的段数；占比合计在 100 ± 去向数之内；按次数降序', () => {
    fc.assert(
      fc.property(days, fc.constantFrom('ice', 'rally', 'ebb'), (d, stage) => {
        const out = stageTransitions(d, stage)
        const runs = d.filter((s): s is string => s !== null).filter((s, i, a) => i === 0 || a[i - 1] !== s)
        const ended = runs.filter((s, i) => s === stage && i < runs.length - 1).length
        expect(out.reduce((a, t) => a + t.count, 0)).toBe(ended)
        for (const t of out) expect(t.stage).not.toBe(stage)
        for (let i = 1; i < out.length; i++) expect(out[i]!.count).toBeLessThanOrEqual(out[i - 1]!.count)
        if (out.length > 0)
          expect(Math.abs(out.reduce((a, t) => a + t.percent, 0) - 100)).toBeLessThanOrEqual(out.length)
      }),
      params,
    )
  })
})
