// SPDX-License-Identifier: MIT
// #434 首屏与竞价件的性质测试（fast-check）：占比三段几何、瀑布累计与回落、外推预测、台阶小图采样、五档划分。
// 期望值都由独立的写法算（数状态、直接相除），不经被测函数。用例数默认每条 300，FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { auctionSteps, sampleSteps, type AuctionPoint } from './auction-model.ts'
import {
  AUCTION_TIER_NONE,
  auctionTierCounts,
  auctionTierOf,
  filterByTier,
  type AuctionTier,
} from './auction-tier-model.ts'
import { breadthArc, breadthDrawn, breadthPoint, breadthSegments } from './breadth-model.ts'
import { limitUpWaterfall, waterfallBucketOf, type LimitUpEvent } from './limit-up-waterfall-model.ts'
import { formatClock, parseClock } from './session.ts'
import { sessionProgress, turnoverForecast } from './turnover-forecast-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }
const EPS = 1e-9

const count = fc.integer({ min: 0, max: 6000 })

describe('上涨占比三段几何', () => {
  it('三段首尾相接铺满 [0,1]，次序是上涨、平盘、下跌，长度正比于家数，上涨段长 = 占比', () => {
    fc.assert(
      fc.property(count, count, count, (rising, flat, falling) => {
        const total = rising + flat + falling
        const { share, segments } = breadthSegments({ rising, flat, falling })
        if (total === 0) {
          expect(share).toBeNull()
          expect(segments).toEqual([])
          return
        }
        expect(segments.map((s) => s.key)).toEqual(['rising', 'flat', 'falling'])
        expect(segments[0]!.from).toBe(0)
        expect(segments[2]!.to).toBe(1)
        expect(segments[1]!.from).toBe(segments[0]!.to)
        expect(segments[2]!.from).toBe(segments[1]!.to)
        const counts = [rising, flat, falling]
        segments.forEach((s, i) => {
          expect(s.to - s.from).toBeGreaterThanOrEqual(-EPS)
          expect(Math.abs(s.to - s.from - counts[i]! / total)).toBeLessThan(1e-9)
        })
        expect(Math.abs(share! - rising / total)).toBeLessThan(EPS)
        expect(Math.abs(segments[0]!.to - share!)).toBeLessThan(1e-9)
      }),
      params,
    )
  })

  it('任何一个家数取不到或为负：没有段、占比 null', () => {
    fc.assert(
      fc.property(
        count,
        count,
        fc.constantFrom(null, undefined, Number.NaN, -1, { value: null, reason: 'x' }),
        (a, b, bad) => {
          for (const counts of [
            { rising: bad, flat: a, falling: b },
            { rising: a, flat: bad, falling: b },
            { rising: a, flat: b, falling: bad },
          ]) {
            const result = breadthSegments(counts)
            expect(result.share).toBeNull()
            expect(result.segments).toEqual([])
          }
        },
      ),
      params,
    )
  })

  it('弧上的点都在半径 40 的圆上；半圆的点都不低于圆心（不画到下半圈）', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.constantFrom('half' as const, 'ring' as const),
        (t, shape) => {
          const p = breadthPoint(t, shape)
          expect(Math.abs(Math.hypot(p.x - 50, p.y - 50) - 40)).toBeLessThan(1e-9)
          if (shape === 'half') expect(p.y).toBeLessThanOrEqual(50 + 1e-9)
        },
      ),
      params,
    )
  })

  it('非零家数的段一定画得出来：弧长 > 0、不低于最短段长，次序不乱、不越出 [0,1]（占比极小的段不会被缝吃掉）', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('half' as const, 'ring' as const),
        fc.integer({ min: 0, max: 1_000_000 }),
        fc.integer({ min: 0, max: 1_000_000 }),
        fc.integer({ min: 0, max: 1_000_000 }),
        (shape, rising, flat, falling) => {
          const { segments } = breadthSegments({ rising, flat, falling })
          const drawn = breadthDrawn(segments, shape)
          const nonzero = [rising, flat, falling].filter((n) => n > 0).length
          expect(drawn).toHaveLength(nonzero)
          let last = 0
          for (const arc of drawn) {
            expect(arc.to - arc.from).toBeGreaterThan(0)
            expect(arc.from).toBeGreaterThanOrEqual(last - EPS)
            expect(breadthArc(arc.from, arc.to, shape)).not.toBe('')
            last = arc.to
          }
          if (drawn.length > 0) expect(last).toBeLessThanOrEqual(1 + EPS)
        },
      ),
      params,
    )
    // 具体的一例：1 家平盘对 30 万家，原先被缝整段吃掉。
    const tiny = breadthDrawn(breadthSegments({ rising: 300_000, flat: 1, falling: 300_000 }).segments, 'half')
    expect(tiny.map((arc) => arc.key)).toEqual(['rising', 'flat', 'falling'])
  })

  it('缝从段里扣：段比两道缝还短就不画，否则画', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 0.2, noNaN: true }),
        fc.double({ min: 0, max: 0.05, noNaN: true }),
        (from, len, gap) => {
          const to = Math.min(1, from + len)
          const d = breadthArc(from, to, 'half', gap)
          if (to - from - 2 * gap <= 1e-6) expect(d).toBe('')
          else expect(d.startsWith('M ')).toBe(true)
        },
      ),
      params,
    )
  })
})

