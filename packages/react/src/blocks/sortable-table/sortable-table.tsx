// SPDX-License-Identifier: MIT
import { ArrowDownIcon } from 'lucide-react'
import { memo, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { RollingText } from '../../katana/rolling-text.tsx'
import { cn } from '../../lib/cn.ts'
import { useItemLink, type DataLinkConfig } from '../../lib/data-link.ts'
import { useFlipList } from '../../lib/live.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { Checkbox } from '../../primitives/checkbox.tsx'
import { moveCursor } from '../data-grid/model.ts'
import {
  cellValue,
  nextTableSelection,
  numericColumn,
  sortTableRows,
  type SortableTableColumn,
  type SortableTableSort,
} from './model.ts'

export type { SortableTableColumn, SortableTableSort } from './model.ts'

export type SortableTableProps<Row extends object> = {
  /** Link single selection and show rows inside the shared filters. Multiple selection stays local. */
  dataLink?: DataLinkConfig
  /** Source records in their original order. */
  rows: readonly Row[]
  /** Columns, value accessors and display formats. */
  columns: readonly SortableTableColumn<Row>[]
  /** Stable key independent of the displayed row index. */
  rowKey: keyof Row | ((row: Row) => string)
  /** Accessible table title. */
  caption: string
  /** Initial or controlled ordering, locale and accessible sort descriptions. */
  sorting?: {
    sort?: SortableTableSort | null
    defaultSort?: SortableTableSort | null
    onSortChange?: (sort: SortableTableSort) => void
    locale?: string
    sortLabel?: (label: string, direction?: 'asc' | 'desc') => string
  }
  /** Single or multiple selection by stable keys. */
  selection?: {
    mode: 'single' | 'multiple'
    selectedKeys?: readonly string[]
    defaultSelectedKeys?: readonly string[]
    onSelectionChange?: (keys: string[]) => void
    rowLabel?: (row: Row) => string
    selectAllLabel?: string
    clearLabel?: string
  }
  /** Table density, summary and empty state. */
  presentation?: {
    variant?: 'compact' | 'full'
    className?: string
    emptyMessage?: string
    summarize?: (selected: number, total: number) => string
  }
}

// 父级行情刷新、选中态变化时顺序常常没变，不打断仍在进行的 FLIP。
const RowMotion = memo(
  function RowMotion({
    scroller,
    order,
  }: {
    scroller: RefObject<HTMLDivElement | null>
    order: readonly string[]
    reduced: boolean
  }) {
    useFlipList(scroller, order)
    return null
  },
  (prev, next) =>
    prev.reduced === next.reduced &&
    prev.scroller === next.scroller &&
    prev.order.length === next.order.length &&
    prev.order.every((key, i) => key === next.order[i]),
)

function cellText(value: unknown) {
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '—'
  if (typeof value === 'string' || typeof value === 'boolean' || typeof value === 'bigint') return String(value)
  return '—'
}

function defaultSortLabel(label: string, direction?: 'asc' | 'desc') {
  return 'Sort by ' + label + (direction ? ', ' + (direction === 'asc' ? 'ascending' : 'descending') : '')
}

const nativeControl = 'a, button, input, select, textarea, [contenteditable], [role="button"], [role="checkbox"]'

/** Native sortable table with stable row motion and optional controlled single or multiple selection. */
export function SortableTable<Row extends object>({
  rows: allRows,
  dataLink,
  columns,
  rowKey,
  caption,
  sorting = {},
  selection: supplied,
  presentation = {},
}: SortableTableProps<Row>) {
  const linked = useItemLink(dataLink, allRows)
  const rows = linked.siblings()
  const selection: SortableTableProps<Row>['selection'] = supplied ?? (linked.enabled ? { mode: 'single' } : undefined)
  const scroller = useRef<HTMLDivElement>(null)
  const anchor = useRef<string | null>(null)
  const shift = useRef(false)
  const reduced = useMotionReduced()
  const [localSort, setLocalSort] = useState<SortableTableSort | null>(sorting.defaultSort ?? null)
  const [localKeys, setLocalKeys] = useState<readonly string[]>(selection?.defaultSelectedKeys ?? [])
  const sort = sorting.sort === undefined ? localSort : sorting.sort
  const sortedColumn = columns.find((col) => col.key === sort?.key && col.sortable !== false)
  const sorted = useMemo(
    () => sortTableRows(rows, columns, sort, sorting.locale),
    [rows, columns, sort, sorting.locale],
  )
  const keyFor = (row: Row) => (typeof rowKey === 'function' ? rowKey(row) : String(row[rowKey]))
  const order = sorted.map(keyFor)
  const numeric = new Set(columns.filter((col) => numericColumn(col, rows)).map((col) => col.key))
  const multiple = selection?.mode === 'multiple'
  const compact = presentation.variant === 'compact'
  const auto = linked.enabled && !multiple
  const keys = selection?.selectedKeys ?? (auto ? (linked.selected ? [keyFor(linked.selected)] : []) : localKeys)
  const selected = new Set(selection ? (multiple ? keys : keys.slice(0, 1)) : [])
  const count = order.filter((id) => selected.has(id)).length
  const summary =
    presentation.summarize?.(count, order.length) ?? (count ? count + ' / ' + order.length : String(order.length))
  const labelSort = sorting.sortLabel ?? defaultSortLabel

  function chooseSort(key: string) {
    const next: SortableTableSort = { key, direction: sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc' }
    if (sorting.sort === undefined) setLocalSort(next)
    sorting.onSortChange?.(next)
  }

  function changeSelection(next: string[], from: string | null = null) {
    anchor.current = from
    if (auto) {
      const row = sorted[order.indexOf(next[0] ?? '')]
      if (next.length && row) linked.pick(row)
      else if (!next.length) linked.release()
    } else if (selection?.selectedKeys === undefined) setLocalKeys(next)
    selection?.onSelectionChange?.(next)
  }

  function toggle(id: string, range: boolean) {
    if (!selection) return
    const next = nextTableSelection(order, [...selected], id, anchor.current, selection.mode, range)
    changeSelection(next.keys, next.anchor)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    const key = event.key
    if (key === 'Escape' && selection && selected.size) {
      event.preventDefault()
      changeSelection([])
      return
    }
    const firstOrLast = key === 'Home' ? 'first' : key === 'End' ? 'last' : null
    if (target.matches('[data-sort-key]')) {
      const to = firstOrLast ?? (key === 'ArrowLeft' ? 'up' : key === 'ArrowRight' ? 'down' : null)
      if (!to) return
      event.preventDefault()
      const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-sort-key]')]
      const ids = buttons.map((b) => b.dataset.sortKey!)
      const next = moveCursor(ids, target.dataset.sortKey!, to)
      buttons.find((b) => b.dataset.sortKey === next)?.focus()
      return
    }
    if (!selection || !target.matches('[data-row-control], [data-all-control]')) return
    const id = target.dataset.rowControl
    if (!multiple && id !== undefined && (key === 'Enter' || key === ' ')) {
      event.preventDefault()
      toggle(id, false)
      return
    }
    const to = firstOrLast ?? (key === 'ArrowUp' ? 'up' : key === 'ArrowDown' ? 'down' : null)
    if (!to) return
    event.preventDefault()
    if (multiple && to === 'up' && (id === undefined || order[0] === id)) {
      scroller.current?.querySelector<HTMLElement>('[data-all-control]')?.focus()
      return
    }
    const next = moveCursor(order, id ?? null, to)
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('[data-row-control]')
    for (const control of controls) if (control.dataset.rowControl === next) control.focus()
  }

  return (
    <div
      data-slot="sortable-table"
      className={cn('k-sortable', presentation.className)}
      data-variant={compact ? 'compact' : 'full'}
      data-mode={selection?.mode}
      data-wide={columns.length > 3 || undefined}
      data-reduced={reduced || undefined}
      onKeyDown={onKeyDown}
      onClickCapture={(event) => {
        shift.current = event.shiftKey
      }}
    >
      <div className="k-sortable-scroll" ref={scroller}>
        <table>
          <caption className="k-sortable-sr">{caption}</caption>
          <thead>
            <tr>
              {multiple && (
                <th scope="col" className="k-sortable-check">
                  <Checkbox
                    indicator="check"
                    data-all-control=""
                    aria-label={selection.selectAllLabel ?? 'Select all'}
                    disabled={!order.length}
                    checked={count === 0 ? false : count === order.length ? true : 'indeterminate'}
                    onCheckedChange={(value) => changeSelection(value === true ? order : [])}
                  />
                </th>
              )}
              {columns.map((column) => {
                const direction = sortedColumn === column ? sort?.direction : undefined
                const ariaSort = direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'
                return (
                  <th
                    key={column.key}
                    scope="col"
                    data-sorted={!!direction || undefined}
                    data-numeric={numeric.has(column.key) || undefined}
                    style={{ width: column.width }}
                    aria-sort={column.sortable === false ? undefined : ariaSort}
                  >
                    {column.sortable === false ? (
                      column.label
                    ) : (
                      <button
                        className="k-press-flat"
                        type="button"
                        data-sort-key={column.key}
                        onClick={() => chooseSort(column.key)}
                        aria-label={labelSort(column.label, direction)}
                      >
                        {column.label}
                        <ArrowDownIcon aria-hidden="true" />
                      </button>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {!order.length && (
              <tr>
                <td className="k-sortable-empty" colSpan={columns.length + Number(multiple)}>
                  {presentation.emptyMessage ?? '—'}
                </td>
              </tr>
            )}
            {sorted.map((row, index) => {
              const id = order[index]!
              const chosen = selected.has(id)
              const single = selection?.mode === 'single'
              return (
                <tr
                  key={id}
                  data-live-id={id}
                  data-selected={chosen || undefined}
                  data-row-control={single ? id : undefined}
                  tabIndex={single ? 0 : undefined}
                  aria-current={(single && chosen) || undefined}
                  onClick={
                    selection
                      ? (event) => {
                          if ((event.target as Element).closest(nativeControl)) return
                          toggle(id, event.shiftKey)
                        }
                      : undefined
                  }
                >
                  {multiple && (
                    <td className="k-sortable-check">
                      <Checkbox
                        indicator="check"
                        data-row-control={id}
                        aria-label={selection.rowLabel?.(row) ?? id}
                        checked={chosen}
                        onCheckedChange={() => toggle(id, shift.current)}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      data-sorted={sortedColumn === column || undefined}
                      className={column.className}
                      data-numeric={numeric.has(column.key) || undefined}
                      data-label={column.label}
                    >
                      {column.render ? column.render(row) : cellText(cellValue(column, row))}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <RowMotion scroller={scroller} order={order} reduced={reduced} />
      <div className={compact ? 'k-sortable-sr' : 'k-sortable-footer'} role="status" aria-atomic="true">
        {sortedColumn && <span className="k-sortable-sr">{labelSort(sortedColumn.label, sort?.direction)} </span>}
        <RollingText text={summary} value={count} animate />
        {!compact && selection && count > 0 && (
          <button className="k-press-flat" type="button" onClick={() => changeSelection([])}>
            {selection.clearLabel ?? 'Clear'}
          </button>
        )}
      </div>
    </div>
  )
}
