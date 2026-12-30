# A 股首屏与竞价件（#434）

BreadthDial 上涨占比表盘、LimitUpWaterfall 涨停瀑布图（与 LimitUpTimeline 联动）、TurnoverForecast 预测成交读数、AuctionTierFilter 竞价评分分档加竞价表点行看大图。只用复盘吧 / TSP 的功能，样子是我们的。KatanaUI#434。

## Sub-features

- `breadth-three` `#/breadth-dial` 第一张半圆：三段（上涨红、平盘灰、下跌绿，data-updown="cn" 时）铺满，中间 23.8%，下面三个家数。
- `breadth-worst` 最坏情况一行：全涨 100.0%、全平 0.0%、一家没有写「—」、停牌缺值写「—」且悬停有原因、整环里上涨 1 家几乎看不见但三段在。
- `breadth-min-arc` 非零的段至少画 1.5°（#452）：整环 `rising: 1, flat: 3, falling: 5468` 那张，上涨与平盘两段的弧长都不小于 1.5°（`getTotalLength()` 换算成角度），不足的从最长那段借；家数为 0 的段不画；只有一段非零时整圈不留缝。
- `waterfall-bars` `#/limit-up-waterfall` 第一张：封板柱往上、炸板柱往下落，台阶线是在板家数，汇总「在板 10 · 封板 14 次 · 炸板 4 次」。
- `waterfall-link` 悬停瀑布的一根柱：下面读数行写这一分钟；时间线里同一分钟的站点胶囊垫底描边；反过来悬停站点，瀑布那一桶亮。
- `waterfall-keyboard` 聚焦绘图区后 ← → 走桶、Home / End、Esc。
- `waterfall-same-minute` 同一分钟既封又炸（#452）：那一桶的涨色柱（`.k-cnwf-up`）与跌色柱（`.k-cnwf-down`）并排各占半根，封板在左、炸板在右；两者包围盒都非空、横向不重叠（谁也盖不住谁）。
- `waterfall-worst` 最坏情况：开盘一分钟封 30 炸 12、「2 条事件时刻取不到」、空列表写「暂无涨停」、外框 120px 藏图例、44px 只剩柱与线。
- `#/limit-up-seal-chart` 丙的首封点与丁的起点对齐。乙的虚线接实线，丙只有点，戊显示缺数据。聚焦乙读到两次开板。
- `seal-roving` `#/limit-up-seal-chart`：五行整块只占一个 Tab 站（只有一行 `tabindex="0"`）。聚焦第一行按 ↓ 到乙，↑ 回甲，Home / End 到头尾、不环绕；Tab 直接离开时间轴，Shift+Tab 回来落在上次聚焦的那行。
- `#/turnover-forecast` 外部序列初始 14:45 预测 1.26万亿，较昨天 +5.0%。拖到 10:30 后移出仍显示 1.32万亿，点回到最新恢复。Home 到样本不足，End 回最新。
- `turnover` `#/turnover-forecast`：6,420.00亿，较昨日同时刻 +10.5%、+610.00亿，预测全天 1.31万亿，脚注「按昨日同时刻比外推 · 截至 10:42」；最坏情况里时间比法写「早盘偏高」、开盘前与取不到写「—」、窄 200px 折行。
- `turnover-threshold` 预测门槛 `minElapsed`（默认 5 个交易分钟，#452）同时约束两种算法：给了时刻且走过不到 5 分钟（如 09:32），有没有昨日数都写「—」、`data-method` 不出；到 09:35 起有昨日数走同时刻比、没有走时间比。不给 `time`（#455）：昨日同时刻与昨日全天都有效时照旧按同时刻比出数（`today 200 / 昨同刻 100 / 昨全天 1000` → 预测 2000、`data-method="sameTime"`，脚注没有「截至」）；连昨日数也没有才写「—」。
- `dist-narrow`（#512）`#/distribution-bars` 的 `[data-testid=dist-worst]`：210px 那张根上 `data-count-layout="stagger"`，柱顶家数奇偶档错开两行、两两不叠，「平」档写「—」；120px 那张 `data-count-layout="title"`，柱顶没有家数，悬停「跌停」那列 title 是「跌停 130」；两张汇总行都是「涨 2,063 / 平 0 / 跌 2,473」。
- `pulse-fill`（#512）`#/market-pulse` 的 `[data-testid=market-pulse-worst]`：左边 210px 五个大数整项折成两行、跌停写「—」，分布柱柱区 52px；右边 210 × 460 的 `distHeight="fill"`，分布柱柱区拉到一百多 px、全景条不出格子。
- `tiers` `#/auction-tier-filter`：五档药丸带强度格与只数，点一档表只剩那一档；点行展开 AuctionStep 大图，再点收起；超长档名截断。
- `tiers-none` none 档（#452）：给了 `none` 就多一个「未评分」药丸（只数 = 没落档的行数）；只点它，表里只剩没落档的行（示例里是「示例己（停牌）」1 行）；它和别的档一起点是并集；清除后恢复全部。

## How to get to it (user POV)

文档站左侧目录「A 股」下四页，地址 `#/breadth-dial`、`#/limit-up-waterfall`、`#/turnover-forecast`、`#/auction-tier-filter`。数据是页上写明的示例。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走）。

