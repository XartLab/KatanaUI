// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import {
  barRatio,
  defaultAlign,
  resolveHeat,
  formatTimestamp,
  resolveCell,
  sortComparator,
  type GridColumn,
} from './columns.ts'
import { DataGrid } from './data-grid.tsx'
import { DataGridHostProvider } from './host.tsx'

// 列类型（#1869）：每种类型的格式化、对齐、着色、排序。

type Row = { v: unknown }
const col = (type: GridColumn<Row>['type'], format?: GridColumn<Row>['format']): GridColumn<Row> => ({
  id: 'c',
  type,
  value: (row) => row.v,
  format,
})
const cell = (column: GridColumn<Row>, v: unknown, env = {}) => resolveCell(column, { v }, env)

describe('#90 新列类型与单位', () => {
  it('单位另起一段：main 是数字、unit 是单位，text 连起来（复制与导出用）', () => {
    expect(cell(col('pnl', { suffix: 'USDT' }), 12.5)).toMatchObject({ main: '+12.50', unit: 'USDT' })
    expect(cell(col('price', { tick: 0.01, unit: 'USD' }), 3)).toMatchObject({ text: '3.00 USD', unit: 'USD' })
    expect(cell(col('price', { unit: 'USD' }), null)).toMatchObject({ text: '—', unit: undefined })
  })

  it('compact：K/M/B/T 缩写，locale 换成 万/亿，单位小字', () => {
    expect(cell(col('compact', { unit: 'USD' }), 4.53e12)).toMatchObject({
      main: '4.53 T',
      unit: 'USD',
      text: '4.53 T USD',
      sort: 4.53e12,
    })
    expect(cell(col('compact'), 123_456_789, { locale: 'zh-CN' }).text).toBe('1.23亿')
    expect(cell(col('compact', { locale: 'en-US' }), 123_456_789, { locale: 'zh-CN' }).text).toBe('123.46 M')
    expect(defaultAlign('compact')).toBe('end')
  })

  it('compact 在 zh-CN 下跟 cnAmount 同一写法：同一个数两种列的字一致（#158）', () => {
    const values = [9_999, 45_600, 2.5e6, 4.91e7, 88_000_000, 99_999_999, 123_456_789, 5e8, 1e11, 4.53e12, -12_345_678]
    for (const value of values) {
      expect(cell(col('compact'), value, { locale: 'zh-CN' }).text).toBe(cell(col('cnAmount'), value).text)
      expect(cell(col('compact', { locale: 'zh-CN' }), value).text).toBe(cell(col('cnAmount'), value).text)
    }
    expect(cell(col('compact', { digits: 1 }), 3.2e8, { locale: 'zh-CN' }).text).toBe(
      cell(col('cnAmount', { cnAmount: { digits: 1 } }), 3.2e8).text,
    )
  })

  it('percent：不带符号、不着色', () => {
    expect(cell(col('percent'), 2.456)).toMatchObject({ text: '2.46%', direction: undefined, sort: 2.456 })
    expect(cell(col('percent', { digits: 1 }), 0.4).text).toBe('0.4%')
  })

  it('rating：档名或 −1…1 的分数（technical-rating 的分档），文案可换，方向按档', () => {
    expect(cell(col('rating'), 'strong-buy')).toMatchObject({
      text: 'Strong buy',
      direction: 'up',
      visual: { kind: 'rating', level: 'strong-buy' },
      sort: 4,
    })
    expect(cell(col('rating'), -0.3)).toMatchObject({ visual: { level: 'sell' }, direction: 'down', sort: -0.3 })
    expect(cell(col('rating'), 0)).toMatchObject({ text: 'Neutral', direction: 'flat' })
    const labels = { 'strong-sell': '强卖', sell: '卖', neutral: '中性', buy: '买', 'strong-buy': '强买' }
    expect(cell(col('rating', { ratingLabels: labels }), 0.7).text).toBe('强买')
    expect(cell(col('rating'), 'x').text).toBe('—')
  })

  it('bar 给了 barMax：数字不带符号，加 0…1 的满格比例（barMax 满格），越界贴边；不给是带符号的居中条', () => {
    expect(cell(col('bar', { barMax: 3 }), 1.5)).toMatchObject({ text: '1.50', bar: 1.5, barShare: 0.5 })
    expect(cell(col('bar', { barMax: 3 }), 9).barShare).toBe(1)
    expect(cell(col('bar', { barMax: 3 }), null)).toMatchObject({ text: '—', barShare: undefined })
    expect(cell(col('bar'), 1.5)).toMatchObject({ text: '+1.50', bar: 1.5, barShare: undefined })
  })

  it('spark：最后一个值作字，排序按头尾涨跌；不到两个点不画', () => {
    const spark = cell(col('spark', { label: 'trend' }), [10, 11, 12.5])
    expect(spark).toMatchObject({ text: '12.50', visual: { kind: 'spark', label: 'trend' } })
    expect(spark.sort).toBeCloseTo(0.25)
    expect(cell(col('spark'), [3]).visual).toBeUndefined()
  })

  it('range：两端写成字，排序按区间里的位置', () => {
    expect(cell(col('range'), { low: 10, high: 20, value: 15 })).toMatchObject({
      text: '10.00 – 20.00',
      sort: 0.5,
      visual: { kind: 'range', low: 10, high: 20, value: 15 },
    })
  })

  it('date：只写日期，按毫秒排', () => {
    const at = Date.UTC(2026, 10, 14, 23, 0, 0)
    expect(cell(col('date'), at, { timeZone: 'utc' })).toMatchObject({ text: '2026-11-14', sort: at })
    expect(sortComparator('date', undefined)(1, 2)).toBeLessThan(0)
  })

  it('symbol：symbolParts 定画哪几段；省略照旧（有 icon 才有 logo）', () => {
    expect(cell(col('symbol'), { code: 'A', icon: {} }).symbol?.parts).toEqual(['logo', 'code', 'venue'])
    expect(cell(col('symbol'), { code: 'A' }).symbol?.parts).toEqual(['code', 'venue'])
    expect(cell(col('symbol', { symbolParts: ['logo', 'chip', 'name'] }), 'A').symbol?.parts).toEqual([
      'logo',
      'chip',
      'name',
    ])
  })

  it('渲染：芯片、全称、单位小字、评级、pill 标签、单边横条、comfortable 档与默认横线', () => {
    type S = { code: string; name: string; cap: number; rating: string; sector: string; rvol: number }
    const html = renderToStaticMarkup(
      <DataGrid<S>
        columns={[
          {
            id: 's',
            type: 'symbol',
            value: (r) => ({ code: r.code, name: r.name, icon: {} }),
            format: { symbolParts: ['logo', 'chip', 'name'] },
          },
          { id: 'cap', type: 'compact', value: (r) => r.cap, format: { unit: 'USD' } },
          { id: 'r', type: 'rating', value: (r) => r.rating },
          { id: 'sec', type: 'pill', value: (r) => r.sector },
          { id: 'rv', type: 'bar', value: (r) => r.rvol, format: { barMax: 3 } },
        ]}
        layout={['s', 'cap', 'r', 'sec', 'rv'].map((id) => ({ id, label: id, width: 120, visible: true }))}
        rows={[{ code: 'ALFA', name: 'Alpha Inc', cap: 4.53e12, rating: 'buy', sector: 'Tech', rvol: 1.5 }]}
        rowId={(r) => r.code}
        label="t"
        density="comfortable"
      />,
    )
    expect(html).toContain('data-density="comfortable"')
    expect(html).toContain('is-ruled')
    expect(html).toContain('<span class="k-code-chip">ALFA</span>')
    expect(html).toContain('<span class="k-code-name">Alpha Inc</span>')
    expect(html).toContain('4.53 T\u00a0<span class="k-num-unit">USD</span>')
    expect(html).toContain('data-slot="rating-text"')
    expect(html).toContain('data-slot="grid-pills"')
    expect(html).toContain('k-grid-bar is-share')
    expect(html).toContain('width:50%')
    expect(html).toMatch(/height:40px/)
    expect(html).toMatch(/height:48px/)
  })
})

