# DataGrid 数据表

用户点列头给表排序，再点换方向、第三次取消；表放在窄容器里时，放不下的列按优先级收起，表头右端出一个「+N cols」胶囊，点开看全部列、再点收回。

## Sub-features

- `grid-sort` 点列头的排序钮：升序 → 降序 → 不排序，列头的 `aria-sort` 跟着变，行序跟着变。
- `grid-priority` 窄容器里按列的优先级收起放不下的列，不出横向滚动。
- `grid-priority-expand` 点「+N cols」显示全部列、改成横向滚动，胶囊写 `Collapse`；再点收回。
- `grid-selection-bar` 选中 ≥1 行时表头原地换成选中栏（「N 已选」+ 撤单 + 清除，#355），表体不下移；Esc 或「清除」退回表头。

## How to get to it (user POV)

- 文档站左侧目录「积木 → DataGrid 数据表」，地址 `#/data-grid`。
- 排序：「示例」页签第一张表（说明写「每种列类型一列；点表头排序」，`data-testid="grid-demo"`）的列头。
- 选中栏：同页说明写「多选与批量操作（#355）」下面那张表（`data-testid="grid-selection"`）；最坏情况在它下面（`data-testid="grid-selection-worst"`）。模式页「模式 → 批量操作」（`#/bulk-actions`）是同一张表。
- 收列：同页说明写「列优先级（#122）」下面那张 300px 宽的八列表（`data-testid="grid-priority"`）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK；新开的浏览器上下文（列摆法存在 `localStorage`，新上下文里是默认的）。

- **看默认行序。** `section.getByTestId('grid-demo')`，读 `[role="gridcell"][data-col="symbol"]`。行序 `BTCUSDT, 600519, ES`；PnL 列头 `aria-sort="none"`。
- **升序。** `grid.getByRole('columnheader', { name: 'PnL' }).getByRole('button').click()`。列头 `aria-sort="ascending"`，第一行是亏损的 `600519`（`-310.75 USDT`）。
- **降序。** 同一个钮再点。`aria-sort="descending"`，第一行是 `BTCUSDT`（`+125.40 USDT`）。
- **取消排序。** 第三次点。`aria-sort="none"`，行序回到 `BTCUSDT, 600519, ES`。
- **窄容器收列。** `section.getByTestId('grid-priority')`，胶囊是 `.k-grid-cols-toggle`。胶囊写 `+5 cols`、`aria-expanded="false"`；列头只剩 `Symbol, Side, PnL`（PnL 写了 priority: 2，比声明在前的 Price 晚收）；`.k-grid-scroll` 的 `scrollWidth - clientWidth <= 0`。
- **展开。** 点胶囊。胶囊写 `Collapse`、`aria-expanded="true"`；八列 `Symbol, Side, Price, Qty, PnL, Chg %, Time (UTC), Fills`；横向可滚（2026-11-23 实测溢出 393px）。
- **收回。** 再点胶囊。回到 `+5 cols` 和三列。
- **选中栏出现。** `section.getByTestId('grid-selection')`，记下 `.k-grid-head` 与第一行 `[data-row="o0"]` 的 `boundingBox()`；点第一行。`[data-slot="grid-selection-bar"]` 的 `data-open="true"`，计数 `[data-slot="grid-selection-count"]` 写 `1 已选`；栏的 y 与高等于表头的，第一行的 y 不变。
- **9 → 10 不挪。** 本表只有 8 行：Shift 点第 8 行，计数 `8 已选`，记下「撤单」钮的 x；Ctrl 点掉一行再点回，x 不变。
- **Esc 退回。** 焦点在「撤单」钮上按 Esc：栏 `data-open="false"`，表头 `opacity` 回到 1，`document.activeElement` 是 `[data-slot="data-grid-body"]`。
- **批量撤单。** 选两行点「撤单」：两行消失，选择空了，栏收起；表下出「复原」。
- **表格 / 卡片切换（#435）。** 在 `#/mini-k-card-grid`，`section.getByTestId('mini-k-views')`（默认卡片视图，按涨跌幅降序）。点 `getByRole('button', { name: '表格' })`：出表头，行序跟卡片顺序一致；点一行「示例甲」：右边 `mini-k-views-detail` 出它的卡；再点「卡片」：那张卡 `aria-pressed="true"`、`aria-current="true"`，`backgroundColor` 跟没选的卡不同。点「降序」钮（`[data-slot="grid-cards-dir"]`）：卡片顺序倒过来，钮名变「升序」。
- `#/mini-k-card-grid` 的示例甲有三条不同色的均线、底部量柱和 11 月 25 日的灰带。切到表格，日 K 列保留同一交易日和三条线，点图联动右侧详情。
- `#/formula-panel` 搜「趋势」只剩两项，搜「rsi」选中波段公式，明细换成 RSI14 与涨幅。清空后选 MACD 金叉，核对 DIF 通过、量比失败、前日成交额缺数，阈值 0 仍显示。输入不存在的名称出现空态。
- `#/formula-panel` 读屏：左栏每项的趋势线 `role="img"`，名称是一句区间「命中数 最小–最大」（首屏前三项读「命中数 6–18」「命中数 0–9」「命中数 4–12」），不逐个念历史；趋势全是空值时写「命中数 —」。由 `browser/cn-recap-a11y.browser.test.tsx` 守着（30 个点读「命中数 10–39」）。
- `#/formula-panel` 空、加载与出错：页下一排三张，三张都留着搜索框；空那张居中写「暂无公式」，加载那张根带 `aria-busy="true"`、200ms 后出「载入公式」；出错那张写「公式加载失败」、原始错误与「重试」，状态层铺满搜索框以下（宽 600 的容器里宽大于 500px、高大于 150px）。三张外框一样高（宽 360 时都是 186px，差不超 0.5px，#474）。
- **证据。** `$KUI drive data-grid`：七步七张截图，`grid-priority-collapsed.aria.yml` 是收起时那张表的 ARIA 快照。

## Gotchas

- `#/data-grid` 有好几张表（`grid-demo`、`grid-columns`、`grid-priority`、`grid-detail` 等），`getByRole('columnheader', { name: 'PnL' })` 不先收到 `grid-demo` 会命中好几个。
- 品种格里除了代码还有徽标字和交易所名（`贵 / 600519 / SSE`），断言行序只取代码那一行。
- 列头文字带排序箭头 `▲▼`，比列名前先去掉。
- 「列头右键菜单、拖动换列、ColumnPicker」那张表（`grid-columns`）的列摆法存进 `localStorage`：同一个上下文里走过它，再走别的流程前先换新上下文，`kui.mjs` 每条命令都是新的。
- 点行既选中又触发 onOpen；选中栏的演示没接 onOpen，点行只会选中。
- 最坏情况那三张表挂上来时自己派发了一次键（Ctrl+A / ↓）来摆出选中样子，不抢焦点；走流程前别把它们的初始选中当成用户操作。
- 卡片视图没有表头：排序在 `[data-slot="grid-cards-sort"]` 的下拉与升降钮上，不在列头；切视图后表头的 `aria-sort` 照同一个 sort 回来。
- `grid-views.browser.test.tsx` 从卡片切回表格两次，300px 容器留两列，640px 恢复三列。禁止取消排序时菜单只能换列或调整方向。
- `#/seat-table` 选「机构」，同名机构显示 2 席，净额为 −1,300 万元。跨榜重复记录用相同 `Seat.id` 只计一次。
- 收列只影响显示；复制与导出仍是全部列，不要拿可见列数去断言导出结果。
