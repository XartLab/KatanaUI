# MarginalPlot

一张二维格（热力格或等高线）加两条一维投影：顶部是沿 y 聚合的每一列，左侧是沿 x 聚合的每一行，十字准线在三块里联动。像二维谱图页：主图是二维数据，边上各挂一条沿轴聚合的曲线。聚合方式 sum / mean / max；格子与等高线一键切换，准线位置不丢。格多于主图像素时按 bin 聚合，格子画在画布上、等高线每条等级一条 path，不为每格一个节点。版式取自二维谱图页与 NSH UI 的图纸语法（只学语法），实现原创。

## Provide

`*` marks a required prop.

### MarginalPlot

8 个属性；外观只由 view、reduce、size 三个枚举控制，零值即默认（raster、sum、default）。文字与格式化都在 labels 里，包里不带语言。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `data` * | `MarginalData` | — | Row-major grid z[row][col] with optional axis ticks; NaN marks a missing cell. |
| `view` | `MarginalView` | `'raster'` | Initial view: raster cells or contour lines; the toggle switches it in place. |
| `reduce` | `MarginalReduce` | `'sum'` | How the projections aggregate along each axis. |
| `size` | `MarginalSize` | `'default'` | Plot height and strip thickness. |
| `levels` | `number \| readonly number[]` | — | Contour levels: a count spread evenly, or explicit values. |
| `labels` * | `MarginalPlotLabels` | — | All text and number formatting. |
| `status` | `ChartStatusProps` | — | Loading, empty and error states of the chart contract. |
| `className` | `string` | — | Extra class name on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { MarginalPlot, type MarginalPlotLabels } from '@katana-ui/react'
import { DEMO } from '../marginal-plot-data.ts'

export const MARGINAL_LABELS: MarginalPlotLabels = {
  plot: '二维格，方向键移动准线',
  x: 'x',
  y: 'y',
  value: '值',
  xProjection: '沿 y 求和',
  yProjection: '沿 x 求和',
  view: '视图',
  raster: '格子',
  contour: '等高线',
  missing: '缺值',
  formatX: (v) => v.toFixed(2),
  formatY: (v) => v.toFixed(2),
  formatValue: (v) => v.toFixed(2),
}

export function MarginalPlotUsage() {
  return (
    <div style={{ width: 480 }}>
      <MarginalPlot data={DEMO} labels={MARGINAL_LABELS} />
    </div>
  )
}
```

## States

- 默认：格子视图，格色从 --k-heat-1（最小）到 --k-heat-5（最大）连续插值；两条投影是 heat-2 的条。
- 准线：悬停或键盘走到一格，主图里画两条点线（2px 实 2px 空，--k-chart-crosshair-borderColor），同一条竖线贯穿顶部投影、横线贯穿左侧投影；选中的那一列、那一行在投影上换成 heat-5，旁边写它的值。
- 钉住（Enter / 空格 / 点击）：指针离开也不清，格框变实；Esc 取消钉住，再按一次 Esc 清掉准线。
- 等高线：默认 8 条等级，均匀落在最小与最大之间（第 k 条在 (k + 0.5) / 8 处）；描边 heat-2 到 heat-5 按等级高低取。
- 缺值（NaN、±Infinity）：格子画斜线；投影只聚合有效格，整列（行）都缺的那一根不画；等高线里缺值按最小值算，不画出假峰。
- 全相同、单行或单列：画不出等高线，等高线视图退回格子（data-flat）。
- 加载、空、出错：走图表契约的 ChartState，盖在主图的位置上，外框尺寸不变。

## Don't

- 不要拿它画两个不相关的量：投影是同一张格沿轴的聚合，换了量就不是边缘分布。
- 不要在投影上另配一套比例尺读数：投影的值写在准线旁与读数行里。
- 不要指望 mean 投影等于格子的均值再求均值：按有效格数加权，缺值多的行权重小。

## Composition

```
MarginalPlot
  头（读数行 CrosshairReadout · 视图开关 ToggleGroup）
  外框（角上纵轴名 · 顶部投影 svg · 左侧投影 svg · 纵轴刻度 · 主图 role=application（画布 · 等高线 svg · 准线 svg · ChartState）· 横轴刻度）
  横轴名 · 读屏播报（aria-live）
```

## Keyboard

- `Tab`：进图；还没有准线时落在值最大的格
- `方向键`：移一格（到头不绕回）
- `Shift + 方向键`：大步：该轴格数的十分之一，至少 3 格
- `Home / End`：到这一行的头 / 尾
- `Enter / 空格`：钉住或松开准线
- `Esc`：先取消钉住，再按清掉准线
