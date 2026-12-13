// SPDX-License-Identifier: MIT
// A 股对齐模块 1（#433）能算的部分的性质测试：档位划分、色带区间、占比、分位、平均与中位、梯队宽度与完整度、阶段规律。
// fast-check 生成输入，直接跑真实函数；期望值用独立的朴素写法算。用例数默认每条 300，FC_RUNS 覆盖，FC_SEED 复现。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { stageStats, stageSegments, type SentimentDay } from '../blocks/sentiment-cycle/sentiment-model.ts'
import { ladderBreadth } from '../quant/limit-ladder-model.ts'
import type { LadderLevel, LadderStatus } from '../quant/limit-ladder.tsx'
import {
  SENTIMENT_EDGES,
  SENTIMENT_RINGS,
  changeStats,
  deltaText,
  levelSegments,
  levelShares,
  historyPercentile,
  sentimentLevel,
  sentimentLevelRange,
  sentimentLevelStates,
  sharesOfLevels,
  signedChange,
  wholePercents,
  type SentimentLevel,
} from './sentiment-levels.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const score = fc.double({ min: -50, max: 150, noNaN: true })
const maybeScore = fc.oneof(
  { weight: 8, arbitrary: score },
  { weight: 1, arbitrary: fc.constantFrom(null, undefined, Number.NaN, Infinity, -Infinity) },
)

describe('档位划分', () => {
  it('每个有限分数落在且只落在一档里，档的区间包住夹到 [0, 100] 的分数', () => {
    fc.assert(
      fc.property(score, (s) => {
        const level = sentimentLevel(s)!
        const clamped = Math.min(100, Math.max(0, s))
        const { from, to } = sentimentLevelRange(level)
        expect(clamped >= from).toBe(true)
        expect(level === 4 ? clamped <= to : clamped < to).toBe(true)
        const hits = [0, 1, 2, 3, 4].filter((k) => {
          const r = sentimentLevelRange(k as SentimentLevel)
          return clamped >= r.from && (k === 4 ? clamped <= r.to : clamped < r.to)
        })
        expect(hits).toEqual([level])
      }),
      params,
    )
  })

  it('单调：分数大的档不低', () => {
    fc.assert(
      fc.property(score, score, (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a]
        expect(sentimentLevel(lo)!).toBeLessThanOrEqual(sentimentLevel(hi)!)
      }),
      params,
    )
  })

  it('色带区间首尾相接铺满 0 到 100，雷达刻度环就是档边', () => {
    for (let k = 0; k < 4; k++)
      expect(sentimentLevelRange(k as SentimentLevel).to).toBe(sentimentLevelRange((k + 1) as SentimentLevel).from)
    expect(sentimentLevelRange(0).from).toBe(0)
    expect(sentimentLevelRange(4).to).toBe(100)
    expect(SENTIMENT_RINGS).toEqual(SENTIMENT_EDGES.slice(1))
    expect([20, 40, 60, 80, 100].map(sentimentLevel)).toEqual([1, 2, 3, 4, 4])
    expect([null, undefined, Number.NaN, Infinity].map(sentimentLevel)).toEqual([null, null, null, null])
  })
})