// 交易时间里的随机时刻（含竞价与午休、个别越界）。
const clock = fc
  .integer({ min: 9 * 60 + 10, max: 15 * 60 + 5 })
  .chain((m) => fc.integer({ min: 0, max: 59 }).map((s) => `${formatClock(m)}:${String(s).padStart(2, '0')}`))
const eventArb: fc.Arbitrary<LimitUpEvent> = fc.record({
  code: fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'),
  time: clock,
  kind: fc.constantFrom('seal' as const, 'break' as const),
})

describe('涨停瀑布：累计与回落', () => {
  it('逐桶守恒：after = before + 封 − 炸，下一桶 before = 上一桶 after；在板数在 [0, 票数] 里；收尾 = 独立数出的在板票数', () => {
    fc.assert(
      fc.property(fc.array(eventArb, { maxLength: 60 }), (events) => {
        const result = limitUpWaterfall(events)
        const codes = new Set(events.map((e) => e.code)).size
        let prev = 0
        for (const b of result.buckets) {
          expect(b.before).toBe(prev)
          expect(b.top).toBe(b.before + b.sealed)
          expect(b.after).toBe(b.top - b.broken)
          expect(b.after).toBeGreaterThanOrEqual(0)
          expect(b.top).toBeLessThanOrEqual(codes)
          expect(b.top).toBeLessThanOrEqual(result.peak)
          prev = b.after
        }
        expect(result.total).toBe(prev)
        // 独立算：按时刻稳定排序后逐只走状态机，最后一个有效事件是封板的就在板。
        const valid = events
          .map((e, i) => ({ e, i, at: parseClock(e.time) }))
          .filter((x) => waterfallBucketOf(x.at) !== null)
          .sort((a, b) => a.at! - b.at! || a.i - b.i)
        const state = new Map<string, boolean>()
        for (const { e } of valid) state.set(e.code, e.kind === 'seal')
        expect(result.total).toBe([...state.values()].filter(Boolean).length)
        expect(result.dropped + valid.length).toBe(events.length)
        expect(result.sealed + result.broken + result.ignored).toBe(valid.length)
        expect(result.sealed - result.broken).toBe(result.total)
      }),
      params,
    )
  })

  it('桶按时刻严格递增、位置在 [0,1] 且不减；09:30 前并进 09:30，午休并进 11:30', () => {
    fc.assert(
      fc.property(fc.array(eventArb, { maxLength: 60 }), (events) => {
        const { buckets } = limitUpWaterfall(events)
        for (let i = 1; i < buckets.length; i++) {
          expect(buckets[i]!.minutes).toBeGreaterThan(buckets[i - 1]!.minutes)
          expect(buckets[i]!.x).toBeGreaterThanOrEqual(buckets[i - 1]!.x)
        }
        for (const b of buckets) {
          expect(b.x).toBeGreaterThanOrEqual(0)
          expect(b.x).toBeLessThanOrEqual(1)
          expect(b.minutes >= 9 * 60 + 30 && b.minutes <= 15 * 60).toBe(true)
          expect(b.minutes > 11 * 60 + 30 && b.minutes < 13 * 60).toBe(false)
        }
      }),
      params,
    )
  })

  it('打乱同一只票以外的次序不改结果（只有时刻决定次序）', () => {
    fc.assert(
      fc.property(fc.uniqueArray(eventArb, { maxLength: 30, selector: (e) => e.time }), (events) => {
        const a = limitUpWaterfall(events)
        const b = limitUpWaterfall(events.toReversed())
        expect(b.buckets).toEqual(a.buckets)
      }),
      params,
    )
  })
})