describe('列类型的格式化与方向', () => {
  it('price：按 tick 或精度定小数位，空写 —', () => {
    expect(cell(col('price', { tick: 0.01 }), 1688).text).toBe('1,688.00')
    expect(cell(col('price', { tick: 0.25 }), 4500.25).text).toBe('4,500.25')
    expect(cell(col('price', { precision: 4 }), '0.5').text).toBe('0.5000')
    expect(cell(col('price'), null).text).toBe('—')
    expect(cell(col('price', { tick: 0.01 }), 7).sort).toBe(7)
  })

  it('quantity：缩写与美元', () => {
    expect(cell(col('quantity'), 15000).text).toBe('15.0K')
    expect(cell(col('quantity', { units: 'usd' }), 1250).text).toBe('$1.3K')
    expect(cell(col('quantity', { size: { abbreviate: false, digits: 2 } }), 1.5).text).toBe('1.50')
  })

  it('pnl：带符号、千分位、单位；方向按显示位数舍入后定；零不着色', () => {
    const pnl = col('pnl', { suffix: 'USDT' })
    expect(cell(pnl, 12.5)).toMatchObject({ text: '+12.50 USDT', direction: 'up', tone: 'up' })
    expect(cell(pnl, -1234.5)).toMatchObject({ text: '-1,234.50 USDT', direction: 'down', tone: 'down' })
    expect(cell(pnl, 0.001)).toMatchObject({ text: '0.00 USDT', direction: 'flat', tone: undefined })
    expect(cell(pnl, '3.25').text).toBe('+3.25 USDT')
    expect(cell(pnl, null)).toMatchObject({ text: '—', direction: undefined })
  })

  it('change：+1.23% 写法与方向', () => {
    expect(cell(col('change'), 1.234)).toMatchObject({ text: '+1.23%', direction: 'up' })
    expect(cell(col('change'), -0.5)).toMatchObject({ text: '-0.50%', direction: 'down' })
    expect(cell(col('change'), 0).direction).toBe('flat')
  })

  it('side：买卖文字与方向，文案可换', () => {
    expect(cell(col('side'), 'buy')).toMatchObject({ text: 'Buy', direction: 'up' })
    expect(cell(col('side', { labels: { buy: '买', sell: '卖' } }), 'sell')).toMatchObject({
      text: '卖',
      direction: 'down',
    })
    expect(cell(col('side'), 'x').text).toBe('—')
  })

  it('time：按给的时区写，local 以外两种写法', () => {
    const at = Date.UTC(2026, 10, 14, 1, 2, 3)
    expect(cell(col('time'), at, { timeZone: 'utc' }).text).toBe('2026-11-14 01:02:03')
    expect(cell(col('time'), at, { timeZone: 'Asia/Shanghai' }).text).toBe('2026-11-14 09:02:03')
    expect(cell(col('time', { timeStyle: 'date' }), at, { timeZone: 'utc' }).text).toBe('2026-11-14')
    expect(formatTimestamp(at, 'utc', 'time')).toBe('01:02:03')
    expect(cell(col('time'), undefined).text).toBe('—')
  })

  it('symbol：代码与场所两段，复制的字是 代码.场所', () => {
    expect(cell(col('symbol'), { code: 'BTCUSDT', venue: 'BINANCE' })).toMatchObject({
      text: 'BTCUSDT.BINANCE',
      symbol: { code: 'BTCUSDT', venue: 'BINANCE' },
    })
    expect(cell(col('symbol'), 'ES').symbol).toMatchObject({ code: 'ES', venue: undefined })
    expect(cell(col('symbol'), undefined)).toMatchObject({ text: '—', symbol: undefined })
  })

  it('number 与 text；text 回调盖掉类型的写法，tone 回调盖掉类型的颜色', () => {
    expect(cell(col('number', { digits: 1 }), 3).text).toBe('3.0')
    expect(cell(col('number'), '12.50').text).toBe('12.50')
    expect(cell(col('text'), 'abc')).toMatchObject({ text: 'abc', sort: 'abc' })
    const custom: GridColumn<Row> = { ...col('pnl'), text: () => '***', tone: () => 'muted' }
    expect(cell(custom, 5)).toMatchObject({ text: '***', tone: 'muted' })
  })
})

