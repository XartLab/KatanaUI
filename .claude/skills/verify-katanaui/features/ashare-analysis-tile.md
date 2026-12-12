# A 股分析格子（模式页）

三格的 A 股分析样板：主线排行（点行展开当日成员）、情绪（大读数、往日刻度、三个小读数）、盘中异动（带计数的类型胶囊筛选）。页顶一组「涨跌配色」切 A 股红涨绿跌与国际绿涨红跌；离开这一页根上的配色还原。

## Sub-features

- `tile-expand` 点主线一行：行首 ▸ 转向下、行下展开当日成员表（高度弹簧展开，下面的行跟着下移）；再点收起，子行拆掉。
- `tile-heat` 主线每行一条近 20 日热力条，最后一格顶上有今天的标记；固态电池那条有一格空心（缺数据）。
- `tile-range` 主线标题栏的「今日 / 近 5 日」页签：手动激活，切过去名次重排。
- `tile-chips` 异动的类型胶囊：按下下沉 1px、缩到 0.97，松开弹回；点「封板 3」只剩 3 条，总数跟着变。
- `tile-profile` 「A 股 · 红涨绿跌 / 国际 · 绿涨红跌」：根上 `data-updown` 在 `cn` 与不设之间切，涨跌字色互换。
- `tile-basis` 情绪标题栏的 ⓘ：点开 Popover 写口径。

## How to get to it (user POV)

- 文档站左侧目录「模式 → A 股分析格子」，地址 `#/ashare-analysis-tile`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。主线是 `section[aria-label="主线排行"]`，行是 `[data-board="<id>"]`（robot、compute…），明细是 `[data-slot="board-detail"]`。

- **展开。** 点 `[data-board="robot"]`。行 `aria-expanded="true"`，`[data-slot="board-detail"]` 高度从 0 长到约 96px（2026-12-06 实测 rAF 采样：112ms 0、158ms 38、229ms 81、348ms 96），`[data-board="compute"]` 的 top 同步下移 96px。
- **收起。** 再点同一行。明细高度弹回 0 后元素消失（实测 25ms 一采：71、22、0…、gone）。
- **页签。** 点 `tab「近 5 日」`。选中换过去，表按 5 日合计重排；焦点在页签上按 ← 只移焦点（手动激活），出 2px 焦点环。
- **胶囊。** 在 `button「封板 3」` 上按住鼠标：计算样式 `translate: 0px 1px`、`scale: 0.97`；松开回 `none` 且 `aria-pressed="true"`，列表剩 3 条、右上写「共 3 条」。
- **配色。** 点 `国际 · 绿涨红跌`：`document.documentElement.dataset.updown` 从 `cn` 变成没有，涨跌幅字色对调。
- **证据。** `$KUI drive ashare-analysis-tile`。

## Gotchas

- 页顶配色开关改的是根元素：离开这一页才还原，同一个上下文里接着测别的页要先离开。
- 展开高度是弹簧，读高度用 `expect.poll` 或 rAF 采样，不要点完立刻读。
- 演示数据是静的，异动没有新行进来；「新行淡入」不在这页验。