const money = fc.double({ min: 1e8, max: 3e12, noNaN: true })
const sessionClock = fc.integer({ min: 9 * 60 + 36, max: 14 * 60 + 59 }).map(formatClock)

describe('外推预测', () => {
  it('同时刻比法：预测 = 昨日全天 × 今 ÷ 昨同刻；对今日成交线性（乘 k 预测也乘 k）；比 = 1 时预测 = 昨日全天', () => {
    fc.assert(
      fc.property(
        money,
        money,
        fc.double({ min: 0.05, max: 1, noNaN: true }),
        sessionClock,
        fc.double({ min: 0.1, max: 10, noNaN: true }),
        (today, total, part, time, k) => {
          const same = total * part
          const r = turnoverForecast({ today, yesterdaySameTime: same, yesterdayTotal: total, time })
          expect(r.method).toBe('sameTime')
          expect(Math.abs(r.forecast! - (total * today) / same) / r.forecast!).toBeLessThan(1e-9)
          const scaled = turnoverForecast({ today: today * k, yesterdaySameTime: same, yesterdayTotal: total, time })
          expect(Math.abs(scaled.forecast! - r.forecast! * k) / scaled.forecast!).toBeLessThan(1e-9)
          expect(r.forecast!).toBeGreaterThanOrEqual(today * (1 - 1e-12))
          const flat = turnoverForecast({ today: same, yesterdaySameTime: same, yesterdayTotal: total, time })
          expect(Math.abs(flat.forecast! - total) / total).toBeLessThan(1e-9)
        },
      ),
      params,
    )
  })

  it('时间比法：没有昨日数时预测 = 今 ÷ 进度，且不小于今；收盘后预测 = 今；开盘前没有预测', () => {
    fc.assert(
      fc.property(money, sessionClock, (today, time) => {
        const r = turnoverForecast({ today, time })
        const progress = sessionProgress(time)!
        expect(r.method).toBe('elapsed')
        expect(Math.abs(r.forecast! - today / progress) / r.forecast!).toBeLessThan(1e-9)
        expect(r.forecast!).toBeGreaterThanOrEqual(today)
        expect(turnoverForecast({ today, time: '15:00' }).forecast).toBe(today)
        expect(
          turnoverForecast({ today, time: '09:25', yesterdayTotal: today, yesterdaySameTime: today }).forecast,
        ).toBeNull()
      }),
      params,
    )
  })

  it('开盘头几分钟（不到 minElapsed 个交易分钟）两种算法都不出预测；够了才出', () => {
    fc.assert(
      fc.property(
        money,
        money,
        fc.integer({ min: 1, max: 30 }),
        fc.integer({ min: 0, max: 40 }),
        (today, total, minElapsed, at) => {
          const time = `${formatClock(9 * 60 + 30 + at)}`
          const same = total * 0.1
          const withYesterday = turnoverForecast({
            today,
            yesterdaySameTime: same,
            yesterdayTotal: total,
            time,
            minElapsed,
          })
          const without = turnoverForecast({ today, time, minElapsed })
          if (at === 0) return
          if (at < minElapsed) {
            expect(withYesterday.forecast).toBeNull()
            expect(withYesterday.method).toBeNull()
            expect(without.forecast).toBeNull()
          } else {
            expect(withYesterday.method).toBe('sameTime')
            expect(without.method).toBe('elapsed')
          }
        },
      ),
      params,
    )
  })

  it('进度随时刻不减，午休不走', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 9 * 60, max: 15 * 60 + 30 }),
        fc.integer({ min: 9 * 60, max: 15 * 60 + 30 }),
        (a, b) => {
          const [lo, hi] = a <= b ? [a, b] : [b, a]
          expect(sessionProgress(formatClock(lo))!).toBeLessThanOrEqual(sessionProgress(formatClock(hi))!)
        },
      ),
      params,
    )
    expect(sessionProgress('12:10')).toBe(0.5)
    expect(sessionProgress('13:00')).toBe(0.5)
  })

  it('不传时刻：昨日数有效照旧用同时刻比法出数（#455）；没有昨日数才不出', () => {
    expect(turnoverForecast({ today: 200, yesterdaySameTime: 100, yesterdayTotal: 1000 })).toEqual({
      forecast: 2000,
      ratio: 2,
      diff: 100,
      method: 'sameTime',
      progress: null,
    })
    fc.assert(
      fc.property(money, money, fc.double({ min: 0.05, max: 1, noNaN: true }), (today, total, part) => {
        const same = total * part
        const r = turnoverForecast({ today, yesterdaySameTime: same, yesterdayTotal: total, time: null })
        expect(r.method).toBe('sameTime')
        expect(Math.abs(r.forecast! - (total * today) / same) / r.forecast!).toBeLessThan(1e-9)
      }),
      params,
    )
    // 时间比法离不开进度：没有时刻也没有昨日数就算不出。
    expect(turnoverForecast({ today: 200 }).forecast).toBeNull()
    expect(turnoverForecast({ today: 200, yesterdaySameTime: 100 }).method).toBeNull()
  })

  it('今日取不到、昨同刻 > 昨全天：没有预测', () => {
    expect(turnoverForecast({ today: null, time: '10:00' }).forecast).toBeNull()
    expect(
      turnoverForecast({ today: 5e11, yesterdaySameTime: 9e11, yesterdayTotal: 8e11, time: '10:00' }).forecast,
    ).toBeNull()
  })
})

