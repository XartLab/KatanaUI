// SPDX-License-Identifier: MIT
// DataGrid 表格 / 卡片视图（#435）：在真实浏览器里点，断言用户看到的——选中卡的底色真的变了、切视图后选择还在、卡片视图的升降钮真改了顺序。
import axe from 'axe-core'
import { useState } from 'react'
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { DataGrid, type GridColumn, type GridColumnLayout, type SortSpec } from '../src/blocks/index.ts'
import { MiniKCardGrid, type MiniKItem } from '../src/cn/index.ts'
import { mount } from './render.tsx'

const candles = (start: number, step: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const open = start + i * step
    const close = open + step
    return { open, close, high: Math.max(open, close) + 0.2, low: Math.min(open, close) - 0.2 }
  })
type Row = MiniKItem & { change: number }
const ROWS: Row[] = [
  { code: '600001', name: '示例甲', candles: candles(10, 0.1), change: 3 },
  { code: '600002', name: '示例乙', candles: candles(20, -0.1), change: -2 },
  { code: '600003', name: '示例丙', candles: candles(5, 0.05), change: 8 },
]
const columns: GridColumn<Row>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'change', type: 'change', value: (row) => row.change },
  { id: 'code', type: 'text', value: (row) => row.code },
]
const layout: GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 120, visible: true },
  { id: 'change', label: '涨跌幅', width: 80, visible: true },
  { id: 'code', label: '代码', width: 120, visible: true },
]

function Harness({ selectable = true, removable = true, responsive = false } = {}) {
  const [sort, setSort] = useState<SortSpec | null>({ id: 'change', desc: true })
  const [opened, setOpened] = useState<string | null>(null)
  return (
    <div data-testid="host" style={{ width: responsive ? 300 : 640 }}>
      <DataGrid
        columns={columns}
        layout={layout}
        rows={ROWS}
        rowId={(row) => row.code}
        label="选股结果"
        sort={sort}
        sortRemovable={removable}
        collapseColumns={responsive}
        defaultView={responsive ? 'cards' : 'table'}
        onSortChange={setSort}
        onOpen={(row) => setOpened(row.code)}
        selectable={selectable}
        viewLabels={{
          table: '表格',
          cards: '卡片',
          view: '视图',
          sortBy: '排序',
          ascending: '升序',
          descending: '降序',
        }}
        renderCards={(rows, ctx) => (
          <MiniKCardGrid
            items={rows}
            selected={ctx.selected}
            activeCode={opened}
            onSelect={(item, modifiers) => ctx.pick(item.code, modifiers)}
          />
        )}
      />
      <output data-testid="opened">{opened ?? ''}</output>
    </div>
  )
}

const cardCodes = () =>
  [...document.querySelectorAll<HTMLElement>('[data-slot="mini-k-card"]')].map((el) => el.dataset.code)
const bg = (el: Element) => getComputedStyle(el).backgroundColor

