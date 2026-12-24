# HeatTerrain

行 × 列的一份计数，两种看法（#554）：平面是写着数的热力图，立体是能转的柱子地形。两者用同一个镜头，切换时压平或立起来。拖动转视角，点一根柱子推近并选中，悬停时同行同列留着、其余压暗。换数据时柱子从旧高度走到新高度。用在：题材 × 交易日的涨停只数、连板高度 × 交易日的只数。

## Provide

`*` marks a required prop.

### HeatTerrain

columns、rows 的形状同 MatrixHeat；只收非负的计数，空格给 null。高度默认 320px，用 className 改。颜色用 --k-ht-color 改。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `columns` * | `readonly MatrixHeatColumn[]` | — | Column headers (e.g. |
| `rows` * | `readonly MatrixHeatRow[]` | — | Rows (e.g. |
| `view` | `TerrainView` | `'plane'` | plane (default): the flat heatmap. |
| `selected` | `HeatTerrainSelection \| null` | — | Selected cell (controlled); null for none. |
| `onSelect` | `(cell: HeatTerrainSelection \| null) => void` | — | A cell was picked or let go (null) with a click, Enter or Escape. |
| `formatValue` | `(value: number) => string` | `String` | How a value is written (default String); cell.text wins. |
| `labels` | `Partial<HeatTerrainLabels>` | — | Texts; English defaults. |
| `className` | `string` | — | Extra class name on the root; set the height here (default 320px). |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HeatTerrain, type MatrixHeatColumn, type MatrixHeatRow } from '@katana-ui/react/quant'

// Example data: made up (limit-ups by theme and day), not market data.
const COLUMNS: MatrixHeatColumn[] = ['11-20', '11-21', '11-24', '11-25', '11-26'].map((day) => ({
  id: day,
  label: day,
}))
const COUNTS: readonly (readonly [string, readonly (number | null)[]])[] = [
  ['Robotics', [3, 6, 11, 14, 9]],
  ['Compute', [8, 7, 4, 2, 3]],
  ['Pharma', [0, 1, 1, 3, 5]],
  ['Batteries', [2, 2, 0, null, 1]],
  ['Consumer', [1, 0, 2, 2, 7]],
  ['Shipping', [4, 1, 0, 0, 0]],
]
const ROWS: MatrixHeatRow[] = COUNTS.map(([label, counts]) => ({
  id: label,
  label,
  cells: counts.map((value) => (value === null ? { value, reason: 'No data that day' } : { value })),
}))

export function HeatTerrainUsage() {
  return (
    <HeatTerrain
      view="terrain"
      columns={COLUMNS}
      rows={ROWS}
      labels={{ chart: 'Limit-ups by theme and day (example data)', value: 'Limit-ups' }}
    />
  )
}
```

## States

- 平面（plane，默认）：格子铺满，格内写数，放不下就不写。
- 立体（terrain）：柱高按这张图里最大的值算；0 和空格是一块地砖。
- 选中：描边；立体里镜头推近到 1.7 倍，再点一次、点空白或 Esc 放开。
- 转过或推近过，右上角出「复位」。
- 减少动态效果：镜头、柱高、压暗都直接到位。

## Don't

- 不要给有正负的量用：涨跌、净额用 MatrixHeat 的发散色阶。
- 不要只给立体：近的柱子会挡住远的，要读准每个数时让人能切回平面。
- 不要放几百行：先筛到前十几二十行。

## Composition

```
HeatTerrain
  画布（柱子 · 行名 · 列名）
  浮窗 | 复位
  图例：少 | 色带 | 多
  读屏用的表格
```

## Keyboard

- `← / → / ↑ / ↓`：在格子之间走
- `Enter / Space`：选中这一格，再按一次放开
- `Shift + 方向键`：转视角（立体）
- `+ / −`：推近 / 拉远
- `Esc`：放开选中，镜头复位