const auctionPoint: fc.Arbitrary<AuctionPoint> = fc.record({
  time: fc.integer({ min: 0, max: 600 }).map((s) => {
    const m = 9 * 60 + 15 + Math.floor(s / 60)
    return `${formatClock(m)}:${String(s % 60).padStart(2, '0')}`
  }),
  price: fc.double({ min: 1, max: 100, noNaN: true }),
  volume: fc.option(fc.integer({ min: 0, max: 1e6 }), { nil: null }),
})

describe('台阶小图采样', () => {
  it('采样是原序列按次序的子序列；首末点、全局最高最低都留着；点数 ≤ 4 × 列数（或原样）', () => {
    fc.assert(
      fc.property(fc.array(auctionPoint, { maxLength: 400 }), fc.integer({ min: 1, max: 120 }), (points, columns) => {
        const steps = auctionSteps(points)
        const sampled = sampleSteps(steps, columns)
        let j = 0
        for (const s of sampled) {
          while (j < steps.length && steps[j] !== s) j++
          expect(j).toBeLessThan(steps.length)
          j++
        }
        if (steps.length === 0) {
          expect(sampled).toEqual([])
          return
        }
        expect(sampled[0]).toBe(steps[0])
        expect(sampled.at(-1)).toBe(steps.at(-1))
        const prices = steps.map((s) => s.price)
        const kept = sampled.map((s) => s.price)
        expect(Math.max(...kept)).toBe(Math.max(...prices))
        expect(Math.min(...kept)).toBe(Math.min(...prices))
        if (steps.length > 2 * columns) expect(sampled.length).toBeLessThanOrEqual(4 * columns)
        else expect(sampled).toEqual(steps)
      }),
      params,
    )
  })
})

