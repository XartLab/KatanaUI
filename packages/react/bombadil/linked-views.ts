// SPDX-License-Identifier: MIT
import {
  chartsConsistent,
  fillsConsistent,
  gridConsistent,
  timelineConsistent,
  tradesConsistent,
} from './linked-state.ts'

const text = (item: Element | null) => item?.textContent?.trim() ?? ''
const pressed = (root: Element, label: string) =>
  text(root.querySelector('[aria-label="' + label + '"] button[aria-pressed=true]'))
const fillId = (value: string) => value.match(/\bF\d+\b/)?.[0] ?? ''

export function gridIssue(doc: Document) {
  const root = doc.querySelector('[data-testid=grid-selection]')
  if (!root) return null
  const grid = root.querySelector('[role=grid]')
  if (!grid) return 'grid missing'
  const total = Number(grid.getAttribute('aria-rowcount')) - 1
  const rows = [...grid.querySelectorAll('[data-row]')]
  const selected = rows.map((row) => row.getAttribute('aria-selected') === 'true')
  const checked = root.querySelector('[aria-label="全选当前委托"]')?.getAttribute('aria-checked') ?? null
  const open = !!root.querySelector('[data-slot=grid-selection-bar][data-open=true]')
  const count = Number.parseInt(text(root.querySelector('[data-slot=grid-selection-count]')), 10)
  return gridConsistent(total, selected, checked, open, count)
    ? null
    : JSON.stringify({ total, selected, checked, open, count })
}

export function chartIssue(doc: Document) {
  const root = doc.querySelector('[data-gallery=link-group]')
  if (!root) return null
  const watch = { group: pressed(root, '自选 联动组'), symbol: pressed(root, '自选') }
  const charts = [...root.querySelectorAll('[data-link-chart]')].map((chart) => {
    const label = chart.getAttribute('data-link-chart')
    return {
      group: pressed(chart, label + ' 联动组'),
      symbol: text(chart.querySelector('header .k-panel-object')),
      interval: pressed(chart, label + ' 周期'),
      time: text(chart.querySelector('[data-slot=crosshair-readout]')),
    }
  })
  return chartsConsistent(watch, charts) ? null : JSON.stringify({ watch, charts })
}

export function timelineIssue(doc: Document) {
  for (const tl of doc.querySelectorAll('[data-gallery=event-timeline] [data-slot=event-timeline]')) {
    const count = Number.parseInt(text(tl.querySelector('.k-tl-total')), 10)
    const empty = !!tl.querySelector('.k-tl-empty')
    const window = tl.querySelector<HTMLElement>('[data-slot=review-window]')
    const range = window ? [Number(window.dataset.from), Number(window.dataset.to)] : null
    const table = tl.querySelector('tbody')
    const rows = table ? [...table.querySelectorAll('tr')] : []
    const current = rows.flatMap((row, index) => (row.getAttribute('aria-current') === 'true' ? [index] : []))
    const controls = tl.querySelector('[data-slot=review-controls]')
    const counter = controls ? text(controls.querySelector('.k-tl-num')) : null
    if (!timelineConsistent(count, empty, range, table ? rows.length : null, current, counter))
      return JSON.stringify({ count, empty, range, rows: rows.length, current, counter })
  }
  return null
}

// 节点不写 aria-label（读屏直接念可见文字），成交号在 title 的第一段。
const graphSelection = (root: Element) =>
  [...root.querySelectorAll('[data-slot=branch-graph] [role=option][aria-selected=true]')]
    .map((node) => fillId(node.getAttribute('title') ?? ''))
    .filter(Boolean)

export function tradeIssue(doc: Document) {
  for (const root of doc.querySelectorAll('[data-gallery=data-link], [data-page=data-link] [data-case=execution]')) {
    const table = root.querySelector('[data-slot=sortable-table]')
    if (!table) return 'linked table missing'
    const rows = [...table.querySelectorAll<HTMLTableRowElement>('tbody tr[data-row-control]')].map((row) => ({
      id: text(row.cells[0] ?? null),
      symbol: text(row.cells[1] ?? null),
      qty: Number(text(row.cells[2] ?? null)),
      current: row.getAttribute('aria-current') === 'true',
    }))
    const symbol = text(root.querySelector('.gal-row button[aria-pressed=true]'))
    const summary = text(table.querySelector('[role=status]')).match(/\d+ 笔 · \d+ 股/)?.[0] ?? ''
    const metric = text(root.querySelector('.k-insight-value b'))
    const graph = root.matches('[data-case=execution]') ? (graphSelection(root)[0] ?? '') : undefined
    const range = !!root.querySelector('[data-slot=review-window]')
    if (!tradesConsistent(rows, symbol === '全部品种' ? null : symbol, summary, metric, graph, range))
      return JSON.stringify({ symbol, summary, metric, rows, graph, range })
  }
  return null
}

export function a2uiIssue(doc: Document) {
  const root = doc.querySelector('[data-testid=a2ui-linked]')
  if (!root?.closest('details[open]')) return null
  const graph = graphSelection(root)
  const ids = (nodes: Element[]) => nodes.map((node) => node.getAttribute('data-id') ?? '')
  const drivers = ids([...root.querySelectorAll('[data-slot=ai-insight-card] li button[aria-pressed=true]')])
  const handoffs = ids([...root.querySelectorAll('[data-slot=agent-handoffs] .k-ah-slice[data-selected]')])
  const grid = [...root.querySelectorAll('[data-slot=data-grid] [data-row][aria-current=true]')].map(
    (row) => row.getAttribute('data-row') ?? '',
  )
  const points = [...root.querySelectorAll('[data-slot=beeswarm] circle[data-id]')]
  const visible = ids(points.filter((dot) => Number(dot.getAttribute('r')) > 0))
  const active = ids(points.filter((dot) => dot.hasAttribute('data-active')))
  const receipt = text(doc.querySelector('[data-testid=a2ui-selection]'))
  const state = { graph, drivers, handoffs, grid, visible, active, receipt }
  return fillsConsistent(state) ? null : JSON.stringify(state)
}
