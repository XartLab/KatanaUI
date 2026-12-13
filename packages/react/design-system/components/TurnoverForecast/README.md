# TurnoverForecast

两市成交额今天对昨天同一时刻，外推全天：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面「较昨日同时刻 +12.3% · +1,234.56亿」（多涨色、少跌色）；右边预测全天与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天）；最下一行写用了哪种外推与截至时刻。口径（#434 定）：有昨日数时用同时刻比法（预测 = 昨日全天 × 今 ÷ 昨同刻，日内成交是 U 形，按同一时刻比早盘不会被放大）；没有时退到时间比法（今 ÷ 已走过的交易时间比例，早盘偏高，件上写明）；09:30 前没有预测，15:00 起预测就是今日成交。功能取自复盘吧看盘工作台首屏的「两市成交额 / 预测成交」（只看功能，它没写口径）。

## Provide

`*` marks a required prop.

### TurnoverForecast

today、yesterdaySameTime、yesterdayTotal（元）、time（「10:42」）、minElapsed（时间比法至少走过几分钟，默认 5）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `today` * | `number \| null \| undefined` | — | Turnover of both markets so far today, in yuan. |
| `yesterdaySameTime` | `number \| null` | — | Turnover of both markets at the same time yesterday, in yuan. |
| `yesterdayTotal` | `number \| null` | — | Turnover of both markets for the whole of yesterday, in yuan. |
| `time` | `string \| null` | — | The current time ("10:42"); without it only the same-time ratio can be used. |
| `minElapsed` | `number` | — | Trading minutes that must have passed before any projection (same-time or elapsed) is given; 5 by default. |
| `labels` | `TurnoverForecastLabels` | `cnLabelsZh.turnoverForecast` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### turnoverForecast(input)

纯函数：forecast、ratio（今 ÷ 昨同刻）、diff、method（sameTime / elapsed / closed）、progress。性质测试守着：同时刻比法对今日成交线性、比 = 1 时预测 = 昨日全天、预测不小于今日、收盘后预测 = 今日。

### sessionProgress(time)

纯函数：已走过的交易时间占全天的比例（午休不走）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { TurnoverForecast } from '@katana-ui/react/cn'

export function TurnoverForecastUsage() {
  return <TurnoverForecast today={6.42e11} yesterdaySameTime={5.81e11} yesterdayTotal={1.186e12} time="10:42" />
}
```

## States

- 没有昨日数：时间比法，脚注写「按时间比例外推（早盘偏高）」；不到 5 个交易分钟不外推。
- 开盘前：没有预测，写「—」；比与差照算（昨同刻是 0 时比写「—」）。
- 昨日同一时刻比昨日全天还大（数据错了）：不外推。
- 今日取不到：全写「—」，脚注「暂无数据」。

## Don't

- 不要拿它预测个股成交：口径是两市合计的日内形状。
- 不要给大数加滚动动效：行情面。

## Composition

```
TurnoverForecast
  今日已成交（大数 · 较昨日同时刻 % 与差额）
  预测全天（数 · 昨日全天 · 进度条）
  脚注（外推方法 · 截至时刻）
```