describe('对齐与排序', () => {
  it('数字类靠右，别的靠左', () => {
    for (const type of ['number', 'price', 'quantity', 'pnl', 'change'] as const) expect(defaultAlign(type)).toBe('end')
    for (const type of ['text', 'side', 'time', 'symbol', undefined] as const) expect(defaultAlign(type)).toBe('start')
  })

  it('数字类按数、time 按毫秒、文字按自然序', () => {
    const num = sortComparator('price', undefined)
    expect([10, 9, 100].sort(num)).toEqual([9, 10, 100])
    expect(['10.5', '9.25'].sort(num)).toEqual(['9.25', '10.5'])
    const text = sortComparator('text', 'en')
    expect(['a10', 'a9', 'a2'].sort(text)).toEqual(['a2', 'a9', 'a10'])
  })
})

describe('表的渲染', () => {
  const columns: GridColumn<Row>[] = [col('pnl'), { id: 'd', type: 'symbol', value: () => 'ES' }]
  const layout = [
    { id: 'c', label: 'PnL', width: 100, visible: true },
    { id: 'd', label: 'Sym', width: 100, visible: true },
  ]
  const html = (props: Record<string, unknown> = {}) =>
    renderToStaticMarkup(
      <DataGrid
        columns={columns}
        layout={layout}
        rows={[{ v: 5 }, { v: -5 }]}
        rowId={(row) => String(row.v)}
        label="t"
        sort={null}
        onSortChange={() => {}}
        {...props}
      />,
    )

  it('没有 DataGridHost 也能渲染：有表头、行、盈亏的方向属性，数字列靠右', () => {
    const out = html()
    expect(out).toContain('role="grid"')
    expect(out).toContain('data-tone="up"')
    expect(out).toContain('data-tone="down"')
    expect(out).toContain('k-grid-cell is-end')
    expect(out).toContain('k-grid-name')
  })

  it('只读的展示表是 table 语义，不可聚焦', () => {
    const out = html({ interactive: false, hideHeader: true })
    expect(out).toContain('role="table"')
    expect(out).not.toContain('tabindex')
    expect(out).not.toContain('columnheader')
  })

  it('提供宿主文案后也能渲染', () => {
    const out = renderToStaticMarkup(
      <DataGridHostProvider value={{ labels: { gridLabel: (name) => `${name}!` } }}>
        <DataGrid
          columns={columns}
          layout={layout}
          rows={[{ v: 1 }]}
          rowId={() => '1'}
          label="t"
          sort={null}
          onSortChange={() => {}}
        />
      </DataGridHostProvider>,
    )
    expect(out).toContain('aria-label="t!"')
  })
})

