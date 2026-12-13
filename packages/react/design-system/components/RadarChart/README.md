# RadarChart

N 根轴（至少 3 根）从正上方顺时针排，0 到 max 的多边形刻度环，一条读数多边形，可叠一条虚线对照多边形（昨日、N 日均值）。每根轴的名字下面直接写读数，不用悬停也读得出；悬停或方向键聚焦一根轴，轴线与顶点加亮、读数行写整句。中心插槽放调用方的内容（总分与档位）。缺数的轴画虚线、写「—」，多边形在它两边断开、不填色，不拿 0 充数。容器窄于 240px 或轴少于 3 根时改画条形读数。画法参照 tick-stock-panel 的 EmotionRadar（MIT），实现原创。

## Provide

`*` marks a required prop.

### RadarChart

文字全由 props 传。图是一个 role=group，每根轴一个带整句名的 role=img；窄格的条形读数每行带同一句（读屏可见）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `level` | `0 \| 1 \| 2 \| 3 \| 4 \| null` | — | #433 情绪雷达：多边形取 SentimentGauge 色带同一档的颜色，盖掉 tone；配 rings={SENTIMENT_RINGS}（20 / 40 / 60 / 80 / 100）让刻度环就是档边，中心放总分与档名，compare 叠昨日。 |
| `axes` | `RadarAxis[]` | — | { key, label, value }；value 为 null 是缺数。按顺序从正上方顺时针排。 |
| `label` | `string` | — | 整张图的读屏名。 |
| `max` | `number` | `100` | 刻度上限，读数按 [0, max] 映射到半径，越界按边。 |
| `rings` | `number[]` | `max 的 25/50/75/100%` | 刻度环（值），沿正上方那根轴写刻度数。 |
| `compare` | `{ label, values }` | — | 对照多边形：按轴的 key 取值，虚线、不填色。 |
| `seriesLabel` | `string` | — | 主多边形的名字；和 compare 都给了才出图例。 |
| `center` | `ReactNode` | — | 中心插槽（如总分与档位）；圆心下垫一块半透明底，窄格时放在条形上面。 |
| `tone` | `'accent' \| 'up' \| 'down' \| 'flat' \| 'warn'` | `'accent'` | 多边形的颜色（语义 token）。 |
| `formatValue` | `(value) => string` | `取整` | 读数与刻度怎么写。 |
| `missingText` | `string` | `'—'` | 缺数的轴写什么。 |
| `describe` | `(axis, compare) => string` | — | 一根轴的整句；默认「轴名 读数（对照名 读数）」。 |
| `idle` | `ReactNode` | — | 给了才有读数行：没有悬停与聚焦时写它。 |
| `note` | `ReactNode` | — | 图下一句说明（如为什么没叠对照）。 |
| `loading / error / emptyText` | `ChartStatusProps` | — | 三种状态（图表契约）；全部轴缺数算没数据。 |
| `actionLabels / tableLabel / tableHead` | `ChartViewProps` | — | 都给了才有表格视图钮。 |

### radarShape(values, max, cx, cy, r) / radarPoint / radarAngle / radarRatio / radarLabelAnchor

radarShape 全部有值时返回一个闭合多边形，有缺数时按环形顺序切成几段连续有值的折线（跨过末尾的那段不断开）。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { RadarChart, type RadarAxis } from '@katana-ui/react/quant'

// 雷达图的演示与最坏情况（break-ui：缺一维、全 0、全 100、超长中文轴名、窄格、轴少于 3 根）。下面的数都是写死的示例，不是行情。

const NAMES = ['指数', '赚钱', '资金', '投机', '抗跌', '主线']
const KEYS = ['index', 'profit', 'money', 'speculation', 'resilience', 'mainline']
const axesOf = (values: (number | null)[], names = NAMES): RadarAxis[] =>
  values.map((value, i) => ({ key: KEYS[i] ?? `k${i}`, label: names[i] ?? `轴 ${i + 1}`, value }))

const TODAY = axesOf([58, 71, 46, 83, 39, 64])
const YESTERDAY = { index: 49, profit: 55, money: 52, speculation: 61, resilience: 47, mainline: 50 }

/** 中心插槽的示例：总分与档位（演示用的写法，件不管内容）。 */
export function DemoCenter({ score, level }: { score: string; level: string }) {
  return (
    <>
      <b style={{ font: '600 26px/28px var(--font-num)', color: 'var(--k-content-primary-foreground)' }}>{score}</b>
      <span
        style={{ font: 'var(--text-caption) var(--font-sans-small)', color: 'var(--k-content-secondary-foreground)' }}
      >
        {level}
      </span>
    </>
  )
}

const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

