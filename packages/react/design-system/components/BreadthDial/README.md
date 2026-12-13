# BreadthDial

上涨、平盘、下跌三段首尾相接铺满一个半圆（默认，96px 宽）或整环（shape="ring"，96px 见方），上涨从起点（半圆左端、整环正上方）开始，中间大数是上涨占比（一位小数）。弧 7px 平头，段间 1° 的缝从段里扣、不挪段的起止，非零的段最短画 1.5°（差额从最长段借，#452）；上涨 --pnl-up、下跌 --pnl-down（跟 data-updown 换红绿），平盘中性色，底轨是轨道色。showCounts 在下面写三个家数（带色点）。MarketPulse 的表盘就是它。功能取自复盘吧看盘工作台首屏（只看功能，#434），样子是我们的。行情面：数变了直接画新弧，不加动效。

## Provide

`*` marks a required prop.

### BreadthDial

渲染一个 div（role=img），读屏名是占比与三个家数。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `counts` * | `BreadthCounts` | — | Rising, flat and falling counts; each a number or { value, reason }. |
| `share` | `number \| null` | — | Overrides the share in the middle (0 to 1); the segments still come from the counts. |
| `shape` | `BreadthShape` | `'half'` | half (default): a half dial 96px wide; ring: a full ring 96px square. |
| `showCounts` | `boolean` | `false` | Write the three counts under the dial (rising, flat, falling with their color dots). |
| `labels` | `BreadthDialLabels` | `cnLabelsZh.breadthDial` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### BreadthCounts

{ rising, flat, falling }：各自是数或 { value, reason }。

### breadthSegments(counts)

纯函数：三段的比例区间（首尾相接、铺满 [0,1]、长度正比于家数）与上涨占比；任何一个取不到、为负或总数为 0 → 没有段、占比 null。性质测试守着。

### breadthArc(from, to, shape, gap)

纯函数：一段弧的 path；段比两道缝还短就返回空串不画；整环满一圈拆成两个半弧。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BreadthDial } from '@katana-ui/react/cn'

export function BreadthDialUsage() {
  return <BreadthDial counts={{ rising: 1302, flat: 131, falling: 4039 }} showCounts />
}
```

## States

- 三段：家数为 0 的段不画（缝也不留）；只有一段时不扣缝，画满。
- 取不到（任何一个家数是 null 或带原因）：只剩底轨，中间写「—」，悬停写原因。
- share 可以盖掉中间的数（比如调用方另有口径），三段照旧按家数画。

## Don't

- 不要拿它画别的占比（仓位、胜率）：三段的颜色是涨 / 平 / 跌。
- 不要给弧加过渡动画：行情面一秒刷几次，弧跟着跳就是对的。
- 不要在包里算家数：调用方给。

## Composition

```
BreadthDial
  表盘（底轨 · 上涨 / 平盘 / 下跌三段 · 中间占比 · 说明）
  三个家数（可选）
```