describe('自定义列、行属性与子行', () => {
  type Item = { id: string; name: string; note?: string }
  const items: Item[] = [
    { id: 'a', name: 'Alpha', note: 'extra A' },
    { id: 'b', name: 'Beta' },
  ]
  const columns: GridColumn<Item>[] = [
    { id: 'name', type: 'custom', cell: (row) => <b data-testid="custom">{row.name}</b>, text: (row) => row.name },
  ]
  const layout = [{ id: 'name', label: 'Name', width: 100, visible: true }]
  const html = (props: Record<string, unknown> = {}) =>
    renderToStaticMarkup(
      <DataGrid columns={columns} layout={layout} rows={items} rowId={(row) => row.id} label="t" {...props} />,
    )

  it('custom 列：格子里画 cell(row) 的内容，复制与排序用 text', () => {
    expect(html()).toContain('<b data-testid="custom">Alpha</b>')
    expect(cell({ id: 'c', type: 'custom', text: () => 'copy me' }, null).text).toBe('copy me')
    expect(defaultAlign('custom')).toBe('start')
  })

  it('rowProps：类名并进行的类名，data-* 与 title 写到行上', () => {
    const out = html({ rowProps: (row: Item) => ({ className: `is-${row.id}`, 'data-item': row.id, title: row.name }) })
    expect(out).toContain('data-item="a"')
    expect(out).toContain('title="Beta"')
    expect(out).toMatch(/class="k-grid-row[^"]* is-a"/)
  })

  it('子行：有子行的行带 aria-expanded，展开了的行后面跟一条跨满整行的子行；表按 treegrid 读', () => {
    const out = html({
      renderSubRow: (row: Item) => row.note && <i>{row.note}</i>,
      defaultExpanded: (row: Item) => row.id === 'a',
    })
    expect(out).toContain('role="treegrid"')
    expect(out).toContain('aria-expanded="true"')
    expect(out).toContain('data-subrow="a"')
    expect(out).toContain('<i>extra A</i>')
    expect(out).toContain('aria-colspan="1"')
    // Beta 没有子行：没有 aria-expanded，也不能展开。
    expect(out.match(/aria-expanded/g)).toHaveLength(1)
  })

  it('子行收起时不画；受控的 expanded 说了算', () => {
    const renderSubRow = (row: Item) => <i>{row.name}</i>
    expect(html({ renderSubRow })).not.toContain('data-subrow')
    const out = html({ renderSubRow, expanded: new Set(['b']), defaultExpanded: () => true })
    expect(out).toContain('data-subrow="b"')
    expect(out).not.toContain('data-subrow="a"')
  })

  it('没给 onSortChange：表头是普通的字，不是按钮；selectable=false：行没有选中与悬停', () => {
    const out = html({ selectable: false })
    expect(out).not.toContain('<button')
    expect(out).not.toContain('is-interactive')
    expect(out).not.toContain('aria-selected')
  })
})

