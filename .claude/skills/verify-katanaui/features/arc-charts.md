# LineChart、BarChart、DonutChart 通用图

折线、柱状、环形三件（KatanaUI#543）。折线与柱状的绘图区跟 KpiChart 是同一份。

## Sub-features

- `scrub` 指针或方向键走点，提示窗列每条序列的数；PageUp / PageDown 走一页，Esc 清掉。
- `legend` 点一项隐去、Alt 加点只看一项、至少留一项，其余不换色。
- `gap` 折线缺数断开；柱的 0 与缺数都不画，提示窗里分得开。
- `tones` 每日盈亏按正负着色，盈亏分布逐根给色。
- `donut` 小份折进「其他」；悬停或键盘走到一份，中心换读数；点环选中，隐去一份环重新分。
- `table` 右上的表格视图；环形图的表把「其他」里的每一份都列出来。

## How to get to it (user POV)

文档站左侧「量化」组，地址 `#/line-chart`、`#/bar-chart`、`#/donut-chart`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走），行为断言在 `packages/react/browser/arc-charts-behavior.browser.test.tsx`。

- **折线键位。** 聚焦 `[data-gallery-line="main"] [data-slot="xy-main"]`，按 ← 落在最后一点（`aria-valuenow` 23），PageDown 到 19，Esc 后提示窗消失。
- **断线。** 「停牌过的标的」那条 `[data-slot="xy-line"]` 的 `d` 里有 2 个 `M`。
- **隐去一组柱。** 点图例「本周」，橙柱消失、均值线改按上周算，「上周」仍是蓝色；再点「上周」不起作用。
- **环。** 聚焦 `[data-slot="donut-ring"]` 按 →，中心写「银行 312,000 32.1%」；回车后那一段滑出，Esc 收回。
- **隐去一份。** 点图例「银行」，环重新分，移开指针后中心合计 660,900。

## Gotchas

- 指针停在图例上时，中心写的是那一份，不是合计。
- 均值线取第一组看得见的柱：隐去本周后，均值是上周的。
