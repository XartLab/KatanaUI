# MarketPulse

一行横条：上涨占比半圆表盘（BreadthDial：上涨、平盘、下跌三段铺满半圆，#434；中间写百分比，下注「上涨占比」）、五个大数（上涨 / 下跌 / 涨停 / 跌停 / 平盘，涨红跌绿，平盘中性）、大数下两行小字读数（涨停池、昨日口径、成交额与主力净流入），最右嵌涨跌分布柱（DistributionBars）。读数只占三行高（小字最多两行，放不下的收进「+n」点开看全部；容器窄于 900px 分布柱移到第二行最右）；取不到写「—」并可带原因（悬停），不写 0。信息结构取自复盘吧的看盘工作台，样子是 Graphite 的。

## Provide

`*` marks a required prop.

### MarketPulse

渲染一个 div（role=group），不透传别的属性。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `counts` * | `MarketPulseCounts` | — | The five big counts: rising, falling, limit-up, limit-down and flat. |
| `readings` | `MarketPulseReadings` | `{}` | The small readings under the counts; a missing one is written as a dash with its reason on hover. |
| `share` | `number \| null` | — | Share of rising stocks (0 to 1) for the half-dial; worked out from the counts when omitted, null writes a dash. |
| `basis` | `ReactNode` | — | A caller-written note after the yesterday readings (the basis date, for example). |
| `previous` | `Partial<MarketPulseCounts>` | — | Yesterday's five counts at the same moment (the caller decides the basis, e.g. |
| `distribution` | `Pick<DistributionBarsProps, 'bins' \| 'totals' \| 'formatCount' \| 'empty'>` | — | The change distribution on the right; leave it out to draw none. |
| `distHeight` | `number \| 'fill'` | `52` | Height of the distribution's bar area in px (the same as DistributionBars' height); 52 by default. |
| `labels` | `PulseLabels` | `cnLabelsZh.pulse` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### MarketPulseCounts

五个大数：rising、falling、limitUp、limitDown、flat；各自是数或 { value, reason }。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rising` * | `CnValue` | — | Number of rising stocks. |
| `falling` * | `CnValue` | — | Number of falling stocks. |
| `limitUp` * | `CnValue` | — | Number of limit-up stocks. |
| `limitDown` * | `CnValue` | — | Number of limit-down stocks. |
| `flat` * | `CnValue` | — | Number of flat stocks. |

### MarketPulseReadings

小字读数，都可选：缺的写「—」。金额单位是元，按万 / 亿写；highestBoard 是板数。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `nonStLimitUp` | `CnValue` | — | Limit-up stocks excluding ST, in the pool. |
| `broken` | `CnValue` | — | Stocks that touched the limit and opened. |
| `highestBoard` | `CnValue` | — | The highest board count. |
| `limitUpAmount` | `CnValue` | — | Turnover of the limit-up stocks, in yuan. |
| `sealEstimate` | `CnValue` | — | Estimated seal amount of the limit-up stocks, in yuan. |
| `yesterdayLimitUp` | `CnValue` | — | Yesterday's limit-up count. |
| `yesterdayLimitDown` | `CnValue` | — | Yesterday's limit-down count. |
| `yesterdayBroken` | `CnValue` | — | Yesterday's broken-limit count. |
| `turnover` | `CnValue` | — | Turnover of both markets, in yuan. |
| `turnoverForecast` | `CnValue` | — | Forecast turnover of both markets, in yuan. |
| `mainNetInflow` | `CnValue` | — | Main-force net inflow, in yuan (signed). |
| `avgChange` | `CnValue` | — | Average change of all stocks, in percent (1.2 is +1.2%); changeStats can work it out. |
| `medianChange` | `CnValue` | — | Median change of all stocks, in percent. |

### pulseShare(counts)

纯函数：上涨 /（上涨 + 下跌 + 平盘），任何一项取不到是 null。

### dialArc(share)

纯函数：半圆表盘的弧路径（viewBox 100×54）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { MarketPulse } from '@katana-ui/react/cn'

export function MarketPulseUsage() {
  return (
    <MarketPulse
      counts={{ rising: 302, falling: 5239, limitUp: 30, limitDown: 62, flat: 31 }}
      readings={{ nonStLimitUp: 28, highestBoard: 4, turnover: { value: null, reason: 'Not provided yet' } }}
    />
  )
}
```

## States

- 给了 previous（#433，复盘吧 Z41 的今昨对比）：每个大数下多一行 caption「昨 x」与带号变化量；同一时刻的口径由调用方给（今天 10:30 对昨天 10:30）；变化量不上涨跌色（下跌家数多了不是涨），昨日取不到写「—」、悬停写原因。
- readings 加 avgChange、medianChange（#433，百分数，TSP D05）：带号写两位小数加 %，正涨色负跌色；不给就没有这两项，给 null 写「—」。可用 changeStats 从个股涨跌幅算，停牌不计。
- 占比由三个家数算；任何一个取不到，表盘不画弧、中间写「—」。也可以直接传 share。
- 读数取不到：写「—」，悬停写 reason（没给就写默认文案里的说明），不写 0。
- 主力净流入带正负号，涨色 / 跌色跟 data-updown。
- 给了 distribution 才在最右画分布柱；不给就不画。
- distHeight（#512）：分布柱柱区高，默认 52；"fill" 时柱区填满全景条留给它的高（全景条要有确定的高），最矮 36px，再矮按图表高度档让位。
- 窄格子（210px）：五个大数整项折行；分布柱柱顶家数按列宽一行、错开两行或不写（见 DistributionBars）。

## Don't

- 不要传色值：涨跌只靠语义色调。
- 不要在包里取数：数据源由调用方接，这里只摆。
- 不要加第四行读数：条的高度就是三行，多出的读数进「+n」。

## Composition

```
MarketPulse
  表盘（半圆 · 占比 · 说明）
  五个大数
  小字读数 × 2 行
  涨跌分布（DistributionBars）
```
