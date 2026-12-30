# DistributionBars

把一批品种按涨跌幅分成 9 或 11 档（跌停…涨停），每档一根柱，柱顶标家数，底部一行汇总（涨 x / 平 y / 跌 z）。档的边界、档名与汇总的名字都由调用方传，件只按家数画柱、按色调汇总；没有数据显示空态，不画样本。

## Provide

`*` marks a required prop.

### DistributionBars

示例数据写死在页里，不是行情。柱高按最大档归一，有家数的至少 1px。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `false` | Loading: axes and grid stay, no data is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it. |
| `error` | `ChartErrorInfo` | — | Error: wins over loading and empty. |
| `loadingText` | `string` | — | Text next to the loading marker. |
| `emptyDescription` | `string` | — | Second line of the empty state. |
| `bins` * | `\| readonly DistributionBin[] \| { items: readonly DistributionBin[] /** Show counts above each bar or use a shared axis and inspect on hover or focus. */ countPosition?: 'top' \| 'axis' /** Bind useDistributionBrush for pointer and keyboard range selection. */ brush?: (index: number) => HTMLAttributes<HTMLDivElement> }` | — | The bins in display order (9 or 11 are typical); edges and names are the caller's. |
| `label` * | `string` | — | Screen-reader name of the whole chart (a full sentence). |
| `totals` | `DistributionTotals` | — | Names for the totals line (up / muted / down); the numbers are the counts summed by tone. |
| `formatCount` | `(count: number) => string` | `defaultFormat` | How a count is written; thousands separators by default. |
| `empty` | `ReactNode` | `'—'` | Text shown when there is no data; a dash by default. |
| `height` | `number \| 'fill'` | `96` | Height of the bar area in px, including the count row; 96 by default. |
| `className` | `string` | — | Extra class names on the root. |

### useDistributionBrush(bins, range, onChange)

以左闭右开的下标区间联动画面，空选区传 null。拖选、Shift 加方向键扩选，Esc 清除。

### distributionTotals

纯函数：各色调（up / muted / down）的家数之和，汇总行用它。

### distributionBarHeight

纯函数：柱高（px），按最大档归一并扣掉柱顶那一行。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { useDistributionBrush } from '@katana-ui/react/blocks'
import { DistributionBars, type BrushWindow, type DistributionBin } from '@katana-ui/react/quant'

const bins: DistributionBin[] = [
  { key: 'a', label: '-5%', count: 320, tone: 'down' },
  { key: 'b', label: '0', count: 90, tone: 'muted' },
  { key: 'c', label: '+5%', count: 540, tone: 'up' },
]

export function DistributionBarsUsage() {
  const [range, setRange] = useState<BrushWindow | null>(null)
  const brush = useDistributionBrush(bins, range, setRange)
  return (
    <DistributionBars
      label="Change distribution"
      bins={{ items: bins, brush, countPosition: 'axis' }}
      totals={{ up: 'Up', muted: 'Flat', down: 'Down' }}
    />
  )
}
```

## States

- 图表契约（#289）：loading / error / 空（empty 是字符串时）盖在柱区上，档名照写、柱不画；状态层按柱区高度少写几样，96px 里出错也不压到轴；height="fill" 时分三档（< 160 不画汇总行，< 50 只画柱）。档名放不下截断，悬停出全名。
- 有数据：每档一列，柱色跟档的色调（up / down / muted / accent），柱顶是家数。
- 某档没有数（count 为 null）：不画柱，柱顶写「—」。
- 窄柱（#260）：档名最多两行，不再单行省略成「-...」；字符串区间（「-5~-3」）在区间符后断开，一行放得下就一行；给 lines 总是上下叠；完整名在悬停（title）里。
- 窄柱下的家数（#512）：按实测列宽分三档——放得下一行；隔一列放得下就奇偶档错开上下两行（家数行 32px；定高时件高出 16px、柱满高不减，fill 时从柱区里扣、柱满高不足 36px 就不写家数）；取不到与 0 的档贴基线；再窄柱顶不写，每列悬停与读屏写「档名 家数」。往宽档回有 8px 滞回，不来回跳。
- 汇总：给了 totals 才有，按 up / muted / down 的次序，没写名字的项不出现。
- 没有数据（空数组或全是 null）：只写 empty 的字，不画样本。

## Don't

- 不要给柱传色值：只选色调名。
- 不要在包里写档名或汇总的字：都由调用方传。
- 不要用它画连续分布（直方图拖区间用 RangeHistogramSlider）：它画的是已经分好档的家数。

## Composition

```
DistributionBars
  柱区（每档：家数 + 柱）
  档名行
  汇总行
```