// #109：A 股看板的列类型（居中条、胶囊、进度）与强度底色。
describe('bar 列：以 0 为中线的居中条', () => {
  const columns: GridColumn<Row>[] = [{ ...col('bar', { digits: 1 }), id: 'net' }]
  const layout = [{ id: 'net', label: 'Net', width: 200, visible: true }]
  const html = (values: unknown[]) =>
    renderToStaticMarkup(
      <DataGrid
        columns={columns}
        layout={layout}
        rows={values.map((v) => ({ v }))}
        rowId={(row) => String(row.v)}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )

  it('文字带符号；排序用数；空写 —', () => {
    expect(cell(col('bar', { digits: 1 }), 12.34)).toMatchObject({ text: '+12.3', bar: 12.34, sort: 12.34 })
    expect(cell(col('bar'), -3)).toMatchObject({ text: '-3.00', bar: -3 })
    expect(cell(col('bar'), null)).toMatchObject({ text: '—', bar: undefined })
  })

  it('条长按本列绝对值最大者归一：正在右、负在左，各占半边', () => {
    expect(barRatio(10, 10)).toBe(1)
    expect(barRatio(-5, 10)).toBe(-0.5)
    expect(barRatio(undefined, 10)).toBe(0)
    expect(barRatio(5, 0)).toBe(0)
    const out = html([10, -5, 0])
    expect(out.match(/class="k-grid-bar"/g)).toHaveLength(3)
    expect(out).toContain('data-dir="up"')
    expect(out).toContain('data-dir="down"')
    expect(out).toContain('data-dir="flat"')
    expect(out).toContain('width:50%;left:50%')
    expect(out).toContain('width:25%;right:50%')
    expect(out).toContain('+10.0')
  })
})

describe('pill 列：一格多枚标签', () => {
  const layout = [{ id: 'tags', label: 'Tags', width: 220, visible: true }]
  const html = (v: unknown, format?: { maxPills?: number }) =>
    renderToStaticMarkup(
      <DataGrid
        columns={[{ ...col('pill', format), id: 'tags' }]}
        layout={layout}
        rows={[{ v }]}
        rowId={() => 'r'}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )

  it('值可以是一个或一串，每枚只认语义色调，没写色调是 muted', () => {
    expect(cell(col('pill'), ['a', { label: 'b', tone: 'up' }])).toMatchObject({
      text: 'a b',
      pills: [
        { label: 'a', tone: 'muted' },
        { label: 'b', tone: 'up' },
      ],
    })
    expect(cell(col('pill'), 'solo').pills).toEqual([{ label: 'solo', tone: 'muted' }])
    expect(cell(col('pill'), [])).toMatchObject({ text: '—', pills: undefined })
  })

  it('每枚渲染成 data-tone 的胶囊；超过 maxPills 的收成 +n，title 写全部', () => {
    const out = html(['甲', { label: '乙', tone: 'down' }, { label: '丙', tone: 'accent' }, '丁'], { maxPills: 2 })
    expect(out.match(/data-pill=""/g)).toHaveLength(4)
    expect(out.match(/ hidden=""/g)).toHaveLength(2)
    expect(out).toContain('data-tone="down"')
    expect(out).toContain('>+2</span>')
    expect(out).toContain('title="甲 · 乙 · 丙 · 丁"')
  })

  it('不超过就没有 +n', () => {
    expect(html(['甲', '乙'], { maxPills: 5 })).not.toContain('grid-pill-more')
  })
})