describe('档位段（序列图背景色带）', () => {
  it('段两两不重叠、按时间排、同档的相邻段不相接；每个有分数的天恰好落在一段里且那段的档等于它的档；没分数的天不在任何段里', () => {
    fc.assert(
      fc.property(fc.array(maybeScore, { maxLength: 60 }), (scores) => {
        const segments = levelSegments(scores)
        for (let i = 1; i < segments.length; i++) {
          expect(segments[i]!.from).toBeGreaterThanOrEqual(segments[i - 1]!.to)
          if (segments[i]!.from === segments[i - 1]!.to) expect(segments[i]!.state).not.toBe(segments[i - 1]!.state)
        }
        scores.forEach((s, day) => {
          const hit = segments.filter((seg) => day >= seg.from && day < seg.to)
          const level = sentimentLevel(s)
          if (level === null) expect(hit).toEqual([])
          else expect(hit.map((seg) => seg.state)).toEqual([String(level)])
        })
      }),
      params,
    )
  })

  it('给了递增的时间：段的起止都取自那些时间，总长 = 有分数的天各自占的长度之和', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(maybeScore, fc.integer({ min: 1, max: 5 })), { minLength: 1, maxLength: 40 }),
        (rows) => {
          const ats: number[] = []
          rows.reduce((t, [, step]) => (ats.push(t + step), t + step), 0)
          const scores = rows.map(([s]) => s)
          const segments = levelSegments(scores, ats)
          const length = segments.reduce((sum, seg) => sum + seg.to - seg.from, 0)
          const expected = scores.reduce<number>((sum, s, i) => {
            if (sentimentLevel(s) === null) return sum
            const next = i + 1 < ats.length ? ats[i + 1]! : ats[i]! + (i > 0 ? ats[i]! - ats[i - 1]! : 1)
            return sum + next - ats[i]!
          }, 0)
          expect(length).toBe(expected)
        },
      ),
      params,
    )
  })

  it('状态五项 id 对得上段的 state，占比写进 detail', () => {
    const names = ['冰点', '低迷', '中性', '升温', '高潮'] as const
    const shares = levelShares([5, 25, 25, 95])
    const states = sentimentLevelStates(names, shares)
    expect(states.map((s) => [s.id, s.level, s.detail])).toEqual([
      ['0', 0, '25%'],
      ['1', 1, '50%'],
      ['2', 2, '0%'],
      ['3', 3, '0%'],
      ['4', 4, '25%'],
    ])
  })
})

describe('近 N 天各档占比', () => {
  it('计数相加 = 窗口里有分数的天数；百分比是整数、相加正好 100（没天时全 0），每项离真实占比不到 1', () => {
    fc.assert(
      fc.property(fc.array(maybeScore, { maxLength: 80 }), fc.option(fc.integer({ min: 0, max: 100 })), (scores, n) => {
        const shares = levelShares(scores, n ?? undefined)
        const window = n === null ? scores : scores.slice(Math.max(0, scores.length - n))
        const valid = window.filter((s) => sentimentLevel(s) !== null)
        expect(shares.total).toBe(valid.length)
        expect(shares.counts.reduce((a, b) => a + b, 0)).toBe(valid.length)
        const sum = shares.percents.reduce((a, b) => a + b, 0)
        expect(sum).toBe(valid.length === 0 ? 0 : 100)
        shares.percents.forEach((p, k) => {
          expect(Number.isInteger(p)).toBe(true)
          if (valid.length > 0) expect(Math.abs(p - (shares.counts[k]! / valid.length) * 100)).toBeLessThan(1)
        })
      }),
      params,
    )
  })

  it('直接给档位与给分数算出同一个结果；越界与小数档位不计', () => {
    fc.assert(
      fc.property(fc.array(maybeScore, { maxLength: 40 }), (scores) => {
        expect(sharesOfLevels(scores.map(sentimentLevel))).toEqual(levelShares(scores))
      }),
      params,
    )
    expect(sharesOfLevels([5, -1, 1.5, 2, null]).counts).toEqual([0, 0, 1, 0, 0])
  })

  it('wholePercents：非负计数的最大余数法，相加 100、不改变大小次序', () => {
    fc.assert(
      fc.property(fc.array(fc.nat({ max: 1000 }), { minLength: 1, maxLength: 8 }), (counts) => {
        const out = wholePercents(counts)
        const total = counts.reduce((a, b) => a + b, 0)
        expect(out.reduce((a, b) => a + b, 0)).toBe(total === 0 ? 0 : 100)
        for (let i = 0; i < counts.length; i++)
          for (let j = 0; j < counts.length; j++)
            if (counts[i]! > counts[j]!) expect(out[i]!).toBeGreaterThanOrEqual(out[j]!)
      }),
      params,
    )
  })
})

