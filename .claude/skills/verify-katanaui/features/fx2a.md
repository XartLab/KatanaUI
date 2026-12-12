# 拓展 fx 第二批 A（#387）：冲击波环、景深环、流体渐变、书页卡、锁定框

五件数学驱动的动效：ShockwaveRing 从点击处放出按能量守恒衰减的圆环；DepthRing 是可拖拽、滚轮、方向键转动并吸附的环形卡片；FluidGradient 是种子噪声域扭曲的流体渐变；BookCard 像书一样翻开露出内页；TargetLock 用离散帧锁定任意元素。

## Sub-features

- `shock-fire` 冲击波：点「放一道」或点框内，第一块 `[data-slot="shockwave-ring"]` 出现 `data-active` 与 `circle`，约 1 秒内消失；减少动态效果那块点了也没有 `circle`。
- `ring-snap` 景深环：聚焦第一个 `region`（「八张样卡」）按 → 两次，`data-front` 从 0 到 2，正前方那张 `data-active`；拖动半张以上松手，`data-front` 是整数且只有一张不 inert。
- `fluid-still` 流体渐变：画布像素 = ceil(CSS 尺寸 / 6)；still 与减少动态效果两块隔 600ms 像素不变；开「实时」后第一块变。
- `book-open` 书页卡：「只按开」那本点封面后 `aria-expanded` 变 true、内页不再 inert；再点回 false。
- `lock-steps` 锁定框：悬停「悬停我」后 `data-phase` 依次 bracket → beam → locked，locked 时出现 LOCKED 标签；离开后 svg 消失。

## How to get to it (user POV)

- 文档站「动效」下的 `#/shockwave-ring`、`#/depth-ring`、`#/fluid-gradient`、`#/book-card`、`#/target-lock`（合并接线后才有）。
- 每页顶上是「实时 / 暂停」开关；冲击波页有「放一道」，锁定框页有「重播」，流体页有「换种子」。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **冲击波。** 点「放一道」→ 第一块 `[data-slot="shockwave-ring"]` 有 `data-active` 与至少一个 `circle`；`expect` 带超时等到 `data-active` 消失。第五块（减少动态效果）点了始终没有 `circle`。
- **景深环吸附。** `getByRole('region', { name: '八张样卡' })` 聚焦，按 ArrowRight 两次 → `data-front="2"`；`aria-label="3 / 8"` 的卡带 `data-active`；`.k-depth-ring-content:not([inert])` 恰好 1 个。
- **书页卡。** `getByRole('button', { name: '翻开 Sketchbook' })` 点一下 → `aria-expanded="true"`；同一张卡的 `.k-book-card-page` 没有 `inert`。
- **锁定框。** 悬停「悬停我」按钮 → 外层 `[data-slot="target-lock"]` 的 `data-phase` 先是 `bracket`，约 1.2 秒内到 `locked`、出现 LOCKED；移开 → 没有 `svg`。
- **证据。** 每步截图；锁定框隔 83ms 连截几张，看括号是一格一格跳的。

## Gotchas

- 自动化浏览器默认「暂停」：自动播的那几块不动，要看自动播先点「实时」；按钮与悬停不受影响。
- 书页卡悬停翻开只在有精细指针时生效；无头浏览器用点按验。
- 锁定框是 12 帧/秒的离散帧，读 `data-phase` 用带超时的 `expect`，不写固定睡眠。
