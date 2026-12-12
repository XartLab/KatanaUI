# SmallMultiples

自选、组合里多个品种并排各一张小折线，同一个十字线：指针在任一张上移动，所有张的竖线与读数一起走；每张标题写名字与那一格的值。功能参照 Arc 的 Small multiples。

## Provide

`*` marks a required prop.

### SmallMultiples

一行放几张由容器宽与 minWidth 定。各张点数应当相同，短的张在超出的格上不画竖线。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `loading / error / emptyText / emptyDescription` | `ChartStatusProps` | — | 三种状态（图表契约，#291）；不给 emptyText 时没数据照旧。 |
| `linkGroup / times` | `string \| null / number[]` | — | 联动组与每点的毫秒时刻；不给时阵列里各张照旧共用一个十字线。 |
| `gaps` | `'break' \| 'connect' \| { maxGap }` | `'break'` | values 里 null 的画法。 |
| `items[].thresholds` | `ChartThresholdSpec[]` | — | 这一张的阈值。 |
| `items` | `{ key, label, values }[]` | — | 每张一个品种：名字与从旧到新的值。 |
| `label` | `string` | — | 整个阵列的读屏名（必填）。 |
| `formatValue` | `(value: number) => string` | — | 标题右边的值写成什么字：没选中写最新值，选中后写那一格。 |
| `formatX` | `(index: number) => string` | — | 读数行写第几个点是什么时间；不给没有读数行。 |
| `yScale` | `'each' \| 'shared'` | `'each'` | each：每张用自己的上下范围（看形状）；shared：所有张同一把（可比）。 |
| `minWidth` | `number` | `160` | 每张的最小宽（px）。 |
| `height` | `number` | `56` | 折线区高（px）。 |
| `onSelect` | `(key: string) => void` | — | 给了标题就是按钮（可聚焦），点了拿到这一张的 key。 |
| `actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen` | `Partial<SeriesTableViewProps>` | — | 给齐前三个才有右上三件与表格视图（一行一个横轴位置、一列一张）；单独用时要给，嵌在自带工具条的积木里（SentimentCycle）可以不给。 |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SmallMultiples, type SmallMultiple } from '@katana-ui/react/blocks'

const SM_POINTS = 40

const sm = (f: (i: number) => number) => Array.from({ length: SM_POINTS }, (_, i) => +f(i).toFixed(3))

export const SMALL_MULTIPLES_DEMO: readonly SmallMultiple[] = [
  { key: 'AAA', label: 'AAA', values: sm((i) => 100 + i * 0.5) },
  { key: 'BBB', label: 'BBB', values: sm((i) => 100 - i * 0.3) },
  { key: 'CCC', label: 'CCC', values: sm((i) => 100 + 5 * Math.sin((i * Math.PI) / (SM_POINTS - 1))) },
  { key: 'DDD', label: 'DDD', values: sm((i) => 50 + 20 * Math.cos(i / 6)) },
  { key: 'EEE', label: 'EEE', values: sm((i) => 80 + 8 * Math.sin(i / 3) + i * 0.2) },
  { key: 'FFF', label: 'FFF', values: sm((i) => 120 - 15 * Math.sin(i / 8)) },
]

/** 图右上三件的文字：单独用时要给（表格视图是无障碍兜底，dataviz §4）。 */
const ACTIONS = { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

export function SmallMultiplesUsage() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <>
      <div className="gal-wide" data-gallery-multiples="each" style={{ maxWidth: 640 }}>
        <SmallMultiples
          items={SMALL_MULTIPLES_DEMO}
          label="示例：六个品种的走势（各自范围）"
          formatValue={(v) => v.toFixed(2)}
          formatX={(i) => `第 ${i + 1} 点`}
          onSelect={setPicked}
          actionLabels={ACTIONS}
          tableLabel="六个品种的走势（表格视图）"
          tableXHead="时点"
        />
      </div>
      <p className="gal-note" data-gallery-multiples-picked>
        {picked === null ? '还没点标题' : `点了 ${picked}`}
      </p>
      <div className="gal-wide" data-gallery-multiples="shared" style={{ maxWidth: 640 }}>
        <SmallMultiples
          items={SMALL_MULTIPLES_DEMO}
          label="示例：六个品种的走势（共用范围）"
          formatValue={(v) => v.toFixed(2)}
          yScale="shared"
          actionLabels={ACTIONS}
          tableLabel="六个品种的走势（共用范围，表格视图）"
          tableXHead="序号"
        />
      </div>
    </>
  )
}

/** 演示用的 24 个月的盈亏：2025-01 到 2026-12，一月一个点，闭式公式生成（已实现、手续费、资金费、净盈亏）。 */
```

## States

- 图表契约（#291）：同步十字线改走 use-chart-crosshair，阵列里各张仍共用一个选中格；指针下那一张出浮窗，别的张画线、标题行换成那一刻的数（以前每张都出浮窗，窄格里互相压住），键盘扫读时浮窗在第一张。
- linkGroup 加 times：跟同组的别的图联动，别的图在走时每张画线、标题行写那一刻的数，不出浮窗。values 可含 null（按 gaps 画，孤点画成 4px 圆点）；全是同一个数的平线放在中间。items[].thresholds 每张自己的阈值。三种状态盖在整个阵列上（一张小图高加标题行的框）。
- 名字中间截断（末尾留 4 个字，全名在 title）：同一阵列里的名字常只在末尾不同。小图矮于 48px 不出浮窗（浮窗比图还高），标题行的数与读数行就是读数。每张一条线，不设图例与提示框模式；小图定高，不设 fill，不挂标注轨道。
- 默认：每张画一条线（series-1，不按涨跌着色），标题的值按头尾比上涨跌色，标题写最新值。
- 扫读：所有张同一格画竖线与点，标题的值换成那一格。
- 某张没数据：线不画，值写「—」。

## Don't

- 不要在 each 时比较不同张的高低：每张的上下范围不一样，要比用 shared。
- 不要放几十张：每张都是一个 svg，量大用 HorizonChart 或表格里的迷你图。
- 不要在包里写品种名或单位：名字与值的写法都由调用方传。

## Composition

```
SmallMultiples
  右上三件（给了 actionLabels 才有）
  div[role=group]（网格；表格视图时换成表）
    每张：标题（名字 · 值；可点时是 button）· 折线区（svg 折线 · 竖线与点）
  读数行（aria-live）
```

## Keyboard

- `← →`：选中前后一格；没选中时先落到最新一格
- `Shift + ← →`：一次三格
- `Home / End`：第一格 / 最后一格
- `Esc`：清掉选中
- `Tab / Enter`：可点时到标题、触发 onSelect
