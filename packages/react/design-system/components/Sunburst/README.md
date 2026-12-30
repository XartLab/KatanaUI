# Sunburst

参考 UIArc Sunburst，按非负金额逐层分解，点扇区或图例同步筛选，点圆心返回。

## Provide

`*` marks a required prop.

### Sunburst

参考 UIArc Sunburst，按非负金额逐层分解，点扇区或图例同步筛选，点圆心返回。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name and identifier for the root total. |
| `empty` * | `string` | — | Message shown when the series has no positive weight. |
| `variant` | `'standard' \| 'compact'` | `'standard'` | Compact legend for a dashboard with adjacent charts. |
| `labels` | `'auto' \| 'none'` | `variant === 'compact' ? 'none' : 'auto'` | Fit labels to the available arc. |
| `nodes` * | `readonly SunburstNode[]` | — | Non-negative values grouped by stable parent and child ids. |
| `selected` * | `string \| null` | — | Active node, or null for the full series. |
| `onSelect` * | `(id: string \| null) => void` | — | Choose a node or return to its parent. |
| `format` | `(value: number) => string` | `String` | Format chart values and the compact center total. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@katana-ui/react'
import { Sunburst, type SunburstNode } from '@katana-ui/react/blocks'

function symbol(id: string, label: string, maker: number, taker: number, detail: string): SunburstNode {
  return {
    id,
    label,
    detail,
    children: [
      { id: id + '/maker', label: '被动', value: maker },
      { id: id + '/taker', label: '主动', value: taker },
    ],
  }
}

// Each market has a single quote currency. Totals come from the leaf values.
const stocks: SunburstNode[] = [
  {
    id: 'sz',
    label: '深交所',
    children: [
      symbol('sz/300750', '300750', 48100, 23100, '+1.8 bp'),
      symbol('sz/000001', '000001', 35000, 20133, '−0.4 bp'),
    ],
  },
  {
    id: 'sh',
    label: '上交所',
    children: [
      symbol('sh/600000', '600000', 31200, 10200, '+0.2 bp'),
      symbol('sh/601318', '601318', 10289, 7000, '+1.1 bp'),
    ],
  },
  { id: 'bj', label: '北交所', children: [symbol('bj/920001', '920001', 15779, 9200, '+2.6 bp')] },
]
const spot: SunburstNode[] = [
  {
    id: 'ok',
    label: 'OKX',
    children: [
      { id: 'a', label: 'BTC', value: 36500, detail: '+1.4 bp' },
      { id: 'b', label: 'ETH', value: 17500, detail: '−0.9 bp' },
    ],
  },
  {
    id: 'bn',
    label: 'Binance',
    children: [
      { id: 'c', label: 'BTC', value: 23000, detail: '+0.6 bp' },
      { id: 'd', label: 'SOL', value: 12000, detail: '+2.1 bp' },
    ],
  },
  { id: 'bb', label: 'Bybit', children: [{ id: 'e', label: 'ETH', value: 11000, detail: '−1.1 bp' }] },
]

const compactAmount = new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 2 })

export function SunburstUsage() {
  const [selected, setSelected] = useState<string | null>(null)
  const [market, setMarket] = useState('spot')
  const [layout, setLayout] = useState('full')
  const isStock = market === 'stocks'
  const compact = layout === 'compact'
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
        <strong>模拟成交额 · {isStock ? 'CNY' : 'USDT'}</strong>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <ToggleGroup
            size="sm"
            aria-label="市场"
            value={market}
            onValueChange={(id) => {
              setSelected(null)
              setMarket(id)
            }}
          >
            <ToggleGroupItem value="stocks">A 股</ToggleGroupItem>
            <ToggleGroupItem value="spot">现货</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup size="sm" aria-label="图例布局" value={layout} onValueChange={setLayout}>
            <ToggleGroupItem value="full">标准</ToggleGroupItem>
            <ToggleGroupItem value="compact">紧凑</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </header>
      <Sunburst
        label="全部场所"
        empty="暂无成交"
        labels="auto"
        variant={compact ? 'compact' : 'standard'}
        nodes={isStock ? stocks : spot}
        selected={selected}
        onSelect={setSelected}
        format={isStock ? compactAmount.format : (v) => v.toLocaleString('en-US')}
      />
      <p className="gal-note">
        {isStock ? '选择场所查看品种，再选品种查看主被动成交。' : '选择交易所查看品种和执行偏差。'}点圆心或按 Esc
        返回上层。
      </p>
    </div>
  )
}
```

## States

- 方向键切换同级和父子节点，回车或空格下钻，Esc 或退格返回。
- 空数据展示调用方提供的空态。

## Don't

- 扇区只表示非负份额，正负偏差用标注。

## Composition

```
Sunburst
  旭日图与联动读数
```

## Keyboard

- `键盘`：方向键切换同级和父子节点，回车或空格下钻，Esc 或退格返回。
