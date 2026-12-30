# HorizonChart

十几个品种的日内收益叠成窄带，一屏看完：每行把正负值折成几条叠起来的带，颜色越深值越大，正负用发散色（涨跌色只给右边的数）。所有行共用一个扫读位置，行序变了行滑到新位置，指针所在的那一行出 LCD 窗；右上有表格视图。功能参照 Arc 的 Horizon chart。

## Provide

`*` marks a required prop.

### HorizonChart

每行一个 svg（viewBox，竖向是像素），右边一列写值：没选中写最新值，选中后写那一格。各行点数应当相同，短的行末尾当没有值。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `loading / error / emptyText` | `ChartStatusProps` | — | 三种状态（图表契约），没有行时留 120px 的框。 |
| `tooltipMode` | `'nearest' \| 'shared' \| 'none'` | `'nearest'` | shared 一个窗列全部行；none 不出窗（右边一列已经是全部行的读数）。 |
| `gaps / linkGroup / times` | `GapMode / string \| null / number[]` | — | 缺数据画法、联动组与每格时刻。 |
| `rows` | `{ key, label, values, selected?, onSelect? }[]` | — | 每行一个品种：名字与从旧到新的值（带正负）。给了 onSelect 行名是按钮、点带也算，selected 给那一行描边。 |
| `label` | `string` | — | 整张图的读屏名（必填）。 |
| `formatValue` | `(value: number) => string` | — | 右边一列的值写成什么字，正负号由调用方定。 |
| `formatX` | `(index: number) => string \| HorizonAxis` | — | 读数行写第几个点是什么时间；不给没有读数行。给 HorizonAxis 时另有刻度 ticks、时段断点 breaks、最新一格 now（盘中后面还没到）、受控扫读 index 与 onIndexChange、读数行放哪 readout。 |
| `bands` | `number` | `3` | 几条带（待核对：Heer 等《Sizing the Horizon》比较过 2 到 4 带，没读到原文结论）。 |
| `scale` | `'shared' \| 'row'` | `'shared'` | shared：所有行同一把满刻度，行与行可比；row：每行各用自己的最大值，只看形状。 |
| `max` | `number` | — | 固定满刻度；不给按数据算。 |
| `rowHeight` | `number` | `24` | 一行高（px）。 |
| `actionLabels / tableLabel / tableXHead / source / onExport / onFullscreen` | `SeriesTableViewProps` | — | 三个图工具的名字、表格视图的读屏名与第一列（横轴位置）的列头（其余列头是各行的名字）、来源一行、导出与全屏的回调。 |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState, type CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@katana-ui/react'
import { HorizonChart, HorizonLegend, type HorizonRow } from '@katana-ui/react/quant'

const HZ_POINTS = 48

const hz = (f: (i: number) => number) => Array.from({ length: HZ_POINTS }, (_, i) => +f(i).toFixed(3))

export const HORIZON_DEMO_ROWS: readonly HorizonRow[] = [
  { key: 'AAA', label: 'AAA', values: hz((i) => 3 * Math.sin(i / 3.8)) },
  { key: 'BBB', label: 'BBB', values: hz((i) => 1.2 * Math.sin(i / 3.8 + 1)) },
  { key: 'CCC', label: 'CCC', values: hz((i) => (i < HZ_POINTS / 2 ? 0.9 : -0.9)) },
  { key: 'DDD', label: 'DDD', values: hz((i) => -2 * Math.cos(i / 5)) },
]

const pctText = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`

/** 图右上三件的文字（表格视图必须有，dataviz §4）。 */
const ACTIONS = { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

const SESSION_NAMES = [
  '示例算力',
  '示例机器人',
  '示例消费电子',
  '示例银行',
  '示例医药',
  '超长名字的示例板块用来看截断效果',
]
const SESSION_STYLE = { maxWidth: 720, '--k-hz-label-w': '84px' } as CSSProperties
const SESSION_NOW = 176
const SESSION_MAX = 40

/** 六个编出来的板块，一天 241 格，画到 13:56；其中一个中间缺一段。 */
const SESSION_ROWS: readonly HorizonRow[] = SESSION_NAMES.map((label, k) => ({
  key: label,
  label,
  values: Array.from({ length: 241 }, (_, i) =>
    i > SESSION_NOW || (k === 3 && i > 70 && i < 95)
      ? null
      : +((i / SESSION_NOW) * 34 * Math.sin(i / (34 + 6 * k) + k * 1.1) + 4 * Math.cos(i / 9 + k)).toFixed(2),
  ),
}))

const clock = (i: number) => {
  const wall = i <= 120 ? 570 + i : 660 + i
  return `${String(Math.floor(wall / 60)).padStart(2, '0')}:${String(wall % 60).padStart(2, '0')}`
}
const yi = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}亿`

