# SentimentGauge

0–100 的读数加五档色带（冰点 / 低迷 / 中性 / 升温 / 高潮，各占 20 分），读数落在哪一档那一档全亮；色带下面是调用方写的口径说明（如「规则评分 · 未历史校准」）；再下面是今昨对比两列（涨停、跌停、封率、开板）。评分怎么算、口径、历史校准都不在包里：分数与说明由调用方给。冰点取跌色、高潮取涨色（跟 data-updown）。

## Provide

`*` marks a required prop.

### sentiment-levels（#433）

纯函数，五档共用：sentimentLevelRange(档) 是 [from, to)；levelSegments(分数, 时间) 并出档位段（缺分数的天不出段）；levelShares / sharesOfLevels 近 N 天各档计数与整数占比（最大余数法，相加 100）；sentimentLevelStates(档名, 占比) 是 RegimeStrip 的五个状态；historyPercentile(值, 往日) 是 ≤ 它的往日占比取整、不足 20 天给 null（口径照 TSP pctRank）；changeStats 是平均与中位涨跌（停牌不计）。

### SentimentGauge

渲染一个 section，不透传别的属性。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `score` * | `number \| null \| undefined` | — | The score from 0 to 100; null or missing writes a dash. |
| `reason` | `string` | — | Why the score is unavailable (shown on hover). |
| `basis` | `ReactNode` | — | A caller-written line about how the score is made, such as its basis and whether it is calibrated. |
| `today` | `SentimentStats` | — | Today's figures for the comparison; leave both sides out to draw no comparison. |
| `yesterday` | `SentimentStats` | — | Yesterday's figures for the comparison. |
| `history` | `readonly SentimentPastDay[]` | — | Past days, oldest first (today excluded), drawn as thin ticks above the band; older ticks are fainter. |
| `historyLabel` | `string` | — | Accessible sentence of the past ticks, written by the caller; give it together with history. |
| `readouts` | `readonly SentimentReadout[]` | — | A row of small readouts under the band (counts such as big losers, big winners, pressure height). |
| `framed` | `boolean` | `true` | Draw its own background and border (default true); false when it sits inside a panel. |
| `labels` | `SentimentLabels` | `cnLabelsZh.sentiment` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### SentimentPastDay

往日一天：label（悬停写的日期）、score（0–100，null 不画）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Date text shown on hover. |
| `score` * | `number \| null` | — | Score from 0 to 100; null draws no tick. |

### SentimentReadout

一个小读数：id、label、value（写好的数）、可选 unit 与 tone（up / down）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `id` * | `string` | — | Stable id. |
| `label` * | `string` | — | Name above the figure. |
| `value` * | `ReactNode` | — | The figure, already written. |
| `unit` | `string` | — | Small unit after the figure. |
| `tone` | `'up' \| 'down'` | — | Up or down colour (follows data-updown); primary text colour when omitted. |
| `previous` | `ReactNode` | — | Yesterday's figure at the same moment, already written (the caller decides the basis); drawn small under the figure. |
| `change` | `{ value: number \| null; text: string }` | — | Change against yesterday: the signed number (colours it up or down) and its text, e.g. |

### SentimentStats

今日或昨日的四项：limitUp、limitDown、sealRate（百分数）、broken；各自是数或 { value, reason }。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `limitUp` | `CnValue` | — | Limit-up count. |
| `limitDown` | `CnValue` | — | Limit-down count. |
| `sealRate` | `CnValue` | — | Seal rate as a percentage (62.5 means 62.5%). |
| `broken` | `CnValue` | — | Count of stocks that touched the limit and opened. |

### sentimentLevel(score)

纯函数：档位 0–4，每档 20 分；取不到是 null。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SentimentGauge } from '@katana-ui/react/cn'

export function SentimentGaugeUsage() {
  return (
    <SentimentGauge
      score={62}
      basis="Rule-based score, not calibrated on history"
      today={{ limitUp: 30, limitDown: 62, sealRate: 62.5, broken: 10 }}
      yesterday={{ limitUp: 23, limitDown: 68, sealRate: 48, broken: 24 }}
      labels={{
        region: 'Sentiment',
        levels: ['Frozen', 'Weak', 'Neutral', 'Warm', 'Hot'],
        rows: { limitUp: 'Limit-up', limitDown: 'Limit-down', sealRate: 'Seal rate', broken: 'Opened' },
        today: 'Today',
        yesterday: 'Yesterday',
        scoreCaption: 'Score',
        unavailable: 'Not available',
        scoreAria: (score, level) => `Sentiment ${score}, ${level}`,
      }}
    />
  )
}
```

## States

- 小读数给了 previous / change（#433）：数下面一行 caption 写「昨日 x」与带号变化量，change.value 正涨色、负跌色、零与 null 不上色；变化量用 signedChange、deltaText 算（减号 U+2212，零不带号）。
- 情绪雷达（#433）：RadarChart 传 level={sentimentLevel(总分)} 与 rings={SENTIMENT_RINGS}，多边形取色带同一档的颜色、刻度环就是档边 20 / 40 / 60 / 80 / 100；见 RadarChart 页。
- 有评分：读数、档名、色带当前档全亮、标记落在分数位置。
- 评分取不到：读数写「—」，不画标记、没有当前档，悬停写 reason，不写 0。
- 给了 basis 才有口径说明；给了 today 或 yesterday 才有今昨对比，缺的格写「—」。
- 给了 history：色带上方一行往日刻度，一天一根 1px，越早越淡（昨天全亮，往前 80% / 60% / 45% / 30%）；悬停写日期与分数，整行读屏读 historyLabel。
- 给了 readouts：色带下面一排小读数（名字 caption、数 --text-title 15px、单位小字），tone 给涨跌色。
- hero 分量（EmphasisProvider value="hero"）：大读数 --text-display-dense 36px，档名 --text-title；standard 照旧 28px。
- framed={false}：不画自己的底色、描边与内距，放进 PanelFrame 时用。

## Don't

- 不要在包里算评分：口径与校准由调用方负责，basis 里写明。
- 不要传色值：档的颜色是语义 token。

## Composition

```
SentimentGauge
  读数 · 档名
  往日刻度（history）
  五档色带（含标记）
  小读数（readouts）
  口径说明
  今昨对比表
```
