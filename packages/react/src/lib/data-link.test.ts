// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { bindData, dataField, dataPoint, linkedRows, nextDataSelection } from './data-link.ts'
import { createLinkHub } from './link-group.tsx'

describe('数据联动', () => {
  const rows = [
    {
      account_id: 'paper',
      strategy_id: 'one',
      instrument_id: 'X.XSHG',
      client_order_id: 'o',
      trade_id: 'f',
      ts_event: 10,
    },
    {
      account_id: 'paper',
      strategy_id: 'one',
      instrument_id: 'X.XSHG',
      client_order_id: 'o',
      trade_id: 'g',
      ts_event: 20,
    },
    {
      account_id: 'paper',
      strategy_id: 'two',
      instrument_id: 'X.XSHG',
      client_order_id: 'o',
      trade_id: 'f',
      ts_event: 11,
    },
    {
      account_id: 'paper',
      strategy_id: 'one',
      instrument_id: 'Y.XSHE',
      client_order_id: 'o',
      trade_id: 'f',
      ts_event: 12,
    },
    {
      account_id: 'else',
      strategy_id: 'one',
      instrument_id: 'X.XSHG',
      client_order_id: 'o',
      trade_id: 'f',
      ts_event: 14,
    },
  ]
  it('原生回报、看板、手工声明的列使用相同筛选，右端是不包含的时刻', () => {
    const scope = { account: 'paper', strategy: 'one', symbol: 'X.XSHG', range: { from: 10, to: 20 } }
    expect(linkedRows(rows, scope)).toEqual([rows[0]])
    expect(linkedRows(rows, scope, {}, ['symbol'])).toEqual([rows[0], rows[3]])
    expect(linkedRows([{ asset: 'X.XSHG' }, { asset: 'Y.XSHE' }], { symbol: 'Y.XSHE' }, { symbol: 'asset' })).toEqual([
      { asset: 'Y.XSHE' },
    ])
    expect(linkedRows([{ time: null }, { time: NaN }, {}], { range: scope.range })).toEqual([])
    expect(dataField([{ symbol: 'A', instrument: 'B' }], 'symbol')).toBeUndefined()
    expect(dataPoint(Object.create({ symbol: 'X' }))).toEqual({})
  })
  it('整列识别，异名由数据源映射一次，不混用不同类型的单号', () => {
    const data = [
      { orderId: '1', account: 'A' },
      { clientOrderId: '1', account: 'B' },
    ]
    const auto = bindData(data)
    expect(auto.columns).toEqual({ account: 'account' })
    expect(auto.rows({ order: '1' })).toEqual([])
    const mapped = bindData(data, { order: 'clientOrderId' })
    expect(mapped.rows({ order: '1' })).toEqual([data[1]])
    expect(mapped.point(data[0]!)).toEqual({ account: 'A' })
    expect(bindData(data, { account: '' }).columns).toEqual({})
    expect(dataPoint({ symbol: '  ', time: Infinity })).toEqual({})
  })
  it('同一框选自动联动原始读数和按订单映射的成交，含端点、允许同值与空结果', () => {
    const events = [{ ack: 9 }, { ack: 10 }, { ack: 15 }, { ack: NaN }, { ack: '11' }, {}]
    const brush = { field: 'ack', from: 10, to: 15 }
    const state = nextDataSelection({ order: 'o', fill: 'f' }, { brush })
    expect(state.order).toBeUndefined()
    expect(state.fill).toBeUndefined()
    expect(bindData(events).rows(state)).toEqual(events.slice(1, 3))
    expect(linkedRows(events, state, {}, ['brush'])).toEqual(events)
    const fills = [{ at: 0 }, { at: 1 }, { at: 1 }, { at: 2 }]
    expect(linkedRows(fills, { brush: { ...brush, to: 10 } }, (row) => ({ metrics: events[row.at] }))).toEqual(
      fills.slice(1, 3),
    )
    expect(nextDataSelection(state, { brush: { ...brush, to: 8 } })).toBe(state)
    expect(nextDataSelection(state, { strategy: 'other' }).brush).toBeNull()
    const hub = createLinkHub()
    const seen: unknown[] = []
    hub.subscribe('a', (keys) => seen.push(keys))
    hub.set('a', { brush })
    hub.set('a', { brush: { ...brush } })
    hub.set('a', { brush: { ...brush, field: 'first' } })
    expect(seen).toHaveLength(2)
  })
  it('原子切换，重号不带到其它市场；重复选择不回声，分组不串', () => {
    const hub = createLinkHub()
    let count = 0
    hub.subscribe('A', () => count++)
    const patch = { account: 'paper', strategy: 'one', venue: 'XSHG', symbol: 'X.XSHG', order: 'o', fill: 'f' }
    hub.set('A', nextDataSelection({}, patch))
    hub.set('A', nextDataSelection(hub.get('A'), patch))
    expect(count).toBe(1)
    hub.set('A', nextDataSelection(hub.get('A'), { venue: 'XSHE' }))
    expect(hub.get('A')).toMatchObject({
      account: 'paper',
      strategy: 'one',
      venue: 'XSHE',
      symbol: undefined,
      order: undefined,
      fill: undefined,
    })
    expect(hub.get('B')).toEqual({})
    expect(count).toBe(2)
    expect(nextDataSelection(patch, { range: { from: 20, to: 1 } })).toBe(patch)
  })
})

it('执行方式与时段、场所取交集，不从订单类型猜测。换策略清理方式，换方式清理订单', () => {
  const rows = [
    { strategy: 's1', venue: 'A', execution_method: 'one', time: 5 },
    { strategy: 's1', venue: 'B', execution_method: 'one', time: 5 },
    { strategy: 's1', venue: 'A', execution_method: 'two', time: 5 },
    { strategy: 's1', venue: 'A', time: 5, type: 'one' },
    { strategy: 's2', venue: 'A', execution_method: 'one', time: 5 },
    { venue: 'A', execution_method: 'one', time: 5 },
    { strategy: 's1', venue: 'A', execution_method: 'one', time: 6 },
  ]
  const scope = { strategy: 's1', venue: 'A', range: { from: 5, to: 6 }, order: 'X', fill: 'Y' }
  const next = nextDataSelection(scope, { executionMethod: 'one' })
  expect(linkedRows(rows, next)).toEqual([rows[0]])
  expect(next.order).toBeUndefined()
  expect(next.fill).toBeUndefined()
  expect(nextDataSelection(next, { strategy: 's2' }).executionMethod).toBeUndefined()
  expect(nextDataSelection(next, { venue: 'B' }).executionMethod).toBe('one')
  expect(dataPoint({ algoMethod: 'three' })).toEqual({ executionMethod: 'three' })
})
