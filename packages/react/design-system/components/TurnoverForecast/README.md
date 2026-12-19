# TurnoverForecast

两市成交额今天对昨天同一时刻，外推全天：左边大数是今日已成交（万 / 亿 / 万亿，formatCnAmount），下面「较昨日同时刻 +12.3% · +1,234.56亿」（多涨色、少跌色）；右边预测全天与昨日全天，一根进度条（已成交 ÷ 预测，竖刻度是昨日全天）；最下一行写用了哪种外推与截至时刻。口径（#434 定）：有昨日数时用同时刻比法（预测 = 昨日全天 × 今 ÷ 昨同刻，日内成交是 U 形，按同一时刻比早盘不会被放大）；没有时退到时间比法（今 ÷ 已走过的交易时间比例，早盘偏高，件上写明）；09:30 前没有预测，15:00 起预测就是今日成交。功能取自复盘吧看盘工作台首屏的「两市成交额 / 预测成交」（只看功能，它没写口径）。

## Provide

`*` marks a required prop.

### TurnoverForecast

today、yesterdaySameTime、yesterdayTotal（元）、time（「10:42」）、minElapsed（至少走过几个交易分钟才出预测，默认 5，同时约束同时刻比法与时间比法；不传 time 时不知道走了多久，不判这道门槛：昨日同时刻与昨日全天有效就照旧按同时刻比出数，没有昨日数不出）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `time` | `string \| null` | — | The current time ("10:42"); without it only the same-time ratio can be used. |
| `yesterdaySameTime` | `number \| null` | — | Turnover of both markets at the same time yesterday, in yuan. |
| `yesterdayTotal` | `number \| null` | — | Turnover of both markets for the whole of yesterday, in yuan. |
| `minElapsed` | `number` | — | Trading minutes that must have passed before any projection (same-time or elapsed) is given; 5 by default. |
| `today` | `TurnoverForecastInput['today']` | — | Cumulative turnover in yuan when no series is provided. |
| `series` | `readonly TurnoverForecastPoint[]` | — | External snapshots. |
| `labels` | `TurnoverForecastLabels` | `cnLabelsZh.turnoverForecast` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### TurnoverForecastPoint

series 每点给 time、today、forecast，可带 yesterdaySameTime 和 note。只读交易时段内快照，按时间排序，同刻取最后一条。昨日全天 yesterdayTotal 画成水平虚线。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `time` * | `string` | — | Trading time from 09:30 to 15:00, excluding lunch. |
| `today` * | `number \| null` | — | Cumulative turnover in yuan at this time. |
| `forecast` * | `number \| null` | — | External full-day forecast in yuan. |
| `yesterdaySameTime` | `number \| null` | — | Cumulative turnover at the same time yesterday, in yuan. |
| `note` | `string` | — | Model description or reason for a missing forecast. |

### turnoverForecast(input)

纯函数：forecast、ratio（今 ÷ 昨同刻）、diff、method（sameTime / elapsed / closed）、progress。性质测试守着：同时刻比法对今日成交线性、比 = 1 时预测 = 昨日全天、预测不小于今日、收盘后预测 = 今日。

### sessionProgress(time)

纯函数：已走过的交易时间占全天的比例（午休不走）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { TurnoverForecast } from '@katana-ui/react/cn'

export function TurnoverForecastUsage() {
  return (
    <TurnoverForecast
      yesterdayTotal={1.186e12}
      series={[
        { time: '09:31', today: 1e10, forecast: null, note: '样本不足' },
        { time: '10:42', today: 6.42e11, yesterdaySameTime: 5.81e11, forecast: 1.31e12 },
        { time: '11:30', today: 7e11, forecast: 1.28e12 },
      ]}
    />
  )
}
```

## States

- 传 series 后只读外部预测。空数组或预测缺失写 —，null 断线。拖动锁定时刻，追加数据仍停在原时刻。双击或点回到最新恢复跟随。
- 没有昨日数：时间比法，脚注写「按时间比例外推（早盘偏高）」。
- 开盘头 minElapsed（默认 5）个交易分钟：两种算法都不出预测，写「—」，脚注「暂无数据」；比与差照算（#452）。
- 不传 time：只能用同时刻比法，昨日数有效就出预测，脚注不写「截至」；没有昨日数写「—」（#455）。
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

## Keyboard

- `← / →`：前后一个快照，按住 Shift 走三个
- `Home`：最早快照
- `End / Esc`：回到最新
