# 审核时间轴（文档站）

文档站页头「审核时间轴」开关（或地址加 `?devtools=1`）打开后，页底出 GSDevTools 的时间条，右下出读数与逐帧按钮。拖动、暂停、选倍率驱动的是统一时钟：经动效驱动层的 anime、GSAP、motion、dotLottie 一起停走；往回拖时演示区整块重建再前进到目标时刻。

## Sub-features

- toggle：页头开关与 `?devtools=1` 互相同步，关掉后时间条消失、地址去掉参数。
- seek：点 / 拖时间条，演示区停在那一刻；「动效驱动层」演示里 anime、GSAP、motion 三个点同一列。
- rewind：往回拖，右下读数先显示「重建中…」，再停在目标时刻，画面与往前拖到同一时刻一样。
- step：「上一帧 / 下一帧」暂停并挪 16ms。
- rate：倍率选 0.5×，读数的走速是真实时间的一半。
- note：没接驱动层的页，右下写「此件未接驱动层」。

## How to get to it (user POV)

- 页头右侧「审核时间轴」按钮（任意页）。
- 地址 `?devtools=1#/duration`、`#/ransom-note`、`#/scroll-reveal-paragraph`。

## Driving it with kui.mjs

前置：还没有 kui 流程；用 Playwright 直接驱动（#413 的走查脚本思路：开 `#/duration` → 点开关 → 点时间条 5% → 点「下一帧」→ 读 `[data-testid="review-readout"]` 与三个 `[data-track-dot]` 的 transform）。

- 点「审核时间轴」→ `getByRole('button', { name: '审核时间轴' })` → 地址带 `devtools=1`，页底出 `.gs-dev-tools`。
- 点时间条 5% 再点「下一帧」→ 读数约 `t = 166ms`，三个点的 x 相差不到 1px。
- 点「上一帧」→ 读数回到上一帧的时刻，三个点回到对应位置（演示区重建过）。
- 证据：截图与读数；数值验收在 `browser/motion-review.browser.test.tsx`。

## Gotchas

- 点时间条后 GSDevTools 会按原来的播放状态继续播；要停住先点「下一帧」或暂停键。
- 倍率与入出点存在 sessionStorage（GSDevTools 的 persist），同一标签页里换页会保留。
- 打开时整页时钟都在 manual，别的动效（含页外的 motion 动画）也跟着停。