export function RadarChartMain() {
  return (
    <div className="gal-wide" data-gallery-radar="main" style={{ maxWidth: 440 }}>
      <RadarChart
        label="示例：六个维度的情绪读数"
        axes={TODAY}
        seriesLabel="今日"
        compare={{ label: '昨日', values: YESTERDAY }}
        center={<DemoCenter score="60" level="偏强" />}
        idle="悬停或用方向键看一根轴"
        actionLabels={ACTIONS}
        tableLabel="六个维度"
        tableHead={['维度', '今日', '昨日']}
        source="演示数据 · 写死的示例 · 非行情"
      />
    </div>
  )
}

export function RadarChartWorst() {
  return (
    <div
      className="gal-grid"
      data-gallery-radar="worst"
      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
    >
      <RadarChart
        label="缺一维"
        axes={axesOf([58, 71, null, 83, 39, 64])}
        center={<DemoCenter score="—" level="缺资金" />}
        note="资金维度缺数：轴线虚线、读数写「—」，多边形在它两边断开、不填色"
      />
      <RadarChart label="全 0" axes={axesOf([0, 0, 0, 0, 0, 0])} center={<DemoCenter score="0" level="弱势" />} />
      <RadarChart
        label="全 100"
        axes={axesOf([100, 100, 100, 100, 100, 100])}
        compare={{
          label: '昨日',
          values: { index: 100, profit: 100, money: 0, speculation: 100, resilience: 100, mainline: 100 },
        }}
        seriesLabel="今日"
        center={<DemoCenter score="100" level="强势" />}
      />
      <RadarChart
        label="超长中文轴名"
        axes={axesOf(
          [12, 88, 47, 3, 99, 51],
          [
            '沪深京三市综合指数平均涨跌',
            '赚钱效应',
            '*ST 及风险警示板块资金流向',
            '投机',
            '抗跌',
            '主线题材覆盖率与强度',
          ],
        )}
        center={<DemoCenter score="50" level="震荡" />}
      />
    </div>
  )
}

export function RadarChartNarrow() {
  const [width, setWidth] = useState(200)
  return (
    <div data-gallery-radar="narrow">
      <label
        style={{ display: 'flex', gap: 8, alignItems: 'center', font: 'var(--text-caption) var(--font-sans-small)' }}
      >
        容器宽 {width}px
        <input
          type="range"
          min={160}
          max={440}
          step={10}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
        />
      </label>
      <div style={{ width, outline: '1px dashed var(--chart-grid)' }}>
        <RadarChart
          label="窄格"
          axes={axesOf([58, 71, null, 83, 39, 64])}
          compare={{ label: '昨日', values: YESTERDAY }}
          center={<DemoCenter score="60" level="偏强" />}
        />
      </div>
      <div style={{ width: 300, marginTop: 12 }}>
        <RadarChart label="两根轴" axes={axesOf([40, 70], ['涨停家数', '封板率'])} />
      </div>
    </div>
  )
}

export function RadarChartUsage() {
  return (
    <>
      <RadarChartMain />
      <RadarChartWorst />
      <RadarChartNarrow />
    </>
  )
}
```

## States

- 全部有值：填色多边形（tone 色，16% 透明度）加 1.75 线宽描边。
- 有缺数：缺的那根轴画虚线、轴名下写「—」，多边形断成几段折线、不填色。全缺算没数据，给了 emptyText 盖空态。
- 对照：虚线（4 3）、中性墨色、不填色，画在主多边形下面。
- 悬停或聚焦一根轴：轴线换十字线色、顶点从 2.75 放大到 4、轴名变亮，读数行写整句。
- 轴名放不下时中间截断，全名在 <title> 与读屏名里。
- 容器窄于 240px（推导：两侧轴名各约 56px 加最小半径 64 × 2）或轴少于 3 根：条形读数，一行「轴名 · 条 · 读数」，对照值是条上一道竖线。

## Don't

- 轴多于 8 根时轴名挤在一起，改用条形或表格。
- 不同量纲的数别直接放一张雷达上：先归一到同一个 0–max（件不替你归一）。
- 别拿面积比大小：雷达的面积随轴的顺序变，比的是各轴的读数。

## Composition

```
RadarChart
  图例 · ChartActions（给了才有）
  中心插槽（HTML，叠在圆心）
  svg role=group
    刻度环 · 刻度数 · 轴线
    对照多边形（虚线）· 主多边形 · 圆心底 · 顶点
    g role=img（每根轴：命中扇形 · 轴名与读数）
  条形读数（窄格）
  output（读数行）· 说明 · 来源
```

## Keyboard

- `→ / ↓`：下一根轴（顺时针，到头绕回）
- `← / ↑`：上一根轴
- `Home / End`：第一根 / 最后一根轴
