// SPDX-License-Identifier: MIT
// 行情场景库（#347 S1）的性质测试：任意种子下每个场景都守住自己的不变量，且场景各自压的那件事真的发生了。
// 用例数默认每条 40（一万根的场景也在里面），FC_RUNS 覆盖；FC_SEED 复现失败。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { checkScenario, limitBand, scenario, scenarioIds, toCandles } from './index.ts'
import type { Scenario, ScenarioEventKind } from './types.ts'

const RUNS = Number(process.env.FC_RUNS ?? 40)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }
const seedArb = fc.integer({ min: 0, max: 2 ** 31 - 1 })

const at = (s: Scenario, kind: ScenarioEventKind) =>
  s.events.filter((e) => e.kind === kind).map((e) => s.bars[e.index]!)

describe('行情场景库：性质（fast-check）', () => {
  it('任意种子、任意场景，场景自己的不变量全过', () => {
    fc.assert(
      fc.property(seedArb, fc.constantFrom(...scenarioIds), (seed, id) => {
        expect(checkScenario(scenario(id, { seed }))).toEqual([])
      }),
      params,
    )
  })

  it('确定性：同一个种子两次生成一模一样', () => {
    fc.assert(
      fc.property(seedArb, fc.constantFrom(...scenarioIds), (seed, id) => {
        expect(scenario(id, { seed })).toEqual(scenario(id, { seed }))
      }),
      params,
    )
  })

  it('涨停封板：有封板、炸板、回封三个时刻；封板那根收在涨停价，炸板那根收在板下，收盘封着', () => {
    fc.assert(
      fc.property(seedArb, (seed) => {
        const s = scenario('cn-limit-up-seal', { seed })
        const [seal] = at(s, 'limit-up')
        const [broke] = at(s, 'limit-break')
        const [reseal] = at(s, 'limit-reseal')
        expect(seal?.limit).toBe('up')
        expect(broke?.limit).toBe(null)
        expect(reseal?.limit).toBe('up')
        expect(s.bars.at(-1)?.limit).toBe('up')
      }),
      params,
    )
  })

  it('*ST：±5% 的板，一天里涨停、跌停都碰到', () => {
    fc.assert(
      fc.property(seedArb, (seed) => {
        const s = scenario('cn-st-long-name', { seed })
        expect(s.instrument.limitPct).toBe(5)
        expect(s.bars.some((b) => b.limit === 'up') && s.bars.some((b) => b.limit === 'down')).toBe(true)
      }),
      params,
    )
  })

  it('一字跌停：开盘那根四价都是跌停价；开板那根不再收在跌停', () => {
    fc.assert(
      fc.property(seedArb, (seed) => {
        const s = scenario('cn-limit-down-open', { seed })
        const first = s.bars[0]!
        expect(new Set([first.open, first.high, first.low, first.close, first.band?.[0]]).size).toBe(1)
        expect(at(s, 'limit-open')[0]?.limit).toBe(null)
      }),
      params,
    )
  })

  it('跳空：向上跳空那根最低高于前一根最高，向下反之', () => {
    fc.assert(
      fc.property(seedArb, (seed) => {
        const s = scenario('cn-gap', { seed })
        for (const e of s.events) {
          const bar = s.bars[e.index]!
          const prev = s.bars[e.index - 1]!
          if (e.kind === 'gap-up') expect(bar.low!).toBeGreaterThan(prev.high!)
          if (e.kind === 'gap-down') expect(bar.high!).toBeLessThan(prev.low!)
        }
      }),
      params,
    )
  })

  it('停牌、熔断：停的那段是缺值不是 0，toCandles 把它们丢掉', () => {
    for (const id of ['cn-halt-resume', 'index-circuit-breaker'] as const) {
      const s = scenario(id)
      const halted = s.bars.filter((b) => b.phase === 'halted')
      expect(halted.length).toBeGreaterThan(0)
      expect(halted.every((b) => b.close === null && b.volume === 0)).toBe(true)
      expect(toCandles(s)).toHaveLength(s.bars.length - halted.length)
    }
  })

  it('期货夜盘：有过零点的 K 线，且它的交易日是下一天', () => {
    const s = scenario('futures-night-session')
    const crossed = s.bars.filter((b) => new Date((b.time + 8 * 3600) * 1000).toISOString().slice(0, 10) < b.tradingDay)
    expect(crossed.length).toBeGreaterThan(0)
  })

  it('负价：跌穿零那一根之后收盘是负数', () => {
    fc.assert(
      fc.property(seedArb, (seed) => {
        const s = scenario('futures-negative-price', { seed })
        expect(s.bars.at(-1)!.close!).toBeLessThan(0)
        expect(at(s, 'zero-cross').length).toBeGreaterThan(0)
      }),
      params,
    )
  })

  it('8 位小数：价格保留 8 位且不出现浮点尾巴', () => {
    const s = scenario('crypto-micro-price')
    for (const bar of s.bars) expect(Number(bar.close!.toFixed(8))).toBe(bar.close)
    expect(s.bars.some((b) => b.close! < 0.0001)).toBe(true)
  })

  it('A 股涨跌停价：前收 × (1 ± 幅度) 四舍五入到分，用整数算不受浮点误差影响', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10_000_000 }), fc.constantFrom(5, 10, 20, 30), (prev, pct) => {
        const [down, up] = limitBand(prev, pct)
        // 期望值用 BigInt 与字符串算：x = prev × (100 ± pct)，单位是「分 × 100」，看末两位决定进不进位。
        const round = (num: bigint) => Number(num / 100n) + (Number(num % 100n) >= 50 ? 1 : 0)
        expect(up).toBe(round(BigInt(prev) * BigInt(100 + pct)))
        expect(down).toBe(round(BigInt(prev) * BigInt(100 - pct)))
      }),
      { ...params, numRuns: RUNS * 10 },
    )
  })

  it('空场景与一万根：长度对得上', () => {
    expect(scenario('empty').bars).toEqual([])
    expect(scenario('ten-thousand-bars').bars).toHaveLength(10_000)
  })
})
