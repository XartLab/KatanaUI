# A 股情绪与梯队件（#433）

情绪雷达、档位日历、序列背景带、情绪周期阶段条、今昨对比、梯队五项。都是现有件的可选 props，加一个新件 SentimentStageBar。KatanaUI#433。

## Sub-features

- `radar-levels` 雷达 `levels`：刻度环 5 圈（20…100），轴读数按档着色，悬停一根轴读数行写「名 值 · 档名」。
- `calendar-level` 日历 `view="level"`：格子按档着色（11-12 缺值留空写「·」），下面占比条五档百分数合计 100。
- `series-backdrop` 序列 `regimes.backdrop`：图背后有淡色段（`[data-slot="series-backdrop"]`），第 18 天缺值那一格没有段。
- `stage-bar` 阶段条：当前段 `aria-current="step"`、写「第 N 天」，别的段写「→ n%」去向。
- `pulse-compare` 市场全景五个大数下各有「昨 n」与变化量（增涨色、减跌色）；平均涨跌、中位涨跌两项读数。
- `gauge-delta` 情绪温度今昨对比第三列「变化」。
- `ladder-five` 连板天梯六项读数（涨停、最高板、首板、2 板以上、晋级率、梯队完整度），最高板等后有 `P83` 这样的分位。

## How to get to it (user POV)

文档站「量化 → RadarChart / CalendarHeatmap / SeriesExplorer / LimitLadder / SentimentStageBar」，「A 股 → MarketPulse / SentimentGauge」，地址 `#/radar-chart`、`#/calendar-heatmap`、`#/series-explorer`、`#/limit-ladder`、`#/sentiment-stage-bar`、`#/market-pulse`、`#/sentiment-gauge`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。没有流程脚本（手走）。

- **雷达。** `[data-testid="sentiment-radar"]`：数 `.k-radar-ring` 是 5；聚焦第 4 根轴（投机 93），读数行写「投机 93 · 高潮」；读 `.k-radar-label-value[data-level="4"]` 的计算后 `fill` 等于根上 `--k-tone-up-foreground` 解析出的颜色（cn 下是红）。
- **日历。** `[data-testid="calendar-level"]`：`[data-slot="calendar-level-share"] b` 的百分数加起来是 100；`[data-date="2026-11-12"]` 没有 `data-level`。
- **背景带。** `[data-testid="series-level-backdrop"]`：`[data-slot="series-backdrop"]` 至少一块，`fill-opacity` 计算后 0.12。
- **阶段条。** `[data-testid="sentiment-stage-bar"]`：恰一个 `[aria-current="step"]`，里面有「第 n 天」。最坏情况那组：超长名字省略、`current=null` 时没有 `aria-current`、空列表写空态。
- **今昨对比。** `[data-testid="market-pulse-compare"]`：五个 `[data-slot="pulse-vs"]`，上涨那格是「昨 2,410」与 `−1,108`（跌色）。
- **梯队五项。** `[data-testid="limit-ladder-five"]`：`[data-key="completeness"]` 写 80%；`[data-slot="ladder-percentile"]` 三个。最坏情况那组：完整度写「—」，没有分位。
- **证据。** 每步截图；新件像素由 `browser/cn-pack.browser.test.tsx` 的 `sentiment-stage-bar` 守着。

## Gotchas

- 演示页根上设了 `data-updown="cn"`（红涨绿跌），读颜色时照 cn 比。
- 分位要样本（往日 + 今天）不少于 20 天；演示数据给了 59 天。
