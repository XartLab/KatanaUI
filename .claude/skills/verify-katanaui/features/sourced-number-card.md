# SourcedNumberCard 带出处的数字卡

表格里一个数的悬停卡：上面一行名字与值，下面几行「名：值」（报告期、公告日、口径），再几句补充，卡底一行键盘提示。文档站上一张三行三列的小表共用一张卡（实色材质），下面摆三种常见的卡、带涨跌语气的卡与最坏情况。

## Sub-features

- `numcard-hover` 指针停在表里的数上 300ms 出卡，移到别的格立刻换内容，离开 150ms 收；卡底写「键盘：Tab 到格上」。
- `numcard-keyboard` Tab 到格上立刻出卡，← → ↑ ↓ 换格（卡跟着换），Esc 收；卡底写「← → 换列 · ↑ ↓ 换行 · Esc 关」。
- `numcard-solid` 卡下面的数不透上来：弹层底是不透的实色，没有模糊（Graphite 与 Console 都是）。
- `numcard-enter` 卡入场 120ms（不是半秒的淡入）。
- `numcard-tone` 页头「红涨绿跌 / 绿涨红跌」切换：表里的涨跌幅与「带方向的值」那几张卡的颜色互换；0.00% 不染红绿。
- `numcard-wrap` 长口径一格多行；超长行名在栏里折行；长值不截断、换到名字下面仍靠右。
- `numcard-worst` 最坏情况：超长 *ST 名、−1,234,567,890.12345678 元、12 行、长网址、停牌「—」、8 位小数的零。

## How to get to it (user POV)

- 文档站左侧目录「读数与状态 → SourcedNumberCard 带出处的数字卡」，地址 `#/sourced-number-card`；`?theme=console` 换主题。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive` 流程：用 `$KUI shot sourced-number-card` 截图，交互照下面直接用 Playwright 走。

- **悬停。** `getByTestId('numcard-table')` 第二行第一个数格（*ST 华夏的市盈率「—」）`hover()`，等 400ms：`getByTestId('numcard-pop')` 可见，里面名字「*ST 华夏 · 市盈率（TTM）」、补充「近四个季度净利润合计为负……」。
- **键盘。** 第一行第一个数格 `focus()`，按两次 ArrowRight：卡里名字变「平安银行 · 今日涨跌幅」，格上 `aria-describedby="numcard-demo"`；按 Escape 卡消失。
- **实色与入场。** 卡开着时读 `numcard-pop` 的计算样式：`backgroundColor` 不带透明度（Graphite rgb(32, 32, 32)、Console rgb(35, 35, 35)），`backdropFilter` 是 none，`animationDuration` 是 0.12s，`data-material="solid"`。
- **语气。** 点 `numcard-updown` 里的「绿涨红跌」：「+18.62%」由红变绿，「−7.05%」由绿变红。
- **证据。** #469 的截图在 PR 正文列的目录里（文件名带提交号）。

## Gotchas

- 弹层在顶层（top layer），不在 `[data-gallery]` 预览区下面：按 `getByTestId('numcard-pop')` 在整页找。
- 悬停开卡有 300ms 延时：截图前至少等 400ms；从一格移到另一格不再等。
- 卡是 role="tooltip"，焦点留在格上：按 Tab 会离开表格并收卡。
