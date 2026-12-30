# HatchFill

把 children 里的任意 SVG 形状（rect、path、polygon）填成剖面线，节奏同 token --hatch：1px 线、6px 周期、45°（「/」），线色默认分隔线 tertiary（与 --hatch 同色），--hatch-fill-color 可覆盖；angle 给 -45（「\」）区分相邻的第二种剖面，0 横线、90 竖线。线的 display 读 --chart-fill-hatch（与 DotFill 的纹理开关同一个变量），缺省显示。纯装饰，对读屏隐藏。

## Provide

`*` marks a required prop.

### HatchFill

children 是要填的形状（不要给它们写 fill，轮廓另画）；angle 45 / -45 / 0 / 90；pattern 的 id 用 useId 生成，同页多个互不冲突。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | Shapes to fill; give them no fill of their own. |
| `angle` | `45 \| -45 \| 0 \| 90` | `45` | Line angle in degrees from horizontal: 45, -45, 0 or 90. |
| `className` | `string` | — | Extra class name on the group. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HatchFill } from '@katana-ui/react'

export function HatchFillUsage() {
  return (
    <svg width={220} height={70} viewBox="0 0 220 70" aria-hidden="true">
      <HatchFill>
        <rect x={10} y={10} width={95} height={50} />
      </HatchFill>
      <HatchFill angle={-45}>
        <rect x={115} y={10} width={95} height={50} />
      </HatchFill>
    </svg>
  )
}
```

## States

- 默认 45° 斜线；-45° 与它相邻时一眼分得开。

## Don't

- 不要拿斜线填数据面（面积图、条形）：数据面用 DotFill 的点阵；斜线留给剖面、不可用区与占位。

## Composition

```
HatchFill（g[aria-hidden]）
  defs > pattern（line.k-hatchfill-line）
  g[fill=url(#pattern)]（children）
```
