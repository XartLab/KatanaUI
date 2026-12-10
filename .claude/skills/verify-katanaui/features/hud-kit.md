# HUD 套件

从 HoloDepth 抽出来的公开 HUD 件（#373）：HudStage / HudLayer（2.5D 视差）、HudPanel / HudReadout、HudCallout、HudRings、HudScan、HudBrackets。文档页上一个组合场景（青、琥珀各一）、每个件单独一格、一排最坏情况。

## Sub-features

- `hud-render` 组合示例画出来：左上 BOOK 卡（四行读数）、右上 TAPE 卡（Sparkline，`LAST …` 引线钉在最新点上）、正中大号价格加四角括号、底座环、左下虚焦的 NOTE 卡、扫描线。
- `hud-parallax` 指针移到青色组合示例的右下：每层往左上平移，位移按深度 0.35 / 0.7 / 1 递增，最近一层最多 18px；舞台自己不动。
- `hud-return` 指针移出舞台：每层回到原位（settle 弹簧，约 0.8 秒）。
- `hud-lock` 点「切换品种」：BOOK 卡标题与读数换成另一只，四角括号从外侧收拢一次（约 0.3 秒）后静止；括号框自己的位置与尺寸不变。
- `hud-callout-flip` 最坏情况第三格：标签放不下右边，整条引线往左翻，字的左端不出格。
- `hud-reduce` 根上 `data-motion="reduce"`：指针移动时各层不动，点「切换品种」括号不收拢，扫光停在上方看不见。

## How to get to it (user POV)

- 文档站左侧目录「动效 → HUD 套件」，地址 `#/hud-kit`；模式页「模式 → HUD」，地址 `#/hud`。
- 页上从上到下：组合（青）、组合（琥珀）、单件（五格）、最坏情况（四格）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。青色组合示例是 `[data-gallery-hud="cyan"]`（就是 HudStage，`data-slot="hud-stage"`），层是它里面的 `[data-slot="hud-layer"]`。

- **默认。** 打开页。青色组合里有 5 个层、1 个 `[data-slot="hud-brackets"]`、1 个 `svg[data-slot="hud-callout"]`（读屏名 `LAST 1712.40`）。
- **视差。** 鼠标移到青色组合的 (95%, 95%)，等 1.5 秒。每层相对舞台左上角的 x、y 都变小（底座层最少、NOTE 层最多）。
- **收回。** 鼠标移到页面左上角 (0, 0)，等 1.8 秒。每层回到原位（差 < 0.5px）。
- **锁定。** 点青色组合上方的「切换品种」：BOOK 卡标题变成 `BOOK · 000001.XSHE`；点之后 300ms 内 `.k-hud-bracket[data-corner="tl"]` 的位置先在左上外侧、再回原位；`[data-slot="hud-brackets"]` 的 rect 一直不变。
- **证据。** 每步截图与读数（没有专门的 drive 流程，照上面几步手动驱动）。

## Gotchas

- 鼠标移入时页面可能滚动：位移要相对舞台左上角量，不要用绝对的 `boundingBox`。
- 层的外层只吃视差的 translate，斜切在里面的 HudPanel：量 `[data-slot="hud-layer"]`，不要量 `.k-hud-panel`（skew 会让外接框变大）。
- 引线的锚点由演示量 Sparkline 的 `.k-spark-dot`，图量好尺寸后才出现，等一帧再读。
