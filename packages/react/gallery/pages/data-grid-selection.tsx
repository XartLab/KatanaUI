// SPDX-License-Identifier: MIT
// DataGrid 的多选与批量操作（#355）：表头原地换成选中栏。数据都是写死的示例数据，不是行情。
import { Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  DataGrid,
  DataGridHostProvider,
  type DataGridHost,
  type GridColumn,
  type GridColumnLayout,
} from '../../src/blocks/index.ts'
import { Button } from '../../src/index.ts'

type Order = { id: string; name: string; side: 'buy' | 'sell'; price: number; qty: number }

const NAMES = ['贵州茅台', '宁德时代', '*ST 华微', '中国平安', '招商银行', '比亚迪', '隆基绿能', '东方财富']
const ORDERS: readonly Order[] = NAMES.map((name, i) => ({
  id: `o${i}`,
  name,
  side: i % 3 === 0 ? 'sell' : 'buy',
  price: 10 + i * 7.31,
  qty: (i + 1) * 100,
}))

const COLUMNS: readonly GridColumn<Order>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'side', type: 'side', value: (row) => row.side },
  { id: 'price', type: 'price', value: (row) => row.price, format: { digits: 2 } },
  { id: 'qty', type: 'quantity', value: (row) => row.qty },
]
const LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 140, visible: true },
  { id: 'side', label: '方向', width: 60, visible: true },
  { id: 'price', label: '委托价', width: 90, visible: true },
  { id: 'qty', label: '数量', width: 80, visible: true },
]

/** 中文文案：选中栏的计数与清除（其余用包里的英文默认）。 */
const HOST: DataGridHost = {
  labels: {
    copy: '复制',
    save: '导出 CSV…',
    resetColumns: '重置列',
    selectedRows: (selected) => `已选 ${selected.size} 行`,
    selectedCount: (count) => `${count.toLocaleString('zh-CN')} 已选`,
    clearSelection: '清除',
  },
}

/** 多选与批量操作：点一行选中，Shift / Ctrl 点选多行，Ctrl+A 全选；表头原地换成「N 已选」+ 撤单 + 清除。 */
export function DataGridSelectionDemo() {
  const [rows, setRows] = useState<readonly Order[]>(ORDERS)
  return (
    <>
      <p className="gal-note">
        多选与批量操作（#355，示例数据）：点一行选中，Shift / Ctrl 点选多行，表头勾选或 Ctrl+A 全选；表头原地换成「N
        已选」、红色的撤单与清除，表体不下移。Esc 清空选择、选中栏退回表头。撤掉的行从表里删掉，删光了点「复原」。
      </p>
      <div data-testid="grid-selection" style={{ display: 'flex', height: 260, width: '100%', maxWidth: 460 }}>
        <DataGridHostProvider value={HOST}>
          <DataGrid
            columns={COLUMNS}
            layout={LAYOUT}
            rows={rows}
            rowId={(row) => row.id}
            label="委托"
            selectable={{ selectAllLabel: '全选当前委托' }}
            selectionActions={(selected) => (
              <Button
                variant="danger"
                size="sm"
                className="h-5 px-2"
                onClick={() => setRows((current) => current.filter((row) => !selected.has(row.id)))}
              >
                <Trash2 aria-hidden />
                撤单
              </Button>
            )}
          />
        </DataGridHostProvider>
      </div>
      {rows.length < ORDERS.length ? (
        <Button size="sm" onClick={() => setRows(ORDERS)}>
          复原
        </Button>
      ) : null}
    </>
  )
}

const MANY: readonly Order[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `m${i}`,
  name: i % 7 === 0 ? '*ST 超长简称示例退市整理股份' : NAMES[i % NAMES.length]!,
  side: i % 2 === 0 ? 'buy' : 'sell',
  price: 0.00012345 + i,
  qty: i * 100,
}))
const LONG_ACTION = '批量撤销全部未成交委托并解除关联条件单'

/** 挂上来后在表上按一次键（Ctrl+A 全选，↓ 选第一行），摆出选中的样子；只派发事件、不抢焦点，用户自己按也是这一下。 */
function usePressOnMount(press: 'all' | 'first') {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const body = box.current?.querySelector<HTMLElement>('[data-slot="data-grid-body"]')
    const init = press === 'all' ? { key: 'a', ctrlKey: true } : { key: 'ArrowDown' }
    body?.dispatchEvent(new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true }))
  }, [press])
  return box
}

function WorstGrid({ rows, width, press }: { rows: readonly Order[]; width: number; press: 'all' | 'first' }) {
  const box = usePressOnMount(press)
  return (
    <div ref={box} style={{ display: 'flex', height: 150, width, maxWidth: '100%' }}>
      <DataGrid
        columns={COLUMNS}
        layout={LAYOUT}
        rows={rows}
        rowId={(row) => row.id}
        label="委托（最坏情况）"
        sort={null}
        onSortChange={() => {}}
        selectionActions={() => (
          <Button variant="danger" size="sm" title={LONG_ACTION} className="h-5 min-w-0 px-2">
            <span className="truncate">{LONG_ACTION}</span>
          </Button>
        )}
      />
    </div>
  )
}

/** break-ui 的最坏情况：一万行全选（计数 5 位加千分位）、超长批量操作名挤窄栏、只有 1 行。 */
export function DataGridSelectionWorstCase() {
  return (
    <DataGridHostProvider value={HOST}>
      <div
        className="gal-stack"
        data-testid="grid-selection-worst"
        style={{ gap: 12, minWidth: 0, width: '100%', maxWidth: 460 }}
      >
        <p className="gal-note">最坏情况（演示数据）：一万行全选、超长批量操作名放进 320px 宽的表、只有 1 行。</p>
        <WorstGrid rows={MANY} width={460} press="all" />
        <WorstGrid rows={MANY.slice(0, 40)} width={320} press="first" />
        <WorstGrid rows={ORDERS.slice(2, 3)} width={460} press="first" />
      </div>
    </DataGridHostProvider>
  )
}
