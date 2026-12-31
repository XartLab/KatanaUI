// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { EmphasisProvider } from '../layout/emphasis.tsx'
import { describe, expect, it } from 'vite-plus/test'
import { RangeScrubber } from './range-scrubber.tsx'
import {
  SCRUB_TICKS,
  presetRange,
  scrubBars,
  scrubClock,
  scrubIndex,
  scrubNow,
  scrubRange,
  scrubRangeOf,
  shiftRange,
} from './range-scrubber-model.ts'

// KatanaUI #11 第 6 项：区间时间轴。示例数据，金额是编的。

describe('区间时间轴的纯函数', () => {
  it('scrubIndex：09:30 是 0、11:30 与 13:00 都是 120、15:00 是 240，午休里的时刻贴到 11:30、09:25–09:30 贴到 09:30，竞价与盘后返回 null', () => {
    expect(scrubIndex('09:30')).toBe(0)
    expect(scrubIndex('10:15')).toBe(45)
    expect(scrubIndex('11:30')).toBe(120)
    expect(scrubIndex('12:10')).toBe(120)
    expect(scrubIndex('13:00')).toBe(120)
    expect(scrubIndex('14:00')).toBe(180)
    expect(scrubIndex('15:00')).toBe(240)
    expect(scrubIndex('09:27')).toBe(0)
    expect(scrubIndex('09:20')).toBeNull()
    expect(scrubIndex('15:01')).toBeNull()
    expect(scrubIndex('nope')).toBeNull()
  })

  it('scrubClock：午休那一点起点写 13:00、终点写 11:30；越界夹住', () => {
    expect(scrubClock(0)).toBe('09:30')
    expect(scrubClock(45)).toBe('10:15')
    expect(scrubClock(120, 'low')).toBe('13:00')
    expect(scrubClock(120, 'high')).toBe('11:30')
    expect(scrubClock(150)).toBe('13:30')
    expect(scrubClock(240)).toBe('15:00')
    expect(scrubClock(999)).toBe('15:00')
    expect(scrubClock(-5)).toBe('09:30')
  })

  it('scrubRange：两端排好、夹在 0 到 now 之间（还没到的时刻选不了）', () => {
    expect(scrubRange([90, 30], 240)).toEqual([30, 90])
    expect(scrubRange([30, 200], 72)).toEqual([30, 72])
    expect(scrubRange([100, 200], 72)).toEqual([72, 72])
    expect(scrubRangeOf(['10:00', 'bad'], 72)).toEqual([30, 72])
  })

  it('scrubNow：不给是全天，给了按它，写不对按全天', () => {
    expect(scrubNow(undefined)).toBe(240)
    expect(scrubNow('10:42')).toBe(72)
    expect(scrubNow('bad')).toBe(240)
  })

  it('shiftRange：整段平移宽度不变，撞到 0 或 now 就停', () => {
    expect(shiftRange([30, 60], 15, 240)).toEqual([45, 75])
    expect(shiftRange([30, 60], -100, 240)).toEqual([0, 30])
    expect(shiftRange([30, 60], 100, 72)).toEqual([42, 72])
  })

  it('presetRange：从 now 往回数 N 个交易分钟（跨午休不算午休），不早于 09:30', () => {
    expect(presetRange(15, 72)).toEqual([57, 72])
    expect(presetRange(30, 130)).toEqual([100, 130])
    expect(scrubClock(100, 'low')).toBe('11:10')
    expect(presetRange(60, 20)).toEqual([0, 20])
  })

  it('scrubBars：每根画到下一个点（最后一根画一个常规间隔），按最高那根归一；丢掉写不对与盘外的点，取不到的不画', () => {
    const bars = scrubBars([
      { time: '09:35', value: 2e8 },
      { time: '09:30', value: 4e8 },
      { time: '09:40', value: null },
      { time: '09:20', value: 9e9 },
      { time: '09:45', value: -1e8 },
    ])
    expect(bars.map((bar) => bar.index)).toEqual([0, 5, 15])
    expect(bars[0]).toEqual({ x0: 0, x1: 5 / 240, share: 1, index: 0 })
    expect(bars[1]!.share).toBe(0.5)
    // 最后一根画一个常规间隔（相邻点间隔的中位数，这里 5 分钟），跟前面的柱一样宽（#499 以前画 1 分钟）。
    expect(bars[2]!.x1 - bars[2]!.x0).toBeCloseTo(5 / 240)
  })

  it('刻度每半小时一根，整点与 11:30/13:00 是大刻度', () => {
    expect(SCRUB_TICKS).toHaveLength(9)
    expect(SCRUB_TICKS.filter((tick) => tick.major).map((tick) => Math.round(tick.at * 240))).toEqual([
      0, 60, 120, 180, 240,
    ])
  })
})

