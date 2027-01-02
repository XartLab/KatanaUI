// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { resolveCell, sortComparator } from '../blocks/data-grid/columns.ts'
import { DataGrid } from '../blocks/data-grid/data-grid.tsx'
import { auctionStepColumn, boardColumn, limitStatusColumn, streakColumn } from './grid-columns.tsx'

describe('cn 列定义：streakColumn 与 limitStatusColumn', () => {
  it('streakColumn：字、排序值（板数为主、天数为次）与取不到写 —', () => {
    const s = streakColumn<{ v: unknown }>({ id: 's', value: (r) => r.v as never })
    const promo = streakColumn<{ v: unknown }>({ id: 'p', value: (r) => r.v as never, form: 'promotion' })
    expect(resolveCell(s, { v: 1 }).text).toBe('首板')
    expect(resolveCell(s, { v: { boards: 3, days: 5 } }).text).toBe('5天3板')
    expect(resolveCell(promo, { v: { boards: 2, promotedFrom: 1 } }).text).toBe('一进二')
    expect(resolveCell(s, { v: null }).text).toBe('—')
    expect(resolveCell(s, { v: null }).sort).toBeUndefined()
    expect(resolveCell(s, { v: 4 }).sort).toBeGreaterThan(Number(resolveCell(s, { v: 3 }).sort))
    const compare = sortComparator(s.type, undefined)
    expect(compare(resolveCell(s, { v: 4 }).sort, resolveCell(s, { v: 2 }).sort)).toBeGreaterThan(0)
  })

  it('limitStatusColumn：字带封单额，排序按状态次序', () => {
    const l = limitStatusColumn<{ v: unknown }>({ id: 'l', value: (r) => r.v as never })
    expect(resolveCell(l, { v: 'broken' }).text).toBe('炸板')
    expect(resolveCell(l, { v: { status: 'sealed', sealAmount: 3.2e8 } }).text).toBe('封板 3.20亿')
    expect(resolveCell(l, { v: null }).text).toBe('—')
    expect(Number(resolveCell(l, { v: 'limitDown' }).sort)).toBeGreaterThan(
      Number(resolveCell(l, { v: 'sealed' }).sort),
    )
  })

  it('DataGrid 把两种列画成 StreakBadge 与 LimitStatus', () => {
    const rows = [{ id: 'a', v: { boards: 4 } }]
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[
          streakColumn({ id: 's', value: (row) => row.v }),
          limitStatusColumn({ id: 'l', value: () => 'sealed' }),
        ]}
        layout={[
          { id: 's', label: 'S', width: 100, visible: true },
          { id: 'l', label: 'L', width: 100, visible: true },
        ]}
        rows={rows}
        rowId={(row) => row.id}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )
    expect(html).toContain('data-slot="streak-badge"')
    expect(html).toContain('data-slot="limit-status"')
  })
})

describe('cn 列定义：auctionStepColumn', () => {
  const points = [
    { time: '09:15', price: 10.0 },
    { time: '09:20', price: 10.3 },
    { time: '09:25', price: 10.5 },
  ]

  it('字是最新撮合价，排序按相对昨收的涨跌幅（没有昨收就按价）；没有点写 —', () => {
    const a = auctionStepColumn<{ v: unknown }>({ id: 'a', value: (r) => r.v as never })
    expect(resolveCell(a, { v: points }).text).toBe('10.50')
    expect(resolveCell(a, { v: { points, prevClose: 10 } }).sort).toBeCloseTo(5)
    expect(resolveCell(a, { v: points }).sort).toBe(10.5)
    expect(resolveCell(a, { v: [] }).text).toBe('—')
    expect(resolveCell(a, { v: null }).sort).toBeUndefined()
    const compare = sortComparator(a.type, undefined)
    expect(
      compare(
        resolveCell(a, { v: { points, prevClose: 10 } }).sort,
        resolveCell(a, { v: { points, prevClose: 10.4 } }).sort,
      ),
    ).toBeGreaterThan(0)
  })

  it('DataGrid 把这一列画成迷你台阶', () => {
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[auctionStepColumn({ id: 'a', value: () => ({ points, prevClose: 10 }) })]}
        layout={[{ id: 'a', label: 'A', width: 100, visible: true }]}
        rows={[{ id: 'r' }]}
        rowId={(row) => row.id}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )
    expect(html).toContain('data-slot="auction-spark"')
    expect(html).toContain('data-tone="up"')
  })
})

describe('cn 列定义：boardColumn', () => {
  it('板块名、六位代码或 { code, name } 都认，默认写 cm，主板空、取不到写 —', () => {
    const b = boardColumn<{ v: unknown }>({ id: 'b', value: (r) => r.v as never })
    const both = boardColumn<{ v: unknown }>({ id: 'b', value: (r) => r.v as never, display: 'both' })
    const name = boardColumn<{ v: unknown }>({ id: 'b', value: (r) => r.v as never, display: 'name' })
    expect(resolveCell(b, { v: 'gem' }).text).toBe('20cm')
    expect(resolveCell(b, { v: '688001' }).text).toBe('20cm')
    expect(resolveCell(b, { v: '830001' }).text).toBe('30cm')
    expect(resolveCell(b, { v: { code: '600001', name: '*ST 示例' } }).text).toBe('ST')
    expect(resolveCell(b, { v: '600001' }).text).toBe('')
    expect(resolveCell(both, { v: 'star' }).text).toBe('科创板 20cm')
    expect(resolveCell(name, { v: 'main' }).text).toBe('主板')
    expect(resolveCell(b, { v: null }).text).toBe('—')
    expect(resolveCell(b, { v: 'abc' }).text).toBe('—')
    expect(resolveCell(b, { v: null }).sort).toBeUndefined()
  })

  it('按涨跌幅限制排序（ST 5 < 主板 10 < 20cm < 北交所 30）', () => {
    const b = boardColumn<{ v: string }>({ id: 'b', value: (r) => r.v })
    const order = ['bj', 'gem', 'main', 'st'].map((kind) => resolveCell(b, { v: kind }).sort)
    expect(order.every((key) => typeof key === 'number')).toBe(true)
    const compare = sortComparator(b.type, undefined)
    expect([...order].sort(compare)).toEqual([order[3], order[2], order[1], order[0]])
  })

  it('DataGrid 把 boardColumn 画成 BoardMark', () => {
    const rows = [{ id: 'a', code: '300001' }]
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[boardColumn({ id: 'b', value: (row) => row.code })]}
        layout={[{ id: 'b', label: 'B', width: 100, visible: true }]}
        rows={rows}
        rowId={(row) => row.id}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )
    expect(html).toContain('data-slot="board-mark"')
    expect(html).toContain('data-kind="gem"')
  })
})
