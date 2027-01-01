# BranchGraph

由稳定的节点与父节点编号画出分支和合并。筛选与重排时保留节点身份。

## Provide

`*` marks a required prop.

### BranchGraph

由稳定的节点与父节点编号画出分支和合并。筛选与重排时保留节点身份。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name for the event list. |
| `nodes` * | `readonly BranchGraphNode[]` | — | In display order, normally newest first. |
| `selectedId` | `string \| null` | — | Overrides linked and local selection. |
| `onSelect` | `(id: string) => void` | — | Open a node by its stable id. |
| `empty` | `string` | — | Message shown when there are no nodes. |
| `rowHeight` | `number` | — | Row height in CSS pixels. |
| `enableAnimation` | `boolean` | `true` | Turn off graph transitions locally. |
| `className` | `string` | — | Additional class for the root element. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@katana-ui/react'
import { BranchGraph, type BranchGraphNode } from '@katana-ui/react/quant'

// A single simulated limit order, 1.00 BTC. Quantities use hundredths of a BTC.
const flow: BranchGraphNode[] = [
  { id: 'intent', lane: 0, parentIds: [], label: '策略发出买入信号', detail: '策略 07', time: '14:30:00' },
  {
    id: 'P482',
    lane: 0,
    parentIds: ['intent'],
    label: '限价买入 96,420',
    tag: '母单',
    detail: 'P482',
    value: '1.00 BTC',
    time: '14:30:01',
  },
  {
    id: 'A1',
    lane: 1,
    parentIds: ['P482'],
    label: '子单已确认',
    tag: 'OKX',
    detail: 'A1',
    value: '0.60 BTC',
    time: '14:30:02',
  },
  {
    id: 'B1',
    lane: 2,
    parentIds: ['P482'],
    label: '子单已确认',
    tag: 'Binance',
    detail: 'B1',
    value: '0.40 BTC',
    time: '14:30:02',
  },
]
const trades = [
  { id: 'F01', order: 'A1', price: 96420, qty: 20, time: '14:30:03' },
  { id: 'F02', order: 'B1', price: 96410, qty: 40, time: '14:30:04' },
  { id: 'F03', order: 'A1', price: 96415, qty: 40, time: '14:30:05' },
]
const amount = (qty: number) => (qty / 100).toFixed(2) + ' BTC'
const price = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 })

function execution(stage: string) {
  const fills = trades.slice(0, stage === 'split' ? 0 : stage === 'partial' ? 2 : trades.length)
  const quantity = fills.reduce((total, trade) => total + trade.qty, 0)
  const children: BranchGraphNode[] = fills.map((trade) => {
    const parent = flow.find((item) => item.id === trade.order)!
    return {
      id: trade.id,
      parentIds: [parent.id],
      lane: parent.lane,
      label: '成交于 ' + price(trade.price),
      detail: trade.id,
      value: amount(trade.qty),
      time: trade.time,
      description: `${parent.tag} · 子单 ${parent.id} · 成交 ${trade.id} · ${price(trade.price)} USDT`,
    }
  })
  const nodes = [...flow, ...children].reverse()
  if (stage === 'venue') nodes.sort((a, b) => b.lane - a.lane)
  if (quantity === 100) {
    const average = fills.reduce((sum, trade) => sum + trade.qty * trade.price, 0) / quantity
    nodes.unshift({
      id: 'done',
      parentIds: fills.map((f) => f.id),
      lane: 0,
      label: '母单全部成交',
      tag: '已完成',
      detail: '均价 ' + price(average),
      value: amount(quantity),
      time: '14:30:06',
      description: `${fills.length} 笔成交，成交均价 ${price(average)} USDT`,
    })
  }
  return { nodes, quantity, count: fills.length }
}

export function BranchGraphUsage() {
  const [stage, setStage] = useState('filled')
  const [selected, setSelected] = useState<string | null>(null)
  const { nodes, quantity, count } = execution(stage)
  const item = nodes.find((node) => node.id === selected)
  return (
    <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 652 }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-2)',
          flexWrap: 'wrap',
        }}
      >
        <strong>BTC/USDT · 模拟单 P482</strong>
        <ToggleGroup size="sm" aria-label="执行过程" value={stage} onValueChange={setStage}>
          <ToggleGroupItem value="split">拆单</ToggleGroupItem>
          <ToggleGroupItem value="partial">部分成交</ToggleGroupItem>
          <ToggleGroupItem value="filled">全成</ToggleGroupItem>
          <ToggleGroupItem value="venue">按场所</ToggleGroupItem>
        </ToggleGroup>
      </header>
      <BranchGraph label="母单、子单与逐笔成交" nodes={nodes} selectedId={item?.id ?? null} onSelect={setSelected} />
      <div className="gal-note" role="status">
        {item
          ? (item.description ?? [item.tag, item.label, item.value, item.time].filter(Boolean).join(' · '))
          : `${count} 笔成交 · 已成 ${amount(quantity)} · 剩余 ${amount(100 - quantity)}`}
      </div>
    </div>
  )
}
```

## States

- 用方向键浏览节点，回车选择。

## Don't

- 不能用同名标签推断父子关系。

## Composition

```
BranchGraph
  分支图
```

## Keyboard

- `键盘`：用方向键浏览节点，回车选择。
