// SPDX-License-Identifier: MIT
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { createLinkHub, LinkGroupProvider } from '../../lib/link-group.tsx'
import { EventTimeline, type EventTimelineLabels } from './event-timeline.tsx'
import {
  GAP_FRACTION,
  reviewSession,
  linkedRange,
  reviewRange,
  brushSeconds,
  clock,
  clusterMarkers,
  markerRows,
  timelineTicks,
  timelineTipLayout,
  dayKey,
  dayMinuteToTime,
  fractionToMinute,
  gapBands,
  minuteOfDay,
  estimateLabelWidth,
  minuteToFraction,
  placeLabels,
  type SessionMinutes,
  type TimelineEvent,
} from './event-timeline-model.ts'

const at = (iso: string) => Date.parse(iso)
const CN: SessionMinutes = [
  [570, 690],
  [780, 900],
]

describe('事件标记浮层', () => {
  const viewport = { width: 1024, height: 768 }
  const noBars = { top: 0, bottom: 0 }
  const size = { width: 248, height: 52 }

  it('1024 × 768 靠底的 RUN 不再从 748 延伸到 800，滚动后按新锚点择边', () => {
    const run = { left: 436, right: 460, top: 700, bottom: 724 }
    const layout = timelineTipLayout(run, viewport, noBars)!
    const tip = layout.place(size)
    expect(tip.side).toBe('top')
    expect(tip.top + size.height).toBeLessThan(run.top)
    expect(tip.left + size.width / 2).toBe(448)
    const moved = timelineTipLayout({ ...run, top: 300, bottom: 324 }, viewport, noBars)!
    expect(moved.place(size).side).toBe('bottom')
    expect(timelineTipLayout(run, { width: 1024, height: 920 }, noBars)!.place(size).side).toBe('bottom')
  })

  it('窄屏贴边仍能放下，先扣固定栏，再用换行后的高度避免越界', () => {
    const partial = { left: -4, right: 20, top: 64, bottom: 88 }
    const layout = timelineTipLayout(partial, { width: 220, height: 280 }, { top: 48, bottom: 40 })!
    expect([layout.maxWidth, layout.maxHeight]).toEqual([188, 160])
    const tip = layout.place({ width: layout.maxWidth, height: 124 })
    expect(tip.left).toBe(16)
    expect(tip.top).toBeGreaterThanOrEqual(64)
    expect(tip.top + 124).toBeLessThanOrEqual(224)
  })

  it('锚点被固定栏完全盖住、滚出视口或面板折叠时不漂留提示', () => {
    const bars = { top: 48, bottom: 40 }
    const anchor = { left: 100, right: 124, top: 24, bottom: 48 }
    for (const box of [
      anchor,
      { ...anchor, top: 728, bottom: 752 },
      { ...anchor, left: 1024, right: 1048, top: 200, bottom: 224 },
      { ...anchor, top: 200, bottom: 200 },
    ]) {
      expect(timelineTipLayout(box, viewport, bars)).toBeNull()
    }
    expect(timelineTipLayout({ ...anchor, bottom: 49 }, viewport, bars)).not.toBeNull()
  })
})

describe('dayKey / clock / minuteOfDay', () => {
  it('同一刻在不同时区落在不同的天', () => {
    const t = at('2026-11-13T17:30:00Z')
    expect(dayKey(t, 'Asia/Shanghai')).toBe('2026-11-14')
    expect(dayKey(t, 'America/New_York')).toBe('2026-11-13')
    expect(clock(t, 'Asia/Shanghai')).toBe('01:30:00')
  })
  it('午夜是 00:00:00 不是 24:00:00；分钟数含秒', () => {
    expect(clock(at('2026-11-13T16:00:00Z'), 'Asia/Shanghai')).toBe('00:00:00')
    expect(minuteOfDay(at('2026-11-13T01:30:30Z'), 'Asia/Shanghai')).toBeCloseTo(570.5, 6)
  })
  it('dayMinuteToTime 是 minuteOfDay 的反函数', () => {
    const t = dayMinuteToTime('2026-11-13', 600, 'Asia/Shanghai')
    expect(t).toBe(at('2026-11-13T02:00:00Z'))
    expect(minuteOfDay(t, 'Asia/Shanghai')).toBe(600)
    expect(dayKey(dayMinuteToTime('2026-11-13', 30, 'Asia/Shanghai'), 'Asia/Shanghai')).toBe('2026-11-13')
  })
})

