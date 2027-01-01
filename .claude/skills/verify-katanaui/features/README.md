# KatanaUI 功能地图

从用户视角记文档站上组件的行为：是什么、怎么找到、怎么用 `kui.mjs` 走、看到什么算成功。实现细节不写在这里，走的时候现查。
第一版（2026-11-23，main `c9634db`）收 main 上已有、有行为可以驱动的四个件；订单簿、Markdown 与「弹出层滚动即关」合进 main（#140、#133、#135）以后补上，现在是六个流程。

## 基线

- 照 [SKILL.md](../SKILL.md) 的 Launch 起服务，`$KUI doctor` 全 OK。
- 浏览器：系统 Chrome，无头，视口 1100×1500，`zh-CN`，时区 UTC；每条流程一个新的浏览器上下文，`localStorage` 是空的。
- 主题：Graphite（地址不带 `?theme=`）；要验 Console 加 `--theme console`。
- 文档站的演示数据写死在 `packages/react/gallery/`，没有种子要准备，也不会被流程改坏：刷新就回到初始状态。
- 不驱动不是这次 `start` 起的实例（`doctor` 的 `port` 一行要是 OK）。

## 操控约定

- 每条流程从刚打开的页开始，地址 `http://127.0.0.1:5196/?theme=graphite#/<页 id>`，等 `[data-gallery="<页 id>"]` 出来再动手。
- 定位先用 ARIA 角色和可见名字，其次 `data-slot`、`data-testid`、`data-col`；不用坐标和 Tab 次序。名字照抄，大小写、空格都不改。
- 一页有几个同类演示时先收到具体那个（地图里写了收到哪个）。
- 每一步记动作和动作后的状态，状态读属性（`aria-sort`、`aria-selected`、`aria-expanded`、焦点）和用户看得见的文字。

## 每个功能文件的格式

一级标题加一段话说用户看得见的行为，然后固定四节：

1. `Sub-features`：短 id 加一句话。
2. `How to get to it (user POV)`：每一个入口。
3. `Driving it with kui.mjs`：以「前置：」开头；每条是「用户动作 → 流程里的确切写法 → 能观察到的结果」，最后一条写证据。
4. `Gotchas`：会浪费一次走查、或让结果不算数的坑。

## 证明与跳过的写法

- 一次 `$KUI drive <流程>` 的 `report.md` 就是这条功能的证明：每步截图、动作后的状态、提交号。
- 地图里列了几个入口，就要走几个；只走了其中一个，报告里写明哪个没走、为什么，不算整条通过。
- 走不到的路径写试了什么、缺什么前置条件。

## 功能

