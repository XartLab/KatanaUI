# HeatStrip

一行等宽小格，一格一天（或一期），格的深浅是这一天的量；放进表格的一格看「近 20 日热度」这类节奏。大小用中性前景色五档浓度（--k-heat-1..5，跟 CalendarHeatmap、ThemeHeatMatrix 同一套，不用橙），有正负时用发散色（跟 data-updown）；缺的一期画空心格，不当成 0；最后一格（今天）顶上一道 2px 标记。A 股分析格子模式页补的通用件。

## Provide

`*` marks a required prop.

### HeatStrip

role=img，整条一个读屏名（label，必传）；每格可带原生悬停提示（cellTitle）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `values` * | `readonly (number \| null)[]` | — | One value per period, oldest first; null is a missing period (drawn hollow, not as zero). |
| `label` * | `string` | — | Accessible sentence for the whole strip (role=img), written by the caller. |
| `mode` | `'sequential' \| 'diverging'` | `'sequential'` | 'sequential' (default): magnitude, five neutral steps --k-heat-1..5. |
| `max` | `number` | — | Top of the scale; the largest \|value\| when omitted. |
| `log` | `boolean` | `false` | Log scale for counts and volumes (sequential only). |
| `cellTitle` | `(value: number \| null, index: number) => string` | — | Native tooltip of a cell. |
| `markLast` | `boolean` | `true` | Mark the last cell as today (default true). |
| `cellWidth` | `number` | `6` | Cell width in px (default 6). |
| `height` | `number` | `14` | Strip height in px (default 14). |
| `className` | `string` | — | Extra class name on the root. |

### heatLevel(value, max, mode, log)

纯函数：顺序 0–5 档（≤ 0 是 0 档），发散 -3..3；不是有限数是 null（缺）。

### heatMax(values, max)

纯函数：刻度上限，给了用给的，没给取 |值| 的最大。

### HEAT_LEVELS

顺序档数：5。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HeatStrip } from '@katana-ui/react/quotes'

// 演示数据：近 20 日每天的涨停只数（编的），最后一天是今天；null 是那天没数据。
const DAYS = [0, 1, 0, 2, 3, 2, 4, 6, 5, null, 7, 9, 6, 8, 11, 10, 12, 9, 13, 14]

export function HeatStripUsage() {
  return (
    <HeatStrip
      values={DAYS}
      label="近 20 日涨停热度，今天 14 只"
      cellTitle={(value, index) => `第 ${index + 1} 天 · ${value === null ? '无数据' : `${value} 只`}`}
    />
  )
}
```

## States

- 顺序（默认）：0 档接近面板色，1–5 档主文字色 16% 到 84% 浓度；几行共用一个 max 才可比。
- 发散：正负各三档（div-*-100、-200、满色），跟根上 data-updown 换红绿；零是 0 档。
- 缺的一期（null、NaN）：空心格，1px 内描边。
- 今天：最后一格顶上 2px 主文字色标记（markLast={false} 关掉）。
- 数据是静的：值变了直接换色，不加过渡。

## Don't

- 不要拿它画价格走势：连续的价格用 sparkline。
- 不要给它上橙色或涨跌色画大小：橙只给焦点，涨跌色不上面积。

## Composition

```
HeatStrip role=img
  格 × N（data-level / data-missing / data-last）
```