describe('轴：交易时段与压缩的午休', () => {
  it('开盘 0、收盘 1，时段外钳到边', () => {
    expect(minuteToFraction(570, CN)).toBe(0)
    expect(minuteToFraction(900, CN)).toBeCloseTo(1, 9)
    expect(minuteToFraction(500, CN)).toBe(0)
    expect(minuteToFraction(1000, CN)).toBe(1)
  })
  it('午休只占 GAP_FRACTION，上午下午各按分钟数等比', () => {
    const [band] = gapBands(CN)
    expect(band!.to - band!.from).toBeCloseTo(GAP_FRACTION, 9)
    expect(minuteToFraction(690, CN)).toBeCloseTo((1 - GAP_FRACTION) / 2, 9)
    expect(minuteToFraction(780, CN)).toBeCloseTo((1 - GAP_FRACTION) / 2 + GAP_FRACTION, 9)
    expect(minuteToFraction(735, CN)).toBeGreaterThan(minuteToFraction(690, CN))
    expect(minuteToFraction(735, CN)).toBeLessThan(minuteToFraction(780, CN))
  })
  it('位置与分钟互为反函数（时段内）', () => {
    for (const m of [570, 600, 689, 781, 840, 899]) {
      expect(fractionToMinute(minuteToFraction(m, CN), CN)).toBeCloseTo(m, 6)
    }
  })
  it('单段时段没有空档', () => {
    expect(gapBands([[0, 1440]])).toEqual([])
    expect(minuteToFraction(720, [[0, 1440]])).toBeCloseTo(0.5, 9)
  })
})

describe('clusterMarkers', () => {
  const ev = (id: string, iso: string, kind: TimelineEvent['kind'] = 'fill'): TimelineEvent => ({
    id,
    at: at(iso),
    kind,
    label: id,
  })
  it('同一分钟聚成一个，类别按优先级（异动 > 警报 > 成交 > run > 公告）', () => {
    const markers = clusterMarkers(
      [
        ev('a', '2026-11-13T01:43:05Z'),
        ev('b', '2026-11-13T01:43:40Z', 'anomaly'),
        ev('c', '2026-11-13T01:44:00Z', 'notice'),
      ],
      'Asia/Shanghai',
      CN,
    )
    expect(markers.map((m) => [m.events.map((e) => e.id), m.kind])).toEqual([
      [['a', 'b'], 'anomaly'],
      [['c'], 'notice'],
    ])
  })
  it('超过上限就把桶加倍再聚，直到放得下；事件一个不丢', () => {
    const events = Array.from({ length: 120 }, (_, i) =>
      ev(`e${i}`, new Date(at('2026-11-13T01:30:00Z') + i * 60_000).toISOString()),
    )
    const markers = clusterMarkers(events, 'Asia/Shanghai', CN, 60)
    expect(markers.length).toBeLessThanOrEqual(60)
    expect(markers.reduce((n, m) => n + m.events.length, 0)).toBe(120)
  })
  it('空输入没有标记；标记按时间升序给出位置', () => {
    expect(clusterMarkers([], 'Asia/Shanghai', CN)).toEqual([])
    const xs = clusterMarkers(
      [ev('late', '2026-11-13T06:00:00Z'), ev('early', '2026-11-13T01:40:00Z')],
      'Asia/Shanghai',
      CN,
    ).map((m) => m.x)
    expect(xs[0]!).toBeLessThan(xs[1]!)
  })
})

