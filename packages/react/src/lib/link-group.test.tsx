// SPDX-License-Identifier: MIT
import { bindData, useDataLink, useItemLink } from './data-link.ts'
import { act, createElement, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import {
  LinkGroupProvider,
  createLinkHub,
  useHoverPriceLink,
  useLinkGroup,
  type LinkField,
  type LinkGroupState,
} from './link-group.tsx'

// 联动组（#22 G8）：同组共用品种、周期、十字线、区间；只订阅的字段变了才重画；null 不联动。
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('createLinkHub', () => {
  it('改了才通知，回调拿到改了哪些字段；值相同不通知', () => {
    const hub = createLinkHub()
    const seen: (readonly LinkField[])[] = []
    hub.subscribe('A', (changed) => seen.push(changed))
    hub.set('A', { symbol: 'BTCUSDT', interval: '5' })
    hub.set('A', { symbol: 'BTCUSDT' })
    hub.set('A', { range: { from: 1, to: 2 } })
    hub.set('A', { range: { from: 1, to: 2 } })
    expect(seen).toEqual([['symbol', 'interval'], ['range']])
    expect(hub.get('A')).toEqual({ symbol: 'BTCUSDT', interval: '5', range: { from: 1, to: 2 } })
    expect(hub.get('B')).toEqual({})
  })

  it('select：订阅的字段没变时是同一个对象，变了换新的', () => {
    const hub = createLinkHub({ A: { symbol: 'ETHUSDT' } })
    const first = hub.select('A', ['symbol'])
    hub.set('A', { crosshairTime: 10 })
    expect(hub.select('A', ['symbol'])).toBe(first)
    hub.set('A', { symbol: 'SOLUSDT' })
    expect(hub.select('A', ['symbol'])).toEqual({ symbol: 'SOLUSDT' })
    expect(hub.select('A', ['symbol'])).not.toBe(first)
  })
})

/** 在一个什么都不画的组件上挂几个钩子（单测在 node 里跑，没有 DOM）。 */
function testRoot() {
  const container = {
    nodeType: 1,
    nodeName: 'DIV',
    tagName: 'DIV',
    namespaceURI: 'http://www.w3.org/1999/xhtml',
    addEventListener() {},
    removeEventListener() {},
    ownerDocument: { nodeType: 9, addEventListener() {}, removeEventListener() {} },
  } as unknown as Element
  return createRoot(container)
}
function mount(hub: ReturnType<typeof createLinkHub>, probes: { group: string | null; fields?: LinkField[] }[]) {
  const root = testRoot()
  // 每个钩子的最新读数放在 { current } 里。
  const slots = probes.map(() => ({
    current: { state: {} as LinkGroupState, set: (() => {}) as (patch: Partial<LinkGroupState>) => void, renders: 0 },
  }))
  const Probe = ({ index }: { index: number }): ReactNode => {
    const { group, fields } = probes[index]!
    const [state, set] = useLinkGroup(group, { fields, initial: { interval: '1D' } })
    // 每次提交后记下读数与次数（effect 不带依赖：每次渲染提交都跑一次）。
    useEffect(() => {
      const slot = slots[index]!
      slot.current = { state, set, renders: slot.current.renders + 1 }
    })
    return null
  }
  act(() =>
    root.render(
      createElement(
        LinkGroupProvider,
        { hub },
        probes.map((_, index) => createElement(Probe, { key: index, index })),
      ),
    ),
  )
  const out = slots.map((slot) => ({
    get state() {
      return slot.current.state
    },
    get set() {
      return slot.current.set
    },
    get renders() {
      return slot.current.renders
    },
  }))
  return { out, unmount: () => act(() => root.unmount()) }
}

describe('useLinkGroup', () => {
  // React 读 window.event 定更新优先级；node 里没有 window，放一个空壳（同 live.test.tsx）。
  beforeEach(() => {
    vi.stubGlobal('window', { event: undefined, document: { activeElement: null }, HTMLIFrameElement: class {} })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })
  it('同组的两个件：一个改品种，另一个跟着换；没设过的字段取 initial', () => {
    const hub = createLinkHub()
    const { out, unmount } = mount(hub, [{ group: 'A' }, { group: 'A' }, { group: 'B' }])
    expect(out[1]!.state).toEqual({ interval: '1D' })
    act(() => out[0]!.set({ symbol: 'NVDA' }))
    expect(out[1]!.state.symbol).toBe('NVDA')
    expect(out[2]!.state.symbol).toBeUndefined()
    unmount()
  })

  it('只订阅品种的件，十字线变了不重画', () => {
    const hub = createLinkHub()
    const { out, unmount } = mount(hub, [{ group: 'A', fields: ['symbol'] }, { group: 'A' }])
    const before = out[0]!.renders
    act(() => out[1]!.set({ crosshairTime: 1000 }))
    act(() => out[1]!.set({ crosshairTime: 2000 }))
    expect(out[0]!.renders).toBe(before)
    expect(out[1]!.state.crosshairTime).toBe(2000)
    act(() => out[1]!.set({ symbol: 'QQQ' }))
    expect(out[0]!.renders).toBe(before + 1)
    expect(out[0]!.state.symbol).toBe('QQQ')
    unmount()
  })

  it('数据源声明一次，图点选、表筛选、快捷键清除，连续更新和其它面板隔离', () => {
    const records = [
      { instrument_id: 'A', client_order_id: '1', trade_id: '11', ts_event: 10 },
      { instrument_id: 'A', client_order_id: '1', trade_id: '12', ts_event: 20 },
      { instrument_id: 'B', client_order_id: '1', trade_id: '11', ts_event: 15 },
    ]
    const hub = createLinkHub()
    const root = testRoot()
    const views: Record<string, ReturnType<typeof useDataLink>> = {}
    function Consumer({ id, group }: { id: string; group: string | null }) {
      const link = useDataLink(group)
      useEffect(() => {
        views[id] = link
      })
      return null
    }
    act(() =>
      root.render(
        <LinkGroupProvider hub={hub}>
          <Consumer id="chart" group="A" />
          <Consumer id="table" group="A" />
          <Consumer id="other" group="B" />
          <Consumer id="local" group={null} />
        </LinkGroupProvider>,
      ),
    )
    act(() => views.chart!.bind(records).onSelect(records[1]!))
    expect(views.table!.bind(records).visible()).toEqual([records[1]])
    expect(views.table!.rows(records, {}, ['fill'])).toHaveLength(2)
    expect(views.other!.bind(records).visible()).toHaveLength(3)
    act(() => views.chart!.bind([{ symbol: 'A' }]).onSelect({ symbol: 'A' }))
    expect(views.table!.bind(records).visible()).toEqual(records.slice(0, 2))
    act(() => views.table!.pick(records[1]!))
    act(() => views.chart!.pick({ instrument_id: 'A', client_order_id: '1' }))
    expect(views.table!.state).toMatchObject({ symbol: 'A', order: '1', fill: undefined })
    expect(views.table!.bind(records).visible()).toEqual(records.slice(0, 2))
    for (const name of ['local', 'chart']) {
      act(() => {
        views[name]!.pick({ symbol: 'B' })
        views[name]!.select({ range: { from: 12, to: 17 } })
      })
      expect(views[name]!.bind(records).visible()).toEqual([records[2]])
    }
    act(() => views.table!.clear())
    expect(views.chart!.bind(records).visible()).toHaveLength(3)
    expect(views.local!.bind(records).visible()).toHaveLength(1)
    act(() => root.unmount())
  })
  it('同毫秒的成交在两个账户和场所重号时仍可逐笔定位，换账户清空下钻', () => {
    const fills = [
      { account_id: 'SIM1', exchange: 'XSHG', receiptNo: 'F1', ts_event: 500 },
      { account_id: 'SIM1', exchange: 'XSHE', receiptNo: 'F1', ts_event: 500 },
      { account_id: 'SIM2', exchange: 'XSHE', receiptNo: 'F1', ts_event: 500 },
      { account_id: 'SIM2', exchange: 'XSHE', receiptNo: 'F2', ts_event: 500 },
    ]
    const root = testRoot()
    const hub = createLinkHub()
    const dataset = bindData(fills, { fill: 'receiptNo' })
    const marks = fills.map((row, index) => ({ id: String(index), link: dataset.point(row) }))
    let raw!: ReturnType<typeof useDataLink>
    let chart!: ReturnType<typeof useItemLink<(typeof marks)[number]>>
    let table!: ReturnType<typeof useItemLink<(typeof fills)[number]>>
    function Probe() {
      const current = useDataLink()
      const a = useItemLink(marks)
      const b = useItemLink(fills)
      useEffect(() => {
        raw = current
        chart = a
        table = b
      })
      return null
    }
    act(() =>
      root.render(
        <LinkGroupProvider hub={hub} dataLink={{ group: 'paper', fields: { fill: 'receiptNo' } }}>
          <Probe />
        </LinkGroupProvider>,
      ),
    )
    for (const [i, mark] of marks.entries()) {
      act(() => chart.pick(mark))
      expect(table.selected).toBe(fills[i])
      expect(table.siblings()).toEqual(
        fills.filter((f) => f.account_id === fills[i]!.account_id && f.exchange === fills[i]!.exchange),
      )
    }
    act(() => table.pick(fills[2]!))
    expect(chart.selected).toBe(marks[2])
    expect(raw.rows(fills)).toEqual([fills[2]])
    expect(raw.bind(fills).visible()).toEqual([fills[2]])
    act(() => chart.select({ account: 'SIM1' }))
    expect(table.selected).toBeUndefined()
    expect(table.siblings()).toEqual(fills.slice(0, 2))
    expect(hub.get('live')).toEqual({})
    act(() => root.unmount())
  })

  it('group 为 null 不联动：改的只是自己', () => {
    const hub = createLinkHub()
    const { out, unmount } = mount(hub, [{ group: null }, { group: 'A' }])
    act(() => out[0]!.set({ symbol: 'XAUUSD' }))
    expect(out[0]!.state).toEqual({ interval: '1D', symbol: 'XAUUSD' })
    expect(hub.get('A')).toEqual({})
    expect(out[1]!.state.symbol).toBeUndefined()
    unmount()
  })
})

describe('useHoverPriceLink', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { event: undefined, document: { activeElement: null }, HTMLIFrameElement: class {} })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('同组共享悬停价：写者不回显、对端立见、撤回不覆写新写者，跨组与独立隔离', () => {
    const hub = createLinkHub()
    const root = testRoot()
    const slots: Record<string, ReturnType<typeof useHoverPriceLink>> = {}
    function Probe({ id, group }: { id: string; group?: string | null }) {
      const api = useHoverPriceLink(group)
      useEffect(() => {
        slots[id] = api
      })
      return null
    }
    act(() =>
      root.render(
        <LinkGroupProvider hub={hub} dataLink="A">
          <Probe id="book" />
          <Probe id="depth" />
          <Probe id="other" group="B" />
          <Probe id="solo" group={null} />
        </LinkGroupProvider>,
      ),
    )

    // 1. book 悬停 91050：depth 看到 91050，book 自己不回显，other / solo 不受影响
    act(() => slots.book!.setHoverPrice(91050))
    expect(slots.depth!.linkedPrice).toBe(91050)
    expect(slots.book!.linkedPrice).toBeNull()
    expect(slots.other!.linkedPrice).toBeNull()
    expect(slots.solo!.linkedPrice).toBeNull()

    // 2. depth 接管悬停 91100 后，book 迟来的撤回（null）不得把 depth 的 91100 擦掉
    act(() => slots.depth!.setHoverPrice(91100))
    expect(slots.book!.linkedPrice).toBe(91100)
    expect(slots.depth!.linkedPrice).toBeNull()
    act(() => slots.book!.setHoverPrice(null))
    expect(hub.get('A').hoverPrice).toBe(91100)
    expect(slots.book!.linkedPrice).toBe(91100)

    // 2b. depth 再悬停回 book 之前的旧价 91050，book 也能作为接收端看到
    act(() => slots.depth!.setHoverPrice(91050))
    expect(slots.book!.linkedPrice).toBe(91050)
    expect(slots.depth!.linkedPrice).toBeNull()

    // 3. 当前写者 depth 自己撤回，所有端恢复空
    act(() => slots.depth!.setHoverPrice(null))
    expect(hub.get('A').hoverPrice).toBeNull()
    expect(slots.book!.linkedPrice).toBeNull()

    // 4. 非法数值被归一化为 null
    act(() => slots.book!.setHoverPrice(Number.NaN))
    expect(hub.get('A').hoverPrice).toBeNull()

    act(() => root.unmount())
  })
})
