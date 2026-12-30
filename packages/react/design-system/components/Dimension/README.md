# Dimension

工程图的尺寸标注，画在调用方的 <svg> 里：两点之间水平或竖直的一段，两端止挡（tick 垂直短线 8px、arrow 7×5 实心箭头、slash 45° 斜线），offset 不为 0 时从两点各引一条界线（离点 2px 起、越过尺寸线 3px）。读数在中间把线截断，两侧各留 4px：读数宽度在 layout effect 里用 getBBox 量（字体加载完再量一次），不按字数猜；两端之间放不下「读数 + 8 + 两个止挡」时读数挪到线外（横向在右端外、竖向在上端外），线不断开。读数是 LCD 等宽字、11px、tabular 数字；缺值画「—」。

## Provide

`*` marks a required prop.

### Dimension

from / to 是被量的两点；orientation 量横向还是竖向；offset 横向负数在上、竖向负数在左；label 是调用方格式化好的读数（数与单位），null 画「—」；aria-label 省略用 label。坐标不是有限数时不画。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `from` * | `readonly [number, number]` | — | First measured point, in the user units of the parent SVG. |
| `to` * | `readonly [number, number]` | — | Second measured point. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Measure the horizontal or the vertical distance. |
| `offset` | `number` | `0` | Distance of the dimension line from the points; negative is above (horizontal) or left (vertical). |
| `label` * | `string \| null` | — | The reading, formatted by the caller (number and unit); null draws a dash. |
| `stop` | `DimensionStop` | `'tick'` | End stops: tick, arrow or slash. |
| `aria-label` | `string` | — | Accessible name; defaults to the label. |
| `className` | `string` | — | Extra class name on the group. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Dimension } from '@katana-ui/react'

export function DimensionUsage() {
  return (
    <svg width={260} height={90} viewBox="0 0 260 90" role="img" aria-label="Dimension example">
      <rect x={30} y={40} width={200} height={40} fill="none" stroke="currentColor" />
      <Dimension from={[30, 40]} to={[230, 40]} offset={-20} label="100.00 mm" />
    </svg>
  )
}
```

## States

- 读数在线内（data-label-place=inline）：线断成两段，读数居中，两侧各 4px 空。
- 读数在线外（data-label-place=outside）：两端太近或读数太长；线完整，读数从止挡外 4px 起写。
- 竖向：读数转 -90°，从下往上读。

## Don't

- 不要在 label 里放没格式化的浮点数（0.30000000000000004）：数与单位由调用方按精度写好。
- 一条尺寸线只标一个量；斜向距离先投影成横竖两条。

## Composition

```
Dimension（g[role=img]，aria-label）
  line.k-dim-ext × 0–2（界线）
  line.k-dim-line × 1–2（尺寸线，读数处断开）
  path.k-dim-stop / k-dim-arrow × 2（止挡）
  text.k-dim-label（读数）
```