describe('placeLabels 标签避让', () => {
  const none = { up: [], down: [] }
  const wide: [number, number] = [-40, 700]
  it('不重叠的交替上下；挨得近的换层', () => {
    const out = placeLabels(
      [
        { key: 'a', center: 100, width: 60 },
        { key: 'b', center: 110, width: 60 },
        { key: 'c', center: 400, width: 60 },
      ],
      none,
      wide,
    )
    expect(out.get('a')).toBe('up')
    expect(out.get('b')).toBe('down')
    expect(out.get('c')).toBe('up')
  })
  it('两层都放不下就省略；同层的框两两不相交', () => {
    const items = [0, 5, 10, 15].map((c, i) => ({ key: `k${i}`, center: 200 + c, width: 60 }))
    const out = placeLabels(items, none, wide)
    expect([...out.values()].filter((v) => v === null).length).toBe(2)
    for (const side of ['up', 'down'] as const) {
      const spans = items.filter((i) => out.get(i.key) === side)
      expect(spans.length).toBeLessThanOrEqual(1)
    }
  })
  it('不压「现在」线与聚合徽标；伸出边界的省略', () => {
    const out = placeLabels(
      [
        { key: 'x', center: 300, width: 80 },
        { key: 'edge', center: -30, width: 80 },
        { key: 'cl', center: 500, width: 0, badge: 16 },
        { key: 'y', center: 505, width: 40 },
      ],
      { up: [[290, 330]], down: [[298, 302]] },
      wide,
    )
    expect(out.get('x')).toBeNull()
    expect(out.get('edge')).toBeNull()
    expect(out.get('y')).toBe('down')
    expect(out.has('cl')).toBe(false)
  })
  it('estimateLabelWidth：按字宽量（量不了时退回估计），长的比短的宽、汉字比字母宽', () => {
    expect(estimateLabelWidth('')).toBe(0)
    expect(estimateLabelWidth('上破')).toBeGreaterThan(estimateLabelWidth('上'))
    expect(estimateLabelWidth('上破')).toBeGreaterThan(estimateLabelWidth('ab'))
    expect(Number.isInteger(estimateLabelWidth('RUN 2e52'))).toBe(true)
  })
})

it('外部成交定位到聚合点内对应成员，受控编号（包括清空）优先，窗口右端的事件不计入', () => {
  const time = at('2026-11-13T01:30:00Z')
  const events: TimelineEvent[] = [0, 1, 2].map((i) => ({
    id: 'e' + i,
    kind: 'fill',
    label: '成交' + i,
    at: time + i,
    link: { fill: 'f' + i },
  }))
  const labels: EventTimelineLabels = {
    kinds: { fill: '成交', alert: '警报', anomaly: '异动', notice: '公告', run: '运行' },
    now: '现在',
    count: (n) => '共' + n + '笔',
    cluster: (n) => '聚合' + n + '笔',
    buy: '买',
    sell: '卖',
    time: '时间',
    kind: '类别',
    content: '内容',
    ref: '关联',
    showTable: '表格',
    showTimeline: '时间轴',
    day: (day) => day,
    empty: '空',
  }
  const hub = createLinkHub({ orders: { fill: 'f1', range: { from: time, to: time + 2 } } })
  const html = (selectedId?: string | null) =>
    renderToStaticMarkup(
      createElement(
        LinkGroupProvider,
        { hub, dataLink: 'orders' },
        createElement(EventTimeline, {
          events,
          timeZone: 'Asia/Shanghai',
          session: CN,
          labels,
          label: '复盘',
          onBrush: { scopeKey: 'today', selectedId, reset: '还原', previous: '上一笔', next: '下一笔' },
        }),
      ),
    )
  expect(html()).toContain('data-event-id="e1"')
  expect(html()).toContain('聚合2笔')
  expect(html('e0')).toContain('data-event-id="e0"')
  expect(html(null)).not.toContain('aria-current="true"')
  hub.set('orders', { range: null, fill: 'f2' })
  expect(html()).toContain('data-event-id="e2"')
  expect(html()).toContain('共3笔')
  expect(html()).not.toContain('data-slot="review-window"')
})

