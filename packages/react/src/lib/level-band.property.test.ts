// SPDX-License-Identifier: MIT
// lib/level-band.ts 的性质测试（#433）：档位划分、色阶、连续段、占比、历史分位。期望用独立的朴素写法算，不经被测函数。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { sentimentLevel } from '../cn/sentiment-gauge.tsx'
import {
  bandLevel,
  historicPercentile,
  levelBounds,
  levelRuns,
  levelShares,
  levelStep,
  PERCENTILE_MIN_SAMPLES,
} from './level-band.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const score = fc.double({ min: -50, max: 150, noNaN: true })
const count = fc.integer({ min: 1, max: 9 })
const levels = (n: number) => fc.array(fc.option(fc.integer({ min: 0, max: n - 1 }), { nil: null }), { maxLength: 60 })

describe('档位划分：性质（fast-check）', () => {
  it('落在 [0, count−1]，且值落在自己那档的档界之间（越界按边）', () => {
    fc.assert(
      fc.property(score, count, fc.double({ min: 1, max: 1000, noNaN: true }), (v, n, max) => {
        const level = bandLevel(v, n, max)!
        expect(level).toBeGreaterThanOrEqual(0)
        expect(level).toBeLessThan(n)
        const bounds = levelBounds(n, max)
        const clamped = Math.min(max, Math.max(0, v))
        expect(clamped).toBeGreaterThanOrEqual(bounds[level]! - 1e-9)
        if (level < n - 1) expect(clamped).toBeLessThan(bounds[level + 1]! + 1e-9)
      }),
      params,
    )
  })

  it('单调：分数越高档位不降', () => {
    fc.assert(
      fc.property(score, score, count, (a, b, n) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a]
        expect(bandLevel(lo, n)!).toBeLessThanOrEqual(bandLevel(hi, n)!)
      }),
      params,
    )
  })

  it('跟 SentimentGauge 同一套：100 分五档与 sentimentLevel 处处相等', () => {
    fc.assert(
      fc.property(score, (v) => {
        expect(bandLevel(v)).toBe(sentimentLevel(v))
      }),
      params,
    )
    expect(bandLevel(Number.NaN)).toBeNull()
    expect(bandLevel(null)).toBeNull()
    expect(levelBounds()).toEqual([0, 20, 40, 60, 80, 100])
  })

  it('色阶：两端是 0 与 4，单调不降；五档时是恒等', () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 9 }), (n) => {
        expect(levelStep(0, n)).toBe(0)
        expect(levelStep(n - 1, n)).toBe(4)
        for (let i = 1; i < n; i++) expect(levelStep(i, n)).toBeGreaterThanOrEqual(levelStep(i - 1, n))
      }),
      params,
    )
    expect([0, 1, 2, 3, 4].map((i) => levelStep(i, 5))).toEqual([0, 1, 2, 3, 4])
    expect(levelStep(0, 1)).toBe(2)
  })
})

describe('连续段与占比：性质（fast-check）', () => {
  it('段：不重叠、按序、段内同档、相邻段要么隔着空缺要么换档，覆盖的正好是非空的日子', () => {
    fc.assert(
      fc.property(levels(5), (days) => {
        const runs = levelRuns(days)
        const covered = new Set<number>()
        runs.forEach((run, k) => {
          expect(run.to).toBeGreaterThan(run.from)
          for (let i = run.from; i < run.to; i++) {
            expect(days[i]).toBe(run.level)
            covered.add(i)
          }
          const prev = runs[k - 1]
          if (prev) {
            expect(run.from).toBeGreaterThanOrEqual(prev.to)
            if (run.from === prev.to) expect(run.level).not.toBe(prev.level)
          }
        })
        days.forEach((d, i) => expect(covered.has(i)).toBe(d !== null))
      }),
      params,
    )
  })

  it('占比：天数合计等于最后 N 天里非空的天数；有数时百分数合计正好 100，每项跟真实比例差不到 1', () => {
    fc.assert(
      fc.property(
        count.chain((n) =>
          fc.tuple(fc.constant(n), levels(n), fc.option(fc.integer({ min: 0, max: 80 }), { nil: undefined })),
        ),
        ([n, days, lastN]) => {
          const { counts, known, percents } = levelShares(days, n, lastN)
          const window = lastN === undefined ? days : days.slice(Math.max(0, days.length - lastN))
          const expectKnown = window.filter((d) => d !== null).length
          expect(known).toBe(expectKnown)
          expect(counts.reduce((a, b) => a + b, 0)).toBe(expectKnown)
          if (known === 0) expect(percents.every((p) => p === 0)).toBe(true)
          else {
            expect(percents.reduce((a, b) => a + b, 0)).toBe(100)
            counts.forEach((c, i) => expect(Math.abs(percents[i]! - (c * 100) / known)).toBeLessThan(1))
          }
        },
      ),
      params,
    )
  })
})

describe('历史分位：性质（fast-check）', () => {
  const sample = fc.array(fc.option(fc.integer({ min: -100, max: 100 }), { nil: null }), { maxLength: 80 })

  it('样本够时落在 (0, 100]，等于小于等于它的占比；样本不够是 null', () => {
    fc.assert(
      fc.property(sample, fc.integer({ min: -100, max: 100 }), (history, v) => {
        const p = historicPercentile(history, v)
        const all = [...history.filter((x): x is number => x !== null), v]
        if (all.length < PERCENTILE_MIN_SAMPLES) {
          expect(p).toBeNull()
          return
        }
        expect(p).toBe(Math.round((100 * all.filter((x) => x <= v).length) / all.length))
        expect(p!).toBeGreaterThan(0)
        expect(p!).toBeLessThanOrEqual(100)
      }),
      params,
    )
  })

  it('单调：同一段历史里，当前值越高分位不降；比全部历史都高是 100', () => {
    fc.assert(
      fc.property(sample, fc.integer({ min: -100, max: 100 }), fc.integer({ min: -100, max: 100 }), (h, a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a]
        const plo = historicPercentile(h, lo, 1)!
        const phi = historicPercentile(h, hi, 1)!
        expect(plo).toBeLessThanOrEqual(phi)
        expect(historicPercentile(h, 1000, 1)).toBe(100)
      }),
      params,
    )
    expect(historicPercentile(Array(30).fill(1), null)).toBeNull()
  })
})