const tiersArb: fc.Arbitrary<AuctionTier[]> = fc
  .uniqueArray(fc.integer({ min: 0, max: 100 }), { minLength: 5, maxLength: 5 })
  .map((mins) => mins.map((min, i) => ({ key: `t${i}`, label: `档${i}`, min })))

describe('五档划分', () => {
  it('每个分数至多落进一档：落进的档 min ≤ 分数，且没有更高的档也满足；比最低档还低是 null', () => {
    fc.assert(
      fc.property(tiersArb, fc.double({ min: -20, max: 120, noNaN: true }), (tiers, score) => {
        const key = auctionTierOf(score, tiers)
        const ok = tiers.filter((t) => t.min <= score)
        if (ok.length === 0) {
          expect(key).toBeNull()
          return
        }
        const best = ok.reduce((a, b) => (b.min > a.min ? b : a))
        expect(key).toBe(best.key)
      }),
      params,
    )
  })

  it('分档单调：分数高的档不低于分数低的档', () => {
    fc.assert(
      fc.property(
        tiersArb,
        fc.double({ min: 0, max: 100, noNaN: true }),
        fc.double({ min: 0, max: 100, noNaN: true }),
        (tiers, a, b) => {
          const minOf = (s: number) => tiers.find((t) => t.key === auctionTierOf(s, tiers))?.min ?? -Infinity
          const [lo, hi] = a <= b ? [a, b] : [b, a]
          expect(minOf(hi)).toBeGreaterThanOrEqual(minOf(lo))
        },
      ),
      params,
    )
  })

  it('key 叫 constructor、toString 的档：不被原型链上的同名属性算进计数，也不抛', () => {
    const tiers: AuctionTier[] = [
      { key: 'constructor', label: 'c', min: 50 },
      { key: 'high', label: 'h', min: 80 },
    ]
    const { counts, none } = auctionTierCounts(['constructor', 'toString', '__proto__', 'high'], tiers, (row) => row)
    expect(counts).toEqual({ constructor: 1, high: 1 })
    expect(none).toBe(2)
    expect(Object.getPrototypeOf(counts)).toBe(Object.prototype)
  })

  it('选了 none 档就筛出没落档的行（tierOf 返回 null）；和别的档一起选是并集；不选是全部', () => {
    fc.assert(
      fc.property(
        tiersArb,
        fc.array(fc.option(fc.double({ min: -20, max: 120, noNaN: true }), { nil: null }), { maxLength: 80 }),
        fc.subarray(['t0', 't1', 't2', 't3', 't4']),
        (tiers, scores, picked) => {
          const tierOf = (s: number | null) => auctionTierOf(s, tiers)
          const { counts, none } = auctionTierCounts(scores, tiers, tierOf)
          const onlyNone = filterByTier(scores, [AUCTION_TIER_NONE], tierOf)
          expect(onlyNone).toHaveLength(none)
          expect(onlyNone.every((s) => tierOf(s) === null)).toBe(true)
          const both = filterByTier(scores, [...picked, AUCTION_TIER_NONE], tierOf)
          expect(both).toHaveLength(none + picked.reduce((sum, k) => sum + counts[k]!, 0))
        },
      ),
      params,
    )
  })

  it('计数是一个划分：各档加上没落档的 = 行数；按档筛出的行数 = 选中各档计数之和', () => {
    fc.assert(
      fc.property(
        tiersArb,
        fc.array(fc.option(fc.double({ min: -20, max: 120, noNaN: true }), { nil: null }), { maxLength: 80 }),
        fc.subarray(['t0', 't1', 't2', 't3', 't4']),
        (tiers, scores, picked) => {
          const tierOf = (s: number | null) => auctionTierOf(s, tiers)
          const { counts, none } = auctionTierCounts(scores, tiers, tierOf)
          expect(Object.values(counts).reduce((a, b) => a + b, 0) + none).toBe(scores.length)
          const shown = filterByTier(scores, picked, tierOf)
          expect(shown.length).toBe(
            picked.length === 0 ? scores.length : picked.reduce((sum, k) => sum + counts[k]!, 0),
          )
        },
      ),
      params,
    )
  })
})
