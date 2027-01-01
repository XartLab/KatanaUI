// SPDX-License-Identifier: MIT
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { ORDERS, ORDERS_LABELS } from '../gallery/usage/OrdersTableUsage.tsx'
import { POSITIONS, POSITIONS_LABELS } from '../gallery/usage/PositionsTableUsage.tsx'
import { DataGrid } from '../src/blocks/data-grid/data-grid.tsx'
import { DataGridHostProvider } from '../src/blocks/data-grid/host.tsx'
import { OrdersTable } from '../src/blocks/orders-table/orders-table.tsx'
import { PositionsTable } from '../src/blocks/positions-table/positions-table.tsx'
import { mount } from './render.tsx'

async function sortColumn(name: string) {
  const column = name === '持仓数量' ? 'quantity' : name
  const values = column === 'filled' ? [0, 0.11, 0.9, 1] : [-10, -2, 0, 1.11, 1.9, 10]
  const orders = values.map((n) => ({
    ...ORDERS[0]!,
    id: String(n),
    time: n,
    price: n,
    quantity: column === 'filled' ? 1 : n,
    filled: column === 'filled' ? n : 0,
  }))
  const positions = values.map((n) => ({
    ...POSITIONS[0]!,
    id: String(n),
    quantity: n,
    unrealizedPnl: n,
    entryPrice: n,
    markPrice: column === 'distance' ? 100 : n,
    margin: n,
    liquidationPrice: column === 'distance' ? 100 - n : n,
  }))
  const frame = await mount(
    <div style={{ width: 1600 }}>
      {['price', 'quantity', 'filled', 'time'].includes(name) ? (
        <OrdersTable orders={orders} labels={ORDERS_LABELS} />
      ) : (
        <PositionsTable positions={positions} labels={POSITIONS_LABELS} />
      )}
    </div>,
  )
  const header = frame.querySelector<HTMLElement>(`[role="columnheader"][data-col="${column}"]`)!
  const directions = []
  for (let i = 0; i < 2; i++) {
    await userEvent.click(header.querySelector('button')!)
    const direction = header.getAttribute('aria-sort')
    directions.push(direction)
    expect(Array.from(frame.querySelectorAll<HTMLElement>('[data-row]'), (row) => Number(row.dataset.row))).toEqual(
      direction === 'ascending' ? values : values.toReversed(),
    )
  }
  expect(directions.sort((a, b) => String(a).localeCompare(String(b)))).toEqual(['ascending', 'descending'])
}

test('A07 交易表 price 点击表头按数字双向排序', () => sortColumn('price'))
test('A07 交易表 quantity 点击表头按数字双向排序', () => sortColumn('quantity'))
test('A07 交易表 filled 点击表头按数字双向排序', () => sortColumn('filled'))
test('A07 交易表 time 点击表头按数字双向排序', () => sortColumn('time'))
test('A07 交易表 持仓数量 点击表头按数字双向排序', () => sortColumn('持仓数量'))
test('A07 交易表 entry 点击表头按数字双向排序', () => sortColumn('entry'))
test('A07 交易表 mark 点击表头按数字双向排序', () => sortColumn('mark'))
test('A07 交易表 liquidation 点击表头按数字双向排序', () => sortColumn('liquidation'))
test('A07 交易表 distance 点击表头按数字双向排序', () => sortColumn('distance'))
test('A07 交易表 pnl 点击表头按数字双向排序', () => sortColumn('pnl'))
test('A07 交易表 margin 点击表头按数字双向排序', () => sortColumn('margin'))

async function selectGroup(action: string) {
  for (const checkbox of action === '全选框' ? [true] : [false, true]) {
    const frame = await mount(
      <div style={{ width: 350 }}>
        <DataGrid
          label="分组"
          columns={[{ id: 'name', type: 'text', value: (row) => row.name }]}
          layout={[{ id: 'name', label: '名称', width: 180, visible: true }]}
          rows={['组甲', '甲', '乙', '组丙', '丙'].map((name) => ({ name }))}
          rowId={(row) => row.name}
          rowSection={({ name }) => (name.startsWith('组') ? name : undefined)}
          selectable={checkbox ? { selectAllLabel: '全选' } : true}
          selectionActions={(keys) => <output>{[...keys].join(',')}</output>}
        />
      </div>,
    )
    const grid = frame.querySelector<HTMLElement>('[role="treegrid"]')!
    const row = (name: string) => frame.querySelector<HTMLElement>(`[data-row="${name}"]`)!
    if (action === '全选框') await userEvent.click(frame.querySelector('[aria-label="全选"]')!)
    else if (action === '快捷键') {
      grid.focus()
      await userEvent.keyboard('{Control>}a{/Control}')
    } else {
      await userEvent.click(row('甲'))
      grid.focus()
      if (action === '键盘跨组') await userEvent.keyboard('{Shift>}{End}{/Shift}')
      else row('丙').dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }))
    }
    await expect.poll(() => frame.querySelector('output')?.textContent).toBeTruthy()
    expect(frame.querySelector('output')!.textContent).toBe('甲,乙,丙')
  }
}

test('A11 全选框 批量操作只收到数据行', () => selectGroup('全选框'))
test('A11 快捷键 批量操作只收到数据行', () => selectGroup('快捷键'))
test('A11 鼠标跨组 批量操作只收到数据行', () => selectGroup('鼠标跨组'))
test('A11 键盘跨组 批量操作只收到数据行', () => selectGroup('键盘跨组'))

test('A11 光标停在组标题时批量操作不回退到标题', async () => {
  const calls: string[] = []
  const frame = await mount(
    <DataGridHostProvider
      value={{ matchKey: (e) => (e.key === 'q' ? 'askAgent' : null), askAgent: (text) => calls.push(text ?? '') }}
    >
      <DataGrid
        label="分组"
        columns={[{ id: 'name', type: 'text', value: (row) => row.name }]}
        layout={[{ id: 'name', label: '名称', width: 180, visible: true }]}
        rows={[{ name: '组甲' }, { name: '甲' }]}
        rowId={(row) => row.name}
        rowSection={({ name }) => (name.startsWith('组') ? name : undefined)}
        askText={(rows) => rows.map((row) => row.name).join(',')}
      />
    </DataGridHostProvider>,
  )
  frame.querySelector<HTMLElement>('[role="treegrid"]')!.focus()
  await userEvent.keyboard('{Home}q{ArrowDown}q')
  expect(calls).toEqual(['甲'])
})
