# A 股首屏与竞价件（#434）

BreadthDial 上涨占比表盘、LimitUpWaterfall 涨停瀑布图（与 LimitUpTimeline 联动）、TurnoverForecast 预测成交读数、AuctionTierFilter 竞价评分分档加竞价表点行看大图。只用复盘吧 / TSP 的功能，样子是我们的。KatanaUI#434。

## Sub-features

- `breadth-three` `#/breadth-dial` 第一张半圆：三段（上涨红、平盘灰、下跌绿，data-updown="cn" 时）铺满，中间 23.8%，下面三个家数。
- `breadth-worst` 最坏情况一行：全涨 100.0%、全平 0.0%、一家没有写「—」、停牌缺值写「—」且悬停有原因、整环里上涨 1 家几乎看不见但三段在。
- `waterfall-bars` `#/limit-up-waterfall` 第一张：封板柱往上、炸板柱往下落，台阶线是在板家数，汇总「在板 10 · 封板 14 次 · 炸板 4 次」。
- `waterfall-link` 悬停瀑布的一根柱：下面读数行写这一分钟；时间线里同一分钟的站点胶囊垫底描边；反过来悬停站点，瀑布那一桶亮。
- `waterfall-keyboard` 聚焦绘图区后 ← → 走桶、Home / End、Esc。
- `waterfall-worst` 最坏情况：开盘一分钟封 30 炸 12、「2 条事件时刻取不到」、空列表写「暂无涨停」、外框 120px 藏图例、44px 只剩柱与线。
- `#/limit-up-seal-chart` 丙的首封点与丁的起点对齐。乙的虚线接实线，丙只有点，戊显示缺数据。聚焦乙读到两次开板。
- `seal-roving` `#/limit-up-seal-chart`：五行整块只占一个 Tab 站（只有一行 `tabindex="0"`）。聚焦第一行按 ↓ 到乙，↑ 回甲，Home / End 到头尾、不环绕；Tab 直接离开时间轴，Shift+Tab 回来落在上次聚焦的那行。
- `#/turnover-forecast` 外部序列初始 14:45 预测 1.26万亿，较昨天 +5.0%。拖到 10:30 后移出仍显示 1.32万亿，点回到最新恢复。Home 到样本不足，End 回最新。
- `turnover` `#/turnover-forecast`：6,420.00亿，较昨日同时刻 +10.5%、+610.00亿，预测全天 1.31万亿，脚注「按昨日同时刻比外推 · 截至 10:42」；最坏情况里时间比法写「早盘偏高」、开盘前与取不到写「—」、窄 200px 折行。
- `tiers` `#/auction-tier-filter`：五档药丸带强度格与只数，点一档表只剩那一档；点行展开 AuctionStep 大图，再点收起；超长档名截断。

## How to get to it (user POV)

文档站左侧目录「A 股」下四页，地址 `#/breadth-dial`、`#/limit-up-waterfall`、`#/turnover-forecast`、`#/auction-tier-filter`。数据是页上写明的示例。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走）。

- **联动。** 悬停 `[data-slot="limit-up-timeline"] [data-slot="timeline-station"][data-key="10:05"]`：它带 `data-active`，`[data-testid="limit-up-waterfall"] [data-slot="waterfall-bucket"][data-key="10:05"]` 也带；`[data-slot="waterfall-readout"]` 含「10:05」。
- **封板时间轴键盘。** `getByTestId('seal-chart').locator('[data-slot="seal-row"]')`：`[tabindex="0"]` 只有 1 个。`rows.first().focus()` 后按 ↓：乙聚焦、悬停卡写「开板 2 次 · 封单额」。按 End：戊聚焦。按 Tab：焦点不在任何 `seal-row` 上；Shift+Tab：回到戊。`e2e/recap.spec.ts` 的「逐股封板」一条守着这几步。
- **分档。** 点「强信号」药丸：表里只剩 1 行（示例甲）；点清除钮恢复 6 行。
- **证据。** 每步截图；组件级像素与上面两条「看得见的结果」由 `browser/cn-first-screen.browser.test.tsx` 守着。

## Gotchas

- 瀑布的柱子是 viewBox 里拉伸的 svg（preserveAspectRatio none），量柱宽要量包围盒，不读属性。
- 09:30 前的竞价封板并进 09:30 那一桶：悬停 09:25 的站点，瀑布亮的是 09:30。

## 读屏与三种状态（#473、#476）

- `seal-names` `#/limit-up-seal-chart` 第一张：时间轴是一个 `role="list"`，五行都是 `listitem`，可读名称依次是「示例股甲 · 封住」「示例股乙 · 开过」「示例股丙 · 炸板」「示例股丁 · 封住」「示例股戊 · 缺数据」（简称 · 状态）；首末封、开板与原因仍在 `aria-description` 和悬停卡里。
- `seal-states` 同页最下一排：加载那张的根带 `aria-busy="true"`，200ms 后出「载入封板数据」；出错那张写「封板数据加载失败」、原始错误「GET /api/seals 504」和「重试」按钮。两张的标题都留着，主体换成状态层。
- 驱动：`getByTestId('seal-chart').getByRole('listitem')` 读 `aria-label`；`locator('[data-slot="limit-up-seal-chart"][aria-busy="true"]')` 数到 1 个；等 400ms 后 `getByText('载入封板数据')` 可见。浏览器单测 `browser/cn-recap-a11y.browser.test.tsx` 守着名称格式与 axe 的列表结构几条。2026-12-15 在文档站实测读数同上。