/** A 股一天：午休断点、刻度、盘中没到的时段空着、点一行选中、换排序时行滑过去。 */
export function HorizonSessionUsage() {
  const [picked, setPicked] = useState<string | null>(null)
  const [peak, setPeak] = useState(false)
  const score = (row: HorizonRow) =>
    peak ? Math.max(...row.values.map((v) => Math.abs(v ?? 0))) : (row.values[SESSION_NOW] ?? 0)
  const rows = SESSION_ROWS.toSorted((a, b) => score(b) - score(a))
  return (
    <div className="gal-wide" data-gallery-horizon="session" style={SESSION_STYLE}>
      <ToggleGroup value={peak ? 'peak' : 'now'} onValueChange={(v) => setPeak(v === 'peak')} aria-label="行的排序">
        <ToggleGroupItem value="now">最新</ToggleGroupItem>
        <ToggleGroupItem value="peak">峰值</ToggleGroupItem>
      </ToggleGroup>
      <HorizonLegend max={SESSION_MAX} formatValue={yi} labels={{ negative: '流出', positive: '流入' }} />
      <HorizonChart
        rows={rows.map((row) => ({ ...row, selected: row.key === picked, onSelect: () => setPicked(row.key) }))}
        label="示例：六个板块一天的净流入"
        formatValue={yi}
        max={SESSION_MAX}
        tooltipMode="none"
        formatX={{
          format: clock,
          ticks: [
            { index: 0, label: '09:30' },
            { index: 120, label: '11:30/13:00' },
            { index: 240, label: '15:00' },
          ],
          breaks: [120],
          now: SESSION_NOW,
        }}
        actionLabels={ACTIONS}
        tableLabel="六个板块一天的净流入（表格视图）"
        tableXHead="时刻"
      />
    </div>
  )
}

export function HorizonChartUsage() {
  return (
    <>
      <div className="gal-wide" data-gallery-horizon="shared" style={{ maxWidth: 560 }}>
        <HorizonChart
          rows={HORIZON_DEMO_ROWS}
          label="示例：四个品种的日内收益（共用刻度）"
          formatValue={pctText}
          formatX={(i) => `第 ${i + 1} 点`}
          actionLabels={ACTIONS}
          tableLabel="四个品种的日内收益（表格视图）"
          tableXHead="时点"
        />
      </div>
      <div className="gal-wide" data-gallery-horizon="row" style={{ maxWidth: 560 }}>
        <HorizonChart
          rows={HORIZON_DEMO_ROWS}
          label="示例：四个品种的日内收益（各自刻度）"
          formatValue={pctText}
          scale="row"
          actionLabels={ACTIONS}
          tableLabel="四个品种的日内收益（各自刻度，表格视图）"
          tableXHead="序号"
        />
      </div>
    </>
  )
}

/** 演示用的六个品种的价格走势：闭式公式，一条 40 个点。 */
```

## States

- 图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧画空图。外框尺寸三种状态都不变。
- 图表契约（#288）：tooltipMode="shared" 在指针那一行出一个窗列全部行，nearest（默认，同以前）只给那一行；values 里的 null 让那一段带断开、右边一列写「—」；联动的一方不出窗，每行画线、右边一列就是那一刻的读数。行名中间截断（保留末 8 个字，含汉字的留 3 个）。不接图例与变矮三档（高度由行数定）。
- 默认：每行正值的带在基线上方叠起、负值的带同一基线叠起（发散色），右边写最新值。
- 扫读：每行同一根竖线，右边一列写那一格的值，读数行写时间；指针所在的那一行出 LCD 窗。
- 表格视图：一行一个横轴位置、一列一行序列。
- 共用刻度：小行只有浅带；各自刻度：每行都填满。
- 一行全是 0 或没数据：画成空行，值写「—」或 0。

## Don't

- 不要拿它读精确值：颜色深浅只是量级，精确值在右边一列与读数里。
- 不要在 scale 为 row 时比较不同行的高低：每行的满刻度不一样。
- 不要超过十来行：行高 24px，几十行用 SmallMultiples 或表。

## Composition

```
HorizonChart
  右上三件（表格视图 · 导出 · 全屏）
  div[role=group]
    每行：名字 · 窄带 svg（正、负各 bands 条 path）· 十字线 · LCD 窗（指针所在行）· 值
  读数行（aria-live）· 来源行
```

## Keyboard

- `← →`：选中前后一格；没选中时先落到最新一格
- `Shift + ← →`：一次三格
- `Home / End`：第一格 / 最后一格
- `Esc`：清掉选中