| 地图 | 流程 | 覆盖 |
| --- | --- | --- |
| [SignalMotion 信号动效](signal-motion.md) | 手动 #/signal-motion | 18 项切换、重播、减少动效和键盘操作 |
| [数学质感 fx（#384）](math-fx.md) | `drive math-fx` | 段码变值只切差异段、几何标题逐笔进场、斜切转场盖满再换、两块画布背景暂停与减少动态效果时静止、画布像素 = CSS × DPR |
| [拓展 fx 第二批 A（#387）](fx2a.md) | `drive fx2a` | 冲击波能量守恒、景深环吸附最近一张、书脊阴影随角度单调、括号收拢贴合目标、流体背景屏外暂停 |
| [拓展 fx 第二批 B（#387）](fx2b.md) | `drive fx2b` | 气泡从尾尖弹出、按下位移 = 阴影高度差、离场后总高度守恒、滚动映射两端值、点阵显影阈值单调、描边长度 = 路径长 |
| [拓展 fx 第三批 B（#391）](fx3b.md) | 还没有流程，用 `shot` | 拖拽重排的落点与涟漪方向、键盘重排与播报、九种呼吸图案、半调显影铺满 |
| [按下与减少动态效果](motion-preference.md) | `drive motion-preference` | 按住下沉 2px 与高光消失、三档切换、system 跟系统设置、Portal 浮层拿到同一档 |
| [换主题不闪](theme-restyle.md) | `drive theme-restyle` | 页头换主题：颜色在换的那一帧落定、两帧后过渡恢复、关键帧动画照常转 |
| [审核时间轴](motion-review.md) | 暂无 kui 流程（Playwright 直接驱动） | 开关与 `?devtools=1`、拖动、回拖重建、逐帧、慢放倍率、未接驱动层的提示 |
| [A 股分析格子](ashare-analysis-tile.md) | `drive ashare-analysis-tile` | 主线展开 / 收起（弹簧）、页签重排、异动胶囊按下与筛选、涨跌配色切换 |
| [A 股件的最坏情况示例（第 3 批）](ashare-worst-case-3.md) | 还没有流程（手走） | StreakBadge、LimitStatus、BoardMark、MarketPulse、LimitUpTimeline、SentimentGauge 的负零不着色、取不到写「—」、认不出的代码、档边舍入、窄栏不一字一行、一万只按站收起 |
| [DataGrid 数据表](data-grid.md) | `drive data-grid` | 点表头排序（升 / 降 / 取消）、窄容器按优先级收列与「+N cols」展开收起 |
| [OrderTicket 下单面板](order-ticket.md) | `drive order-ticket` | 两栏算数、改杠杆、超可用报错、止盈止损模板、按风险算张数、开仓与平仓 |
| [MoveFeed 异动时间流（看板监控格，#468）](move-feed.md) | `drive move-feed` | 合并计次与悬停起止、相对时间、未读点与点行标已读、三档宽度、主值随涨跌约定换色而附值不变、筛选渐隐与窄格折行、新行闪一下、最坏情况不越界 |
| [DerivativesBoard 交易数据看板与加密异动](derivatives-board.md) | 还没有流程（手走） | 六张卡的周期按钮、悬停与键盘扫读、信息提示、空态，MoveFeed 的「只看当前品种」与 5 分钟涨幅 / 跌幅 |
| [弹出层](overlays.md) | `drive overlays` | Popover 与 Dialog 的点开、Esc 关、点外面关、焦点回到触发处；「滚动即关」：页面滚就关、侧栏滚不关、滚过后再开不关；连续性：弹层朝向触发器、触发器按住、菜单退场、morph、抽屉开着舞台后退 |
| [订单簿](orderbook.md) | `drive orderbook` | 买卖 / 只看买 / 只看卖三种模式、按 tick 合并档位、点一行给回调、占比相加恰好 100 |
| [Markdown 安全正文](markdown.md) | `drive markdown` | 回话渲染、HTML 当字、图片只写说明、外链新标签页、角标槽、文档模式的锚点与相对链接 |
| [Toast 弹出提示](toast.md) | 还没有流程（手走） | 视口 polite、warn / danger 单条 alert、弹出与叠放、带倒计时环与「撤销」的动作 toast |
| [加载状态：Loading 最短停留与 Button 进行中](loading.md) | 还没有流程（手走） | 骨架出了至少留 500ms、500ms 内到的不出骨架；按钮 300ms 后出转圈、至少留 500ms、宽度不变、进行中再按无效、刷新钮转整圈 |
| [Tabs 页签](tabs.md) | `drive tabs` | 点页签换内容、底块跟随、方向键切换、禁用页签；线型底线滑动、内容带方向、方向键即时 |
| [aria-value* 写十进制（#506）](aria-number.md) | 还没有流程（手走 + `browser/aria-number.browser.test.tsx`） | 属性不出科学计数法、残差写 0、大数展开、NaN 不写属性、普通值按键照常变 |
| [基础件的键盘（UI SDK）](primitives-keyboard.md) | 还没有流程（手走） | Switch / MorphToggle 空格与回车都拨动、Accordion ↑↓ Home End 走标题并跳过禁用的、回车展开收起即时（不播过渡）、Collapsible 回车、Radio 与 ChipGroup 方向键、data-state 在 |
| [选中块：换项才滑，尺寸变化直接落位](selected-pill.md) | 还没有流程（手走） | ToggleGroup sm、Pagination、FloatingNavbar、ThemeSelector、AiArtifact、PixelBrushCanvas：换项时选中块滑过去，收起目录 / 改视口后两帧内贴在选中项上 |
| [TagCombobox 带标签的多选](tag-combobox.md) | `drive tag-combobox` | 点字段开、点两项成标签、打字过滤并加强命中字、空输入退格两次删标签、标签换行时弹层下移 |
| [搜索框、时刻、取色、@ 提及（#544）](arc-pickers.md) | 还没有流程（手走 + `browser/arc-pickers.browser.test.tsx`） | Esc 先清字、时刻列表居中与首尾相接、跨零点时段、取色面与四种写法、存色挪与删、@ 插入与整块删、AiPromptInput 发出带 id 的字 |
| [Tabs 页签](tabs.md) | `drive tabs` | 点页签换内容、底块跟随、方向键切换、禁用页签 |
| [命令面板：行内说明与多步命令](command-palette.md) | `drive command-palette` | 行带说明与「2 步」徽标、进步骤页、勾选与全选三态、Backspace 退回、走完 onRun、焦点回触发钮 |
| [AgentRunDetail 运行详情与 AgentRunList](agent-run-detail.md) | `drive agent-run-detail`（列表手走） | 五种状态的刻度与动作钮、进度条语义、阻塞问题卡确认、完成后接着跑、详情与步骤键盘收起、运行列表点开 |
| [联动组与选组件](link-group.md) | `drive link-group` | 同组同步、选组菜单（打勾与每组品种）、进有品种的组、进空组带着品种走、不联动、键盘选组与 Esc、自选联动、十字线联动 |
| [RuleBuilder 规则构建器](rule-builder.md) | `drive rule-builder` | 条件树与回读、切 And / Or、同组换序（Alt+↑↓、拖动，跨组不落）、校验、动作与撤销 |
| [AgentDrawer Agent 档案抽屉](agent-drawer.md) | `drive agent-drawer` | 三种状态、页签、热力格读数与方向键、最近运行点行回调 id、列表点开抽屉 |
| [ToastStack 叠放提示](toast-stack.md) | `drive toast-stack` | 连推三条收拢、悬停展开、点「撤销」原地变状态、Tab 进叠层展开；拖动、计时暂停、最多条数、减弱动效、受控由 `e2e/toast-stack.spec.ts` 走 |
| [DateRangePicker 日期区间](date-range-picker.md) | `drive date-range-picker` | commit=apply 先挑再应用：状态字三档、悬停预览、Esc / 点外面丢草稿、应用、清除、键盘全程 |
| [Omnibox 万能框](omnibox.md) | `drive omnibox` | 页签与计数、AAPL 变标签与退格、问句收起与回车去问、行尾提示、预览卡、Ctrl+回车新标签 |
| [研究资料与日历](research-calendar.md) | `drive calendar-events`、`drive file-import`、`drive template-library` | 日历事件点与洞察、资料导入（进度、重试、移除、粘贴、链接）、模板库（搜索、键盘、就地编辑、复制、使用） |
| [TradingView 小组件四件](tv-widgets.md) | `drive tv-widgets` | SymbolInfo 报价与区间、SymbolOverview 页签 / 读数 / 区间 / percent 叠图、CrossRates 点格与键盘与热力、CompanyProfile 展开收起与空态 |
| [MarketBrowser 市场浏览器](market-browser.md) | `drive market-browser` | 点列头排序（升 / 降 / 取消）、搜索与无结果提示、星标进自选且不选品种、点行与 Enter 选品种 |
| [StrategyLauncher 策略入口](strategy-launcher.md) | `drive strategy-launcher` | 点卡、Enter / 空格打开、键盘逐张走、关风险提示 |
| [FloatingWindow 悬浮窗](floating-window.md) | `drive floating-window` | 开页内浮层、拖与方向键移动、Esc 关、状态不丢；真 PiP 路径手点验收 |
| [ComponentCatalog menu 样式](component-catalog.md) | `drive component-catalog` | 分组折叠、点行添加、灰行点不动、悬停与聚焦出原因、推荐一组 |
| [对照 Salt 补的七件](salt-gaps.md) | 还没有流程（手走） | Pill 改与删、SystemStatus 关闭、Calendar 选日与不可选日、ListBox 单选与多选、Link / Card / Panel 的样子 |
| [IntradaySeries 盘中分钟线](intraday-series.md) | 还没有流程（手走） | 悬停读全部序列、午休缝、左右轴、昨日虚线、缺分钟断线、键盘走分钟、切序列 |
| [状态点、复制按钮、用户菜单、带抓手的排序列表](arc-tools.md) | 还没有流程（手走 + `browser/arc-tools.browser.test.tsx`） | 换状态不挪旁边、复制成功与失败、菜单键盘与行内开关、退出等待、抓手拖动与方向键 |
| [IntradayChart 个股分时与 CandleChart 日 K](preview-charts.md) | 还没有流程（手走）；断言在 `browser/cn-preview-charts.browser.test.tsx` | 悬停读数框左右换边、键盘走读数、两套涨跌色、涨跌停线与竞价段、停牌断线与空态、compact 放进 28px 行、按容器宽度重画、最坏情况 |
| [A 股件的最坏情况示例](ashare-worst-case.md) | 还没有流程（手走） | FlowRace、AuctionStep、MiniKCardGrid、AuctionBarCell、ThresholdGap、IntradaySeries 的长名截断、负零不着色、临界舍入、单点看得见、一万行虚拟滚动；RangeScrubber 的未开盘、停牌留空、空态、窄栏；TradingDatePicker 的长假跨年、范围外跳回、空范围、窄栏 |
| [A 股首屏与竞价件](ashare-first-screen.md) | 还没有流程（手走） | 上涨占比三段、涨停瀑布与时间线联动、预测成交、竞价分档与点行看大图、最坏情况 |
| [GroupedTable 分组表](grouped-table.md) | 还没有流程（手走） | 组头行数与汇总、组按汇总排序、「其他」在最后、收起、换分组维度、组内排序 |
| [HeatTerrain 热力地形](heat-terrain.md) | 还没有流程（手走） | 平面 / 立体切换、拖动转视角、点柱子推近、复位、悬停读数、键盘 |
| [MatrixHeat 矩阵热力](matrix-heat.md) | 还没有流程（手走） | 悬停出值与原因、空格不着色、点表头给行 / 列排序、选中、键盘走格、发散色阶 |
| [HorizonChart 地平线图](horizon-chart.md) | 还没有流程（手走） | 全部行一起扫读、点选、换序、午休断点、缺值断线 |
| [MarginalPlot 边缘投影图](marginal-plot.md) | 还没有流程（手走） | 准线三块联动、投影高亮与读数、钉住、格子 / 等高线切换不丢准线、最坏情况 |
| [PercentileBand 分位带](percentile-band.md) | 还没有流程（手走） | 分位带与标注、当前点分位、悬停读值与分位、缺值断线 |
| [LineChart、BarChart、DonutChart 通用图](arc-charts.md) | 还没有流程（手走）；断言在 `browser/arc-charts-behavior.browser.test.tsx` | 走点读数、图例显隐、断线、正负着色、环的选中与隐去、表格视图 |
| [NewsFeed 新闻流](news-feed.md) | 还没有流程（手走） | 标题后的标签与来源数（悬停另见）、外部筛选、滚到底加载（加载中 / 出错重试 / 到底了）、分组小标题、bare 侧栏、1 万条虚拟滚动 |
| [SentimentCycle 情绪周期（fill 撑满格子）](sentiment-cycle.md) | 还没有流程（手走）；断言在 `e2e/cn-pack.spec.ts` | 传 fill 撑满定高父容器、走势区高与 viewBox 一致、数据晚到后高度与阈值文字正确、分项小线图铺满一行、不传 fill 照旧 |
| [Code 行内代码](code.md) | `readouts.browser.test.tsx` 的 `code` 用例 | 行内命令与标识符，连续空格、窄栏省略与全文复制 |
| [FreshnessBadge 新鲜度徽标与 SequenceNav 序列导航](freshness.md) | 还没有流程（手走） | 五种状态、悬停与聚焦出详情卡、点击与 Enter 重取、每秒走格；序列前后切、到头 aria-disabled 不循环、最坏情况 |
| [PeriodStrip 时段条与 FactList 事实表](period-strip.md) | 还没有流程（手走） | 点一格展开再点收起、没读数的格不展开、键盘 Tab 与 Enter、缺分钟断线、compact 并排、480 / 360 窄格、两套涨跌色、最坏情况；事实表的涨跌色与时刻 |
| [TierMark 分档信号条与 RuleTip 规则提示卡](tier-rule.md) | 还没有流程（手走） | 0–4 档与不分档虚线、按档给色、12 档与越界；悬停与 Tab 出规则卡、长原文折行、缺的行不画、Esc 收起、靠边换边 |
| [SourcedNumberCard 带出处的数字卡](sourced-number-card.md) | 还没有流程（手走） | 悬停与键盘开卡、换格、实色底不透、入场 120ms、涨跌约定切换、长口径折行、最坏情况 |
| [投研三件：财务报表表、同业对比表、估值带](research-fundamentals.md) | 还没有流程（手走） | 折叠科目、原值 / 同比 / 环比、更正标记；指标组页签、本公司置顶；估值带扫读与表格视图 |
| [OpStatus 操作状态行](op-status.md) | 还没有流程（手走）；断言在 `browser/operations.browser.test.tsx` | 五种语气一样高、进行中细条、走一遍时下面不挪、完成不染绿、截断出全文、最坏情况 |
| [InlineConfirm 就地确认](inline-confirm.md) | 还没有流程（手走）；断言在 `browser/operations.browser.test.tsx` | 点开测量高度展开、焦点落取消、Esc 取消、关上焦点回触发按钮、键盘直接到位、中英文与最坏情况 |
| [BatchProgress 批量进度条](batch-progress.md) | 还没有流程（手走）；断言在 `browser/operations.browser.test.tsx` | 四态、数到 1000 条与按钮不挪、窄两行按钮不掉行、读屏名、最坏情况 |
| [RatingPanel 技术评级三联](rating-panel.md) | `drive rating-panel` | 点周期与 ← / → + Enter 切周期、悬停与 Tab 聚焦出读数 |
| [SymbolNote 品种备注](symbol-note.md) | `drive symbol-note` | 悬停预览、点击与 Enter 钉住、编辑后保存、存空就是删除、Esc 收起与放弃草稿 |
| [SeasonalChart 季节性图](seasonal-chart.md) | `drive seasonal-chart` | 键盘读数（← / PageUp / End / Esc）、图例开关、表格视图、受控隐藏与最后一年关不掉、窄面板的布局 |
| [ContributionBar 分段贡献条（#484）](contribution-bar.md) | 还没有流程（手走） | 段宽 = 分 ÷ 满分、缺项不占长、不撞涨跌色的分类色、悬停与键盘联动拆解卡、负贡献斜纹与超满分竖线、最坏情况 |
| [BreakdownCard 拆解悬停卡（#484）](breakdown-card.md) | 还没有流程（手走） | 数字列等宽右对齐、当前行高亮、缺项原因跨列告警色、卡宽跟着表走、贴着锚点避开视窗与固定栏 |
| [UpFlatDownBar 涨平跌三段条（#484）](up-flat-down-bar.md) | 还没有流程（手走） | 按占比画、data-updown 切换涨跌色互换、全 0 空轨道、读屏念三数与占比 |
| [图纸原语与作废行（#460）](sheet-primitives.md) | 还没有流程（`shot` 加手量） | 图纸外框与标题栏、尺寸线截断与挪到线外、引线避让与藏起、比例尺刻度字、斜线填充；DataGrid 作废行的划线、降灰与读屏名 |

## 待补

三件（订单簿、Markdown、弹出层滚动即关）已随 #140、#133、#135 合进 main，地图与流程见上表。走查里撞到的两个走不到的路径记在各自地图的 Gotchas：订单簿的空簿状态（演示数据始终有档位）、弹出层自己里面滚（文档站上的浮层都装不满一屏）。

还差一件，补法同上：

| 件 | 等哪个 PR | 合并后要补什么 |
| --- | --- | --- |
| 对照 Salt 补的七件 | XartLab/KatanaUI#104 的补件 PR | 写 `flows/salt-gaps.mjs`，把 [salt-gaps.md](salt-gaps.md) 里手走的几步变成 `drive salt-gaps` |

## 已走过的记录

| 日期 | 提交 | 走了哪些 | 结果 | 记录 |
| --- | --- | --- | --- | --- |
| 2026-11-23 | `c9634db` | 四条全走 | 全部 PASS | XartLab/KatanaUI#143 |
| 2026-11-23 | `ca45f81` | 六条全走（含新增的订单簿、Markdown、滚动即关） | 全部 PASS | XartLab/KatanaUI#143 |
| 2026-11-23 | `c3eb2c28` | `link-group`（Graphite，十一步；合并前的工作树另走过一次 Console） | PASS；把选组件进组时的 joinLinkGroup 注释掉，第 06 步 FAIL（迷你图进空的组 C 后不再是 DDD） | XartLab/KatanaUI#162 |
| 2026-11-23 | `3281e887`（`feat/150-rating-panel` 合入 main 后） | rating-panel、symbol-note | 两条 PASS；各做一次改坏，变红后还原 | XartLab/KatanaUI#159 |
| 2026-11-23 | `feat/150-rating-panel` 周期一排改 rovingFocus 后 | rating-panel | PASS 7 步；把 `rovingFocus` 改回 false，第 03 步（→ 到 5m）变红，已还原 | XartLab/KatanaUI#159 |
| 2026-11-23 | `b0928449`（`feat/147-seasonal-port` 合入 main 后） | seasonal-chart | PASS；做了一次改坏，变红后还原 | XartLab/KatanaUI#169 |