describe('DataGrid 卡片视图', () => {
  test('卡片首开和再次切回表格后，列随容器收放', async () => {
    await mount(<Harness responsive />)
    const host = document.querySelector<HTMLElement>('[data-testid="host"]')!
    const count = () => host.querySelectorAll('[role="columnheader"][data-col]').length
    await page.getByRole('button', { name: '表格' }).click()
    await expect.poll(count).toBe(2)
    host.style.width = '640px'
    await expect.poll(count).toBe(3)
    await page.getByRole('button', { name: '卡片' }).click()
    await page.getByRole('button', { name: '表格' }).click()
    host.style.width = '300px'
    await expect.poll(count).toBe(2)
  })

  test('禁止取消排序时只能换列，换列后仍能调整方向', async () => {
    await mount(<Harness removable={false} />)
    await page.getByRole('button', { name: '卡片' }).click()
    await page.getByRole('combobox', { name: '排序' }).click()
    await expect.element(page.getByRole('option', { name: '名称' })).toBeVisible()
    expect(page.getByRole('option', { name: 'Unsorted' }).all()).toHaveLength(0)
    await page.getByRole('option', { name: '名称' }).click()
    await page.getByRole('button', { name: '升序' }).click()
    await expect.element(page.getByRole('button', { name: '降序' })).toBeEnabled()
  })

  test('默认允许在卡片菜单取消排序，恢复输入顺序', async () => {
    await mount(<Harness />)
    await page.getByRole('button', { name: '卡片' }).click()
    await page.getByRole('combobox', { name: '排序' }).click()
    await page.getByRole('option', { name: 'Unsorted' }).click()
    expect(cardCodes()).toEqual(ROWS.map((row) => row.code))
  })

  test('表格里选的行，切到卡片还是选中，底色跟没选的不同', async () => {
    await mount(<Harness />)
    await page.getByRole('row', { name: /示例乙/ }).click()
    await expect.element(page.getByTestId('opened')).toHaveTextContent('600002')
    await page.getByRole('button', { name: '卡片' }).click()
    const picked = document.querySelector('[data-slot="mini-k-card"][data-code="600002"]')!
    const other = document.querySelector('[data-slot="mini-k-card"][data-code="600001"]')!
    expect(picked.getAttribute('aria-pressed')).toBe('true')
    expect(picked.getAttribute('aria-current')).toBe('true')
    expect(bg(picked)).not.toBe(bg(other))
    expect(picked.getBoundingClientRect().width).toBeGreaterThan(100)
  })

  test('卡片顺序跟表格同一个排序；升降钮一点顺序倒过来', async () => {
    await mount(<Harness />)
    await page.getByRole('button', { name: '卡片' }).click()
    expect(cardCodes()).toEqual(['600003', '600001', '600002'])
    await page.getByRole('button', { name: '降序' }).click()
    expect(cardCodes()).toEqual(['600002', '600001', '600003'])
  })

  test('点卡片 = 点行：打开它；Ctrl 点另一张两张都选中', async () => {
    await mount(<Harness />)
    await page.getByRole('button', { name: '卡片' }).click()
    await page.getByRole('button', { name: /示例甲/ }).click()
    await expect.element(page.getByTestId('opened')).toHaveTextContent('600001')
    await page.getByRole('button', { name: /示例丙/ }).click({ modifiers: ['Control'] })
    const pressed = [...document.querySelectorAll('[data-slot="mini-k-card"][aria-pressed="true"]')].length
    expect(pressed).toBe(2)
    await page.getByRole('button', { name: '表格' }).click()
    expect(document.querySelectorAll('.k-grid-row.is-selected').length).toBe(2)
  })

  test('selectable=false：点卡片跟点行一样不选不打开（审查 #444）', async () => {
    await mount(<Harness selectable={false} />)
    await page.getByRole('button', { name: '卡片' }).click()
    await page.getByRole('button', { name: /示例甲/ }).click()
    expect(document.querySelector<HTMLElement>('[data-testid="opened"]')!.textContent).toBe('')
  })

  test('受控视图、不出表头时表格 → 卡片 → 表格往返，能滚的表 axe 仍不报 scrollable-region-focusable（审查 #447）', async () => {
    function External() {
      const [view, setView] = useState<'table' | 'cards'>('table')
      return (
        <div style={{ width: 400 }}>
          <button type="button" onClick={() => setView(view === 'table' ? 'cards' : 'table')}>
            换视图
          </button>
          <DataGrid
            columns={columns}
            layout={layout}
            rows={ROWS}
            rowId={(row) => row.code}
            label="选股结果"
            hideHeader
            maxHeight={40}
            fit
            view={view}
            renderCards={(rows) => <MiniKCardGrid items={rows} />}
          />
        </div>
      )
    }
    await mount(<External />)
    await page.getByRole('button', { name: '换视图' }).click()
    await page.getByRole('button', { name: '换视图' }).click()
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const scroll = document.querySelector<HTMLElement>('.k-grid-scroll')!
    expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight)
    const result = await axe.run(document.body, { runOnly: ['scrollable-region-focusable'] })
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
