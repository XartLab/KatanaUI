# A 股件的最坏情况示例（第 3 批，#501）

A 股件包首页六件（StreakBadge、LimitStatus、BoardMark、MarketPulse、LimitUpTimeline、SentimentGauge）的文档页末尾各有一块「最坏情况」：取不到、未知状态、认不出的代码、*ST 长名、负数与零（含 -0 与浮点 0）、全涨 / 全跌 / 全平、越界与舍入到档边的分数、长口径、空列表、240px 窄栏，时间线另有「画一万只」。用户看得见的是：写出来是 0 的不带负号也不着色、取不到写「—」、长名截断但读数不让位、窄栏里不一字一行、一万只能滚不卡。示例数据在 `packages/react/gallery/pages/cn-worst-3-data.ts`，都是编的。

## Sub-features

- `streak-badge-worst` `#/streak-badge` 的 `streak-badge-worst`：null / undefined / NaN / 0 板写「—」；`27板`、`999板`、`41天27板`、`27进28`；「天数 Infinity」那格写 `3板`。
- `limit-status-worst` `#/limit-status` 的 `limit-status-worst`：未知状态写「—」、悬停写原因；「封单额浮点 0」写 `封板 0`（等 #498 合入前写 `0.00`），没有负号；上万亿写 `1.23万亿`；`27 连跌`。
- `board-mark-worst` `#/board-mark` 的 `board-mark-worst`：港股、美股、空、八位期权代码都是「—」；`300750.SZ` 是「创业板 20cm」；*ST 长名、全角 ＊ST、前有空格都是 `ST`。
- `market-pulse-worst` `#/market-pulse` 的 `market-pulse-worst`：「负数与零」那条没有 `-0`，大数 0 家是主文字色，主力净流入、平均涨跌写出来是 0 的不着色；「全涨」那条口径说明截断带省略号、两市成交额看得见；240px 那条五个大数折成两行，名字不一字一行。
- `limit-up-timeline-worst` `#/limit-up-timeline` 的 `limit-up-timeline-worst`：「全都没有封板时刻」只写「4 只没有封板时刻，未上轴」、没有「暂无涨停」；240px 那条长题材 chip 截断、票数 `1` 看得见；宽屏那条 *ST 卡名字露到「*ST 示例退市整理控…」、`1.23万亿` 换到第二行靠右、没有重复的 `ST` 标记，「甲」卡第二行只有一个「—」。`limit-up-timeline-10k` 点「画一万只」：一站最多 8 张卡，站底「+n 只」点开全部、再点「收起」。
- `sentiment-gauge-worst` `#/sentiment-gauge` 的 `sentiment-gauge-worst`：19.6 写 `20` 低迷、79.5 写 `80` 高潮；-12 写 `0`、150 写 `100`；NaN 写「—」；240px 那格今昨对比没有 `-0`，变化量 `0`、`0.00` 不着色。

## How to get to it (user POV)

文档站左侧目录「A 股」下的六页，各页往下翻到「最坏情况 · …」那段说明，下面就是示例。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走；2026-12-16 用 playwright 脚本在 Graphite 红涨绿跌、Console 绿涨红跌下截过图，证据路径在 PR 里）。

- **负零不着色。** 打开 `#/market-pulse`，`market-pulse-worst` 第一条里 `[data-slot="pulse-reading"][data-key="avgChange"] b` 文字是 `0.00%`，计算后的 `color` 等于 `[data-key="nonStLimitUp"] b`。
- **档边舍入。** 打开 `#/sentiment-gauge`，「19.6」那格 `[data-slot="sentiment-level"]` 写「低迷」，根上 `data-level="1"`。
- **一万只。** 打开 `#/limit-up-timeline`，点「画一万只」：汇总写「共 10000 只 · 250 个封板时刻」，`[data-slot="timeline-card"]` 不超过 2000 张；点第一个 `[data-slot="timeline-more"]`，它的 `aria-expanded` 变 `true`、卡数多出按钮上写的 n。
- **证据。** 每步截图；组件级像素由 `browser/cn-worst-3.browser.test.tsx` 守着（基线待 5090 runner 收）。

## Gotchas

- 示例都在页的最后，先滚到 `data-testid` 再截；截图前隐藏文档站的 sticky 页头，不然会盖在示例上。
- 排序的 ToggleGroup 选中块进场有一段动画，刚滚到就截会截到选中项黑字没底色，等 1 秒再截。
- 红涨绿跌要在根上设 `data-updown="cn"`；文档站默认绿涨红跌，两种都要看。
