# BatchProgress 批量进度条

批量操作一行：标题、「第几条 / 共几条」、细进度条、按钮；下面一行小结。计数从 9 数到 10、999 数到 1000 时进度条与按钮不挪；窄于 320px 时标题独占一行，计数、条、按钮在第二行。

## Sub-features

- `bp-states` 四态英文与中文各一行：idle 0 / 120、busy 37 / 120、完成绿条、失败红条带「Retry 12」。
- `bp-count` 「点一下数到 1000」：点「Run」，计数一路涨到 1000，进度条左端与按钮横坐标不变；再点「Pause」停住。
- `bp-narrow` 「窄（200px）」：标题一行，计数、条、按钮一行，按钮不单独掉一行。
- `bp-worst` 最坏情况：超长中文标题截断（悬停看全文）、无空格英文小结按字断行、total = 0、done > total 显示 120 / 120、负数显示 0 / 0、一万条（带千分位）。

## How to get to it (user POV)

文档站左侧目录「反馈 → BatchProgress 批量进度条」，地址 `#/batch-progress`。

## Driving it with kui.mjs

还没有 `drive` 流程：`$KUI shot batch-progress` 截图，交互直接用 Playwright。

- **读屏名。** 页上 `getByRole('progressbar', { name: 'Re-fetch progress' })` 有好几个，`aria-valuenow` 依次 0、37、120、120…
- **计数不挪。** `getByTestId('batch-progress-flow')` 里记下 `[data-slot="progress"]` 与按钮的 `left`，点「Run」，每 100ms 读一次到计数为 1000：两个 `left` 不变。
- **窄。** 「窄（200px）」那格：按钮的 `top` 小于进度条的 `bottom`（同一行），标题的 `bottom` 不大于进度条的 `top`。

## Gotchas

- 「点一下数到 1000」到 1000 后下一拍回到 0 重数：要停在 1000 截图，读到 1000 时马上点「Pause」。
