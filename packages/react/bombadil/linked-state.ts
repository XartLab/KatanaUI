// SPDX-License-Identifier: MIT
// 只读演示区的公开结果。动效期间可能还有旧的计数栏、悬停点和播放游标，不能把它们当成持久选择。

export function gridConsistent(
  total: number,
  selected: boolean[],
  checked: string | null,
  open: boolean,
  count: number,
) {
  if (!Number.isInteger(total) || total < selected.length || total < 0) return false
  const visible = selected.filter(Boolean).length
  // 虚拟行可能只挂载了一部分。数量来自选中栏或全量挂载后的表体。
  if (open && (!Number.isInteger(count) || count < 1 || count > total || count < visible)) return false
  if (!open && visible > 1) return false
  if (open && selected.length === total && count !== visible) return false
  if (!open && selected.length < total) return true
  const n = open ? count : visible
  return checked === (n === 0 ? 'false' : n === total ? 'true' : 'mixed')
}

type Chart = { group: string; symbol: string; interval: string; time: string }

export function chartsConsistent(watch: { group: string; symbol: string }, charts: Chart[]) {
  const grouped = (value: string) => value === 'A' || value === 'B'
  return (
    !!watch.group &&
    !!watch.symbol &&
    charts.length === 2 &&
    charts.every((chart) => {
      if (!chart.group || !chart.interval || !chart.symbol || !chart.time) return false
      if (!grouped(chart.group)) return true
      if (chart.group === watch.group && chart.symbol !== watch.symbol) return false
      return charts.every(
        (other) =>
          other.group !== chart.group ||
          (other.symbol === chart.symbol && other.interval === chart.interval && other.time === chart.time),
      )
    })
  )
}

type Trade = { id: string; symbol: string; qty: number; current: boolean }

export function tradesConsistent(
  rows: Trade[],
  selectedSymbol: string | null,
  summary: string,
  metric: string,
  graphId?: string,
  range = false,
) {
  if (
    new Set(rows.map((r) => r.id)).size !== rows.length ||
    rows.some((r) => !r.id || !r.symbol || !(r.qty > 0) || !Number.isFinite(r.qty))
  )
    return false
  const current = rows.filter((r) => r.current)
  if (current.length > 1 || (selectedSymbol && rows.some((r) => r.symbol !== selectedSymbol))) return false
  const total = rows.reduce((sum, row) => sum + row.qty, 0)
  if (summary !== rows.length + ' 笔 · ' + total + ' 股') return false
  if (graphId !== undefined && current.length && current[0]!.id !== graphId) return false
  // 筛选后从分支图点到窗口外的一笔，表格仍只列窗内的同级记录。
  const visible = graphId && !rows.some((row) => row.id === graphId) ? 0 : (current[0]?.qty ?? total)
  // 选中时段外的成交时，图和表的窗口内都没有当前行，但卡片仍按这笔成交和时段取交集。
  return metric === visible + ' 股' || (range && !current.length && !graphId && metric === '0 股')
}

export function timelineConsistent(
  count: number,
  empty: boolean,
  range: number[] | null,
  rows: number | null,
  current: number[],
  counter: string | null,
) {
  if (!Number.isInteger(count) || count < 0 || empty !== (count === 0)) return false
  if (range && (!Number.isFinite(range[0]) || !Number.isFinite(range[1]) || range[0]! > range[1]!)) return false
  if (rows === null) return true
  if (rows !== count || current.length > 1) return false
  return counter === null || counter === (current.length ? current[0]! + 1 + ' / ' + rows : '')
}

type Fills = {
  graph: string[]
  drivers: string[]
  handoffs: string[]
  grid: string[]
  visible: string[]
  active: string[]
  receipt: string
}
export function fillsConsistent({ graph, drivers, handoffs, grid, visible, active, receipt }: Fills) {
  if (
    graph.length > 1 ||
    drivers.length !== graph.length ||
    handoffs.length !== graph.length ||
    grid.length !== graph.length
  )
    return false
  const id = graph[0]
  if (!id) return graph.length === 0
  if (drivers[0] !== id || handoffs[0] !== id || grid[0] !== id) return false
  if (visible.includes(id) && !active.includes(id)) return false
  // 只核对带 link 的 selectFill。点母单或别的 surface 后，宿主输出可被替换。
  if (!receipt.startsWith('{')) return true
  try {
    const extensions = JSON.parse(receipt)?.extensions
    if (extensions?.katanaRow && extensions.katanaRow.rowId !== id) return false
    const item = extensions?.katanaItem
    if (item?.id === 'order') return true
    const link = item?.link
    return (
      item?.id === id &&
      link?.fill === id &&
      link?.order === 'O-' + id &&
      link?.account === 'demo' &&
      link?.strategy === 'mean' &&
      link?.symbol === 'SIM' &&
      link?.venue === (id === 'F2' ? 'SIM-B' : 'SIM-A')
    )
  } catch {
    return false
  }
}

// 页内选择列表与静态讲解卡都有 ARIA 角色，但随正文滚动。弹出式列表和提示仍需在视口内。
export function isOverlay(role: string, position: string, portal: boolean) {
  return portal || (role !== 'listbox' && role !== 'tooltip') || position === 'absolute' || position === 'fixed'
}
