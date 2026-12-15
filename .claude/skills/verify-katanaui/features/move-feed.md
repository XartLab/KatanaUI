# MoveFeed 异动时间流（看板监控格：合并计次、相对时间、未读、分档）

盘口异动与监控通知的流：一行一条（类型徽记、名称、主值、附值、时间），新的在顶上。#468 起能当看板的监控格用：同一只票同一类事件合成一行写 ×N，时间写「刚刚 / N 分钟前」，未读行有点、名称加粗，点行标已读；格子窄了自动降级（先收价格，再折两行、收代码）；筛选条放不下时横着滚、被截的一侧渐隐，窄格里折行；涨跌色只在主值上，跟着红涨绿跌 / 绿涨红跌换。

## Sub-features

- `feed-merge` 合并计次：同品种同类型一行，名称后 ×N；行的悬停提示「几点起，最近一次几点，共 N 次」；关掉合并一条一行。
- `feed-relative` 相对时间：「刚刚 / N 分钟前 / N 小时前」，悬停看钟点；切回钟点写 HH:MM:SS。
- `feed-unread` 未读：6px 的中性亮墨点（不是橙，不带方向；读屏名「未读」），名称加粗且名称框不变宽；点行后调用方标已读，点与加粗消失。
- `feed-tiers` 分档（按内容宽）：≥420 五列对齐；<420 价格收起；<300 折两行（上：徽记、名称；下：主值、时间）、代码收起。
- `feed-color` 方向色只给涨跌幅类主值：切涨跌约定主值换色，价格不变；告警徽记是蓝色 info、告警的条件是普通墨色，都不随涨跌约定变。
- `feed-filter` 筛选条：放不下时右侧渐隐，滚到头换成左侧，渐隐与总条数之间至少 8px；窄格里折行、最多两行，再多竖着滚、底边渐隐，总条数浮在右上。
- `feed-fresh` 新来的一条：那一行底色闪一下（600ms），合并行再来一次也闪并移到顶上。
- `feed-worst` 最坏情况：超长简称、*ST / N / C 前缀、×999、零与缺值、±10% / ±20% / ±30%、8 位小数币价、英文长类型名、空列表、一万条；640 与 280 两种宽度。

## How to get to it (user POV)

- 文档站「A 股」一组：`MoveFeed 异动时间流`，地址 `#/move-feed`。页上自上而下：经典用法（`move-feed`，带「推一条示例异动」）、加密例子（`move-feed-crypto`）、看板监控格（`move-feed-monitor`，上方一排按钮：宽 640 / 中 380 / 窄 280、红涨绿跌 ⇄ 绿涨红跌、合并计次开关、相对时间 ⇄ 钟点、「示例乙再来一次」）、最坏情况（`move-feed-worst`）。
- 监控格的「现在」定在 10:11，相对时间不随真实时钟走；格子右下角也能拖宽窄。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK，打开 `#/move-feed` 等 `[data-gallery="move-feed"]`。整条：`$KUI drive move-feed`。

- **合并与相对时间。** `move-feed-monitor` 里 7 行；`[data-id="p2"]` 带 `data-count="2"`、写「×2」，它的按钮 `title` 是「09:40:12 起，最近一次 09:55:03，共 2 次」；第一行时间「刚刚」、按钮 `title`「10:10:30」。
- **未读。** `[data-unread]` 4 行；`[data-id="p4"]` 里 `getByRole('img', { name: '未读' })` 有包围盒；名称 `font-weight` 600。
- **点行标已读。** 点 `[data-id="p2"] button` → `monitor-picked` 写「联动：示例甲」，这一行没有 `data-unread`、有 `data-selected`。
- **涨跌色。** 记下 `[data-id="p4"] [data-slot="move-main"]` 与 `move-extra` 的计算颜色，点 `monitor-updown` → 主值颜色变、附值不变。
- **筛选渐隐。** 宽 640 时 `.k-move-filter` 带 `data-fade-end`、`mask-image` 是渐变；把它滚到底 → 换成 `data-fade-start`。
- **三档。** 点 `monitor-width-mid` → `move-extra` 不显示、`move-code` 显示；点 `monitor-width-narrow` → 第一行 `move-main` 在 `move-type` 下面、`move-code` 不显示、`.k-move-chip` 不止一行，`.k-move-filter` 高不超过两行胶囊；最坏情况 280 那份（英文类型名）筛选带 `data-fade-bottom`，每个 `move-type` 的 `scrollWidth ≤ clientWidth`。
- **新来的一条。** 点 `monitor-repeat` → 第一行 `data-count="2"`、`data-fresh="true"`。
- **最坏情况。** `move-feed-worst-640` 与 `move-feed-worst-280` 里每个 `.k-move-row` 的右边不越过 feed；640 那份有 `[data-count="999"]`；`move-feed-worst-empty` 写「No moves yet」。
- **证据。** `drive` 的 `report.md` 与每步截图；颜色与几何的同一套断言在 `packages/react/browser/move-feed-tag.browser.test.tsx`（两个主题各跑一遍，能力拿掉会红）。

## Gotchas

- 分档按 feed 的**内容宽**（不算它自己的内距与描边）：`framed` 默认有 12px 内距，外框 640 的 feed 内容宽是 614。
- feed 的宽度跟父级：放进收缩到内容的 `inline-flex` 会被量成 0 宽（容器查询的规矩），文档站的演示都给了定宽。
- 合并只按「类型 + 品种」：同一只票的封涨停板与打开涨停板是两行。
- 截图里看不到原生 `title` 提示，悬停提示用属性断言。
- 新行的底色在 `data-motion` 为 reduce（或 system 且系统开了减少动态效果）时不播（`--dur-flash` 是 0），这时 `data-fresh` 照样有。
