# LineChart

几条走势放一起比：实线、虚线（基准、目标）、点阵面三种画法，缺数断开。图例、提示窗、阈值、均值线、三种状态、变矮三档、十字线联动、表格视图照图表契约。绘图区跟 KpiChart 是同一份；功能与键位改自 Arc 的 line-chart（MIT）。

## Provide

`*` marks a required prop.

### LineChart

细项收在分组对象里：x（横轴字、时刻、联动、受控的点）、plot（高、写法、提示窗、阈值、均值、缺数）、legend、status、view。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the chart. |
| `x` * | `XyAxis` | — | X axis: labels, times, link group and the controlled point. |
| `series` * | `readonly S[]` | — | Series in drawing order; null values are missing, not zero. |
| `plot` | `P` | — | Plot height, value format, tooltip mode, thresholds and mean line. |
| `legend` | `XyLegend` | — | Interactive legend; without it several series are listed statically. |
| `status` | `ChartStatusProps` | — | Loading, empty and error states. |
| `view` * | `SeriesTableViewProps` | — | Table view (always present), export, full screen and source line. |
| `className` | `string` | — | Extra class name on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { LineChart } from '@katana-ui/react/quant'

// 示例数据：写死的归一化净值（起点 100），中间 3 天停牌没有数；不是行情。
const DAYS = Array.from({ length: 24 }, (_, i) => new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(5, 10))
const wave = (drift: number, swing: number, phase: number) =>
  DAYS.map((_, i) => +(100 + drift * i + swing * Math.sin(i / 2.3 + phase) - swing * Math.sin(phase)).toFixed(2))
const strategy = wave(0.42, 2.1, 0.4)
const halted = wave(0.18, 2.6, 2).map((value, i) => (i >= 9 && i < 12 ? null : value))
const benchmark = wave(0.1, 1.2, 1.1)

export function LineChartUsage() {
  return (
    <div className="gal-wide" style={{ width: '100%', maxWidth: 640 }} data-gallery-line="main">
      <LineChart
        label="示例：三条净值走势"
        x={{ labels: DAYS, titles: DAYS.map((day) => `2026-${day}`) }}
        series={[
          { key: 'strategy', label: '策略', values: strategy, variant: 'area' },
          { key: 'halted', label: '停牌过的标的', values: halted },
          { key: 'benchmark', label: '基准', values: benchmark, variant: 'dashed' },
        ]}
        plot={{ height: 200, format: (value) => value.toFixed(1) }}
        legend={{ labels: { group: '序列', hint: 'Alt 加点只看这一条' } }}
        view={{
          actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
          tableLabel: '三条净值',
          tableXHead: '日期',
          source: '演示数据 · 起点 100 · 非行情',
        }}
      />
    </div>
  )
}
```

## States

- 静止：每条线的最后一点有标记点。
- 扫读：十字线加提示窗，列这一点每条线的数；plot.tooltip="nearest" 只列离指针最近的一条。
- 缺数：线断开；两边都缺的单个点补圆点。
- 加载、空、出错盖在绘图区上，外框不变。
- plot.height="fill"：外框 < 160px 不画图例与按钮，< 50px 只画线。

## Don't

- 不要把单位不同的线硬放一根轴：series.unit 最多两种，再多用 KpiChart 的 normalized。

## Composition

```
LineChart
  静态图例 · ChartActions
  绘图区（与 KpiChart 共用） · ChartLegend
  表格视图（切换）
  来源
```

## Keyboard

- `← → / ↓ ↑`：上一点 / 下一点
- `Shift + 方向键`：一次三点
- `PageDown / PageUp`：往前 / 往后走六分之一
- `Home / End`：第一点 / 最后一点
- `Esc`：清掉扫读点
