// SPDX-License-Identifier: MIT
import { useMemo } from 'react'
import { useLinkGroup, type LinkGroupState } from './link-group.tsx'

// 组件只声明数据的坐标，不相互持有引用。层级从左向右收窄，改父项时一次性清掉旧下钻。
const hierarchy = ['account', 'strategy', 'venue', 'symbol', 'order', 'fill'] as const
const dimensions = [...hierarchy, 'executionMethod', 'sector', 'tradeDate'] as const
const fields = [...dimensions, 'range', 'brush'] as const
type Dimension = (typeof dimensions)[number]
export type DataSelection = Pick<LinkGroupState, (typeof fields)[number]>
export type DataPoint = Pick<DataSelection, Dimension> & { time?: number | null }
/** 声明一次数据列与语义字段的对应关系，可随数据集以 JSON 传递。 */
export type DataFields = Partial<Record<keyof DataPoint, string>>
/** 组件传同一组名即可联动。列名不一致时指定映射，不猜测 id 是委托号还是成交号。 */
export type DataLinkConfig = string | { group: string; fields?: DataFields }

const names: Record<keyof DataPoint, readonly string[]> = {
  account: ['account', 'accountId', 'account_id'],
  strategy: ['strategy', 'strategyId', 'strategy_id'],
  venue: ['venue', 'exchange'],
  symbol: ['symbol', 'instrument', 'instrumentId', 'instrument_id'],
  order: ['orderId', 'clientOrderId', 'client_order_id'],
  fill: ['fillId', 'tradeId', 'trade_id', 'execId'],
  executionMethod: ['executionMethod', 'execution_method', 'algoMethod'],
  sector: ['sector'],
  tradeDate: ['tradeDate', 'trade_date'],
  time: ['time', 'tsEvent', 'ts_event'],
}

function raw(row: object, key: string): unknown {
  return row != null && Object.hasOwn(row, key) ? (row as Record<string, unknown>)[key] : undefined
}

export function dataField(rows: readonly object[], dimension: keyof DataPoint): string | undefined {
  // 同一数据集有两种编号时必须显式指定；例如台账委托号不能冒充引擎单号。
  const found = names[dimension].filter((k) => rows.some((row) => raw(row, k) != null && raw(row, k) !== ''))
  return found.length === 1 ? found[0] : undefined
}

function readPoint(row: object, schema: DataFields): DataPoint {
  const point: DataPoint = {}
  for (const d of dimensions) {
    const field = schema[d]
    if (!field) continue
    const value = raw(row, field)
    if (typeof value === 'string' && value.trim()) point[d] = value
  }
  const time = schema.time ? raw(row, schema.time) : null
  if (typeof time === 'number' && Number.isFinite(time)) point.time = time
  return point
}

/** 一张表只解析一次列名。冲突列不按行猜；数据源可声明异名列，传空字符串关闭该维度。 */
export function bindData<T extends object>(rows: readonly T[], schema: DataFields = {}) {
  const columns: DataFields = {}
  for (const key of [...dimensions, 'time'] as const) {
    const field = schema[key] ?? dataField(rows, key)
    if (field) columns[key] = field
  }
  const point = (row: T) => readPoint(row, columns)
  return {
    columns,
    point,
    rows: (selection: DataSelection, except?: readonly (keyof DataSelection)[]) =>
      linkedRows(rows, selection, point, except),
  }
}

export function dataPoint(row: object, schema: DataFields = {}): DataPoint {
  return bindData([row], schema).point(row)
}

/** 时间窗左闭右开，数值框选含两端。派生值由投影给出，与普通数据列共用筛选。 */
type Projection<T> = (row: T) => DataPoint & { metrics?: object }
export function linkedRows<T extends object>(
  rows: readonly T[],
  selection: DataSelection,
  source: DataFields | Projection<T> = {},
  except: readonly (keyof DataSelection)[] = [],
): T[] {
  const active = dimensions.filter((key) => selection[key] != null && !except.includes(key))
  const range = except.includes('range') ? null : selection.range
  const brush = except.includes('brush') ? null : selection.brush
  const point: Projection<T> = typeof source === 'function' ? source : bindData(rows, source).point
  return rows.filter((row) => {
    const item = point(row)
    if (brush) {
      const value = raw(item.metrics ?? row, brush.field)
      if (typeof value !== 'number' || !Number.isFinite(value) || !(value >= brush.from && value <= brush.to))
        return false
    }
    return (
      active.every((key) => selection[key] === item[key]) &&
      (!range || (item.time != null && item.time >= range.from && item.time < range.to))
    )
  })
}

