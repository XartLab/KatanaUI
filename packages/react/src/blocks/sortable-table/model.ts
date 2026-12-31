// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'
import { sortComparator } from '../data-grid/columns.ts'
import { clickSelection } from '../data-grid/model.ts'

export type SortableTableSort = { key: string; direction: 'asc' | 'desc' }
export type SortableTableColumn<Row> = {
  key: string
  label: string
  /** Raw sortable value. Defaults to row[key]. */
  value?: (row: Row) => unknown
  /** Custom display only, never used to infer order. */
  render?: (row: Row) => ReactNode
  numeric?: boolean
  sortable?: boolean
  width?: string | number
  className?: string
}

export function cellValue<Row>(column: SortableTableColumn<Row>, row: Row) {
  return column.value ? column.value(row) : row[column.key as keyof Row]
}

const missing = (value: unknown) =>
  value === null || value === undefined || value === '' || (typeof value === 'number' && !Number.isFinite(value))

export function numericColumn<Row>(column: SortableTableColumn<Row>, rows: readonly Row[]) {
  if (column.numeric !== undefined) return column.numeric
  let found = false
  for (const row of rows) {
    const value = cellValue(column, row)
    if (missing(value)) continue
    if (typeof value !== 'number') return false
    found = true
  }
  return found
}

/** 不足以计算的指标始终排在最后，显示值（百分号、单位等）不参与比较。 */
export function sortTableRows<Row>(
  rows: readonly Row[],
  columns: readonly SortableTableColumn<Row>[],
  sort: SortableTableSort | null,
  locale?: string,
): readonly Row[] {
  const column = columns.find((c) => c.key === sort?.key)
  if (!column || column.sortable === false || !sort) return rows
  const numeric = numericColumn(column, rows)
  const compare = sortComparator(numeric ? 'number' : 'text', locale)
  const direction = sort.direction === 'desc' ? -1 : 1
  return rows
    .map((row) => ({ row, value: cellValue(column, row) }))
    .sort((a, b) => {
      const x = a.value
      const y = b.value
      if (missing(x) || missing(y)) return Number(missing(x)) - Number(missing(y))
      // 金额列允许精确十进制字符串。数值与字符串混用时也让两边走同一比较器。
      if (numeric && (typeof x === 'string' || typeof y === 'string')) return compare(String(x), String(y)) * direction
      return compare(x, y) * direction
    })
    .map(({ row }) => row)
}

export function nextTableSelection(
  order: readonly string[],
  keys: readonly string[],
  id: string,
  anchor: string | null,
  mode: 'single' | 'multiple',
  shift: boolean,
) {
  if (mode === 'single') return { keys: keys.includes(id) ? [] : [id], anchor: id }
  const change = clickSelection(order, { selected: new Set(keys), anchor, cursor: null }, id, {
    range: shift,
    toggle: true,
  })
  return { keys: [...change.selected], anchor: change.anchor }
}