describe('progress 列：分子 / 分母加细条', () => {
  const html = (v: unknown) =>
    renderToStaticMarkup(
      <DataGrid
        columns={[{ ...col('progress'), id: 'p' }]}
        layout={[{ id: 'p', label: 'P', width: 160, visible: true }]}
        rows={[{ v }]}
        rowId={() => 'r'}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )

  it('两种写法都认；比例是排序值；分母不是正数没有比例；坏值写 —', () => {
    expect(cell(col('progress'), { done: 3, total: 12 })).toMatchObject({
      text: '3/12',
      sort: 0.25,
      progress: { done: 3, total: 12, ratio: 0.25 },
    })
    expect(cell(col('progress'), [5, 4]).progress?.ratio).toBe(1)
    expect(cell(col('progress'), [0, 0])).toMatchObject({ text: '0/0', sort: undefined })
    expect(cell(col('progress'), 'x')).toMatchObject({ text: '—', progress: undefined })
    expect(defaultAlign('progress')).toBe('end')
  })

  it('渲染成「3/12」加一条宽度等于比例的细条', () => {
    const out = html([3, 12])
    expect(out).toContain('k-grid-progress-text')
    expect(out).toContain('3/12')
    expect(out).toContain('data-slot="grid-progress"')
    expect(out).toContain('width:25%')
    expect(html([0, 0])).not.toContain('<i ')
  })
})

describe('heat：强度底色与名次小字', () => {
  const heated = (heat: GridColumn<Row>['heat']): GridColumn<Row> => ({ ...col('change'), id: 'h', heat })
  const html = (heat: GridColumn<Row>['heat'], values: number[]) =>
    renderToStaticMarkup(
      <DataGrid
        columns={[heated(heat)]}
        layout={[{ id: 'h', label: 'H', width: 100, visible: true }]}
        rows={values.map((v) => ({ v }))}
        rowId={(row) => String(row.v)}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )

  it('跨 0：正数涨色、负数跌色，深浅是到端点的比例；0 与空没有底色', () => {
    const column = heated({ domain: [-10, 5] })
    expect(resolveHeat(column, { v: 5 })).toMatchObject({ tone: 'up', level: 1 })
    expect(resolveHeat(column, { v: 2.5 })).toMatchObject({ tone: 'up', level: 0.5 })
    expect(resolveHeat(column, { v: -5 })).toMatchObject({ tone: 'down', level: 0.5 })
    expect(resolveHeat(column, { v: -20 })).toMatchObject({ tone: 'down', level: 1 })
    expect(resolveHeat(column, { v: 0 })).toBeUndefined()
    expect(resolveHeat(column, { v: null })).toBeUndefined()
    expect(resolveHeat(col('change'), { v: 5 })).toBeUndefined()
  })

  it('不跨 0 的 domain：全在 0 以上按涨色从最小到最大，全在 0 以下按跌色', () => {
    expect(resolveHeat(heated({ domain: [10, 30] }), { v: 20 })).toMatchObject({ tone: 'up', level: 0.5 })
    expect(resolveHeat(heated({ domain: [-30, -10] }), { v: -20 })).toMatchObject({ tone: 'down', level: 0.5 })
  })

  it('格子带 data-heat 与 --heat；rank 写在格子右上角的小字里；没声明 heat 的列不带', () => {
    const out = html(
      { domain: [-10, 10], rank: (row) => (Number(row.v) > 0 ? `#${String(row.v)}` : undefined) },
      [10, -5, 0],
    )
    expect(out).toContain('data-heat="up"')
    expect(out).toContain('--heat:1')
    expect(out).toContain('data-heat="down"')
    expect(out).toContain('--heat:0.5')
    expect(out.match(/data-heat=/g)).toHaveLength(2)
    expect(out).toContain('<span class="k-grid-rank" data-slot="grid-rank">#10</span>')
    expect(out.match(/k-grid-rank/g)).toHaveLength(1)
    expect(out).toContain('has-rank')
  })
})

