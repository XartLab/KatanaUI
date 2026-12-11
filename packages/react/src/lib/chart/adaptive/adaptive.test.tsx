// SPDX-License-Identifier: MIT
// 图表自适应解释（实验，#396）的性质：硬约束不被学穿、关着等于默认、同样的反馈序列结果一样、事实能回溯到输入、存档坏了当没学过。
import fc from 'fast-check'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { chartTierParts, type ChartTier } from '../chart-kit/use-chart-tier.ts'
import type { StorageLike } from '../../use-persisted-state.ts'
import { collectFacts, DENSITIES, DENSITY_LIMIT, explain, EXPLAIN_LEVELS, type ExplainLevel } from './explain-model.ts'
import {
  constrain,
  DEFAULT_DENSITY,
  DEFAULT_LEVEL,
  emptyPreference,
  isPreference,
  learn,
  learned,
  type Signal,
} from './learner.ts'
import type { ChartSemantics } from './semantics.ts'
import { ADAPTIVE_STORE_VERSION, adaptiveStoreKey, useAdaptiveExplain } from './use-adaptive-explain.ts'

const level = fc.constantFrom(...EXPLAIN_LEVELS)
const signal: fc.Arbitrary<Signal> = fc.oneof(
  level.map((l) => ({ type: 'setLevel' as const, level: l })),
  fc.constant({ type: 'dismiss' as const }),
  fc.constant({ type: 'more' as const }),
  fc.constant({ type: 'keep' as const }),
)
const tier = fc.constantFrom<ChartTier>('full', 'compact', 'minimal')
const series = fc.array(fc.oneof(fc.constant(null), fc.double({ min: -1e9, max: 1e9, noNaN: true })), { maxLength: 60 })
const semantics: fc.Arbitrary<ChartSemantics> = fc.record({
  kind: fc.constant('t'),
  measure: fc.constantFrom('level', 'change', 'ratio', 'count'),
  better: fc.constantFrom('higher', 'lower', 'neutral'),
  baseline: fc.option(fc.double({ min: -1e6, max: 1e6, noNaN: true }), { nil: undefined }),
  normal: fc.option(
    fc
      .tuple(fc.double({ min: -1e6, max: 1e6, noNaN: true }), fc.double({ min: 0, max: 1e6, noNaN: true }))
      .map(([from, w]) => ({ from, to: from + w })),
    { nil: undefined },
  ),
}) as fc.Arbitrary<ChartSemantics>

const replay = (signals: readonly Signal[]) =>
  signals.reduce((pref, s) => learn(pref, s, learned(pref)), emptyPreference())

describe('本地学习', () => {
  it('任何反馈序列：学到的档都在选项里；不画标注的档一律是 0 层', () => {
    fc.assert(
      fc.property(fc.array(signal, { maxLength: 200 }), tier, (signals, t) => {
        const choice = learned(replay(signals))
        expect(EXPLAIN_LEVELS).toContain(choice.level)
        expect(DENSITIES).toContain(choice.density)
        const shown = constrain(choice, chartTierParts(t))
        if (!chartTierParts(t).annotations) expect(shown.level).toBe(0)
        else expect(shown).toEqual(choice)
      }),
    )
  })

  it('同样的反馈序列，结果一样；存档读回去还是合法的偏好', () => {
    fc.assert(
      fc.property(fc.array(signal, { maxLength: 100 }), (signals) => {
        const a = replay(signals)
        expect(replay(signals)).toEqual(a)
        expect(isPreference(JSON.parse(JSON.stringify(a)))).toBe(true)
      }),
    )
  })

  it('一次误点不改样子，两次同向才改', () => {
    for (const l of EXPLAIN_LEVELS.filter((x) => x !== DEFAULT_LEVEL)) {
      expect(learned(replay([{ type: 'setLevel', level: l }])).level).toBe(DEFAULT_LEVEL)
      expect(
        learned(
          replay([
            { type: 'setLevel', level: l },
            { type: 'setLevel', level: l },
          ]),
        ).level,
      ).toBe(l)
    }
    expect(learned(replay([{ type: 'dismiss' }])).density).toBe(DEFAULT_DENSITY)
    expect(learned(replay([{ type: 'dismiss' }, { type: 'dismiss' }])).density).toBe('low')
  })

  it('近来的习惯说了算：先 20 次要 3 层，后 40 次要 0 层，最后是 0 层', () => {
    const signals: Signal[] = [
      ...Array.from({ length: 20 }, () => ({ type: 'setLevel' as const, level: 3 as ExplainLevel })),
      ...Array.from({ length: 40 }, () => ({ type: 'setLevel' as const, level: 0 as ExplainLevel })),
    ]
    expect(learned(replay(signals)).level).toBe(0)
  })

  it('坏存档不认', () => {
    expect(isPreference(null)).toBe(false)
    expect(isPreference({ level: [1, 2], density: [0, 0, 0], n: 1 })).toBe(false)
    expect(isPreference({ level: [0, 0, 0, -1], density: [0, 0, 0], n: 1 })).toBe(false)
    expect(isPreference(emptyPreference())).toBe(true)
  })
})

