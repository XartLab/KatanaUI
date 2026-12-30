// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { nextTableSelection, sortTableRows } from './model.ts'
import { SortableTable, type SortableTableColumn } from './sortable-table.tsx'

const rows = [
  { id: 'a', venue: 'SIM10', p95: 10, size: '300000000000000000001.31' },
  { id: 'b', venue: 'SIM3', p95: null, size: '300000000000000000001.30' },
  { id: 'c', venue: 'SIM1', p95: 10, size: '-1.07' },
  { id: 'd', venue: 'SIM9', p95: 0, size: null },
]
type Row = (typeof rows)[number]
const columns: SortableTableColumn<Row>[] = [
  { key: 'venue', label: '场所' },
  {
    key: 'latency',
    label: '耗时',
    value: (row) => row.p95,
    render: (row) => (row.p95 === null ? '—' : row.p95 + ' ms'),
  },
  { key: 'size', label: '金额', numeric: true },
  { key: 'result', label: '结果', sortable: false, render: () => <b>成交</b> },
]
const props = { rows, columns, rowKey: (row: Row) => row.id, caption: '交易场所质量' }
const ids = (key: string, direction: 'asc' | 'desc') =>
  sortTableRows(rows, columns, { key, direction }).map((row) => row.id)

describe('SortableTable', () => {
  it('原始指标排序保留零值，缺失放尾部，同值稳定，原数组顺序不变', () => {
    expect(ids('latency', 'asc')).toEqual(['d', 'a', 'c', 'b'])
    expect(ids('latency', 'desc')).toEqual(['a', 'c', 'd', 'b'])
    expect(ids('venue', 'asc')).toEqual(['c', 'b', 'd', 'a'])
    expect(ids('size', 'desc')).toEqual(['a', 'b', 'c', 'd'])
    expect(rows.map((row) => row.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(sortTableRows(rows, columns, { key: 'result', direction: 'desc' })).toBe(rows)
    expect(sortTableRows(rows, columns, null)).toBe(rows)
  })

  it('多选在重排后的行顺序里延伸，单选可换行或清空', () => {
    const order = ids('latency', 'asc')
    const initial = nextTableSelection(order, [], 'd', null, 'multiple', false)
    expect(nextTableSelection(order, initial.keys, 'c', initial.anchor, 'multiple', true).keys).toEqual(['d', 'a', 'c'])
    expect(nextTableSelection(order, ['c', 'a'], 'c', 'a', 'multiple', false).keys).toEqual(['a'])
    expect(nextTableSelection(order, ['a'], 'b', 'a', 'single', true).keys).toEqual(['b'])
    expect(nextTableSelection(order, ['b'], 'b', 'b', 'single', false).keys).toEqual([])
  })

  it('原生列头和整列共享排序态，稳定行 id、选中项与格式化文本一起重排', () => {
    const html = renderToStaticMarkup(
      <SortableTable
        {...props}
        sorting={{ sort: { key: 'latency', direction: 'asc' } }}
        selection={{ mode: 'single', selectedKeys: ['c'] }}
        presentation={{ variant: 'compact' }}
      />,
    )
    expect(html).toContain('aria-sort="ascending"')
    expect(html.match(/data-sorted="true"/g)).toHaveLength(1 + rows.length)
    expect(html.match(/data-sort-key=/g)).toHaveLength(columns.length - 1)
    expect(html).toContain('data-live-id="c" data-selected="true"')
    expect(html.indexOf('data-live-id="d"')).toBeLessThan(html.indexOf('data-live-id="a"'))
    expect(html).toContain('0 ms')
    expect(html).toContain('<b>成交</b>')
    expect(html).not.toContain('data-all-control')
  })

  it('多选支持半选和读屏名称，外部清空后取消选中', () => {
    const html = renderToStaticMarkup(
      <SortableTable
        {...props}
        selection={{ mode: 'multiple', selectedKeys: ['c'], selectAllLabel: '全部场所', rowLabel: (row) => row.venue }}
      />,
    )
    expect(html).toContain('aria-checked="mixed"')
    expect(html).toContain('aria-label="全部场所"')
    expect(html).toContain('aria-label="SIM1"')
    const empty = renderToStaticMarkup(
      <SortableTable
        {...props}
        rows={[]}
        selection={{ mode: 'multiple', selectedKeys: [] }}
        presentation={{ emptyMessage: '暂无回报' }}
      />,
    )
    expect(empty).toContain('暂无回报')
    expect(empty).not.toContain('data-live-id')
  })
})
