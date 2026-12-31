# DataLink

把同一业务范围内的图和表放进同组。bind 自动辨认账户、策略、场所、品种、订单、成交、板块、交易日和时间。异名列只需在数据源声明一次。

## Provide

`*` marks a required prop.

### useDataLink(group)

同组共享选择，传 null 则只在本件生效。返回的 bind(rows, fields?) 提供 onSelect(row) 和 visible(except?)，clear() 清除全部选择。

### bindData(rows, fields?)

在整个数据源辨认列名，默认忽略冲突的维度。按字段映射后用 point(row) 或 rows(selection) 取得规范坐标和结果。时间范围含开始、不含结束。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, createLinkHub, LinkGroupProvider, useDataLink } from '@katana-ui/react'
import { AiInsightCard, SortableTable } from '@katana-ui/react/blocks'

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
```

## States

- 用上方品种按钮改变选择，表格和合计同步刷新。

## Don't

- 订单号有歧义时显式映射。联动选择只供查看，不发送委托。

## Composition

```
useDataLink
  数据联动
```

## Keyboard

- `键盘`：用上方品种按钮改变选择，表格和合计同步刷新。
