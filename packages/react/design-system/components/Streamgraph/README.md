# Streamgraph

参考 UIArc Streamgraph，居中堆叠各系列。切换图例时保留时间轴，按可见系列重新计算高度。

## Provide

`*` marks a required prop.

### Streamgraph

参考 UIArc Streamgraph，居中堆叠各系列。切换图例时保留时间轴，按可见系列重新计算高度。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible chart title. |
| `ticks` * | `readonly string[]` | — | Shared time labels, at least two. |
| `series` * | `readonly { name: string; values: readonly number[]; color?: string }[]` | — | Uniquely named layers with one nonnegative amount per tick. |
| `offset` | `'center' \| 'zero'` | `'center'` | Center the stream or stack from zero. |
| `format` | `(value: number) => string` | `String` | Format a single layer value. |
| `empty` * | `string` | — | Message for missing series or an incomplete time axis. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Streamgraph } from '@katana-ui/react/quant'

const ticks = Array.from(
  { length: 49 },
  (_, i) =>
    String(9 + Math.floor((30 + i * 5) / 60)).padStart(2, '0') + ':' + String((30 + i * 5) % 60).padStart(2, '0'),
)
const series = ['科技', '能源', '消费', '金融', '医药'].map((name, i) => ({
  name,
  values: ticks.map((_, x) =>
    Math.round(
      20 + 10 * Math.sin(x * 0.22 + i) + 55 * Math.exp(-((x - i * 9 - 5) ** 2) / 42) + 9 * Math.sin(x * 0.41 + i * 4),
    ),
  ),
}))
export function StreamgraphUsage() {
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 680 }}>
      <Streamgraph label="行业成交量 · 万股" ticks={ticks} series={series} empty="暂无成交" />
      <p className="gal-note">模拟数据 · 点图例切换行业，拖动滑条查看各时刻的成交量。</p>
    </div>
  )
}
```

## States

- 滑条用左右键读数，图例用空格切换。
- 空数据展示调用方提供的空态。

## Don't

- 只传非负贡献值。比较绝对总量时用 zero 基线。

## Composition

```
Streamgraph
  流图与联动读数
```

## Keyboard

- `键盘`：滑条用左右键读数，图例用空格切换。