- **联动。** 悬停 `[data-slot="limit-up-timeline"] [data-slot="timeline-station"][data-key="10:05"]`：它带 `data-active`，`[data-testid="limit-up-waterfall"] [data-slot="waterfall-bucket"][data-key="10:05"]` 也带；`[data-slot="waterfall-readout"]` 含「10:05」。
- **封板时间轴键盘。** `getByTestId('seal-chart').locator('[data-slot="seal-row"]')`：`[tabindex="0"]` 只有 1 个。`rows.first().focus()` 后按 ↓：乙聚焦、悬停卡写「开板 2 次 · 封单额」。按 End：戊聚焦。按 Tab：焦点不在任何 `seal-row` 上；Shift+Tab：回到戊。`e2e/recap.spec.ts` 的「逐股封板」一条守着这几步。
- **分档。** 点「强信号」药丸：表里只剩 1 行（示例甲）；点清除钮恢复 6 行。
- **同分钟双柱。** `getByTestId('limit-up-waterfall-worst')` 第一张图：找同时含 `.k-cnwf-up` 与 `.k-cnwf-down` 的 `[data-slot="waterfall-bucket"]`（09:30 那桶，封 30 炸 12）；两个 rect 的 `getBoundingClientRect()` 宽高都 > 0，`min(up.right, down.right) - max(up.left, down.left) <= 0.01`，且 up 在左。
- **表盘小段。** `#/breadth-dial` 的 `breadth-worst` 里整环那张（上涨 1 家、平盘 3 家）：上涨段与平盘段肉眼可见；`.k-breadth-seg[data-key="rising"]` 与 `[data-key="flat"]` 的 `getTotalLength()` 都不小于整环周长 × 1.5 / 360（2026-12-13 实测 1.05，周长约 251）。
- **预测门槛。** 文档站没有 09:30–09:35 之间的示例：照 `src/cn/first-screen.property.test.ts`「开盘头几分钟」「不传时刻」两条的取值，在页上临时挂 `<TurnoverForecast today={2e10} yesterdaySameTime={1e10} yesterdayTotal={1e12} time="09:32" />`（写「—」）与去掉 `time` 的同一组（出预测、脚注「按昨日同时刻比外推」不带「截至」）。
- **none 档。** `getByTestId('auction-tier-filter')`：点「未评分」药丸（`aria-pressed="true"`），表里只剩「示例己（停牌）」；再点「强信号」，表里是示例甲与示例己两行；点清除钮恢复 6 行。
- **证据。** 每步截图；组件级像素与上面两条「看得见的结果」由 `browser/cn-first-screen.browser.test.tsx` 守着。

## Gotchas

- 瀑布的柱子是 viewBox 里拉伸的 svg（preserveAspectRatio none），量柱宽要量包围盒，不读属性。
- 09:30 前的竞价封板并进 09:30 那一桶：悬停 09:25 的站点，瀑布亮的是 09:30。

## 读屏与三种状态（#473、#476）

- `seal-names` `#/limit-up-seal-chart` 第一张：时间轴是一个 `role="list"`，五行都是 `listitem`，可读名称依次是「示例股甲 · 封住」「示例股乙 · 开过」「示例股丙 · 炸板」「示例股丁 · 封住」「示例股戊 · 缺数据」（简称 · 状态）；首末封、开板与原因仍在 `aria-description` 和悬停卡里。
- `seal-states` 同页最下一排：加载那张的根带 `aria-busy="true"`，200ms 后出「载入封板数据」；出错那张写「封板数据加载失败」、原始错误「GET /api/seals 504」和「重试」按钮。两张的标题都留着，主体换成状态层。
- 驱动：`getByTestId('seal-chart').getByRole('listitem')` 读 `aria-label`；`locator('[data-slot="limit-up-seal-chart"][aria-busy="true"]')` 数到 1 个；等 400ms 后 `getByText('载入封板数据')` 可见。浏览器单测 `browser/cn-recap-a11y.browser.test.tsx` 守着名称格式与 axe 的列表结构几条。2026-12-15 在文档站实测读数同上。

## 读屏与三种状态（#473、#476）

- `seal-names` `#/limit-up-seal-chart` 第一张：时间轴是一个 `role="list"`，五行都是 `listitem`，可读名称依次是「示例股甲 · 封住」「示例股乙 · 开过」「示例股丙 · 炸板」「示例股丁 · 封住」「示例股戊 · 缺数据」（简称 · 状态）；首末封、开板与原因仍在 `aria-description` 和悬停卡里。
- `seal-worst` 同页「最坏情况」：300px 窄栏两张上下排、间距 12px（同页里其他示例）；简称在行上，「缺数据」在轨道右边、右缘不越出件的右缘（量字的 Range，状态词换成英文长词也一样，`browser/cn-recap-a11y.browser.test.tsx` 守着），两行轨道右缘对齐。
- `seal-states` 同页最下一排：加载那张的根带 `aria-busy="true"`，200ms 后出「载入封板数据」；出错那张写「封板数据加载失败」、原始错误「GET /api/seals 504」和「重试」按钮。两张的标题都留着，状态层盖在主体上。空、加载、出错三张外框一样高（宽 360 时都是 184px，差不超 0.5px，#474）；空那张写「暂无封板数据」，居中在同一个状态层里。点「重试」调用方收到一次回调（`browser/cn-recap-a11y.browser.test.tsx` 守着）。
- 驱动：`getByTestId('seal-chart').getByRole('listitem')` 读 `aria-label`；`locator('[data-slot="limit-up-seal-chart"][aria-busy="true"]')` 数到 1 个；等 400ms 后 `getByText('载入封板数据')` 可见。浏览器单测 `browser/cn-recap-a11y.browser.test.tsx` 守着名称格式与 axe 的列表结构几条。2026-12-15 在文档站实测读数同上。
