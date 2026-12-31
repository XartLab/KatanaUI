// SPDX-License-Identifier: MIT
// DataGrid 作废行（#460）：整行划掉并降灰，读屏在行首读出「已作废」。示例数据是中性的工件清单，不是行情；
// 最坏情况：作废行里有负数、缺值、超长中文名，且与选中、打开叠在一起。组件截图与浏览器断言用 VoidedGridExample。
import { useState } from 'react'
import {
  DataGrid,
  DataGridHostProvider,
  type DataGridHost,
  type GridColumn,
  type GridColumnLayout,
} from '../../src/blocks/index.ts'

type Part = { id: string; name: string; qty: number | null; delta: number | null; voided: boolean }

const PARTS: readonly Part[] = [
  { id: 'p1', name: '轴承座 KT-0460-01', qty: 120, delta: 4.25, voided: false },
  { id: 'p2', name: '法兰盘 KT-0460-02', qty: 36, delta: -1.5, voided: true },
  { id: 'p3', name: '油封 Ø 52', qty: 800, delta: 0, voided: false },
  {
    id: 'p4',
    name: '二级减速器箱体（含轴承座、油封槽与放油螺塞孔）修订第三版',
    qty: null,
    delta: -12345.678,
    voided: true,
  },
  { id: 'p5', name: '放油螺塞 M16×1.5', qty: 2400, delta: null, voided: false },
]

const COLUMNS: readonly GridColumn<Part>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'qty', type: 'number', value: (row) => row.qty },
  { id: 'delta', type: 'change', value: (row) => row.delta },
]

const LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '工件', width: 220, visible: true },
  { id: 'qty', label: '数量', width: 80, visible: true },
  { id: 'delta', label: '变动', width: 90, visible: true },
]

const HOST: DataGridHost = { labels: { voided: '已作废' } }

export function VoidedGridExample() {
  const [opened, setOpened] = useState<string | null>('p2')
  return (
    <DataGridHostProvider value={HOST}>
      <div data-testid="grid-voided" style={{ width: 420, maxWidth: '100%' }}>
        <DataGrid
          columns={COLUMNS}
          layout={LAYOUT}
          rows={PARTS}
          rowId={(row) => row.id}
          label="工件清单"
          rowState={{ isOpened: (row) => row.id === opened, isVoided: (row) => row.voided }}
          onOpen={(row) => setOpened(row.id)}
          collapseColumns={false}
          fit
          stretch
        />
      </div>
    </DataGridHostProvider>
  )
}

export function DataGridVoidedDemo() {
  return (
    <>
      <p className="gal-note">
        作废行（rowState.isVoided，#460）：p2、p4 整行降灰并划掉，涨跌色一起降；读屏在行首读出
        labels.voided（这里传「已作废」）。p4 是最坏情况：超长中文名、缺数量、五位负数；p2
        同时是打开的行。示例数据是工件清单，不是行情。
      </p>
      <VoidedGridExample />
    </>
  )
}
