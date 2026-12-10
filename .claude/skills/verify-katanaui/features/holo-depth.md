# HoloDepth 全息盘口深度

一串 L2 快照排成 2.5D 的全息线框盘口书，投在投影台上（展示件：首页、大屏、营销页）。指针在台面上移动时相机小幅绕物体转、三层 HUD 卡按深度反向平移，移开回正中；数据进来就重画；减少动态效果时视差与装饰循环都停；画不出来时台面照画、正中一行空态说明（#371）。

## Sub-features

- `holo-render` 青色与琥珀两个活例子画出来：标题、SIM 说明、四张 HUD 卡（远：FEED；中：BOOK、DEPTH；近：TAPE）、LAST 引线。
- `holo-parallax` 指针移到台面右下：每张 HUD 卡往左上平移，位移按深度 0.35 / 0.7 / 1 递增，最近一层最多 18px；件自己的位置与尺寸不变。
- `holo-return` 指针移出台面：HUD 卡回到原位（settle 弹簧，约 0.8 秒）。
- `holo-live` 实时开着（或 `window.__liveStep()`）：每步追加一刻、丢掉最旧的，LAST 与 BOOK 读数跟着变。
- `holo-empty` 最坏情况一排三个空态（空、只有 1 个有效时刻、0 档）：显示 `role=status` 的说明，没有 HUD 卡。
- `holo-reduce` 根上 `data-motion="reduce"`：指针移动时 HUD 卡不动。

## How to get to it (user POV)

- 文档站左侧目录「动效 → HoloDepth 全息盘口深度」，地址 `#/holo-depth`。
- 页上从上到下：青色、琥珀、最坏情况（大的一个加下面一排三个空态）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。第一个例子是 `section.locator('[data-slot="holo-depth"]').first()`，卡是它里面的 `[data-slot="holo-depth-hud"]`（`data-depth` 写着 far / mid / near）。

- **默认。** 打开页。第一个例子有 4 张 HUD 卡，读屏名（section 的 aria-label）是 `HOLO · DEPTH`，BOOK 卡标题是 `BOOK · 600519.XSHG`。
- **视差。** 鼠标移到第一个例子的 (95%, 95%)，等 1.5 秒。每张卡相对件左上角的 x、y 都变小；|Δx| 远 < 中 < 近，近层 ≤ 18px；件自己的宽高不变。
- **收回。** 鼠标移到页面左上角 (0, 0)，等 1.8 秒。每张卡回到原位（差 < 0.5px）。
- **数据走一步。** `window.__liveStep()`：快照数仍是 46，LAST 的数换了（种子固定，第一步后是确定值）。
- **空态。** 最坏情况那排三个件各有一个 `[data-slot="holo-depth-empty"]`，文字是「没有可画的快照：至少要 2 个有效时刻、1 档。」，里面没有 HUD 卡。
- **证据。** `$KUI drive holo-depth`：每步截图与读数。

## Gotchas

- 自动化浏览器里实时默认暂停（`navigator.webdriver`），要看数据动用 `window.__liveStep()` 或 `?live=1`。
- 鼠标移入时页面可能滚动：位移要相对件左上角量，不要用绝对的 `boundingBox`。
- 触屏（`pointerType === 'touch'`）不跟；Playwright 的鼠标是 mouse，跟。
- 卡的外层只吃视差的 translate，斜切在内层：量外层 `[data-slot="holo-depth-hud"]`，不要量 `.k-holo-card`（skew 会让外接框变大）。
