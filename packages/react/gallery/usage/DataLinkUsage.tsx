// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, createLinkHub, LinkGroupProvider, useDataLink } from '../../src/index'
import { AiInsightCard, SortableTable } from '../../src/blocks'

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
function Overview() {
  const link = useDataLink('trading')
  const data = link.bind(fills)
  const rows = data.visible()
  const quantities = new Map<string, number>()
  let total = 0
  const points = []
  for (const row of rows) {
    total += row.qty
    quantities.set(row.instrument_id, (quantities.get(row.instrument_id) ?? 0) + row.qty)
    points.push({ label: row.trade_id, value: total })
  }
  const drivers = [...quantities]
    .sort((a, b) => b[1] - a[1])
    .map(([id, amount]) => ({
      id,
      label: id,
      amount,
      value: amount + ' 股',
      point: rows.findLastIndex((row) => row.instrument_id === id),
    }))
  return (
    <AiInsightCard
      labels={{
        explain: '解读',
        stop: '停止',
        retry: '重试',
        loading: '正在统计',
        error: '统计失败',
        empty: '暂无成交',
      }}
      metric={{
        id: JSON.stringify(link.state),
        label: '累计成交',
        value: total + ' 股',
        series: '成交股数',
        period: 'SIM1',
        points,
      }}
      insight={{ summary: rows.length + ' 笔成交，涉及 ' + quantities.size + ' 个品种。', drivers }}
      onPoint={(i) => data.onSelect(rows[i]!)}
      onSelect={(item) => link.pick({ symbol: item.id })}
    />
  )
}

function Trades() {
  const link = useDataLink('trading')
  const dataset = link.bind(fills)
  const shown = dataset.visible(['fill'])
  return (
    <SortableTable
      rows={shown}
      rowKey="trade_id"
      caption="模拟成交"
      selection={{
        mode: 'single',
        clearLabel: '清除单笔',
        selectedKeys: link.state.fill ? [link.state.fill] : [],
        onSelectionChange: (keys) => {
          const row = shown.find((item) => item.trade_id === keys[0])
          if (row) dataset.onSelect(row)
          else link.select({ fill: undefined })
        },
      }}
      columns={[
        { key: 'trade_id', label: '成交号' },
        { key: 'instrument_id', label: '品种' },
        { key: 'qty', label: '股数', numeric: true },
      ]}
      presentation={{
        emptyMessage: '暂无成交',
        summarize: () => shown.length + ' 笔 · ' + shown.reduce((sum, f) => sum + f.qty, 0) + ' 股',
      }}
    />
  )
}
export function DataLinkUsage() {
  const [hub] = useState(() => createLinkHub())
  return (
    <LinkGroupProvider hub={hub}>
      <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 640 }}>
        <Instruments />
        <Overview />
        <Trades />
      </div>
    </LinkGroupProvider>
  )
}
