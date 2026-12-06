# FreshnessBadge 新鲜度徽标与 SequenceNav 序列导航

新鲜度徽标：一盏小灯加「3 秒前」，五种状态（实时、延迟、停更、收盘数据、等待数据）。悬停或 Tab 到上面出详情卡（来源、刷新周期、最近成功、最近错误），点一下或 Enter 重新取数，读数回到 0。
序列导航：「列表名 ‹ 第 n / N 只 ›」，点钮前后切，到头那一边的钮变灰、按了不动，不循环。

## Sub-features

- `fresh-states` 五种状态：实时绿灯、延迟与停更连字一起染黄 / 红，收盘实心灰点，等待空心环。
- `fresh-card` 悬停或聚焦出详情卡，Esc 收起。
- `fresh-reload` 点一下或 Enter 重新取数：「每秒走」那一枚的读数回到 0 秒，旁边「已重取 n 次」加一。
- `fresh-tick` 「每秒走」那一枚每秒加一，5 秒后由实时变延迟。
- `seq-step` 点「下一只」计数加一，点「上一只」减一。
- `seq-digits` 「9 → 10 钮不动」那一行连点「下一只」：9 → 10 → 11，「上一只」「下一只」的横坐标不变（计数格按总数位数预留宽度）。
- `fresh-narrow` 窄格：给了 compactText 的显示短文案（「59s」），更窄只留灯，没给短文案的只留灯；读屏名与详情卡里仍是全称。
- `seq-ends` 第一只的「上一只」与最后一只的「下一只」是 aria-disabled，按了计数不变，焦点留在钮上。
- `seq-worst` 超长列表名省略、一万只、只有一只、空列表、位置越界。

## How to get to it (user POV)

- 文档站左侧目录「读数与状态 → FreshnessBadge 新鲜度徽标」，地址 `#/freshness-badge`。
- 「布局与导航 → SequenceNav 序列导航」，地址 `#/sequence-nav`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive` 流程：用 `$KUI shot freshness-badge` / `$KUI shot sequence-nav` 截图，交互照下面直接用 Playwright 走。

- **五种状态。** 预览区第一行五个 `[data-slot=freshness-badge]`，`data-freshness` 依次是 live、delayed、stalled、closed、waiting；closed 那枚 `aria-disabled="true"`。
- **详情卡。** 悬停第二枚（延迟），500ms 后出 `[data-slot=tooltip-content].k-fresh-card`，第一行「延迟 42 秒前」是土黄字；按 Esc 卡消失。
- **重取。** 「每秒走」那一枚：等两秒读数变大，点它（或聚焦后按 Enter），读数回到「0 秒前」，`getByTestId('freshness-reloads')` 的字加一。
- **序列。** `getByTestId('sequence-main')` 里点「下一只」：计数「第 3 / 48 只」变「第 4 / 48 只」。`sequence-first` 里「上一只」`aria-disabled="true"`，点了计数不变；`sequence-last` 的「下一只」同理。
- **证据。** 2026-12-06 #316 的截图在 PR 正文列的目录里（文件名带提交号）。

## Gotchas

- 「每秒走」那一枚的读数随真实时间变：截图前先点一下重取，让读数回到 0 秒再截，或只截五种状态那一行。
- 详情卡在 portal 里，不在 `[data-gallery]` 预览区下面：按 `[data-slot=tooltip-content]` 在整页找。
- 到头的钮不响应指针（pointer-events: none）：Playwright 的 `click` 会因为「元素不接收指针事件」一直等，验「按了不动」用 `focus()` 加 `keyboard.press('Enter')`。
