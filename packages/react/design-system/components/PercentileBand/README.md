# PercentileBand

一条序列叠上它自己的历史分位带（#260）：曲线背后铺历史分位带（默认 20 / 50 / 80 分位，percentiles 可配）：带是中性前景色的浓度，由低到高越来越深，不用涨跌色（估值高低不是涨跌，也不是好坏）；分位线是细虚线（中位线实线），右边标「分位 · 估值」；当前点（最后一个有值的点）标「估值 · P分位」；移动鼠标或聚焦后 ← → 逐点读（时间、估值、这个值在整段历史里的分位）。分位的口径：按传进来的整段历史算（含当前点，线性插值），不是滚动窗口，也不剔除极端值；要看近五年就只传近五年。缺值（null）断线，不当 0，也不进分位；亏损的市盈率没有意义，调用方给 null。用在：A / 港 / 美股指数与品种的估值历史，也可以是价差、比率这类任意序列。跟 ValuationBand 估值带的区别：ValuationBand 画价格线、背后是按 PE / PB 倍数折出来的价格带（multiples）；PercentileBand 画序列本身、背后是这条序列自己的历史分位（points）。

## Provide

`*` marks a required prop.

### PercentileBand

points 是 { time, value }[]（旧在前），value 为 null 是缺值；percentiles 默认 [20, 50, 80]。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `points` * | `readonly PercentilePoint[]` | — | The history, oldest first. |
| `label` * | `string` | — | Accessible name of the whole chart (a full sentence, e.g. |
| `percentiles` | `readonly number[]` | `DEFAULT_PERCENTILES` | Percentile levels to draw, between 0 and 100 exclusive; 20 / 50 / 80 by default. |
| `formatValue` | `(value: number) => string` | `fixed2` | How a value is written (axis, labels, hover window); defaults to two decimals. |
| `formatTime` | `(time: string \| number) => string` | `asTime` | How a time is written on the axis and in the hover window; defaults to the text or number as given. |
| `height` | `number` | `180` | Plot height in px; 180 by default. |
| `labels` | `Partial<PercentileBandLabels>` | — | Texts; English defaults. |
| `className` | `string` | — | Extra class names. |

### percentileLevels(points, percentiles)

纯函数：各分位线的 { p, value }（线性插值，只收 0–100 之间的有限数、升序去重）。

### percentileRank(points, value)

纯函数：一个值在历史里的分位名次 0–100：历史里不大于它的点占的百分比（含自己）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { PercentileBand, type PercentilePoint } from '@katana-ui/react/quant'

// Example data: 260 weekly points made up with a closed formula, not an index's real PE. Week i is labelled by its date.
const START = Date.UTC(2021, 10, 29)
const POINTS: PercentilePoint[] = Array.from({ length: 260 }, (_, i) => ({
  time: new Date(START + i * 7 * 86_400_000).toISOString().slice(0, 10),
  value: Math.round((12 + 3 * Math.sin(i / 23) + 1.6 * Math.sin(i / 7.5) + (i / 260) * 2.4) * 100) / 100,
}))

export function PercentileBandUsage() {
  return (
    <PercentileBand
      label="Example index PE, 5 years (example data)"
      points={POINTS}
      formatValue={(value) => `${value.toFixed(1)}x`}
    />
  )
}
```

## States

- 分位带：n 条分位线隔出 n + 1 块，由低到高越来越深；区间上下沿取整成好看的刻度。
- 当前点：最后一个有值的点，标强调色圆点与「值 · P分位」；在图右半边时标在点左边。
- 十字光标：悬停窗写时间、值与分位名次；落在缺值点上写「—」。
- 缺值：线在缺值处断开；缺值不进分位，也不当 0。
- 没有数据（没有有限值）：写 empty 的字，不画样本。

## Don't

- 不要用涨跌色或红绿给高低上色：高估值不是涨，也不是坏。
- 不要在包里取历史数据：数据由调用方给；窗口（近 3 年、5 年、10 年）也由调用方截。
- 不要把分位当成预测：它只说当前值在这段历史里的位置。

## Composition

```
PercentileBand
  绘图区（svg：分位带 · 网格 · 分位线 · 序列曲线；左轴字 · 右侧分位标注 · 当前点 · 十字线 · LCD 悬停窗）
  时间轴（首 · 中 · 末）
```

## Keyboard

- `← / →`：十字光标走一个点（没选中时先落到最新一个点）
- `Shift + ← / →`：一次三个点
- `Home / End`：到第一个 / 最后一个点
- `Esc`：清掉十字光标
