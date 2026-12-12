# 数学质感 fx（#384）：等高线场、图表地面、段码计数、几何标题、斜切转场

五件程序化动效：ContourField 与 ChartGround 是画布背景（固定种子 / 固定几何，缓慢漂移，暂停与减少动态效果时静止）；SegmentCounter 变值只切换亮灭不同的段；GeometricTitle 逐笔或逐字硬切进场；SlashWipe 用 45° 斜带盖满再换内容。

## Sub-features

- `segment-diff` 段码变值：8→9 只有 e 一段从亮变暗；sequential 只给差异段排步（`data-step`），减少动态效果时不排步。
- `title-reveal` 几何标题：`role=img`、读屏名是原文；「重播」后每个笔画带 `k-cut-in`，播完全部不透明；减少动态效果那行没有 `k-cut-in`。
- `slash-wipe` 斜切转场：点「下一章」后 `data-transitioning` 先是 `in`、有斜带多边形，再换成新章、属性消失；减少动态效果那块直接换、没有多边形。
- `canvas-still` 两块画布背景：画布像素等于 CSS 尺寸 × DPR（封顶 2）；paused 与减少动态效果的画布不随时间变。

## How to get to it (user POV)

- 文档站左侧目录「动效」下的 `#/segment-counter`、`#/geometric-title`、`#/slash-wipe`、`#/contour-field`、`#/chart-ground`。
- 段码页顶上三个按钮「加 7」「8 ↔ 9（只切一段）」「换代号」，下面依次是 cut、sequential（百叶）、十四段、减少动态效果、最坏情况几行。
- 几何标题页有「重播」；斜切转场页有「下一章」，三块依次是 6 条、12 条反向、减少动态效果。
- 两个背景页顶上是「实时 / 暂停」开关，四块依次是默认、变体、paused、减少动态效果。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **段码只切差异段。** 点「8 ↔ 9」两次（先到 8 再到 9）。第一个计数器的 `path.k-seg` 里只有 `data-segment="e"` 的 `data-lit` 消失；第二个（sequential）里只有 e 带 `data-step`；第四个（减少动态效果）没有 `data-step`。
- **几何标题。** `getByRole('img', { name: 'NEW REGION' })` 可见；点「重播」，里面 `.k-cut-in` 有 12 个（NEW REGION 的笔画数），等 12 × 30ms 以后所有 path 的计算 opacity 是 1；`ARCHIVE 2026` 那行没有 `.k-cut-in`。
- **斜切转场。** 点「下一章」：第一块 `[data-slot="slash-wipe"]` 的 `data-transitioning` 变 `in`、里面有 `polygon`；约 1 秒内出现 CHAPTER 02、属性消失。第三块立刻是 CHAPTER 02、没有 `polygon`。
- **画布静止。** 每块 `canvas` 的 `width` = `clientWidth × min(DPR, 2)`；第 3、4 块的像素哈希隔 600ms 不变。
- **证据。** `$KUI drive math-fx`。

## Gotchas

- 文档站在自动化浏览器里默认「暂停」实时：背景的前两块也不动，要看漂移先点「实时」。
- 七段的段序是 a、g、d、f、b、e、c（与原版 segments.cjs 一致），按下标比对时 e 是第 6 个；按 `data-segment` 比，不按下标。
- 斜切转场时长读 `--dur-gentle`（约 0.5 秒 × 两段），等结果用带超时的 `expect`，不写固定睡眠。
