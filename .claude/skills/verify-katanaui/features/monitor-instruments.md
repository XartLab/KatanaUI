# 显示器图形件（#488）：刻度尺、十字场、标签、通道迹线、畸变等高线、同步条、扇区盘、蜂窝、字卡

1990 年代机甲动画监视器画面的九件，外加 SegmentCounter 的 lcd / emissive 预设。九件共用 `play`（loop / enter / still），动画经动效驱动层的 anime.js 跟全局时钟、阶梯缓动硬切（83 / 125 / 42ms）；减少动态效果与 still 直接是终态。每页顶上有「重播」。

## Sub-features

- `ruler-ticks` 刻度尺：刻度等距；数字按值落在整十上（5 到 105 的尺写 +10 … +100）。
- `cross-field` 十字场：double 每行三个双线十字、奇数行错半格、编号 α±00 在中线上；grid 隔列一条高线、底下粗尺带数字。拉宽拉窄十字跟着重排。
- `label-blink` 标签：alert 的 blink 在 `data-blink` on / off 之间切；减少动态效果时一直是 on。
- `frame-steps` 入场：点「重播」后十字一个个出、标签框先两条边再合上、计数逐位停、扇区一块块伸出、字卡先话数再一行行标题；`?motion=reduce` 下第一帧就是终态。按帧步进到序列末尾等于 still（`browser/instrument-play.browser.test.tsx`）。
- `title-card` 字卡：标题行计算出的 transform 是 scaleX(0.62)（wide 是 1.45）；标题超过两行时卡往下长，英文行仍在底边。

## How to get to it (user POV)

- 文档站左侧目录「动效」下的 `#/tick-ruler`、`#/crosshair-field`、`#/monitor-label`、`#/channel-traces`、`#/distortion-contours`、`#/sync-bars`、`#/sector-dial`、`#/hex-fill`、`#/title-card`；段码预设在 `#/segment-counter` 的「EVA 读数预设」一行。
- 每页最后一行是最坏情况（窄、长字、多行、极端参数）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **十字场。** `#/crosshair-field` 第一块 `.k-crosshair-field-labels text` 里有 `α±00`；把窗口拉窄再拉宽，十字的 path 数跟着变、编号还在中线的那个十字旁。
- **标签闪。** `#/monitor-label` 第二行中间那块（Converging）的 `data-blink` 在 1 秒内出现过 on 与 off；`?motion=reduce` 下一直是 on。
- **静止。** `?motion=reduce` 下 `#/channel-traces`、`#/distortion-contours` 的画布像素哈希隔 600ms 不变；`#/sync-bars` 的斜条全是 `visibility=visible`。
- **字卡。** `#/title-card` 第一块 `.k-title-card-line` 的计算 transform 是 `matrix(0.62, 0, 0, 1, 0, 0)`；最后一块（三行）英文行的底边在卡里。
- **证据。** `$KUI shot <页 id>`；2× 截图在 deviceScaleFactor 2 下截预览区。

## Gotchas

- 文档站不扫 `gallery/` 的 Tailwind 类：演示里的高度走可继承的 `--k-monitor-height`，不写 `h-[…]`。
- 显示器字体（Antonio、Shippori Mincho B1、Archivo）只在文档站与截图测试里装；包里的字体栈回退到随包的 Barlow Condensed。
