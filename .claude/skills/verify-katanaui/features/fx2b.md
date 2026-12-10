# 拓展 fx 第二批 B（#387）：消息气泡、拟物按压、卡片离场、滚动卡片、点阵出图、图标动效卡

六件泛用动效，数在 `packages/react/src/lib/`（bubble-shape、tactile-light、card-exit-model、scroll-card-maps、dot-reveal-model、stroke-draw），单测 `fx2b-math.test.ts`，浏览器几何 `browser/fx2b.browser.test.tsx`。

## Sub-features

- `bubble-origin` 气泡从尾尖弹出：`[data-slot="message-bubble"]` 的计算 `transform-origin` = (−7px, 高) 或 (宽 + 7px, 高)，与 clip-path 轮廓的尖点重合。
- `tactile-press` 按下位移：Enter / 空格 / 指针按下时壳子挂 `data-pressed`，里面按钮的 top 移动 = 静止高度 − 按下高度（光从正上时 4px）。
- `card-exit` 离场补位：点 × 后那张挂 `data-exiting` → `data-collapsing`，摘掉后列表高度 = 原高 − 卡高 − gap。
- `scroll-cards` 滚动映射：滚动框内卡的 transform 随 scrollTop 变；减少动态效果那块 `data-static`，没有变换。
- `dot-reveal` 出图：点「完成」后约 1.8 秒（--dur-enter × 1.5）根节点挂 `data-revealed`，原图不透明度到 1。
- `icon-draw` 描边绘入：图标里每条几何的 stroke-dasharray = getTotalLength()，绘完 dashoffset 0；点卡片 aria-pressed 翻转。

## How to get to it (user POV)

- 接线后文档站「动效」下的 `#/message-bubble`、`#/tactile-press`、`#/card-exit`、`#/scroll-cards`、`#/dot-reveal`、`#/icon-motion-card`。
- 有「实时 / 暂停」开关的页（气泡、离场、出图），开实时会自己循环；自动化浏览器默认暂停，用「重播」「复原」「完成」按钮手动播。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **气泡。** 读第一组每个气泡的 `getComputedStyle(el).transformOrigin`，start 侧是 `-7px <高>px`。
- **按压。** 聚焦第一个「按我」按 Enter 不松：外壳 `data-pressed` 出现，按钮下移；松开消失。
- **离场。** 在「缩小淡出」列点第二张的 ×，等 `.k-card-exit` 子元素数从 4 变 3，量列表高度差。
- **出图。** 点「完成」，等第一块 `[data-slot="dot-reveal"][data-revealed]`。
- **描边。** 悬停「生成」卡，0.6 秒后图标里 path 的 dashoffset 为 0。

## Gotchas

- 组件截图在减少动态效果下截；ScrollCards 的 still 帧要先切回 full（测试里切了），否则是普通竖排。
- DotReveal 的 src 必须同源或 data:，跨域图读不了像素，会跳过逐点直接出图。