describe('历史分位', () => {
  const samples = fc.array(fc.oneof(fc.double({ min: -1e6, max: 1e6, noNaN: true }), fc.constant(Number.NaN)), {
    maxLength: 80,
  })

  it('样本不足 20 个有效值给 null；够了就是 0–100 的整数，等于 ≤ 当前值的样本占比取整', () => {
    fc.assert(
      fc.property(fc.double({ min: -1e6, max: 1e6, noNaN: true }), samples, (v, xs) => {
        const valid = xs.filter(Number.isFinite)
        const p = historyPercentile(v, xs)
        if (valid.length < 20) {
          expect(p).toBeNull()
          return
        }
        expect(p).toBe(Math.round((100 * valid.filter((x) => x <= v).length) / valid.length))
        expect(p! >= 0 && p! <= 100).toBe(true)
      }),
      params,
    )
  })

  it('单调：当前值越大分位不降；不小于全部样本是 100', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e3, max: 1e3, noNaN: true }),
        fc.double({ min: -1e3, max: 1e3, noNaN: true }),
        fc.array(fc.double({ min: -1e3, max: 1e3, noNaN: true }), { minLength: 20, maxLength: 60 }),
        (a, b, xs) => {
          const [lo, hi] = a <= b ? [a, b] : [b, a]
          expect(historyPercentile(lo, xs)!).toBeLessThanOrEqual(historyPercentile(hi, xs)!)
          expect(historyPercentile(Math.max(...xs), xs)).toBe(100)
        },
      ),
      params,
    )
    expect(historyPercentile(Number.NaN, Array(30).fill(1))).toBeNull()
  })
})

describe('今昨对比与平均中位', () => {
  it('变化量 = 今 − 昨，任一边取不到是 null；写成字带号（减号 U+2212），零不带号', () => {
    fc.assert(
      fc.property(fc.integer({ min: -1e6, max: 1e6 }), fc.integer({ min: -1e6, max: 1e6 }), (a, b) => {
        const d = signedChange(a, b)!
        expect(d).toBe(a - b)
        const text = deltaText(d)
        if (d > 0) expect(text).toBe(`+${d}`)
        else if (d < 0) expect(text).toBe(`−${-d}`)
        else expect(text).toBe('0')
      }),
      params,
    )
    expect(signedChange(null, 1)).toBeNull()
    expect(signedChange(1, Number.NaN)).toBeNull()
    expect(deltaText(null)).toBe('—')
    expect(deltaText(-0.004, 2)).toBe('0.00')
  })

  it('平均在最小与最大之间，中位一半以上的值 ≤ 它、一半以上 ≥ 它；停牌（null、NaN）不计', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(fc.double({ min: -30, max: 30, noNaN: true }), fc.constant(null)), { maxLength: 60 }),
        (xs) => {
          const valid = xs.filter((x): x is number => x !== null)
          const stats = changeStats(xs)
          if (valid.length === 0) {
            expect(stats).toBeNull()
            return
          }
          expect(stats!.count).toBe(valid.length)
          expect(stats!.mean).toBeGreaterThanOrEqual(Math.min(...valid) - 1e-9)
          expect(stats!.mean).toBeLessThanOrEqual(Math.max(...valid) + 1e-9)
          expect(valid.filter((x) => x <= stats!.median).length * 2).toBeGreaterThanOrEqual(valid.length)
          expect(valid.filter((x) => x >= stats!.median).length * 2).toBeGreaterThanOrEqual(valid.length)
        },
      ),
      params,
    )
  })
})