export function nextDataSelection(current: DataSelection, patch: DataSelection): DataSelection {
  const next: DataSelection = { ...current }
  const level = hierarchy.findIndex((key) => Object.hasOwn(patch, key) && patch[key] !== current[key])
  if (level !== -1) for (const key of hierarchy.slice(level + 1)) next[key] = undefined
  if (level === 0 || level === 1) {
    next.executionMethod = undefined
    next.range = null
    next.brush = null
  }
  if ('brush' in patch) {
    const b = patch.brush
    if (
      b &&
      (typeof b.field !== 'string' ||
        !b.field.trim() ||
        !Number.isFinite(b.from) ||
        !Number.isFinite(b.to) ||
        b.from > b.to)
    )
      return current
    next.brush = b ?? null
  }
  if ('brush' in patch || 'range' in patch || 'tradeDate' in patch || 'sector' in patch || 'executionMethod' in patch) {
    next.order = undefined
    next.fill = undefined
  }
  for (const key of dimensions) if (Object.hasOwn(patch, key)) next[key] = patch[key]
  if ('range' in patch) {
    const r = patch.range
    if (r && (!Number.isFinite(r.from) || !Number.isFinite(r.to) || r.from >= r.to)) return current
    next.range = r ?? null
  }
  return next
}

function itemSelection({ time: _, ...ids }: DataPoint): DataSelection {
  // 同一品种也可以从成交返回汇总。选中一行的粒度由这行决定，select 仍然只修改给定字段。
  const depth = hierarchy.findLastIndex((key) => ids[key] !== undefined)
  if (depth >= 0) for (const key of hierarchy.slice(depth + 1)) ids[key] = undefined
  return ids
}

/** 任意数量的视图只要给同一组名即共享筛选。没有组名时保留本地状态。 */
export function useDataLink(group: string | null) {
  const [state, set] = useLinkGroup(group, { fields })
  const select = (patch: DataSelection) => set((current) => nextDataSelection(current, patch))
  const choose = (point: DataPoint) => select(itemSelection(point))
  return {
    state,
    select,
    bind<T extends object>(rows: readonly T[], schema?: DataFields) {
      const dataset = bindData(rows, schema)
      return {
        ...dataset,
        visible: (except?: readonly (keyof DataSelection)[]) => dataset.rows(state, except),
        onSelect: (row: T) => choose(dataset.point(row)),
      }
    },
    pick(row: object, schema?: DataFields) {
      choose(dataPoint(row, schema))
    },
    rows<T extends object>(
      rows: readonly T[],
      source?: DataFields | Projection<T>,
      except?: readonly (keyof DataSelection)[],
    ) {
      return linkedRows(rows, state, source, except)
    },
    clear() {
      set(Object.fromEntries(fields.map((k) => [k, undefined])))
    },
  }
}

/** 只在用户确认时发布坐标。外部选择只读，同组组件不会互相回写。 */
export function useItemLink<T extends object>(config: DataLinkConfig | undefined, items: readonly T[]) {
  const group = typeof config === 'string' ? config : config?.group
  const schema = typeof config === 'object' ? config.fields : undefined
  const enabled = !!group
  const { state, select, clear } = useDataLink(group || null)
  const binding = useMemo(() => {
    if (!enabled) return null
    const dataset = bindData(items, schema)
    const supplied = new Set<keyof DataPoint>()
    const points = new Map<T, DataPoint>()
    for (const item of items) {
      const point = dataset.point(item)
      const at = raw(item, 'at')
      if (point.time == null && schema?.time === undefined && typeof at === 'number' && Number.isFinite(at))
        point.time = at
      const link = raw(item, 'link')
      if (link && typeof link === 'object') {
        for (const key of dimensions) {
          const value = raw(link, key)
          if (typeof value === 'string' && value.trim()) point[key] = value
        }
        const time = raw(link, 'time')
        if (typeof time === 'number' && Number.isFinite(time)) point.time = time
      }
      for (const key of dimensions) if (point[key] != null) supplied.add(key)
      if (point.time != null) supplied.add('time')
      points.set(item, point)
    }
    return { points, supplied }
  }, [enabled, items, schema])
  const keys = dimensions.filter((key) => state[key] != null && binding?.supplied.has(key))
  const range = binding?.supplied.has('time') ? state.range : null
  const active = keys.length > 0 || !!range
  const matches = (item: T) => {
    const point = binding?.points.get(item)
    return (
      !!point &&
      keys.every((key) => state[key] === point[key]) &&
      (!range || (point.time != null && point.time >= range.from && point.time < range.to))
    )
  }
  const current = keys.length
    ? items.filter((item) => {
        const point = binding!.points.get(item)!
        const key = hierarchy.findLast((k) => point[k] != null)
        return matches(item) && (!key || state[key] === point[key])
      })
    : []
  const selected = current.length === 1 ? current[0] : undefined
  function pick(item: T) {
    const point = binding?.points.get(item)
    if (point && dimensions.some((key) => point[key] != null)) select(itemSelection(point))
  }
  const leaf = hierarchy.findLast((key) => binding?.supplied.has(key))
  // 明细表保留所选行的同级记录，时间窗和指标框选仍生效。
  function siblings() {
    if (!binding) return items
    const omit: (keyof DataSelection)[] = dimensions.filter((key) => key === leaf || !binding.supplied.has(key))
    if (!binding.supplied.has('time')) omit.push('range')
    return linkedRows(items, state, (item) => binding.points.get(item)!, omit)
  }
  function release() {
    if (leaf) select({ [leaf]: undefined })
  }
  return { enabled, state, active, selected, matches, pick, select, clear, siblings, release }
}
