// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, createLinkHub, LinkGroupProvider, useDataLink } from '../../src/index'
import { SortableTable } from '../../src/blocks'

const fills = [
  { account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F1', qty: 400 },
  { account_id: 'SIM1', instrument_id: '000001.XSHE', trade_id: 'F2', qty: 200 },
  { account_id: 'SIM1', instrument_id: '600000.XSHG', trade_id: 'F3', qty: 300 },
]
const instruments = [
  { account: 'SIM1', symbol: '600000.XSHG' },
  { account: 'SIM1', symbol: '000001.XSHE' },
]

function Instruments() {
  const link = useDataLink('trading')
  const list = link.bind(instruments)
  return (
    <div className="gal-row">
      <Button aria-pressed={!link.state.symbol} onClick={link.clear}>
        全部品种
      </Button>
      {instruments.map((item) => (
        <Button key={item.symbol} aria-pressed={item.symbol === link.state.symbol} onClick={() => list.onSelect(item)}>
          {item.symbol}
        </Button>
      ))}
    </div>
  )
}
function Trades() {
  const link = useDataLink('trading')
  const dataset = link.bind(fills)
  const shown = dataset.visible()
  return (
    <>
      <SortableTable
        rows={shown}
        rowKey="trade_id"
        caption="模拟成交"
        columns={[
          { key: 'trade_id', label: '成交号' },
          { key: 'instrument_id', label: '品种' },
          { key: 'qty', label: '股数', numeric: true },
        ]}
        presentation={{ emptyMessage: '暂无成交' }}
      />
      <output aria-live="polite">
        {shown.length} 笔 · {shown.reduce((sum, f) => sum + f.qty, 0)} 股
      </output>
    </>
  )
}
export function DataLinkUsage() {
  const [hub] = useState(() => createLinkHub())
  return (
    <LinkGroupProvider hub={hub}>
      <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 640 }}>
        <Instruments />
        <Trades />
      </div>
    </LinkGroupProvider>
  )
}
