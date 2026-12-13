// SPDX-License-Identifier: MIT
import fc from 'fast-check'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import type { GridColumn } from './columns.ts'
import { DataGrid, type GridColumnLayout } from './data-grid.tsx'
import { flipSort, pickSortColumn, sortChoices } from './grid-view.tsx'

// 表格 / 卡片视图切换（#435）。示例数据，不是行情。
type Row = { id: string; name: string; chg: number | null }
const ROWS: Row[] = [
  { id: 'a', name: '示例甲', chg: 3 },
  { id: 'b', name: '*ST 示例乙', chg: -5 },
  { id: 'c', name: '示例丙', chg: null },
  { id: 'd', name: '示例丁', chg: 10 },
]
const columns: GridColumn<Row>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'chg', type: 'change', value: (row) => row.chg },
]
const layout: GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 120, visible: true },
  { id: 'chg', label: '涨跌幅', width: 80, visible: true },
]

const cardIds = (html: string) => [...html.matchAll(/data-card="([^"]+)"/g)].map((match) => match[1])
const render = (extra: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    <DataGrid
      columns={columns}
      layout={layout}
      rows={ROWS}
      rowId={(row) => row.id}
      label="选股结果"
      renderCards={(rows: readonly Row[]) => (
        <ul>
          {rows.map((row) => (
            <li key={row.id} data-card={row.id} />
          ))}
        </ul>
      )}
      {...extra}
    />,
  )

describe('视图切换的纯函数', () => {
  it('sortChoices：只列看得见、有名字的列，按摆法次序', () => {
    expect(
      sortChoices([
        { id: 'x', label: '', width: 20, visible: true },
        { id: 'chg', label: '涨跌幅', width: 80, visible: true },
        { id: 'hid', label: '隐藏', width: 80, visible: false },
        { id: 'name', label: '名称', width: 80, visible: true },
      ]),
    ).toEqual([
      { id: 'chg', label: '涨跌幅' },
      { id: 'name', label: '名称' },
    ])
  })

  it('性质：flipSort 两次回到原样，不排时不动', () => {
    const spec = fc.option(fc.record({ id: fc.string(), desc: fc.boolean() }), { nil: null })
    fc.assert(
      fc.property(spec, (sort) => {
        expect(flipSort(flipSort(sort))).toEqual(sort)
        if (sort === null) expect(flipSort(sort)).toBeNull()
        else expect(flipSort(sort)!.id).toBe(sort.id)
      }),
    )
  })

  it('性质：pickSortColumn 选同一列不变，换列从升序开始，选「不排」是 null', () => {
    const spec = fc.option(fc.record({ id: fc.constantFrom('a', 'b'), desc: fc.boolean() }), { nil: null })
    fc.assert(
      fc.property(spec, fc.constantFrom('a', 'b'), (sort, id) => {
        const next = pickSortColumn(sort, id)
        if (sort?.id === id) expect(next).toBe(sort)
        else expect(next).toEqual({ id, desc: false })
        expect(pickSortColumn(sort, '__unsorted__')).toBeNull()
      }),
    )
  })
})

describe('DataGrid 卡片视图', () => {
  it('给了 renderCards：表头右端出视图切换，默认表格', () => {
    const html = render()
    expect(html).toContain('data-slot="grid-view-toggle"')
    expect(html).toContain('data-view="table"')
    expect(html).not.toContain('data-slot="grid-cards"')
  })

  it('没给 renderCards：没有切换，也不带 data-view（老调用不变）', () => {
    const html = render({ renderCards: undefined })
    expect(html).not.toContain('grid-view-toggle')
    expect(html).not.toContain('data-view')
  })

  it('卡片视图拿到的行跟表格同一个排序：按涨跌幅倒序，取不到的排最后', () => {
    const table = render({ sort: { id: 'chg', desc: true }, onSortChange: () => {} })
    const tableOrder = [...table.matchAll(/data-row="([^"]+)"/g)].map((match) => match[1])
    const cards = render({ view: 'cards', sort: { id: 'chg', desc: true }, onSortChange: () => {} })
    expect(cardIds(cards)).toEqual(tableOrder)
    expect(cardIds(cards)).toEqual(['d', 'a', 'b', 'c'])
  })

  it('卡片视图有排序条（有 onSortChange 才出）和同一个视图切换', () => {
    const withSort = render({ view: 'cards', onSortChange: () => {} })
    expect(withSort).toContain('data-slot="grid-cards-sort"')
    expect(withSort).toContain('data-slot="grid-view-toggle"')
    expect(render({ view: 'cards' })).not.toContain('grid-cards-sort')
  })

  it('筛选在调用方：传进来的行少了，卡片也少', () => {
    const html = render({ view: 'cards', rows: ROWS.filter((row) => (row.chg ?? 0) > 0) })
    expect(cardIds(html)).toEqual(['a', 'd'])
  })
})