describe('解释分层', () => {
  it('每个事实都指回输入里那个有效点；标注数不超过这档密度；层级 0 什么都不画', () => {
    fc.assert(
      fc.property(semantics, series, level, fc.constantFrom(...DENSITIES), (sem, values, l, d) => {
        for (const fact of collectFacts(sem, values)) expect(values[fact.index]).toBe(fact.value)
        const out = explain(sem, values, l, d)
        expect(out.annotations.length).toBeLessThanOrEqual(DENSITY_LIMIT[d])
        if (l === 0) expect(out.annotations).toEqual([])
        if (l < 2) expect(out.headline).toBeNull()
        expect(out.method).toBe(l === 3)
        if (out.headline) expect(out.headline.delta).toBe(out.headline.to - out.headline.from)
      }),
    )
  })

  it('最新值总在第一个；出了正常区间记连续几点', () => {
    const sem: ChartSemantics = { kind: 't', measure: 'ratio', better: 'lower', normal: { from: 0, to: 10 } }
    const facts = collectFacts(sem, [5, 6, 12, 14, null, 15])
    expect(facts[0]).toMatchObject({ type: 'latest', index: 5, value: 15 })
    expect(facts.find((f) => f.type === 'outside')).toMatchObject({ side: 'above', index: 2, run: 3, sentiment: 'bad' })
  })

  it('越过基准线取最近的一次', () => {
    const sem: ChartSemantics = { kind: 't', measure: 'change', better: 'higher', baseline: 0 }
    expect(collectFacts(sem, [1, -1, -2, 3, 4]).find((f) => f.type === 'cross')).toMatchObject({
      direction: 'up',
      index: 3,
      sentiment: 'good',
    })
  })
})

describe('钩子', () => {
  const memory = (init: Record<string, string> = {}): StorageLike => {
    const map = new Map(Object.entries(init))
    return {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    }
  }
  const sem: ChartSemantics = { kind: 'equity-curve', measure: 'level', better: 'higher' }
  const trained = JSON.stringify({
    v: ADAPTIVE_STORE_VERSION,
    value: { level: [0, 0, 0, 9], density: [0, 0, 9], n: 9 },
  })

  function Probe(props: { enabled: boolean; tier: ChartTier; storage: StorageLike }) {
    const a = useAdaptiveExplain({
      semantics: sem,
      values: [1, 3, 2],
      parts: chartTierParts(props.tier),
      enabled: props.enabled,
      storage: props.storage,
    })
    return <i>{`${a.level}/${a.density}/${a.samples}`}</i>
  }
  const run = (enabled: boolean, t: ChartTier, store: StorageLike) =>
    renderToStaticMarkup(<Probe enabled={enabled} tier={t} storage={store} />)

  it('关着：存档里学过什么都是默认档', () => {
    expect(run(false, 'full', memory({ [adaptiveStoreKey('equity-curve')]: trained }))).toContain(
      `${DEFAULT_LEVEL}/${DEFAULT_DENSITY}`,
    )
  })
  it('开着：用学到的档；变矮到不画标注时压成 0 层', () => {
    expect(run(true, 'full', memory({ [adaptiveStoreKey('equity-curve')]: trained }))).toContain('3/high/9')
    expect(run(true, 'compact', memory({ [adaptiveStoreKey('equity-curve')]: trained }))).toContain('0/high')
  })
  it('存档版本不符当没学过', () => {
    const old = JSON.stringify({
      v: ADAPTIVE_STORE_VERSION + 1,
      value: { level: [0, 0, 0, 9], density: [0, 0, 9], n: 9 },
    })
    expect(run(true, 'full', memory({ [adaptiveStoreKey('equity-curve')]: old }))).toContain(
      `${DEFAULT_LEVEL}/${DEFAULT_DENSITY}/0`,
    )
  })
})