describe('梯队宽度与完整度', () => {
  const status = fc.constantFrom<LadderStatus>('sealed', 'sealed', 'broken', 'down', 'none')
  const levels = fc.array(
    fc.record({
      board: fc.integer({ min: 1, max: 12 }),
      items: fc.array(status, { maxLength: 4 }),
    }),
    { maxLength: 10 },
  )
  const build = (raw: { board: number; items: LadderStatus[] }[]): LadderLevel[] =>
    raw.map(({ board, items }) => ({
      board,
      items: items.map((s, i) => ({ code: `${board}-${i}`, name: 'x', change: 10, status: s })),
    }))

  it('首板 + 2 板以上 = 封住的只数；高度是有封住的票的最高板；完整度在 0 到 1、高度 < 3 时是 null', () => {
    fc.assert(
      fc.property(levels, (raw) => {
        const lv = build(raw)
        const b = ladderBreadth(lv)
        const sealed = lv
          .flatMap((l) => l.items.map((it) => ({ board: l.board, s: it.status })))
          .filter((x) => x.s === 'sealed')
        expect(b.firstBoard + b.twoPlus).toBe(sealed.length)
        expect(b.height).toBe(sealed.length === 0 ? null : Math.max(...sealed.map((x) => x.board)))
        if (b.height === null || b.height < 3) expect(b.completeness).toBeNull()
        else {
          const rungs = new Set(sealed.filter((x) => x.board >= 2).map((x) => x.board))
          expect(b.completeness).toBeCloseTo(rungs.size / (b.height - 1), 12)
          expect(b.completeness! > 0 && b.completeness! <= 1).toBe(true)
        }
      }),
      params,
    )
  })

  it('2 到高度每档都有封住的票时完整度是 1；炸板与跌停不算宽度', () => {
    expect(
      ladderBreadth(
        build([
          { board: 4, items: ['sealed'] },
          { board: 3, items: ['sealed'] },
          { board: 2, items: ['sealed'] },
        ]),
      ).completeness,
    ).toBe(1)
    expect(
      ladderBreadth(
        build([
          { board: 4, items: ['sealed'] },
          { board: 2, items: ['broken'] },
        ]),
      ).completeness,
    ).toBeCloseTo(1 / 3)
    expect(ladderBreadth(build([{ board: 1, items: ['broken', 'down', 'sealed'] }])).firstBoard).toBe(1)
  })
})

describe('阶段规律', () => {
  const ids = ['ice', 'ignite', 'rally', 'climax', 'ebb', 'repair']
  const days = fc
    .array(fc.constantFrom(...ids), { minLength: 1, maxLength: 80 })
    .map((stages): SentimentDay[] => stages.map((stage, i) => ({ date: String(i), score: 50, stage })))

  it('本段天数 = 末尾连续同阶段的天数，不超过最长段；平均段长在 1 与最长之间；超均值当且仅当本段比平均长', () => {
    fc.assert(
      fc.property(days, (ds) => {
        const st = stageStats(ds, ids)!
        let streak = 0
        for (let i = ds.length - 1; i >= 0 && ds[i]!.stage === ds.at(-1)!.stage; i--) streak += 1
        expect(st.streak).toBe(streak)
        expect(st.streak).toBeLessThanOrEqual(st.maxDays)
        expect(st.averageDays).toBeGreaterThanOrEqual(1)
        expect(st.averageDays).toBeLessThanOrEqual(st.maxDays)
        expect(st.overAverage).toBe(st.streak > st.averageDays)
        expect(st.segments).toBe(stageSegments(ds).filter((s) => s.state === st.stage).length)
      }),
      params,
    )
  })

  it('各阶段天数相加 = 总天数、占比相加 100；转移次数 = 当前阶段除最后一段外的段数，且不会转到自己', () => {
    fc.assert(
      fc.property(days, (ds) => {
        const st = stageStats(ds, ids)!
        expect(st.shares.reduce((a, s) => a + s.days, 0)).toBe(ds.length)
        expect(st.shares.reduce((a, s) => a + s.percent, 0)).toBe(100)
        const segs = stageSegments(ds)
        const moves = segs.slice(0, -1).filter((s) => s.state === st.stage).length
        expect(st.transitions.reduce((a, t) => a + t.count, 0)).toBe(moves)
        expect(st.transitions.every((t) => t.stage !== st.stage)).toBe(true)
        if (moves > 0) expect(st.transitions.reduce((a, t) => a + t.percent, 0)).toBe(100)
      }),
      params,
    )
    expect(stageStats([])).toBeNull()
  })
})
