# MarginalPlot 边缘投影图

一张二维格（格子或等高线）加顶部、左侧两条一维投影，十字准线三块联动。KatanaUI#460 M2。

## Sub-features

- `crosshair` 悬停或键盘走到一格：主图两条点线，同一条竖线穿过顶部投影、横线穿过左侧投影；三块的线在同一像素。
- `highlight` 选中的那一列、那一行在两条投影上换亮色，旁边写投影值。
- `readout` 头上一行写「x … · y …」、格值、两条投影值；读屏经 aria-live 播一整句。
- `pin` Enter / 空格 / 点击钉住，指针离开不清；Esc 先取消钉住，再按清掉。
- `view` 视图开关「格子 / 等高线」：切换时准线不动；全相同的数据切到等高线仍画格子（`data-flat`）。
- `reduce` sum / mean / max 三页演示的投影名不同（沿 y 求和 / 取均值 / 取最大）。
- `worst` 页底「最坏情况」：缺值斜线、全零、全相同、单行、单列、1 × 1000、负值、超长轴名（省略号 + title）、出错盖层。

## How to get to it (user POV)

文档站左侧目录「读数与状态 → MarginalPlot 边缘投影图」，地址 `#/marginal-plot`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走）。第一张图 `[data-gallery="marginal-plot"] [data-slot="marginal-plot"]`，主图 `[data-slot="marginal-plot-plot"]`。

- **键盘。** Tab 到主图：准线落在值最大的格（左边那个对称峰），读数行「值」约 9.07 左右；→ 两下、↓ 一下，读数里 x、y 变。
- **三块一致。** 量 `[data-slot="marginal-plot-crosshair-x"]` 与 `[data-slot="marginal-plot-top-crosshair"]` 的包围盒中心 x，相等；`crosshair-y` 与 `side-crosshair` 的中心 y 相等。
- **钉住。** Enter 后 `data-pinned` 出现；把指针移出图，准线不消失；Esc 后 `data-pinned` 没了。
- **切视图。** 点「等高线」：根上 `data-view="contour"`，主图里出现等高线，准线与读数不变。
- **不钉住也不丢。** 键盘选格后不按 Enter，Shift+Tab 到视图开关、→ 再空格切到等高线（或直接点）：准线与读数还在、位置不变；Tab 回主图不跳回峰值；Tab 出组件准线才消失。
- **证据。** 每步截图；几何与耗时由 `browser/marginal-plot-geometry.browser.test.tsx` 量，像素由 `browser/marginal-plot.browser.test.tsx` 守着。

## Gotchas

- 行 0 画在最上面（矩阵 / 图像的次序）；要 y 往上变大，调用方把行反过来传。
- 格多于主图像素时按 bin 聚合，读数里的 x、y 是 bin 所含刻度的均值。
