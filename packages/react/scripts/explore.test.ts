// SPDX-License-Identifier: MIT
import { expect, it } from 'vite-plus/test'
import {
  chartsConsistent,
  fillsConsistent,
  gridConsistent,
  isOverlay,
  timelineConsistent,
  tradesConsistent,
} from '../bombadil/linked-state.ts'
import { exploreOptions } from './explore-options.mjs'

it('本地开发、复用文档站和共用 CI 产物互斥，入口和时长能准确传到浏览器', () => {
  expect(exploreOptions({})).toMatchObject({ mode: 'dev', time: '5m', port: 5332 })
  const reused = exploreOptions({
    EXPLORE_URL: 'http://localhost:5678/ui/?lang=zh',
    EXPLORE_PAGE: 'data-grid',
    EXPLORE_TIME: '30s',
  })
  expect(reused).toMatchObject({ mode: 'existing', time: '30s' })
  expect(reused.url.href).toBe('http://localhost:5678/ui/?lang=zh&explore=data-grid#/data-grid')
  expect(exploreOptions({ EXPLORE_DIST: '1', EXPLORE_PAGE: 'a2ui-catalog', EXPLORE_HEADED: '0' })).toMatchObject({
    mode: 'preview',
    page: 'a2ui-catalog',
  })
  for (const options of [
    { EXPLORE_URL: 'https://docs.example.org/' },
    { EXPLORE_URL: 'http://localhost.example.org/' },
    { EXPLORE_URL: 'http://localhost@docs.example.org/' },
    { EXPLORE_URL: 'http://user@127.0.0.1/' },
    { EXPLORE_URL: 'http://localhost/', EXPLORE_DIST: '1' },
    { EXPLORE_TIME: '0s' },
    { EXPLORE_TIME: '30s --headed' },
    { EXPLORE_HEADED: '1' },
    { EXPLORE_PAGE: 'not-a-gallery-example' },
    { E2E_PORT: '0' },
  ])
    expect(() => exploreOptions(options)).toThrow()
})

it('表格区分虚拟行、单行焦点与批量选择，识别计数或全选标记滞后', () => {
  expect(gridConsistent(50, [true, false], 'mixed', true, 12)).toBe(true)
  expect(gridConsistent(2, [false, true], 'mixed', false, 0)).toBe(true)
  expect(gridConsistent(2, [true, true], 'true', true, 2)).toBe(true)
  expect(gridConsistent(2, [true, false], 'true', true, 1)).toBe(false)
  expect(gridConsistent(2, [true, true], 'mixed', true, 1)).toBe(false)
})

it('两张图只在同一联动组内对齐品种、周期和游标', () => {
  const watch = { group: 'A', symbol: '600000' }
  const chart = { ...watch, interval: '1m', time: '09:31' }
  expect(chartsConsistent(watch, [chart, chart])).toBe(true)
  expect(chartsConsistent(watch, [chart, { ...chart, group: 'B', symbol: 'BTC' }])).toBe(true)
  for (const change of [{ symbol: '600001' }, { interval: '5m' }, { time: '10:00' }]) {
    expect(chartsConsistent(watch, [chart, { ...chart, ...change }])).toBe(false)
  }
})

it('成交表、股数汇总和洞察卡按筛选后的窗口与选中成交核对', () => {
  const rows = [
    { id: 'F1', symbol: 'A', qty: 100, current: true },
    { id: 'F2', symbol: 'A', qty: 200, current: false },
  ]
  const summary = '2 笔 · 300 股'
  expect(tradesConsistent(rows, 'A', summary, '100 股', 'F1')).toBe(true)
  expect(tradesConsistent(rows, 'A', summary, '300 股', 'F1')).toBe(false)
  expect(tradesConsistent(rows, 'A', summary, '100 股', 'F2')).toBe(false)
  expect(tradesConsistent(rows, 'B', summary, '100 股')).toBe(false)
  expect(tradesConsistent(rows, null, '1 笔 · 100 股', '100 股')).toBe(false)
  const noSelection = rows.map((row) => ({ ...row, current: false }))
  expect(tradesConsistent(noSelection, null, summary, '300 股')).toBe(true)
  expect(tradesConsistent(noSelection, null, summary, '0 股', 'F3', true)).toBe(true)
})

it('时间带的表格、当前行与区间必须同时更新', () => {
  expect(timelineConsistent(3, false, [8, 12], 3, [1], '2 / 3')).toBe(true)
  expect(timelineConsistent(0, true, null, null, [], '')).toBe(true)
  // 跨日示例可点表格行，但未启用复盘步进器。
  expect(timelineConsistent(3, false, null, 3, [1], null)).toBe(true)
  expect(timelineConsistent(3, false, [12, 8], 3, [1], '2 / 3')).toBe(false)
  expect(timelineConsistent(3, false, null, 2, [1], '2 / 3')).toBe(false)
  expect(timelineConsistent(3, false, null, 3, [0], '2 / 3')).toBe(false)
})

it('A2UI 校验分支、交接和洞察项的成交标识、可见点及宿主收到的跨场所回执', () => {
  const receipt = (venue: string) =>
    JSON.stringify({
      extensions: {
        katanaItem: {
          id: 'F2',
          link: {
            account: 'demo',
            strategy: 'mean',
            symbol: 'SIM',
            venue,
            order: 'O-F2',
            fill: 'F2',
          },
        },
      },
    })
  const state = {
    graph: ['F2'],
    drivers: ['F2'],
    handoffs: ['F2'],
    grid: ['F2'],
    visible: ['F1', 'F2'],
    active: ['F2', 'F1'],
    receipt: receipt('SIM-B'),
  }
  expect(fillsConsistent(state)).toBe(true)
  expect(fillsConsistent({ ...state, visible: ['F1'], active: [] })).toBe(true)
  expect(fillsConsistent({ ...state, active: ['F1'] })).toBe(false)
  expect(fillsConsistent({ ...state, drivers: ['F1'] })).toBe(false)
  expect(fillsConsistent({ ...state, handoffs: [] })).toBe(false)
  expect(fillsConsistent({ ...state, grid: ['F1'] })).toBe(false)
  const row = JSON.parse(receipt('SIM-B'))
  row.extensions.katanaRow = { rowId: 'F1' }
  expect(fillsConsistent({ ...state, receipt: JSON.stringify(row) })).toBe(false)
  expect(fillsConsistent({ ...state, receipt: receipt('SIM-A') })).toBe(false)
})

it('随文档滚动的图内列表和示例卡不属于浮层，悬停提示和弹出列表仍检查视口', () => {
  expect(isOverlay('listbox', 'relative', false)).toBe(false)
  expect(isOverlay('tooltip', 'static', false)).toBe(false)
  expect(isOverlay('tooltip', 'fixed', false)).toBe(true)
  expect(isOverlay('listbox', 'absolute', false)).toBe(true)
  expect(isOverlay('listbox', 'static', true)).toBe(true)
  expect(isOverlay('dialog', 'static', false)).toBe(true)
})
