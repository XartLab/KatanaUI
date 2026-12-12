# MatrixHeat

行 × 列的格子按值着色（#260）：格内写数，悬停或聚焦一格出值与原因（空格出为什么空）；点列头把行按这一列排（降 → 升 → 取消），点行头把列按这一行排，空格永远排最后；空格写「—」、不着色，零也不着色。色阶两种：顺序（sequential，默认，计数、晋级率这类非负量：中性前景色的五档浓度，档位 = ⌊(值 − 0) / (最大值 − 0) × 5⌋，封顶 4，规则同 ThemeHeatMatrix）与发散（diverging，涨跌、净额：正数涨色、负数跌色，档位按两端绝对值较大的一边，红涨还是绿涨由根上的 data-updown 定）。ThemeHeatMatrix 的一般形：行、列、值、文字、原因都由调用方给。用在：连板区间对比（板位 × 交易日）、题材连榜（题材 × 交易日）。

## Provide

`*` marks a required prop.

### MatrixHeat

columns 是 { id, label }[]，rows 是 { id, label, cells }[]，cells 跟 columns 一一对应：{ value, text?, reason? }，空格给 null 或 value: null。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `columns` * | `readonly MatrixHeatColumn[]` | — | Column headers (the second dimension, e.g. |
| `rows` * | `readonly MatrixHeatRow[]` | — | Rows (e.g. |
| `scale` | `MatrixHeatScale` | `'sequential'` | sequential (default): a neutral ramp from low to high. |
| `domain` | `readonly [number, number]` | — | Value range of the shading. |
| `formatValue` | `(value: number) => string` | `String` | How a value is written in the cell (default String); cell.text wins. |
| `sort` | `MatrixHeatSort \| null` | — | Current sort (controlled); null for the given order. |
| `defaultSort` | `MatrixHeatSort \| null` | `null` | Initial sort when uncontrolled. |
| `onSortChange` | `(next: MatrixHeatSort \| null) => void` | — | Called when a header is clicked: gets the next sort (null cancels). |
| `sortable` | `boolean` | `true` | Turn the header sorting off (headers become plain text). |
| `selected` | `ThemeHeatPos \| null` | `null` | Selected cell (controlled); null for none. |
| `onSelect` | `(rowId: string, columnId: string, value: number \| null) => void` | — | A cell was picked with a click, Enter or Space: the row id, the column id and the cell's value (null if empty). |
| `labels` | `Partial<MatrixHeatLabels>` | — | Texts; English defaults. |
| `className` | `string` | — | Extra class name on the root. |

### matrixShade(value, scale, domain)

纯函数：一个值的底色档 { level: 0–4, tone }；空格、零（顺序色阶里 ≤ 下界）返回 null。

### sortRowsByColumn / sortColumnsByRow

纯函数：行按某一列排、列按某一行排（返回原列序号的新次序）；空格永远最后，稳定。

### nextMatrixSort(current, axis, key)

纯函数：点表头的循环：没排 → 降序 → 升序 → 不排；点别的表头从降序起。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { MatrixHeat, type MatrixHeatColumn, type MatrixHeatRow } from '@katana-ui/react/quant'

// Example data: made up (promotion rate by board level and day), not market data. The empty cell says why it is empty.
const COLUMNS: MatrixHeatColumn[] = ['11-20', '11-21', '11-24', '11-25', '11-26'].map((day) => ({
  id: day,
  label: day,
}))
const RATES: readonly (readonly (readonly [number, number] | null)[])[] = [
  [
    [18, 40],
    [22, 45],
    [9, 38],
    [26, 50],
    [14, 41],
  ],
  [
    [8, 12],
    [5, 14],
    [4, 9],
    [3, 11],
    [7, 10],
  ],
  [[2, 5], [3, 4], [0, 3], [1, 4], null],
  [[1, 2], null, [0, 2], [1, 1], [0, 1]],
]
const ROWS: MatrixHeatRow[] = ['First board', '2 boards', '3 boards', '4+ boards'].map((label, r) => ({
  id: `b${r}`,
  label,
  cells: RATES[r]!.map((hit) =>
    hit === null
      ? { value: null, reason: 'No stock at this level' }
      : { value: Math.round((hit[0] / hit[1]) * 100), reason: `${hit[0]} of ${hit[1]} promoted` },
  ),
}))

export function MatrixHeatUsage() {
  return (
    <MatrixHeat
      columns={COLUMNS}
      rows={ROWS}
      formatValue={(value) => `${value}%`}
      labels={{
        grid: 'Promotion rate by board level and day (example data)',
        corner: 'Level',
        legend: { low: 'Low', high: 'High' },
      }}
    />
  )
}
```

## States

- 空格：value 为 null、不是有限数或整格没给：格内写 labels.empty（默认「—」），不着色；悬停窗只写调用方给的 reason。
- 零：顺序色阶里值不大于下界（默认 0）不着色，跟空格一样是容器底色，但格内照写 0；发散色阶里 0 不着色。
- 字色：顺序色阶 0–2 档主文字色，3–4 档换深色字；发散色阶读主文字色（颜色封顶 64% 混透明，待浏览器 axe 实测对比度）。
- 排序：点列头 = 行按这一列排，点行头 = 列按这一行排；一次只有一个排序；表头带 aria-sort 与小箭头；sort 受控，sortable=false 表头是普通的字。
- 悬停与聚焦：悬停窗在格子上方（格子在右半边时窗靠左），聚焦的格子也出窗；选中的格子内描 1px 主文字色。

## Don't

- 不要拿涨跌色画计数：计数用顺序色阶（中性浓度），涨跌色只给有正负的量。
- 不要在包里写原因的文字：reason 由调用方给（口径、样本数、为什么空）。
- 不要用饼图或把矩阵拆成许多小图：行列一眼对比就是它的用处。

## Composition

```
MatrixHeat
  grid
    表头行：角 | 列头按钮 × N
    行：行头按钮 | 格 × N（数 · 悬停窗）
  图例：低 | 五档 | 高（发散：跌五档 · 空 · 涨五档）
```

## Keyboard

- `← / → / ↑ / ↓`：在格子之间走（Tab 只停一个格子）
- `Home / End`：到这一行的第一格 / 最后一格
- `Enter / Space`：选中这一格（onSelect）
