# ScaleBar

一条 4px 高的分段条，黑白相间（实段填主字色，空段只描边），刻度短线 3px，刻度字在下方：条长 = length × pxPerUnit。刻度字的宽是量出来的：起点字靠左、终点字（连单位）靠右、中间居中；中间每隔几个写一个，使相邻写字的刻度至少隔 1.5 个最宽的字加 8px，离终点字不到 8px 的不写；整条短到放不下起点字与终点字时只写终点。字是 LCD 等宽、10px、tabular，次级字色，单位跟在终点数后。

## Provide

`*` marks a required prop.

### ScaleBar

x / y 是条左上角；pxPerUnit 每单位多少像素；length 代表多少单位；segments 默认 4；unit 是调用方的字；format 默认 6 位有效数字；aria-label 必给。pxPerUnit、length 不是正的有限数时不画。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `x` * | `number` | — | Left edge of the bar, in user units. |
| `y` * | `number` | — | Top edge of the bar. |
| `pxPerUnit` * | `number` | — | User units per unit of length. |
| `length` * | `number` | — | How many units the whole bar stands for. |
| `ticks` | `{ segments?: number; unit?: string; format?: (value: number) => string }` | — | The ticks: `segments` alternating segments (4 by default), `unit` written after the last value (the caller's word, e.g. |
| `aria-label` * | `string` | — | Accessible name, e.g. |
| `className` | `string` | — | Extra class name on the group. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { ScaleBar } from '@katana-ui/react'

export function ScaleBarUsage() {
  return (
    <svg width={260} height={30} viewBox="0 0 260 30" role="img" aria-label="Scale bar example">
      <ScaleBar x={10} y={6} pxPerUnit={3} length={80} ticks={{ unit: 'mm' }} aria-label="Scale 0 to 80 mm" />
    </svg>
  )
}
```

## States

- 段很窄：中间刻度隔几个写一个，终点总写。
- 只有一段：两头各一个字，放不下时只写终点。

## Don't

- 坐标轴上有刻度的图不再加比例尺；它给没有轴的示意图与图纸用。

## Composition

```
ScaleBar（g[role=img]，aria-label）
  rect.k-scalebar-seg × 段（data-filled 交替）
  line.k-scalebar-tick × 段 + 1
  text.k-scalebar-label × 段 + 1（tspan.k-scalebar-unit）
```
