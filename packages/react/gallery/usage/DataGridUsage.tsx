// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { DataGrid, type GridColumn, type GridColumnLayout, type SortSpec } from '../../src/blocks'
import { Button } from '../../src/index'

type Row = { id: string; symbol: string; pnl: number }

const ROWS: readonly Row[] = [
  { id: 'a', symbol: 'BTCUSDT', pnl: 125.4 },
  { id: 'b', symbol: 'ETHUSDT', pnl: -31.75 },
]
const COLUMNS: readonly GridColumn<Row>[] = [
  { id: 'symbol', type: 'text', value: (row) => row.symbol },
  { id: 'pnl', type: 'pnl', value: (row) => row.pnl },
]
const LAYOUT: readonly GridColumnLayout[] = [
  { id: 'symbol', label: 'Symbol', width: 120, visible: true },
  { id: 'pnl', label: 'PnL', width: 100, visible: true },
]

export function DataGridUsage() {
  const [sort, setSort] = useState<SortSpec | null>(null)
  return (
    <DataGrid
      columns={COLUMNS}
      layout={LAYOUT}
      rows={ROWS}
      rowId={(row) => row.id}
      label="Positions"
      selectable={{ selectAllLabel: 'Select all positions' }}
      sort={sort}
      onSortChange={setSort}
      // 选中 1 行以上时表头原地换成「N selected」+ 批量操作 + Clear
      selectionActions={(selected) => (
        <Button variant="danger" size="sm" className="h-5 px-2" onClick={() => console.log([...selected])}>
          Delete
        </Button>
      )}
    />
  )
}
