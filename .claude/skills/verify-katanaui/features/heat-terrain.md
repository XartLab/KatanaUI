# HeatTerrain 热力地形

行 × 列的一份计数，平面热力图与立体柱子两种看法，同一个镜头。KatanaUI#554。

## Sub-features

- `switch` 「平面 / 立体」切换：柱子压平、镜头转正，或反过来；切回来跟原来一样。
- `orbit` 立体里拖动转视角；不触发选中；右上角出「复位」。
- `fly` 点一根柱子：描边、镜头推近，页上「选中」写行与列。
- `reset` 点「复位」或按 Esc：放开选中，镜头回默认。
- `hover` 悬停：同行同列留着、其余压暗，浮窗写「行 · 列」与值。
- `data` 换数据：柱子从旧高度走到新高度。
- `keyboard` 方向键走格，Enter 选中，Shift 加方向键转视角，+ / − 缩放。

## How to get to it (user POV)

文档站左侧目录「量化 → HeatTerrain 热力地形」，地址 `#/heat-terrain`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走）；`e2e/ui-gallery-charts.spec.ts` 的「HeatTerrain」走了切换、点选、拖动、复位、键盘。
画布 `[data-slot="heat-terrain-canvas"]`，读数 `[data-slot="heat-terrain-readout"]`，复位 `[data-slot="heat-terrain-reset"]`。

- **切换。** 点「平面」：十列十二行铺满，「固态电池」一行 12-11 写「—」。
- **点选。** 点中间一根柱子：「选中」不再是「无」，镜头推近，柱顶在框里。
- **换数据。** 点「前两周」：柱子逐渐变高变矮，不闪空。

## Gotchas

- 画布里的字和柱子读屏读不到，旁边有一张 sr-only 表格。
- 镜头动过以后同一个屏幕位置不一定是同一根柱子。
