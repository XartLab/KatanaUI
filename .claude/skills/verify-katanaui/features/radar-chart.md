# RadarChart 雷达图

N 根轴的雷达：刻度环、读数多边形、可叠一条虚线对照多边形，中心插槽放总分之类。每根轴名下直接写读数；悬停或方向键聚焦一根轴，轴线与顶点加亮、读数行写整句。缺数的轴虚线、写「—」，多边形断开不填色。容器窄于 240px 或轴少于 3 根，改画条形读数。

## Sub-features

- `radar-read` 读数：六个轴名下各写一个数，跟 `axes` 的值一致；缺数写「—」。
- `radar-hover` 悬停 / 聚焦：悬停一根轴的扇形（或 Tab 进图后按 →），这根轴 `data-active="true"`，读数行 `[data-slot=radar-readout]` 写整句。
- `radar-compare` 对照：给了 `compare` 有一条 `.k-radar-compare` 虚线多边形，图例两项（今日、昨日）。
- `radar-gap` 缺数：有 null 时没有 `.k-radar-area`，只有 `.k-radar-line` 折线，缺的那根轴线 `data-missing="true"`。
- `radar-narrow` 窄格：容器 < 240px 时 svg `display: none`、`[data-slot=radar-bars]` 可见；轴少于 3 根时根上 `data-form="bars"`，根本没有 svg。

## How to get to it (user POV)

- 文档站左侧目录「量化 → RadarChart 雷达图」，地址 `#/radar-chart`。
- 常规在 `[data-gallery-radar="main"]`，最坏情况在 `[data-gallery-radar="worst"]`（缺一维、全 0、全 100、超长中文轴名），窄格在 `[data-gallery-radar="narrow"]`（滑块调容器宽 160–440）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `$KUI drive radar-chart` 流程，先用 Playwright 直接走：

- **读数。** `main` 里六个 `.k-radar-label-value` 依次是 `58 71 46 83 39 64`。
- **悬停。** 鼠标移到 `main` 的 `g.k-radar-axis[data-key=speculation]`。它 `data-active="true"`，读数行写「投机 83（昨日 61）」。
- **键盘。** 聚焦 `g.k-radar-axis[tabindex="0"]`（第一根，指数），按 →：焦点到「赚钱」，读数行跟着变；按 End 到「主线」，再按 → 绕回「指数」。
- **缺数。** `worst` 的第一张图没有 `.k-radar-area`，有 `.k-radar-line`；`line.k-radar-spoke[data-missing=true]` 一根。
- **窄格。** `narrow` 默认宽 200：`.k-radar-svg` 计算样式 `display: none`，`.k-radar-bars li` 六行；滑块拉到 300：svg 可见、条形消失。

## Gotchas

- 窄格靠容器查询（`container-type: inline-size` 在 `.k-radar` 上），量的是件自己的宽，不是视口宽。
- 中心插槽是 HTML 叠在 svg 上，悬停它会穿透（`pointer-events: none`）到下面那根轴的扇形。
