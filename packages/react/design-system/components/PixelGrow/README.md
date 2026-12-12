# PixelGrow

一张字符画按算出来的顺序一格一格长出来：有色格当成 8 邻接的图，从种子格（from 指的那一边最靠外的格，默认底边）做广度优先，步数 = 到种子的最短格数，同一步从正上方顺时针排；不连通的块接着从离已长出部分最近的格长，步数接着数。第 i 格晚 i 个 --stagger × pace，从 0.6 倍弹到原大（--dur-snappy）。可选每格一声，五声音阶随步数升，默认关。灵感：Soumik 的 pixel daisy（designeer.xyz），原作手排编号，这里算出来。

## Provide

`*` marks a required prop.

### PixelGrow

palette 填颜色，建议用 token，比如 var(--accent)；字符画里的 . 和空格是空格子。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `art` * | `readonly string[]` | — | The picture as rows of characters; '.' and space are empty, every other character is a colour key. |
| `palette` * | `Readonly<Record<string, string>>` | — | Colour for each character: any CSS colour, preferably a token such as var(--accent). |
| `label` * | `string` | — | Accessible description of the picture. |
| `from` | `GrowFrom` | `'bottom'` | Where growth starts: the cell nearest that edge, or the centre (default bottom). |
| `cell` | `number` | `DEFAULT_CELL` | Cell size in CSS px (default 12). |
| `pace` | `number` | `1` | Multiplier on the --stagger token between two cells (default 1). |
| `showOrder` | `boolean` | `false` | Print each cell's place in the order on it, blueprint style. |
| `grid` | `boolean` | `false` | Draw the background grid. |
| `sound` | `boolean` | `false` | Play a short note per cell, pitch rising with the step (default off). |
| `still` | `number` | — | Show the first fraction (0–1) of cells, fixed: for docs and screenshots. |
| `onGrown` | `() => void` | — | Called once the last cell has appeared. |
| `className` | `string` | — | Extra class on the frame. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, PixelGrow } from '@katana-ui/react'

const SPROUT = ['..l.l..', '.lllll.', '..lgl..', '...g...', '...g...']
const PALETTE = { l: 'var(--k-content-secondary-foreground)', g: 'var(--accent)' }

export function PixelGrowUsage() {
  const [round, setRound] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <PixelGrow art={SPROUT} cell={20} key={round} label="Sprout" palette={PALETTE} />
      <Button size="sm" onClick={() => setRound((n) => n + 1)}>
        Grow again
      </Button>
    </div>
  )
}
```

## States

- 生长：顺序单调，每格出场时旁边已有亮着的格（每块第一格除外）。
- 长完：调 onGrown。
- 定格（still）：只显示前 still 比例的格，不动。
- 减少动态效果：令牌为 0，全部直接出现，不出声。

## Don't

- 不要用它显示数据：格子的先后只是生长顺序，不代表数值。
- 格子别太多：一格一个元素，几百格以内。

## Composition

```
PixelGrow（div[role=img]，aria-label=label）
  span.k-pixel-grow-cell × 有色格（aria-hidden）
```
