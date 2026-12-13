# SentimentCycle

开盘啦「市场情绪」对照（#11）：左上大号情绪分（28px 600 无衬线、tabular-nums）与昨日差（涨跌 tone）、当前阶段（语气色方块 + 名字）；右上 0–100 刻度仪表（Meter gauge，语气取当前阶段的 tone）；中间近 N 日走势线（ink 主色 1.5px，50 分处一根虚中线），线下叠阶段带与图例（RegimeStrip，阶段色取状态语气 --k-status-*：Graphite 的油画颜料信号色，不用偏艳的类别色；今天的阶段标「当前」）；底下一排小线图（SmallMultiples，同步十字线，每项自己的写法，线与值都是中性前景色，不用品牌橙）。A 股面板在根上设 data-updown="cn"，文档站这一组的演示与组件截图都按 cn（红涨绿跌）。情绪分、阶段的划分与阈值都由调用方算好传，件里不带口径。

## Provide

`*` marks a required prop.

### SentimentCycle

数据形状 SentimentDay、SentimentStage、SentimentMetric 见类型；文字全在 labels。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | — | Loading: axes and grid stay, no data is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it. |
| `loadingText` | `string` | — | Text next to the loading marker. |
| `emptyText` | `string` | — | Title of the empty state; without it an empty chart draws nothing, as before. |
| `emptyDescription` | `string` | — | Second line of the empty state. |
| `error` | `ChartErrorInfo` | — | Error: wins over loading and empty. |
| `days` * | `readonly SentimentDay[]` | — | Days oldest first; the last one is today. |
| `stages` * | `readonly SentimentStage[]` | — | Stages in legend order. |
| `metrics` | `readonly SentimentMetric[]` | `[]` | Side metrics, one value per day. |
| `labels` * | `SentimentCycleLabels` | — | Texts. |
| `formatScore` | `(score: number) => string` | `(score) => String(Math.round(score))` | How a score is written; defaults to a whole number. |
| `activeStage` | `string \| null` | `null` | Highlight a stage on the band (others dim). |
| `onStageSelect` | `(stage: SentimentStage \| null) => void` | — | Legend items become toggles: pick a stage, null to clear. |
| `thresholds` | `readonly ChartThresholdSpec[]` | — | Threshold lines or bands on the trend (e.g. |
| `linkGroup` | `string \| null` | `null` | Link group (lib/link-group): trend, band and side metrics join it and follow other charts of the group. |
| `times` | `readonly number[]` | — | One time (ms) per day, ascending; needed for linkGroup. |
| `fill` | `boolean` | `false` | Fill the parent's height: the trend takes the space left after the readout and the side metrics (never below 64px), the side metrics grow to 48px. |
| `stats` | `boolean` | `false` | Stage statistics (#433, TSP E07): a line under the stage with the run length, the average and longest run and an over-average mark, where the stage went next before, and each stage's share of days in the legend. |
| `className` | `string` | — | Extra class name on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SentimentCycle, type SentimentDay, type SentimentMetric, type SentimentStage } from '@katana-ui/react/blocks'

// 演示数据：20 个交易日的情绪分、阶段与四项小线图都是编出来的（闭式公式），不是行情，也不是任何口径的真实结果。
// 阶段与阈值是演示用的划分：调用方自己定口径，件不带算法。
export const SENTIMENT_STAGES: readonly SentimentStage[] = [
  { id: 'ice', name: '冰点', tone: 'neutral' },
  { id: 'repair', name: '修复', tone: 'warn' },
  { id: 'ferment', name: '发酵', tone: 'ok' },
  { id: 'climax', name: '高潮', tone: 'danger' },
]

const stageOf = (score: number) => (score < 25 ? 'ice' : score < 50 ? 'repair' : score < 75 ? 'ferment' : 'climax')
const SCORES = Array.from({ length: 20 }, (_, i) => Math.round(48 + 34 * Math.sin((i - 4) / 3.2) + (i % 3) * 3))

export const SENTIMENT_DAYS: readonly SentimentDay[] = SCORES.map((score, i) => ({
  date: `${i < 8 ? '10' : '11'}-${String(i < 8 ? 20 + i : i - 6).padStart(2, '0')}`,
  score,
  stage: stageOf(score),
}))

export const SENTIMENT_METRICS: readonly SentimentMetric[] = [
  { key: 'limitUp', label: '涨停数', values: SCORES.map((s) => Math.round(s * 1.1 + 12)), format: (v) => `${v} 只` },
  {
    key: 'height',
    label: '连板高度',
    values: SCORES.map((s) => Math.max(2, Math.round(s / 12))),
    format: (v) => `${v} 板`,
  },
  { key: 'losers', label: '亏钱数', values: SCORES.map((s) => Math.round((100 - s) * 0.9)), format: (v) => `${v} 只` },
  { key: 'seal', label: '封板率', values: SCORES.map((s) => Math.round(50 + s * 0.35)), format: (v) => `${v}%` },
]

export function SentimentCycleUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <SentimentCycle
        days={SENTIMENT_DAYS}
        stages={SENTIMENT_STAGES}
        metrics={SENTIMENT_METRICS}
        labels={{
          title: '情绪周期（演示数据）',
          score: '情绪分',
          gauge: '情绪温度',
          trend: '近 20 日',
          band: '情绪阶段带',
          metrics: '情绪分项',
          current: '当前',
          empty: '没有情绪数据',
        }}
      />
    </div>
  )
}
```

## States

- stats（#433，TSP E06 / E07）：阶段名下一行 caption 写 labels.streak（本段第几天）、labels.average（窗口里这阶段几段、平均与最长段长）、本段比平均长时警示色的 labels.overAverage、labels.next 后列往常之后转去的前三个阶段与比例；阶段带图例每项写这阶段占的天数比例（整数，相加 100）。六个阶段与每天落在哪个由调用方判，件不带规则（stageStats）。
- 图表契约（#291）：走势线可扫读（悬停或 ←→，提示框写日期、情绪分、阶段）；走势线、阶段带与下面那排小线图共用一个十字线（件内自带一个联动组），给了 linkGroup 与 times 就入那个组跟别的图联动，组外的图带来的时刻在走势区左上角写读数。
- thresholds 叠在走势线上（如冰点 0–20、过热 80–100 的区间带），中线 50 照旧；情绪分为 NaN 的那天线断开、孤点补圆点。三种状态盖在整块上；不给 emptyText 时没有天照旧写 labels.empty。走势区默认固定高 64px，变矮三档不适用。
- fill：放进定高的格子（看板、工作台面板）时传 fill，整块撑满父容器的高，走势区吃掉读数与小线图以外的高（不低于 64px，viewBox 跟着量出来的高走，线宽与阈值文字不拉伸），小线图从 32px 长到 48px；不传照旧是 64px 的小组件。
- 默认：读数、仪表、走势、阶段带、分项五块都在；分项不传就不画那一排。
- 昨日差：涨取 --k-tone-up、跌取 --k-tone-down（根上 data-updown="cn" 时红涨绿跌），取整后为 0 不着色；不够两天写「—」。
- 分项小线图的线与值统一主文字色：涨停数、亏钱数这类不是涨跌，不按序列方向着色，线也不用 SmallMultiples 默认的 series-1 橙（#50：橙只给焦点角括号）。
- 选阶段：给了 onStageSelect，图例每项是开关，选中后带上别的阶段降到 25% 不透明。
- 空：days 为空数组时只画一行空态文字。

## Don't

- 不要在件里算情绪分或判阶段；口径由调用方定并写明依据（[T] 的 75/25 是第三方示例，不能当口径）。
- 阶段色只用状态语气（neutral / ok / warn / danger），不用类别色，也不用涨跌色表示「好坏」（cn 下涨跌色会对调，状态色不会）。
- 情绪分按 0 到 100 传：仪表刻度固定 0 / 25 / 50 / 75 / 100。

## Composition

```
SentimentCycle
  读数（role=status）：名字 | 情绪分 + 昨日差 | 阶段
  Meter（gauge）
  走势：标题与起止日 | 折线 + 末点 | RegimeStrip（带 + 图例）
  SmallMultiples（分项）
```

## Keyboard

- `← / →`：在分项小线图上逐日扫读（SmallMultiples）
