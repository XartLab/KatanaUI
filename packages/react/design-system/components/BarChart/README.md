# BarChart

逐日比大小、盈亏分布、两三组并排。纵轴总从 0 起；柱可以按正负或逐根的色调用发散色。一万根也只画几条路径。图例、提示窗、均值线、三种状态、变矮三档、联动、表格视图照图表契约。功能与键位改自 Arc 的 bar-chart（MIT）。

## Provide

`*` marks a required prop.

### BarChart

分组对象同 LineChart；序列多一个 tones："sign" 按数的正负着色，数组逐根给。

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
import { BarChart } from '@katana-ui/react/quant'

// 示例数据：写死的数，不是行情与回测。
const VIEW = {
  actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
  source: '演示数据 · 非行情',
}
const DAYS = ['周一', '周二', '周三', '周四', '周五']
const PNL = [1240, -380, 620, -1510, 2080, 0, 450, -260, 990, 1730, null, -720]

export function BarChartUsage() {
  return (
    <div
      className="gal-wide"
      style={{ width: '100%', maxWidth: 640, display: 'grid', gap: 24 }}
      data-gallery-bar="main"
    >
      <BarChart
        label="示例：本周与上周成交额，亿元"
        x={{ labels: DAYS }}
        series={[
          { key: 'now', label: '本周', values: [8420, 9130, 7680, 10240, 9560] },
          { key: 'last', label: '上周', values: [7900, 8210, 8840, 8020, 7450] },
        ]}
        plot={{ format: (value) => value.toLocaleString('en-US'), average: '均值' }}
        legend={{ labels: { group: '周' } }}
        view={{ ...VIEW, tableLabel: '成交额', tableXHead: '星期' }}
      />
      <BarChart
        label="示例：每日盈亏"
        x={{ labels: PNL.map((_, i) => `11-${String(i + 2).padStart(2, '0')}`) }}
        series={[{ key: 'pnl', label: '盈亏', values: PNL, tones: 'sign' }]}
        plot={{ format: (value) => value.toLocaleString('en-US', { signDisplay: 'exceptZero' }) }}
        view={{ ...VIEW, tableLabel: '每日盈亏', tableXHead: '日期' }}
      />
    </div>
  )
}
```

## States

- 静止：全部同色；给了 tones 用发散色（涨、跌、平）。
- 扫读：别的柱变淡，这一格保持原色，出提示窗。
- 0 与缺数都不画柱，提示窗里 0 写 0、缺数写「–」；非 0 的数至少画 1px。
- 加载、空、出错盖在绘图区上，外框不变。
- 变矮三档同 LineChart。

## Don't

- 不要用它画上千类没有次序的东西：排序后取前几名，其余进表。

## Composition

```
BarChart
  静态图例 · ChartActions
  绘图区（与 KpiChart 共用） · ChartLegend
  表格视图（切换）
  来源
```

## Keyboard

- `← → / ↓ ↑`：上一根 / 下一根
- `Shift + 方向键`：一次三根
- `PageDown / PageUp`：往前 / 往后走七根
- `Home / End`：第一根 / 最后一根
- `Esc`：清掉扫读点
