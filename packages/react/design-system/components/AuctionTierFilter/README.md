# AuctionTierFilter

竞价评分分档的药丸：一档一个（从高到低，常见五档），写档名与只数，前面一个强度格（几格亮就是第几档，最高档全亮），多选，点了按档筛竞价表；没落档的（未评分）给了 none 就多一个药丸。就是 ChipGroup（同一套按下态、方向键、超长截断），加了 lead。档名、下限、每行的分数都由调用方给，包里不带评分算法；分档与计数用纯函数 auctionTierOf / auctionTierCounts / filterByTier。竞价表本身是 DataGrid：auctionStep 列是迷你台阶（逐笔按像素采样，sampleSteps），点行看大图用 onOpen 加 renderSubRow 展开 AuctionStep。功能取自复盘吧「竞价牛」的信号分档与「全市场竞价强度」的竞价走势列（只看功能，#434）。

## Provide

`*` marks a required prop.

### AuctionTierFilter

tiers（{ key, label, min }[]）、counts（每档只数）、none（未评分只数，可选）、value / onValueChange（受控）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `tiers` * | `readonly AuctionTier[]` | — | The tiers from high to low (usually five), with their minimum scores. |
| `counts` * | `Readonly<Record<string, number>>` | — | Rows in each tier (by tier key), as auctionTierCounts returns. |
| `none` | `number` | — | Rows that fall in no tier (no score); a chip keyed "none" is added when given. |
| `value` * | `readonly string[]` | — | Picked tier keys (controlled); empty means all. |
| `onValueChange` * | `(value: string[]) => void` | — | Called with the new picked tier keys. |
| `labels` | `AuctionTierLabels` | `cnLabelsZh.auctionTier` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### auctionTierOf(score, tiers)

纯函数：从高到低找第一个 min ≤ 分数的档；分数取不到或比最低档还低是 null（不硬塞进最低档）。性质测试守着：落档唯一、单调、计数是一个划分。

### auctionTierCounts / filterByTier

纯函数：每档几只加没落档的；按选中的档筛（没选是全部），保持原次序。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { AuctionTierFilter, auctionTierCounts, auctionTierOf } from '@katana-ui/react/cn'

const tiers = [
  { key: 's5', label: 'Strong', min: 85 },
  { key: 's4', label: 'Fairly strong', min: 70 },
  { key: 's3', label: 'Watch', min: 50 },
  { key: 's2', label: 'Weak', min: 30 },
  { key: 's1', label: 'Very weak', min: 0 },
]
const scores = [92, 77, 63, 41, 12, null]

export function AuctionTierFilterUsage() {
  const [picked, setPicked] = useState<string[]>([])
  const { counts, none } = auctionTierCounts(scores, tiers, (score) => auctionTierOf(score, tiers))
  return <AuctionTierFilter tiers={tiers} counts={counts} none={none} value={picked} onValueChange={setPicked} />
}
```

## States

- 没选是全部；选了几档只留那几档的行；清除钮（「全部」）一次清空。
- 档名超长：药丸最宽 16em，省略号截断，全名在 title 与读屏名里；只数不缩。
- 某档 0 只：照样显示（写 0），可以选，选了表是空的。

## Don't

- 不要按档上红绿：分数高低不是涨跌，强度格只用明暗。
- 不要在包里算竞价评分：口径由调用方定并写在自己的页上（复盘吧也写「规则评分 · 未历史校准」）。

## Composition

```
AuctionTierFilter（ChipGroup）
  药丸 × 档数（强度格 · 档名 · 只数）
  未评分（可选）
  清除钮
```

## Keyboard

- `← / →`：在药丸间走
- `Enter / Space`：选中 / 取消这一档