describe('RangeScrubber 渲染', () => {
  const html = renderToStaticMarkup(
    <RangeScrubber
      now="10:42"
      defaultValue={['10:00', '11:00']}
      presets={[15, 30, 60]}
      metrics={['change', 'net', 'strength']}
      bars={[
        { time: '09:30', value: 3e8 },
        { time: '10:10', value: 1e8 },
      ]}
    />,
  )

  it('选区夹在「现在」之前：终点把手停在 10:42，读数写交易分钟', () => {
    expect(html).toContain('aria-valuetext="10:00"')
    expect(html).toContain('aria-valuetext="10:42"')
    expect(html).not.toContain('aria-valuetext="11:00"')
    expect(html).toContain('10:00–10:42 · 42 分钟')
  })

  it('「现在」之后盖一层斜纹，从 72/240 处开始；全天时没有', () => {
    expect(html).toMatch(/data-slot="range-scrubber-future"[^>]*left:30%/)
    expect(renderToStaticMarkup(<RangeScrubber />)).not.toContain('range-scrubber-future')
  })

  it('两个把手是 role=slider，带读屏名；快捷钮与口径切换各一组', () => {
    expect(html.match(/role="slider"/g)).toHaveLength(2)
    expect(html).toContain('aria-label="区间起点"')
    expect(html).toContain('aria-label="区间终点"')
    expect(html).toContain('aria-label="快捷区间"')
    expect(html).toContain('近 15 分')
    expect(html).toContain('近 1 小时')
    expect(html).toContain('aria-label="统计口径"')
    for (const name of ['涨幅', '净额', '强度']) expect(html).toContain(name)
  })

  it('选区里的柱子亮、外面的暗；刻度写 11:30/13:00', () => {
    expect(html.match(/data-in="true"/g)).toHaveLength(1)
    expect(html.match(/data-in="false"/g)).toHaveLength(1)
    expect(html).toContain('11:30/13:00')
  })

  it('没有 presets 与 metrics 时不画那两组', () => {
    const bare = renderToStaticMarkup(<RangeScrubber />)
    expect(bare).not.toContain('快捷区间')
    expect(bare).not.toContain('统计口径')
    expect(bare).toContain('09:30–15:00 · 240 分钟')
  })
})

// #499 最坏情况（break-ui）：现在早于开盘、停牌整段缺、背景柱给了却没有一个能画的值。
describe('RangeScrubber 最坏情况', () => {
  it('scrubNow：「现在」早于 09:30（竞价、盘前）是 0，不当成全天；15:00 之后是全天', () => {
    expect(scrubNow('09:20')).toBe(0)
    expect(scrubNow('08:05')).toBe(0)
    expect(scrubNow('15:30')).toBe(240)
  })

  it('scrubBars：停牌整段缺点时，缺口前那根只画一个常规间隔，不一直拉到复牌', () => {
    const points = [0, 5, 10, 15, 20, 25, 30, 60, 65, 70].map((index) => ({
      time: scrubClock(index, 'low'),
      value: 1e8,
    }))
    const bars = scrubBars(points)
    const before = bars.find((bar) => bar.index === 30)!
    expect((before.x1 - before.x0) * 240).toBeCloseTo(5)
    // 跨午休不算缺口：11:25 那根画到 11:30（午休不占宽度）。
    const lunch = scrubBars([115, 120, 125].map((index) => ({ time: scrubClock(index, 'low'), value: 1 })))
    expect((lunch[0]!.x1 - lunch[0]!.x0) * 240).toBeCloseTo(5)
    // 15:00 那个点画成最后一分钟，不伸出轴；给了「现在」，最后一根不画过它。
    const close = scrubBars([{ time: '15:00', value: 1 }])[0]!
    expect([close.x0 * 240, close.x1 * 240]).toEqual([239, 240])
    const live = scrubBars(
      [0, 5, 10].map((index) => ({ time: scrubClock(index), value: 1 })),
      12,
    )
    expect(live[2]!.x1 * 240).toBe(12)
  })

  it('背景柱给了却没有一个能画的值（空数组、整天取不到）：轨道里写「暂无数据」；全是 0 是真的没成交，不写', () => {
    const empty = (bars: { time: string; value: number | null }[]) =>
      renderToStaticMarkup(<RangeScrubber bars={bars} />).includes('data-slot="range-scrubber-empty"')
    expect(empty([])).toBe(true)
    expect(
      empty([
        { time: '09:30', value: null },
        { time: '09:31', value: Number.NaN },
      ]),
    ).toBe(true)
    expect(empty([{ time: '09:30', value: 0 }])).toBe(false)
    expect(empty([{ time: '09:30', value: 3e8 }])).toBe(false)
    expect(renderToStaticMarkup(<RangeScrubber />)).not.toContain('range-scrubber-empty')
    expect(renderToStaticMarkup(<RangeScrubber bars={[]} />)).toContain('暂无数据')
  })

  it('「现在」早于开盘：读数写「未开盘」，整条盖斜纹，快捷钮一个都不按下且不可点', () => {
    const html = renderToStaticMarkup(<RangeScrubber now="09:20" presets={[5, 15]} />)
    expect(html).toContain('未开盘')
    expect(html).not.toContain('240 分钟')
    expect(html).toMatch(/data-slot="range-scrubber-future"[^>]*left:0%/)
    expect(html).not.toContain('aria-pressed="true"')
    expect(html.match(/<button[^>]*disabled/g)?.length).toBe(2)
  })
})

it('分量 compact 标在根上，标准时不标', () => {
  expect(renderToStaticMarkup(<RangeScrubber />)).not.toContain('data-emphasis')
  expect(
    renderToStaticMarkup(
      <EmphasisProvider value="compact">
        <RangeScrubber />
      </EmphasisProvider>,
    ),
  ).toContain('data-emphasis="compact"')
})