describe('事件复盘区间', () => {
  it('复盘给末毫秒，联动给下一毫秒，反向拖选和跨午夜都保留最后一笔', () => {
    const midnight = at('2026-11-14T00:00:00Z')
    const range = brushSeconds(midnight + 230, midnight - 30)
    const linked = linkedRange(range)
    expect(linked).toEqual({ from: midnight - 1000, to: midnight + 1000 })
    expect(reviewRange(linked)).toEqual(range)
    expect(linkedRange({ from: midnight - 2, to: midnight })).toEqual({ from: midnight - 2, to: midnight + 1 })
  })
  it('跨组件窗口保留毫秒精度，单毫秒仍有一个终点，清除后不保留上次选择', () => {
    const window = { from: 1234, to: 1235 }
    expect(reviewRange(window)).toEqual({ from: 1234, to: 1234 })
    expect(linkedRange(reviewRange(window)!)).toEqual(window)
    expect(reviewSession('1970-01-01', 'UTC', [[0, 1440]], reviewRange(window))).toEqual([[1234 / 60000, 1235 / 60000]])
    expect(reviewRange(null)).toBeUndefined()
    expect(reviewRange(undefined)).toBeUndefined()
    expect(reviewRange({ from: 2000, to: 2000 })).toBeUndefined()
    expect(reviewRange({ from: Number.NaN, to: 2000 })).toBeUndefined()
  })
  it('反拖保留末秒部分成交，放大后只留相交的交易段', () => {
    const from = at('2026-11-13T02:00:00Z'),
      to = at('2026-11-13T05:30:00Z')
    const range = brushSeconds(to + 123, from + 400)
    expect(range).toEqual({ from, to: to + 999 })
    const session = reviewSession('2026-11-13', 'Asia/Shanghai', CN, range)
    expect(session).toEqual([
      [from / 60000, at('2026-11-13T03:30:00Z') / 60000],
      [at('2026-11-13T05:00:00Z') / 60000, (to + 999) / 60000],
    ])
  })
  it('回拨时两次 01:30 各有位置，夏令时起止日分别是 23 与 25 小时', () => {
    const zone = 'America/New_York'
    const full: SessionMinutes = [[0, 1440]]
    const fall = reviewSession('2026-11-01', zone, full)
    const spring = reviewSession('2026-03-08', zone, full)
    expect(fall[0]![1] - fall[0]![0]).toBe(1500)
    expect(spring[0]![1] - spring[0]![0]).toBe(1380)
    const events: TimelineEvent[] = ['05', '06'].map((h) => ({
      id: h,
      label: h,
      kind: 'fill',
      at: at('2026-11-01T' + h + ':30:00Z'),
    }))
    const markers = clusterMarkers(events, zone, fall, 60, true)
    expect(markers).toHaveLength(2)
    expect(markers[1]!.x - markers[0]!.x).toBeCloseTo(1 / 25)
  })
})

it('不同交易时段共享刻度，窄屏标出午休两端，交易日末端显示 24:00', () => {
  const zone = 'Asia/Shanghai'
  const ticks = timelineTicks(reviewSession('2026-11-13', zone, CN), 240, true, zone)
  expect(ticks.map((t) => t.label)).toEqual(['09:30', '11:30 / 13:00', '15:00'])
  expect(timelineTicks([[0, 1440]], 480, false, zone).at(-1)?.label).toBe('24:00')
  expect(timelineTicks([], 200, false, zone)).toEqual([])
  expect(timelineTicks([[575, 575.5]], 200, false, zone).at(-1)?.label).toBe('09:35:30')
})

it('窄轴错开命中区，再密集也不丢失同价同刻的原始编号，原数组不改变', () => {
  const events = Array.from({ length: 12 }, (_, i): TimelineEvent => ({
    id: String(i),
    at: at('2026-11-13T01:30:00Z') + i * 60_000,
    kind: 'fill',
    label: String(i),
  }))
  const marks = clusterMarkers(events, 'Asia/Shanghai', CN)
  const result = markerRows(marks, 254)
  expect(new Set(result.map((m) => m.level)).size).toBe(3)
  expect(result.flatMap((m) => m.events)).toEqual(events)
  expect(marks.every((m) => m.events.length === 1)).toBe(true)
  for (const [i, m] of result.entries())
    for (const prev of result.slice(0, i))
      if (prev.level === m.level) expect((m.x - prev.x) * 254).toBeGreaterThanOrEqual(24)
})