// A 股件包（#110）：streak 与 limitStatus 两种列类型。
describe('列类型 streak 与 limitStatus', () => {
  it('streak：字、排序值（板数为主、天数为次）与取不到写 —', () => {
    expect(cell(col('streak'), 1).text).toBe('首板')
    expect(cell(col('streak'), { boards: 3, days: 5 }).text).toBe('5天3板')
    expect(cell(col('streak', { streakForm: 'promotion' }), { boards: 2, promotedFrom: 1 }).text).toBe('一进二')
    expect(cell(col('streak'), null).text).toBe('—')
    expect(cell(col('streak'), null).sort).toBeUndefined()
    expect(cell(col('streak'), 4).sort).toBeGreaterThan(Number(cell(col('streak'), 3).sort))
    const compare = sortComparator('streak', undefined)
    expect(compare(cell(col('streak'), 4).sort, cell(col('streak'), 2).sort)).toBeGreaterThan(0)
  })

  it('limitStatus：字带封单额，排序按状态次序', () => {
    expect(cell(col('limitStatus'), 'broken').text).toBe('炸板')
    expect(cell(col('limitStatus'), { status: 'sealed', sealAmount: 3.2e8 }).text).toBe('封板 3.20亿')
    expect(cell(col('limitStatus'), null).text).toBe('—')
    expect(Number(cell(col('limitStatus'), 'limitDown').sort)).toBeGreaterThan(
      Number(cell(col('limitStatus'), 'sealed').sort),
    )
  })

  it('DataGrid 把两种列画成 StreakBadge 与 LimitStatus', () => {
    const rows = [{ id: 'a', v: { boards: 4 } }]
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[
          { ...col('streak'), id: 's' },
          { id: 'l', type: 'limitStatus', value: () => 'sealed' },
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

// A 股件包（#110 第 2 批）：auctionStep 列类型。
describe('列类型 auctionStep', () => {
  const points = [
    { time: '09:15', price: 10.0 },
    { time: '09:20', price: 10.3 },
    { time: '09:25', price: 10.5 },
  ]
  it('字是最新撮合价，排序按相对昨收的涨跌幅（没有昨收就按价）；没有点写 —', () => {
    expect(cell(col('auctionStep'), points).text).toBe('10.50')
    expect(cell(col('auctionStep'), { points, prevClose: 10 }).sort).toBeCloseTo(5)
    expect(cell(col('auctionStep'), points).sort).toBe(10.5)
    expect(cell(col('auctionStep'), []).text).toBe('—')
    expect(cell(col('auctionStep'), null).sort).toBeUndefined()
    const compare = sortComparator('auctionStep', undefined)
    expect(
      compare(
        cell(col('auctionStep'), { points, prevClose: 10 }).sort,
        cell(col('auctionStep'), { points, prevClose: 10.4 }).sort,
      ),
    ).toBeGreaterThan(0)
  })

  it('DataGrid 把这一列画成迷你台阶', () => {
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[{ id: 'a', type: 'auctionStep', value: () => ({ points, prevClose: 10 }) }]}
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

// A 股件包（KATANAview #2194，KatanaUI #148）：board 与 cnAmount 两种列类型。
describe('列类型 board 与 cnAmount', () => {
  it('board：板块名、六位代码或 { code, name } 都认，默认写 cm，主板空、取不到写 —', () => {
    expect(cell(col('board'), 'gem').text).toBe('20cm')
    expect(cell(col('board'), '688001').text).toBe('20cm')
    expect(cell(col('board'), '830001').text).toBe('30cm')
    expect(cell(col('board'), { code: '600001', name: '*ST 示例' }).text).toBe('ST')
    expect(cell(col('board'), '600001').text).toBe('')
    expect(cell(col('board', { boardDisplay: 'both' }), 'star').text).toBe('科创板 20cm')
    expect(cell(col('board', { boardDisplay: 'name' }), 'main').text).toBe('主板')
    expect(cell(col('board'), null).text).toBe('—')
    expect(cell(col('board'), 'abc').text).toBe('—')
    expect(cell(col('board'), null).sort).toBeUndefined()
  })

  it('board：按涨跌幅限制排序（ST 5 < 主板 10 < 20cm < 北交所 30）', () => {
    const order = ['bj', 'gem', 'main', 'st'].map((kind) => cell(col('board'), kind).sort)
    expect(order.every((key) => typeof key === 'number')).toBe(true)
    const compare = sortComparator('board', undefined)
    expect([...order].sort(compare)).toEqual([order[3], order[2], order[1], order[0]])
  })

  it('cnAmount：写万 / 亿，不出现 M / B，靠右、按数排序', () => {
    expect(cell(col('cnAmount'), 4.91e7).text).toBe('4,910万')
    expect(cell(col('cnAmount'), 1e11).text).toBe('1,000.00亿')
    expect(cell(col('cnAmount'), '320000000').text).toBe('3.20亿')
    expect(cell(col('cnAmount'), 8600).text).toBe('8,600')
    expect(cell(col('cnAmount'), null).text).toBe('—')
    for (const value of [4.91e7, 1e11, 2.5e6, -3e9]) expect(cell(col('cnAmount'), value).text).not.toMatch(/[KMB]/)
    expect(cell(col('cnAmount'), 1e11).sort).toBe(1e11)
    expect(defaultAlign('cnAmount')).toBe('end')
    const compare = sortComparator('cnAmount', undefined)
    expect(compare(cell(col('cnAmount'), 1e9).sort, cell(col('cnAmount'), 5e8).sort)).toBeGreaterThan(0)
  })

  it('cnAmount：signed 带正负号并按方向着色（主力净流入），不 signed 不着色；单位字与小数位可换', () => {
    const net = cell(col('cnAmount', { cnAmount: { signed: true } }), 5.4e7)
    expect(net.text).toBe('+5,400万')
    expect(net.tone).toBe('up')
    expect(cell(col('cnAmount', { cnAmount: { signed: true } }), -1.2e8).tone).toBe('down')
    expect(cell(col('cnAmount'), -1.2e8).tone).toBeUndefined()
    expect(cell(col('cnAmount', { cnAmount: { digits: 1 }, cnUnits: { wan: '萬', yi: '億' } }), 3.2e8).text).toBe(
      '3.2億',
    )
  })

  it('DataGrid 把 board 画成 BoardMark，cnAmount 写万 / 亿', () => {
    const rows = [{ id: 'a', code: '300001', amount: 4.91e7 }]
    const html = renderToStaticMarkup(
      <DataGrid
        columns={[
          { id: 'b', type: 'board', value: (row: (typeof rows)[number]) => row.code },
          { id: 'm', type: 'cnAmount', value: (row: (typeof rows)[number]) => row.amount },
        ]}
        layout={[
          { id: 'b', label: 'B', width: 100, visible: true },
          { id: 'm', label: 'M', width: 100, visible: true },
        ]}
        rows={rows}
        rowId={(row) => row.id}
        label="t"
        sort={null}
        onSortChange={() => {}}
      />,
    )
    expect(html).toContain('data-slot="board-mark"')
    expect(html).toContain('data-kind="gem"')
    expect(html).toContain('4,910万')
  })
})

it('A07 自定义列的数字键按负数和小数的实际大小排序', () => {
  const values = [-10, -2, 0, 1.11, 1.9, 10]
  for (const locale of ['zh-CN', 'en-US']) {
    const compare = sortComparator('custom', locale)
    expect(values.toReversed().sort(compare)).toEqual(values)
    expect(values.toSorted((a, b) => compare(b, a))).toEqual(values.toReversed())
  }
})
