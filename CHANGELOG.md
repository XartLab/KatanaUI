# 更新日志

写给用组件库的人（KATANAview 与别的项目）看：升级之后能多做什么、哪里的行为变了、要不要改调用。
格式照 Vela 的更新日志规则（#398）：新的在上；发过的版本那一段不再改，新改动只写进 `[Unreleased]`，发版时把它改成版本号；
每段只放有内容的 `Added` / `Changed` / `Fixed`；破坏性改动在条目里写 _（Breaking：改了什么，怎么改）_；不写内部模块名与重构、测试、CI。
0.6.0 及更早的改动见 git 历史与当时的发版 PR（#259、#298），这里从 0.6.0 之后记起。

## [Unreleased]

### Added

- 联动组状态 `LinkGroupState` 新增 `hoverPrice` 与 `useHoverPriceLink` 钩子：`OrderBook`、`DepthChart`、`OrderTicket` 放进同一 `LinkGroupProvider`（指定 `dataLink` 组名）后，悬停盘口档位、深度曲线或下单价位框会自动同步当前所在价（盘口高亮对应合并档位、深度图画出十字线或范围外边缘提示、下单面板在价格标签行只读显示悬停价），未进联动组时保持独立、原有调用无需改动。

- `SearchField` 补齐列表首行样式（`variant="ghost"`，默认 `outline`）、大号高度（`size="lg"`，36px；原有 `sm` 26px、`md` 30px 不变）、回车提交（`onSubmit`）与 ↑ / ↓ 进入下方列表（优先按 `aria-controls`，`ghost` 紧邻列表时自动定位）；禁用时整框统一衰减，空白 `labels.clear` 不画清除钮。原有调用无需改动。

- 新增 TwoWayRank 两边对着排的名次表：左右各一份（流出对流入、跌幅对涨幅），两边共用一个刻度，可点选一行。
- LimitLadder、RangeScrubber、TurnoverForecast 认 `EmphasisProvider value="compact"`，在看板小格子里画紧凑版：连板天梯名称在前、行高 24px、不画上面的读数；区间时间轴不带框、跟读数排一行；预测成交铺满给的高度。不包就照旧。LimitLadder 的个股可带 note（「6 天 4 板」）。
- Scrubber 也认 `EmphasisProvider value="compact"`：读数在左、一条细线、一个圆把手，只占一行。

- `PopoverContent` 的 `material` 多一档 `window`：带左栏的大窗用，圆角 `--radius-window`（20px）、底比菜单实一点。
- 浮层照 TradingView 现在的磨砂半透明：菜单底 75%、模糊 11px、圆角 10；对话框底 85%（`--glass-window-bg`）、模糊 15px、圆角 12。

### Fixed

- 菜单、下拉、右键菜单不再在触发钮旁边留一个隐藏节点：之前它会让使用方的 `:last-child` 选错元素，窄屏上按钮会消失。
- 热力图用单色分档并区分零值与缺值，图线、资金流、实值期权、批选行和键盘焦点更易辨认，独立使用组件时按钮不会再露出浏览器灰底。
- 改单框保留原价精度，回车不再误改价格，逗号分组和小数有歧义时请用无分组的点号小数。
- 下单面板按开平仓和计量方式分别保存草稿，切换退出单位时清空对应输入，方向错误或换算失败的止盈止损在框旁提示并阻止该方向开仓。
- 下单数量按十进制步长向下取整，微小步长的价格和数量保留完整精度，兑换面板不再把微额显示成零。
- 数字框逐键输入百分比与粘贴按同一基数计算，日期范围收到新值时丢弃旧的半填输入。
- 持仓和委托表的数字列按数值排序，分组表格的全选与跨组多选跳过标题。
- 缩减数据时斜率图和山脊图清除已移除项的读数，期权链、收益表、热力图与文件树保留键盘入口。

- LimitLadder、DataGrid、TwoWayRank 可点的行按下时底色亮一档、不位移；DataGrid 正开着的行（rowState.isOpened）除了左边强调条也加底色。
- LimitLadder 放在 560px 以下的窄处时收起开板与行业两列，不再左右滚。
- TurnoverForecast 的序列没给昨日同时刻时不画「比昨日同时刻」那一段。点多于 60 个时只画选中的圆点，不再连成一条粗线。
- LimitLadder 的涨幅是 NaN（没给）时写「—」，不再写「NaN%」。
- 随包字体补上希腊字母 μ（U+03BC）：读数与比例尺里的「μm」「μs」不再有一个字落到系统字体。

- 紧凑旭日图首次显示完整分布，下钻和返回仍有过渡动画。关闭弧形标签时改用细环，给中心读数留出空间。
- 窄表放宽后自动恢复优先级列。内容自适应高度且无滚动上限的表不再为竖向滚动条预留空位。
- 市场热力图只在代码能放下时显示文字，新闻流在折行临界宽度不再多留一行。回报耗时与旭日图的读屏名称包含当前读数。Paper 主题的小字涨跌色沿用高对比状态色，红涨与绿涨仍可切换。
- 事件时间轴的标记缩放遵循界面动效设置。窄屏的批量操作、分组表示例随容器收窄。

### Added

- 行情可用条 `UptimeBars` 可按每段观测时长显示和统计可用率，跳过未知时段，支持键盘选中中断时段。
- 新增行内代码 `Code`，可选带底色或纯文本。窄栏截尾时仍能选中并复制完整命令。

## [0.9.0] - 2027-01-01

### Added

- 新增 SignalMotion，提供 18 种单次播放的信号动效，切换 variant 或修改 React key 可重播。
- 徽标包新增 `drawn({ draw })`：没有 logo 的股票当场画一枚，配合 `@xartlab/company-marks` 用，放在来源的最后。
- A2UI 里的 `KatanaDataGrid` 和 React 的 `DataGrid` 都能与蜂群图、分支图、交接回放和洞察卡共享当前成交。点击行或按 Enter 会定位同组图表。在图上选择成交，表格滚到对应行，保留键盘焦点和批量勾选。数据支持 `@path` 更新，选择和框选事件可回传宿主。
- 成交表、事件时间轴、分支图、蜂群图、交接回放和洞察卡在 `LinkGroupProvider` 上声明一次 `dataLink` 就能联动。选中一笔成交，同组组件跟随，时间相同的两笔仍可分别定位。自定义列名可用 `fields` 映射。原有调用不需要改动。
- 题材卡的成员可带 mark，在名字前放公司 logo。
- 执行分析可按 executionMethod 联动图表、台账与成交明细。切换策略时清除旧的执行方式。
- useDataLink 在同组表格、图表和洞察卡之间共享选中项，自动识别账户、策略、品种和成交等常见列。可映射异名列、框选数值与时间，切换上级时清空原有下钻。
- AiInsightCard 将读数、对照曲线、变动贡献和追问放在一起，支持流式解读与停止。Beeswarm 可切换分组并框选单笔，BranchGraph 和 AgentHandoffs 可查看分支与回放交接。
- ComparisonMatrix 可以聚焦列和只看差异。SortableTable 支持数值排序与键盘多选，Sunburst 下钻时保留层级过渡。
- DistributionBars 的 bins 除了数组也收 { items, countPosition, brush }，可把柱顶数字换成共用刻度。搭配 blocks 的 useDistributionBrush 可单击、拖选或按 Shift 与方向键扩选，并用 Esc 清除范围。原有调用保持不变。
- 用 EventTimeline 的 selectedId 和 DataGrid 的 revealRow 可从成交表定位时间轴，也能从时间轴滚到对应行，保留键盘焦点。同一时刻的事件可以逐个查看。
- EventTimeline 拖动时预览时间与条数，松开后可放大选区并联动表格和逐条导航。DataGrid 用 keepVisible 保留操作列，末列加 stickyEnd 可在横向滚动时固定在右侧。可在表头全选当前数据行，按 Shift 配合上下键、Home、End 扩选或缩选。DistributionBars 在窄格可用键盘逐档读数。
- 新增 NotificationCenter，支持分组、未读筛选、展开详情和批量标记。
- 新增 WorkspaceLibrary，模板支持工具名搜索、分组、收藏和布局缩略图，面板可先预览再加入工作区。
- 新增 PeriodPicker 与 KatanaPeriodPicker，按财报频率选择起止期，支持 A2UI 数据绑定。
- 新增 OptionsSurface 期权曲面，支持横拖选价差并联动损益与风险指标。新增 Streamgraph 流图，支持切换系列和键盘逐点读数。原有期权链无需改动。
- **`StatusDot` 状态点。** 连接、策略运行、在线状态的小记号加字，五种状态的形状各不相同；`reserve` 占住最长的字，换状态时旁边不挪。
- **`CopyButton` 复制按钮。** 在原地显示已复制或失败，宽度不变；`onResult` 可接 `CopyToast`。
- **`UserMenu` 用户菜单。** 顶栏账户菜单：身份、去处、行内开关（主题、在线状态）、退出登录（可等 Promise）。
- **`DropdownMenuRadioItem` 加 `variant="bare"`。** 同 `DropdownMenuCheckboxItem` 的 `bare`：不带行的皮肤与勾选列。
- **`DragRipple` 可以带抓手。** 给 `labels.handle` 后每行出一个抓手：只从抓手起拖、触屏也能拖、抓手上按方向键挪一格、Home / End 挪到头尾。不给时不变。
- **通用的折线、柱状、环形图（#543）。** `LineChart`（实线、虚线、点阵面，缺数断开）、`BarChart`（并排几组、按正负或逐根着色、均值线，纵轴总从 0 起）、`DonutChart`（小份折进「其他」、中心读数、点图例重新分环），都从 `@katana-ui/react/quant` 引，带图例、提示窗、三种状态、变矮三档与表格视图。要大号当前值与涨跌幅仍用 `KpiChart`。
- `useScrubber` 加可选的 `page`：给了就多认 ↑↓ 与 PageUp / PageDown，一页走这么多格；不给照旧。
- **`SearchField` 搜索框。** 放大镜、位置常驻的清除钮、Esc 先清空，`trailing` 放条数。新写的搜索框用它，不用再手拼 `Input type="search"`。
- **`TimePicker` 时刻选择。** 逐段打字加按步长列出的时刻，`range` 可跨零点（夜盘）；值是 `HH:mm`。
- **`ColorPicker` 取色。** 给图表线与指标配色：取色面、色相与不透明度、四种写法、吸管、与底色的对比度、可存可拖的颜色；回调一律给小写 hex。
- **`MentionInput` @ 提及，`AiPromptInput` 加 `mentions`。** 打 @ 选品种、策略，提及是一整块、带 id。`AiPromptInput` 的草稿仍是字串，提及写成 `[@名字](类别:id)`，用 `mentionsFromText` 读回；不传 `mentions` 与原来一样。
- **`CountBadge` 加行内数字与纯装饰形态。** `variant="inline"` 把数字画在文字后（不贴角、不占位），`status="neutral"` 是中性灰调；`label` 可不给——不给时只画数（`aria-hidden`、不播报），数由宿主元素的读屏名承载。给了 `label` 的旧调用照旧播报，不用改。
- **`KeyStats` 加一行紧凑排法、逐项可切换与副行节点。** `layout="inline"` 是一行排法（标签在数值左、副行在数值后、标题只给读屏）；单项可给 `pressed`/`disabled`/`onPress` 变成可切换钮（`aria-pressed`，与顶层 `onSelect` 并存时本项优先），`sub` 可放节点（能放上色文字）。不给这些时与原来一样，不用改调用。
- **`MetricCard` 卡片补数值上色、标签口径、缺值原因与小标。** `trendTone="signed"` 时当前数值按正负上涨跌色（走势线同 `direction`）；`labels.labelTitle` 写在标题的 `title` 上，`labels.missingReason` 缺值时画「— 原因」并作数值格 `title`；`note` 在卡片上画在标题旁（原先只在瓦片画）。不给时与原来一样，不用改调用。
- **`MiniKline` 加独立小图的 `frame`。** `frame.width/height` 定 viewBox（拉伸时线宽不变）、`frame.hitIndex` 按位置标命中（不靠 `time`）、`frame.label` 给整句读屏名、`frame.emptyText` 定不足两根时的空态；均线与量柱照画。不给 `frame` 时与原来一样（120×56、`labels` 拼名、一根照画），不用改调用。
- **新件 `HeatTerrain` 热力地形（#554）。** 行 × 列的一份计数，平面是写着数的热力图，立体是能转、能推近的柱子地形，来回切换是同一个镜头压平或立起来。颜色用 `--k-ht-color` 改。
- **`HorizonChart` 能当一天的板块轮动图用（#552）。** `formatX` 除了函数还能给 `HorizonAxis`：刻度、时段断点（A 股午休）、最新一格（盘中后面还没到的不算）、受控扫读、读数行只给读屏。行可以给 `selected` 与 `onSelect`；`tooltipMode` 多一个 `none`；行序变了行滑到新位置，换带数时色带折叠展开，换数据时形状连续变过去；`useFlipList` 多一个可选的 `layout`，行高跟着变时直接到位；名字与数值两列的宽用 `--k-hz-label-w`、`--k-hz-value-w` 改。新件 `HorizonLegend` 写出两端满刻度。不用改调用。
- **个股分时 `IntradayChart` 与日 K `CandleChart`（#536，从 KATANAview #2986 的个股预览与 #2981 的自选小图搬来，`@katana-ui/react/cn`）。** 分时：昨收虚线、以昨收为轴心对称的纵轴（给 `limits` 时至少到涨跌停）、基准上下两色的面积、均价线、逐分钟量柱、上下沿写价与涨跌幅，横轴是 A 股时段（午休压缩、有 09:15–09:25 的点就画竞价段）。日 K：蜡烛（一字板按前收定涨跌）、均线默认 5 / 10 / 20（按全部历史算）、均线读数行、区间最高最低价、量柱；根数多时只画放得下的最后一段。两件悬停或聚焦后 ← → 出读数框（框在光标的另一半边），按容器实际宽度出图；`variant="compact"` 给表格行内（24–32px，不悬停、不写刻度）。数据与文字都由调用方传（`labels` 必填），`format` 有不带文字的默认。KATANAview 升版后可以删掉 `src/ui/PreviewIntraday.tsx`、`PreviewCandles.tsx`，自选的「分时 / 日 K 小图」列换成 `variant="compact"`。
- `candleShapes`（cn）多一个可选参数 `domain`：给了就按它定纵轴（把均线也包进来），不给照旧。
- **时段条 `PeriodStrip`（#534，从 KATANAview #2980 搬来，`@katana-ui/react/quotes`）。** 一天切成几段，每段一格：段名、时间范围、迷你走势、读数（涨跌色跟 `data-updown`）、一个词、一行脚注；点一格展开、再点收起（`value` / `defaultValue` / `onValueChange`），展开的内容由调用方画在条下面。没读数的格给 `muted`（虚线、不能展开），几条并排比用 `variant="compact"`；条宽不到 480px 收起时间范围，不到 360px 收紧内距。格子类型叫 `PeriodStripCell`（`quant` 里已有一个 `PeriodCell`）。另有事实表 `FactList`（同一出口）：展开明细里「标签 + 等宽读数 + 时刻」一行一项的 `<dl>`，项是 `{ label, value, tone?, note? }`；KATANAview 手写的 `.kc-rp-facts` / `.kc-rp-fact` 可以换成它。KATANAview 可以删掉 `src/ui/PeriodStrip.tsx` 与 `.kc-period-*`：`selected` / `onSelect` 改名 `value` / `onValueChange`，`compact` 改成 `variant="compact"`。
- **分档信号条 `TierMark` 与规则提示卡 `RuleTip`（#537，从 KATANAview #2995 搬来）。** `TierMark` 用几格由低到高的竖条说「第几档」：`level` 亮几格（0 到 `steps`，默认 4 格），`null` 是不分档、每格画虚线；亮格颜色给 `color`（默认 `currentColor`），默认是装饰，单独出现时给 `label`。`RuleTip` 包在规则徽记外面，悬停或聚焦弹出几行的卡：`name`、等宽的 `expression`、可选的 `note` 与 `basis`；卡带 `k-tip` 类。KATANAview 可以删掉 `AuctionTierMark.tsx`、`AuctionRuleTip.tsx` 与 `.kc-as-mark*`、`.kc-as-tip*`，档位到格数的映射与档位色留在应用里传进来。
- 正式构建里，自选、报价表、数据表、连板天梯重新排序时，行会滑到新位置；以前动画太短，看上去是直接跳过去。
- 正式构建里，自选、报价表、数据表、连板天梯重新排序时，行会滑到新位置；以前动画太短，看上去是直接跳过去。
- **默认主题 Graphite 与 Paper 换成 TradingView 网页版的配色**（2026-12-29 实测）：纯黑 / 纯白底，强调色蓝 `#2962ff`，涨 `#089981`、跌 `#f23645`，订单簿买蓝卖红。主题 id 与调用方式不变。

### Changed

- 同业卡片（`PeerCards`）的横向列表松手后停在原处，不再自动吸到卡片边上。调用不用改。
- `TemplateLibrary` 的搜索框换成 `SearchField`，图标与字的位置差 1px 以内，不用改调用。
- 图表的十字线带一点滑：线、浮窗、当前点一起滑到下一格，读数立刻换。K 线图不变。减少动态效果时直接到位。

### Fixed

- 窄表放宽后自动恢复优先级列。内容自适应高度且无滚动上限的表不再为竖向滚动条预留空位。
- 市场热力图只在代码能放下时显示文字，新闻流在折行临界宽度不再多留一行。回报耗时与旭日图的读屏名称包含当前读数。Paper 主题的小字涨跌色沿用高对比状态色，红涨与绿涨仍可切换。
- 事件时间轴的标记缩放遵循界面动效设置。窄屏的批量操作、分组表示例随容器收窄。
- 页面元素多时，切页签、换内容更快：按钮和间距的重置规则不再让每个元素把一长串条件试一遍。外观不变，调用不用改。
- 一屏有很多走势线时，新数据一起到不再卡一下。
- DataGrid 在页面与容器同时缩放时拖列宽跟随指针，取消拖动保留原宽。分支图的悬停提示也跟随缩放。
- 用键盘读期权价差、分布柱和洞察曲线时，移过图表的鼠标不会改掉键盘选择。
- 正式构建里，自选、报价表、数据表、连板天梯重新排序时，行会滑到新位置；以前动画太短，看上去是直接跳过去。
- 选了减少动态效果时，市场热力图换位和放大用缩短后的时长；以前正式构建里照旧播满。
- `DateTimeInput` 时刻没填时两段是空白，现在显示占位线。
- Paper 主题下图表浮窗的字看得清了，以前是深字压深底。
- `HorizonChart` 值小的几档以前在深色底上几乎看不见，现在看得清，值最大的一档用全饱和色；含汉字的长行名截断时有省略号。
- 文字对比度：Console、Paper、Dim 三个主题的次级文字略调亮或调深到 ≥ 4.5:1；15 处原先用第三级灰写的文字改用次级文字色；矩阵热力格的涨跌底色整体变浅，字读得清。
- 无障碍：新闻流股票胶囊与文件上传区的可访问名称现在包含屏幕上看得见的字。
- 切换整页内容时卡顿更短：分段控件拆掉、可重排的表与新闻列表挂上时，不再逼浏览器当场重算整页；关着的提示框也不再逐个元素读样式（UI SDK 升到 0.1.0-beta.26）。外观、动画与读屏文字不变。
- `ToastStack`：点完「撤销」马上移开鼠标，提示照样到时自己收，不再一直挂着。

## [0.8.0] - 2026-12-19

### Added

- **`LimitUpSealChart` 与 `FormulaPanel` 有加载与出错状态。** 新可选 `loading`、`loadingText`、`error`（同 `LimitLadder`、`KpiChart` 的图表契约）：200ms 后出加载标记、根上 `aria-busy`；出错盖住加载与空，可给原始错误与重试。封板图的标题照留。
- **窄格子里的涨跌分布（#512）。** `DistributionBars` 柱顶家数按实测列宽自动分三档：放得下照旧一行；放不下但隔一列放得下就奇偶档错开上下两行（家数那一行 16 → 32px：`height` 是数时件整体高出 16px、柱满高不减，只在列宽跨过阈值时变；`height="fill"` 时从柱区里扣，扣完柱满高不到 36px 就不写家数），取不到与 0 的档贴基线；再窄柱顶不写，每列悬停与读屏写「档名 家数」，汇总行照旧。210px、11 档的格子里不再挤成「130200」。`MarketPulse` 加 `distHeight`（`number | 'fill'`，默认 52 不变）：`'fill'` 时分布柱吃掉全景条留给它的高（全景条要有确定的高），最矮 36px；五个大数放不下一行时整项折行。KATANAview 里盖 `.k-dist-plot { height: auto !important }` 与 `--k-dist-h` 的覆盖可以删掉，改传 `distHeight="fill"`。不用改调用。

- **换主题不闪：`installThemeRestyle()`。** 应用启动时调一次；之后根节点或任意子树的 `data-theme`、`data-updown`、`data-density` 一变，这一帧里所有 CSS 过渡时长为 0，颜色直接落到新主题，下一帧恢复（关键帧动画照常）。不调的话行为不变。
- **带出处的数字卡 `SourcedNumberCard`（#469，KATANAview #2854 的同名件搬进来）。** 表格里一个数的悬停卡：名字与值（等宽数字）、几行「名：值」（`rows` 的值里写 `\n` 换行）、`notes` 补充、`footer` 键盘提示；带方向的值给 `tone`，不给就不染色。只管样子，放进你自己的 `PopoverContent`（`variant="bare" material="solid" className="k-mat-overlay"`），入场自动是 120ms。KATANAview 换用后删掉 `src/ui/SourcedNumberCard.tsx` 与 `ui.css` 里的 `.kc-numcard*`。
- **浮层的实色材质 `material="solid"`（`PopoverContent`、`HoverCardContent`，类型 `OverlayMaterial`）。** Graphite 下不透、不模糊，边与阴影照旧；数据卡压在表格上时用它，不用再写选择器盖主题的玻璃。默认 `glass` 不变。
- **操作反馈三件：`OpStatus`、`InlineConfirm`、`BatchProgress`（来自 KATANAview 的数据集操作与数据体检）。** `OpStatus` 是按钮下面的一行状态（进行到哪、结果、失败原因，进行中可带 2px 进度条），五种语气一样高、空闲也占位，下面的内容不跳，长句截断时悬停出全文。`InlineConfirm` 是不开对话框的二次确认：逐条写影响与末句，焦点落在「取消」，Esc 取消，关上后焦点回到触发按钮；一直挂着并切 `open` 时走与 `Collapsible` 同一套测量高度的展开。`BatchProgress` 是批量操作的标题、计数、进度条、按钮与小结，计数按总数位数占位、数字变宽时不挪，窄于 320px 时两行；`formatCount` 可加千分位。文字都由调用方给。KATANAview 里的 `src/ui/OpStatus.tsx` 等三个文件接口相同，可以直接改成从 `@katana-ui/react` 引。
- **分段贡献条 `ContributionBar`、拆解悬停卡 `BreakdownCard`、涨平跌三段条 `UpFlatDownBar`（#484，KATANAview 的 ContributionBar、LeaderCard 与 `.kc-bs-split` 搬进来）。** 前两件从 `@katana-ui/react/quant` 出，`UpFlatDownBar` 从 `@katana-ui/react/quotes`（`quant` 也再导出）出。`ContributionBar`：段长 = 贡献 ÷ 满分，`null` 不画不占长，`active` 高亮一段、其余变淡；读屏名带各段的数；给 `onActive` 后可聚焦，← → / Home / End 在段间走、Esc 回到整根；负贡献画成斜纹（实心部分 = 净分），超满分截在末端并在右端画一道竖线；配纯函数 `layoutContribution`、`describeContribution`。`BreakdownCard`：表头与每行的数都由你格式化好传进来，缺项给 `missing` 一整句；给 `anchor` 就自己贴着锚点放、避开视窗与固定栏，自己放就用 `placeBreakdownCard` 算 `left` / `top`。`UpFlatDownBar`：涨跌色跟 `data-updown`，全 0 只画空轨道，读屏名默认念三数与整数占比（`upFlatDownShares`），旁边写了数就给 `decorative`。所有文字都由你传，默认英文。KATANAview 换用后删掉应用里的 `.kc-cb*`、`.kc-bs-card*`、`.kc-bs-split`。
- **跟涨跌色同屏时的分类色顺序 `TONE_SAFE_SERIES` / `assignToneSafeSeries`（`@katana-ui/react/quant`）。** 蓝 series-2、黄 series-5、紫 series-4、浅灰、青 series-6，第 6 个起折进 series-other；不用会被读成涨跌的 series-1 / 3 / 7。数值与理由在文档站「基础 → 颜色」。

- **风场草地 `WindField`。** 一片定向草丝被底风和一对反向旋转的旋翼涡吹弯，旋翼对 16 秒走一圈 8 字，掠过河道时水面起同心波；默认约每 100 px² 3 根，`density` 可加到 10 万根。`still={{ time }}` 定格到某一秒，`rotors`、`stream`、`wind`、`colors`、`flowers` 可调，`onFrame` 每帧回传飞行状态好叠加别的画面；需要 WebGL2，没有时只留 `children`。
- **切片叠层 `SliceStack`。** 俯视像素切片从下往上叠出体积，`explode` 把层拉开看结构；`prepareSlices` + `drawSliceStack` / `drawSliceShadow` 能画进任意 2D 画布，`sliceToScreen` 算挂件位置。文档站的风场页用它画了一架倾转旋翼机，跟风眼同步、悬停时拆层。
- **边缘投影图 `MarginalPlot`（#460 M2，从根出口 `@katana-ui/react` 出）。** 一张二维格（`data.z` 行主序，可带 `x`、`y` 刻度，NaN 是缺值）加顶部、左侧两条沿轴聚合的投影，十字准线三块联动，选中的那一列、那一行在投影上高亮并写值；`view` 选格子或等高线（件里一键切换，准线不丢），`reduce` 选 sum / mean / max，`size` 三档，`levels` 给等高线条数或具体值，`status` 走图表的加载 / 空 / 出错。方向键移准线、Shift 大步、Enter 钉住、Esc 取消，读屏播报坐标、格值与两条投影值。格多于主图像素时按 bin 聚合，画在画布上，500 × 500 也不为每格建节点。文字与格式化都在 `labels` 里。
- **图纸原语（#460）：`SheetFrame`、`Dimension`、`Leader` / `Leaders`、`ScaleBar`、`HatchFill`，从根出口出。** `SheetFrame` 是页面级外框：四角对位标记、正文槽、底边标题栏（标题、副标题，图号 / 页码 / 文件号这类字段由你传名字与值，`sheetNumber(2, 3)` 写「02 / 03」），`variant` 三种、`size` 三档。后四件画在你自己的 `<svg>` 坐标系里（图表或图纸都行）：`Dimension` 尺寸线，读数量宽后把线截断、放不下时挪到线外；`Leaders` 一组引线，标签按纯函数 `layoutLeaders(items, bounds)` 排开，互不重叠、不出界，放不下的不画；`ScaleBar` 按「每单位像素」画分段比例尺；`HatchFill` 把任意形状填成剖面线（节奏同 `--hatch`）。读数一律等宽 tabular，缺值画「—」，包里不带文案。
- **`DataGrid` 作废行。** 新加 `isVoided(row)`：为真的行整行降灰、字划线，行上带 `data-voided`，读屏在行首读 `labels.voided`（宿主传「已作废」，默认 Voided）。只改样子，照样能选、能点、能排序；不传时不变。
- **`MoveFeed` 能当看板的监控格用（#468，从 KATANAview 的「监控通知」格搬回）。** 都是可选项，不传时只有样子变（见 Changed）：
  - `merge`：同一品种同一类型合成一行，名称后写 ×N，行上是最近一次的数值与时刻，悬停写「几点起，最近一次几点，共 N 次」（`labels.merged`）。
  - `timeFormat="relative"`：时间写「刚刚 / N 分钟前 / N 小时前」（`labels.ago`，条目要给 `at` 毫秒），悬停看钟点；`now` 不给时件自己每 15 秒读一次钟。
  - `MoveItem.unread`：未读点（读屏名 `labels.unread`）与加粗的名称；`onSelect(item, row)` 多给整行，`row.ids` 是合进来的全部 id，拿去标已读。
  - `height="fill"`：撑满定高的格子。按宽度自动分档：不到 420px 收起价格，不到 300px 折成两行、收起代码、筛选折行。
  - 主值与附值分开：`MoveItem.price` 是附值（不上色，可用 `labels.extra` 加「成交」这类字），`detail` 让主值写字（告警的条件，不上涨跌色，方向色只给涨跌幅）。
  - 新的随包类型 `resealed`（回封）、`sectorSurge`（板块异动）、`priceAlert`（价格告警，info 色，不染涨跌）；纯函数 `mergeMoves`、`ageOf`、`moveMain`、`movePrice`、`moveMoment`、`moveSubject`。
- **`Tag` 加涨跌语气与最大宽度。** `tone="up" | "down"` 读涨跌色、跟最近的 `data-updown` 换红涨绿跌或绿涨红跌；`tone="info"` 给告警这类不是方向的标记；`maxWidth` 超出截断加省略号，纯文本的全名进 `title`。导出类型 `TagTone`。
- **Breaking**　`MoveTone` 多了 `'alert'`：对它做穷举映射的代码要补一项。
- **`MoveFeedLabels.row` 不再用（@deprecated，下个版本删）。** 行的读屏名改成取行上看得见的字、次序跟看到的一样（WCAG 2.5.3）；传了也不报错。

- **`LimitUpSealChart` 与 `FormulaPanel` 有加载与出错状态。** 新可选 `loading`、`loadingText`、`error`（同 `LimitLadder`、`KpiChart` 的图表契约）：200ms 后出加载标记、根上 `aria-busy`；出错盖住加载与空，可给原始错误与重试。封板图的标题照留。没有数据时空、加载、出错三态一样高（主体 160px）；刷新时照传旧数据再设 `loading`，外框高度不变。`FormulaPanel` 的搜索框在加载与出错时留在原处。
- **A 股选股。** `MiniKline` 与 `MiniKCardGrid` 共用 MA5/10/20、成交量柱和命中日标记。`FormulaPanel` 支持按组和名称搜索，`FormulaConditions` 可单独展示实际值、比较符、阈值和通过、失败、缺数三种结果。
- **A 股复盘。** `LimitUpSealChart` 逐股展示折叠午休的封板时段。`ThemeCard` 可传首板与炸板家数，悬停或聚焦成员可读详情。`TurnoverForecast` 可传 `series` 拖动回看预测与昨日基准，省略时沿用原外推算法。
- **梯队与跌停状态。** `LimitLadder` 的 `history.firstBoard` 传首板家数，`history.completeness` 传 0–1 比例。`direction="down"` 配 `DownLadderLabels` 展示连跌层级和 `ladderDownSummary` 汇总。`LimitStatus` 支持连续跌停、翘板和止跌。
- **Breaking**　`LadderStatus` 和 `LimitStatusKey` 的穷举映射需补上 `priedOpen`（翘板）和 `stopped`（止跌）。`LimitLadderProps` 现在按方向区分文案，原先用 `interface Props extends LimitLadderProps` 的包装组件请改用 `type Props = LimitLadderProps & { ... }`。

- **`NewsFeed` 标的胶囊带现在的涨跌幅。** `symbols[].change`（百分数，调用方给）：`symbolStyle="chips"` 时代码后写 `+3.47%` 这样的带符号两位小数，红绿只给这个真实涨跌；`null` 写「—」；默认的叠放徽标不写字，涨跌幅进读屏名与悬停。不给 `change` 时样子不变。

- **A 股首屏与竞价件（#434）：上涨占比表盘 `BreadthDial`、涨停瀑布图 `LimitUpWaterfall`、预测成交读数 `TurnoverForecast`、竞价评分分档 `AuctionTierFilter`，都从 `@katana-ui/react/cn` 出。** `BreadthDial` 把上涨、平盘、下跌三段铺满半圆或整环，中间写上涨占比；`LimitUpWaterfall` 按分钟累计在板家数，封板往上、炸板往下落，`activeMinute` 跟 `LimitUpTimeline`（新加的同名 prop 与 `onActiveMinuteChange`）联动高亮同一分钟；`TurnoverForecast` 写两市成交额对昨日同一时刻的比与全天预测（有昨日数按同时刻比外推，没有退到按时间比例，件上写明用的哪种）；`AuctionTierFilter` 是按调用方给的档位与分数分档的药丸，配纯函数 `auctionTierOf`、`auctionTierCounts`、`filterByTier`。另有纯函数 `breadthSegments`、`limitUpWaterfall`、`turnoverForecast`、`sampleSteps`，口径都有性质测试。
- **`ThemeCard` 的催化悬停换成悬停卡，`ThemeCatalyst` 加 `href` 与 `time`。** 悬停或聚焦催化一行出卡片：全文、来源（给了 `href` 就是新标签页打开的链接）与时刻；读屏在原位就读到全文与来源。不用改调用。
- **`ChipGroup` 的 `ChipItem` 加 `lead`：标签前的小记号（强度格、色点），读屏不读。**
- **`DataGrid` 表格 / 卡片两种视图。** 给 `renderCards(rows, ctx)`，表头右端出表格 / 卡片切换（`view` / `onViewChange` 受控或 `defaultView`）；卡片拿到的行跟表格同一个排序与筛选，选择也是同一份：点卡片调 `ctx.pick(id, 修饰键)`，跟点行一样（Shift 一段、Ctrl / Cmd 加减、普通点打开 `onOpen`）。卡片视图没有表头，排序在视图条上（列下拉 + 升降钮）。文案走 `viewLabels`。不传 `renderCards` 的表不变。
- **`MiniKCardGrid` 可显示选中与打开。** 新加 `selected`（选中的代码，卡片带 `aria-pressed` 与选中底）和 `activeCode`（打开的那张，`aria-current`、左边 2px 线）；`onSelect` 多一个参数带点击时的 Shift / Ctrl / Cmd。旧调用不用改。
- **`SeatTable` 席位标签表与按类别筛。** 新加 `tags`（席位名 → `{ label, kind }`，类别是游资、机构、北向、量化、其他；昵称表由你维护，包里不带），表上方出现过的类别各一枚芯片，点一个其余席位退成灰、名次与合计不变，表下多一行该类净额；`tagFilter` / `onTagFilterChange` 可受控。导出 `seatTagOf`、`seatTagKinds`、`seatKindNet` 纯函数。席位上的 `tag` 字符串仍认，当游资标签。
- **A 股情绪与梯队读数（#433，对齐 TSP 与复盘吧的功能，样子是我们自己的）。** 都是加可选 props，不传时样子不变：
  - `RadarChart` 加 `level`：情绪雷达的多边形取 `SentimentGauge` 色带同一档的颜色；配 `rings={SENTIMENT_RINGS}` 刻度环就是档边。
  - `SeriesExplorer` 的 `regimes` 加 `backdrop`：段同时淡淡铺在图背后当背景色带。`RegimeStrip` 的状态加 `level`（0–4，取情绪五档色）。
  - `CalendarHeatmap` 加 `view="level"`（按 `day.level` 着情绪档位色）、`levelNames`（图例）、`levelShare`（近 N 日各档占比条）。
  - `SentimentCycle` 加 `stats`：阶段下写本段第几天、平均与最长段长、超均值提示、往常之后转去哪，图例写各阶段占比；文字用新的可选 `labels.streak` / `average` / `overAverage` / `next`。
  - `MarketPulse` 加 `previous`（昨日同一时刻的五个家数，大数下写昨日与变化量），读数加 `avgChange`、`medianChange`；`SentimentGauge` 的小读数加 `previous` 与 `change`。
  - `LimitLadder` 汇总加首板、2 板以上、梯队完整度（`labels.summary` 给名字才画），加 `history` 画最高板、2 板以上、晋级率的历史分位「P87」。
  - 纯函数：`sentimentLevelRange`、`levelSegments`、`levelShares`、`sharesOfLevels`、`sentimentLevelStates`、`historyPercentile`、`signedChange`、`deltaText`、`deltaTone`、`changeStats`、`wholePercents`（`cn`），`ladderBreadth`（`quant`），`stageStats`（`blocks`）。

### Changed

- **封板行、题材成员行、公式趋势线读屏能读了。** `LimitUpSealChart` 的行是列表项，读屏名「简称 · 状态」；`ThemeCard` 不可点的成员行读屏名「简称 · 时间」；`FormulaPanel` 的命中数趋势线只念区间，不再逐个念三十个历史值。调用方不用改。
- **封板时间轴与题材成员只占一个 Tab 站。** `LimitUpSealChart` 的行、`ThemeCard` 不可点的成员行改成方向键走行（↑ ↓、Home / End），Tab 直接离开；以前每一行一个 Tab 站，八十只涨停就要按八十次。调用方不用改。
- **`MoveFeed` 的行换了排法。** 原来是「时间 · 名称 · 类型胶囊 · 数值」，现在是「类型徽记（`Tag`）· 名称 · 主值 · 附值 · 时间」，五列在所有行上对齐；类型胶囊换成 `Tag`（量是 neutral、板是 warn），新行进来只闪一下底色，不再淡入下滑。`MoveFeed` 的宽度跟父级，别放进收缩到内容的 inline-flex。不用改调用。
- **`MarketPulse` 的表盘画三段。** 原来只画上涨一段，现在上涨、平盘、下跌铺满半圆（就是 `BreadthDial`），中间照旧写上涨占比；读屏名多了三个家数（`PulseLabels` 新加可选的 `breadthAria`，不给用 `shareAria`）。不用改调用。
- **`DataGrid` 的 `auctionStep` 列与 `AuctionStepSpark` 按像素采样逐笔数据。** 两百个点的竞价在 64px 里不再挤成一团：每个像素留首、最低、最高、末四个点，起点、终点与极值都在。不用改调用。
- **`LimitUpTimeline` 一站先摆 8 张小卡（#501）。** 同一分钟封板的票超过 8 只时，余下的收进站底「+n 只」按钮（`aria-expanded`），点开看全部、再点「收起」；汇总与时段图例照数全部的票。一万只的时间线不再一次画上万张卡（渲染加排版约 1150ms → 约 400ms）。`TimelineLabels` 加可选的 `moreCards`、`lessCards`（不给写「+n」「−」，简体中文默认「+n 只」「收起」）。不用改调用。

### Fixed

- **选中块不再在尺寸变化时乱飞（#503）。** `ToggleGroup`（`size="sm"`）、`Pagination`、`FloatingNavbar`、`ThemeSelector`、`AiArtifact`、`PixelBrushCanvas` 的选中底块只在换选中项时滑动；改视口、容器换宽或父级重渲染时直接贴在选中项上，不再出现「选中项黑字没底色、底色在别处滑」的一段。不用改调用。
- 滑块、刻度尺、数字输入、进度与读数类件的 `aria-valuenow` / `aria-valuemin` / `aria-valuemax` 一律写十进制：极小的浮点残差写 0、≥1e21 的数全写出来，不再出 `1e-17`、`1e+21` 这类科学计数法；传入 NaN、Infinity 时不写这个属性，不再写成 `NaN`。axe 不再报 aria-valid-attr-value。不用改调用。
- `LimitUpWaterfall` 与 `limitUpWaterfall` 的在板家数不再超过票数（#465）。同一只票在同一分钟里炸板又回封，或封了又炸再封，现在按分钟末的状态只计一次：分钟末仍在板的不升不落、不出柱，封了又炸的计一封一炸。不用改调用。
- **`TurnoverForecast` / `turnoverForecast` 不传 `time` 时又能出预测。** 上一处修复让开盘头几分钟不出预测时，把「没给时刻」也一并当成了空预测（`{ today: 200, yesterdaySameTime: 100, yesterdayTotal: 1000 }` 写成「—」）；现在没给时刻、昨日同一时刻与昨日全天有效就照旧按同时刻比法出数（上例 2000），`minElapsed` 只在给了时刻时才判，开盘头几分钟要由你在不传时刻时自己挡。没有昨日数又没有时刻仍写「—」。不用改调用。
- **`NewsFeed` 胶囊带涨跌幅、超过 50 条虚拟滚动时，行不再被裁或压到下一行。** 预先算的行高跟实际画出来的一致：涨跌幅改用比例数字（原先的等宽数字比算的宽几 px，标题刚好卡边时少算一行）；容器窄到一排放不下胶囊时按胶囊折行算高。胶囊里的涨跌幅数字宽度会有一两 px 的变化，不用改调用。
- **A 股件的最坏情况（break-ui）。** 写出来是 0 的数不再带负号、不再着跌色：`formatCnAmount` 舍入成 0 的写「0」（定了 `digits` 的照位数写），`amountTone`、`AuctionStep`、`AuctionStepSpark`、`MiniKCardGrid` 的涨跌方向按两位小数舍入后定，`ThresholdGap` 的偏离值先舍入再定号；浮点累加出的 −2.78e-17、带复权尾数的昨收算出的 −0.003% 都写 0。`AuctionBarCell` 量比写「1.00」就加亮。`ThresholdGap` 还差不到 0.01 个百分点写「差 <0.01%」、没触发的偏离值不进位到阈值、正好落在阈值上写「已达阈值」（新的可选文案 `labels.reached`），阈值不是正数时条是空轨、不画红线。`AuctionStep` 昨收不是正数当没给；只有一个点（含 09:25）的台阶、`IntradaySeries` 孤立的一分钟都画成 5px 圆点；`IntradaySeries` 没给 `format` 时不写浮点尾巴（0.1 + 0.2 写 0.3）。窄格里：`AuctionStep` 读数两组各自不断行、「09:20 起不可撤单」挪到图上方并截断，`ThresholdGap` 的名字与口径、`IntradaySeries` 的图例长名截成一行（悬停看全名）。不用改调用。
- **`RangeScrubber` 与 `TradingDatePicker` 的最坏情况（break-ui，#499）。** `RangeScrubber`：「现在」早于 09:30 不再当成全天，读数写「未开盘」、快捷钮不可点；停牌整段缺点时缺口前那根柱不再一直拉到复牌（每根最多画一个常规间隔，最后一根不画过「现在」，`scrubBars` 多一个可选参数 `until`）；背景柱给了却没有能画的值时写「暂无数据」（新的可选文案 `labels.empty`、`labels.beforeOpen`）；只有一根柱也看得见；240px 窄栏里快捷钮不越出件。`TradingDatePicker`：选中的日子在 `min` / `max` 之外时划掉显示，前后按钮能跳回范围里（原先往回的按钮是灰的）；范围里没有交易日或 `min` 晚于 `max` 时日期按钮禁用并写「无可选交易日」（新的可选文案 `labels.empty`）；窄栏里日期与占位字不再折成两行。不用改调用。
- **`Button` 进行中的转圈不再贴字。** `pending` 出转圈时左右内边距此消彼长，宽度不变，转圈与第一个字至少隔 3px（以前 `size="sm"` 贴字，`data-density="high"` 下 md 压字 3px）。不用改调用。
- **Paper、Dim 主题的 info 状态色过 4.5:1。** `--k-status-info-*` 改读新的 `status-info`（Paper `#16509f`、Dim `#8bbaf0`，其余同 `signal-blue`）；提示类 Tag、状态灯的蓝在这两套主题上深 / 浅一档。新的 `--pnl-up-text` / `--pnl-down-text` 是涨跌色的小字版（就是各主题的 `status-ok` / `status-danger`，跟 `data-updown` 互换），`Tag` 的 up / down 用它。不用改调用。
- `SeatTable` 修正同名机构的席位数与分类净额。跨榜复制同一条记录时请给两份记录传相同的 `Seat.id`，省略时只合并同一对象。
- `DataGrid` 从卡片切回表格后会随容器宽度收放列，卡片排序菜单也遵守 `sortRemovable={false}`。

- **A 股首屏与竞价件的六处问题（#446 审查）。** `LimitUpWaterfall` 同一分钟既封又炸时涨色柱不再被跌色柱盖住，两段左右并排各占半根；`turnoverForecast` 的同时刻比法也受 `minElapsed`（默认 5 个交易分钟）限制，开盘头几分钟不再出被放大的预测；`auctionTierCounts` 档位 key 叫 `constructor` 这类名字不再被原型链算进计数；`filterByTier` 认 `none` 档（`AUCTION_TIER_NONE`，`tierOf` 返回 `null` 的行），调用方不用再自己写 `?? AUCTION_TIER_NONE`，`AUCTION_TIER_NONE` 现在也从 `auction-tier-model` 出；`ThemeCatalyst` 给了 `href` 时来源名在催化行旁就是可聚焦、可点的链接（原先只在悬停卡里，键盘与触屏点不到）；`BreadthDial` 占比极小的非零段（<0.56%）不再被段间缝吃掉，至少画 1.5° 的最短段长（新纯函数 `breadthDrawn`）。

- **`NewsFeed` 胶囊带涨跌幅时标题不再被裁。** 虚拟列表预先算行高时把胶囊里的涨跌幅文字也算进宽度，标题折行数跟实际一致。不用改调用。
- **`DataGrid` 卡片视图的两处出入。** `selectable={false}` 时点卡片不再打开那一行（跟点行一致）；受控切换视图（尤其不出表头时）切回表格后，能滚的表仍能用键盘到滚动区。不用改调用。
- **Agent 件「在跑」不再用强调橙。** 橙色跟失败的红在色弱时几乎分不开；现在在跑的灯、状态词、当前刻度、圈、色块读新的 `--k-status-progress-foreground`（中性亮色），涉及 `AgentRunDetail`、`AgentRunList`、`RunningNow`、Agent 组织图与车队环、`FanOutGrid`、`FlowBuilder`。_（Breaking：`runTone` / `runStepTone` 对 running 返回 `'progress'`，不再是 `'accent'`，返回类型是新的 `RunTone`；按 `data-tone="accent"` 写了覆盖样式的，改成 `progress`。）_
- **可交互、能滚、又没有排序钮的 `DataGrid` 不再触发 axe 的 scrollable-region-focusable。** 键盘照旧停在表上、方向键滚；不多一个 Tab 停靠，点行焦点仍在表上。不用改调用。
- **`useCopyFeedback` / `CopyToast`：进场的两帧内关掉，不再闪回。** 复制结果提示刚出现、还没画完就点了关或调了 `dismiss()` 时，收起中的那一条会被「进场完成」的回调改回展开，再一下消失；现在保持收起。不用改调用。
- **`ChipGroup` 超长标签不再撑出一排、被裁掉。** 芯片最宽 16em（12px 字约 16 个汉字），也不超过一排的宽；超出的字用省略号截断，命中数不缩，悬停的 `title` 与读屏名都是全名。要换上限，在 `.k-chips` 或祖先上写 `--k-chip-max-width`。短标签不变，不用改调用。
- **`ToastStack` 与 `RuleBuilder` 不再自己跟系统的「减少动态效果」。** 以前系统开了减少动态效果，`ToastStack` 就不缩放、不滑、收拢只留一条，规则构建器的 And / Or 钮过渡归零，跟「默认不跟系统」的产品底线不一致；现在跟别的件一样只认 `MotionPreference`（`reduce` 或 `system` 档才减少，默认 `full`）。要在系统要求减少时静止，包一层 `<MotionPreference value="system">`。
- **Paper、Dim、Crimson 下 ok / warn / danger 的 `Tag` 字色过 4.5:1。** Paper 的填充与描边 Tag 字对底只有 2.9 到 4.4:1，Dim、Crimson 在 bg-300 / bg-400 上也差一点；现在 `--k-status-ok / warn / danger-*` 读调色层新加的 `--status-ok`、`--status-warn`、`--status-danger`（Paper、Dim、Crimson 取过线的值，其余主题同原来的 `--signal-*`），七套主题在 bg-000 到 bg-400 上都不低于 4.5:1。同一变量的别的件（`Alert`、`Meter`、状态图标）在这三套主题下字色跟着变深或变浅；自己直接读 `--signal-green / amber / red` 当字色的地方不受影响，Paper 下想要过线就改读 `--k-status-*-foreground`。
- **Console 主题里还剩的四处暖灰改成纯灰。** `--hairline`、`--lift` 的底边、`--hazard` 的深色条、`--bracket` 的角线以前写死着 #390 之前的暖灰色值，现在引用 `--line-100`、`--bg-000`、`--ink-100`，随主题走；令牌包的检查多一条「Console 与 Graphite 的近灰必须 r = g = b」。不用改调用。
- **`Toast` 跟上后出现的固定栏。** 提示已经弹着时，页面上新出现、移除或改了 `data-overlay-inset` 的吸顶 / 吸底栏，提示现在立刻让到栏外 16px；以前要等窗口尺寸变一次才让开，期间压在栏上。不用改调用。
- **`ImageLoading` 的 `band` 图案循环时不再闪。** 扫带走完一圈跳回起点的那一刻，框两头的点会突然亮暗一下；现在绕回前后亮度连续。不用改调用。
- **A 股件包首页六件的最坏情况（#501，break-ui 第 3 批）。** 写出来是 0 的不带负号、不着色：`MarketPulse` 的家数 -0 写「0」、0 家不上涨跌色、小字读数（主力净流入、平均 / 中位涨跌、金额）舍入成 0 的不带号不着色，`SentimentGauge` 今昨对比的 -0 与浮点 0 写「0」「0.0%」、小读数变化量写出来是 0 的不着色，`LimitStatus` 封单额浮点 0 不写「-0.00」。`SentimentGauge` 的档位与标记跟写出来的整数分走（19.6 写 20 就是低迷）。`StreakBadge` 天数不是有限数时不写「Infinity天3板」。`boardKindOf` 不再把八位期权代码中间的六位当主板，名字带全角「＊ST」也认 ST。`LimitUpTimeline` 票都没有封板时刻时不再同时写「暂无涨停」，长题材 chip 截断不越出件、票数照写；小卡里 *ST 长名不再被金额与「ST」标记挤到只剩「*ST …」（名字保底露出前缀后约 4 个字，金额放不下就换到下一行，名字已带 ST 时不重复画标记），没给题材时不再并排两个「—」。`MarketPulse` 窄于 520px 时五个大数折行（240px 栏不再一字一行），超长口径说明（`basis`）截断带省略号、悬停看全文，不再把成交额挤进「+n」。不用改调用。

## [0.7.0] - 2026-12-13

### Added

- **研究资料与日历：日历事件点与洞察、资料导入 `FileImport`、模板库 `TemplateLibrary`。** `Calendar`、`DateTimeInput`、`DateRangePicker`、`TradingDatePicker` 都多了可选的 `events`（按日期的表或查询函数）与 `insight`：有事件的日子格子下画点，悬停或聚焦在日历脚读出当天的事，脚上一行洞察；不传时样子不变。`FileImport` 管多文件导入的进度、失败重试、移除、粘贴与链接；`TemplateLibrary` 是可搜索的分组模板树加详情（标题与正文就地编辑、复制、使用）。`AnimatedFileUpload` 的 `onFilesSelected` 变成可选，新加 `onFilesAdded` 与 `list`。
- **`DateRangePicker` 加 `commit="apply"`：先挑再应用。** 日历与预设的改动先放草稿，弹层脚上写「选第一天 / 已选 N 天」、有「清除」「应用」，点「应用」才回调 `onValueChange`，Esc 或点外面收起丢掉草稿；要多传四条文案（`DateRangeApplyLabels`：`pickFirst`、`selected(days)`、`apply`、`clear`）。默认仍是 `immediate`，旧调用不用改。另外：越出 `min` / `max` 的预设禁用；今天的日格下有小点。`InlineEdit` 编辑中被卸载时补存一次草稿，组字中的 Enter / Esc 不再误触保存与放弃。
- **投研件：财务报表表 `StatementTable`、同业对比表 `CompsTable`、估值带 `ValuationBand`、文档阅读器 `DocReader`。** 两张表是 DataGrid 的预设，从 `@katana-ui/react/blocks` 出：报表能折叠科目、切原值 / 同比 / 环比、标更正；对比表按指标组分页签、本公司置顶、相对中位数着色。估值带从 `quant` 出，按历史分位画带线、可扫读、窄处换表格。DocReader 带目录与关键词高亮。四件都有 A2UI 包装。
- **A 股件包第 3 批：盘中分钟线 `IntradaySeries`、分组表 `GroupedTable`、矩阵热力 `MatrixHeat`、分位带 `PercentileBand`（#260）。** `IntradaySeries` 画 A 股盘中分钟线（午休缝、昨收虚线、左右轴、缺分钟断线）；`GroupedTable` 是 DataGrid 加分组（组头汇总、按汇总给组排序、可收起），从 `blocks` 出；`MatrixHeat` 是带原因的二维热力矩阵，表头可排序、键盘走格；`PercentileBand` 是一条序列叠上它自己的历史分位带（典型用法是 PE / PB 历史），跟投研件的 `ValuationBand`（价格线 + 倍数折算的价格带）是两件。`formatCnAmount` 加万亿档；`DistributionBars` 窄柱下档名最多两行，完整名进悬停。
- **`SentimentCycle` 加 `fill`，`SmallMultiples` 加 `fit`。** `fill` 让情绪周期在定高的看板格子里撑满高度：走势区吃掉读数与小线图以外的高，小线图跟着长到 48px；`fit` 让张数少于一行能放下的数时把各张拉宽铺满，默认仍留空位、各行同宽。

- **拓展动效 21 件。** 背景：等高线场 `ContourField`、图表地面 `ChartGround`、流体渐变 `FluidGradient`；文字：段码计数 `SegmentCounter`、几何标题 `GeometricTitle`；转场：斜切 `SlashWipe`、卡片离场 `CardExit`、拖拽重排 `DragRipple`；效果：冲击波环 `ShockwaveRing`、锁定框 `TargetLock`、滚动卡片 `ScrollCards`、点阵出图 `DotReveal`、像素生长 `PixelGrow`、生成图加载 `ImageLoading`；表面：景深环 `DepthRing`、书页卡 `BookCard`、消息气泡 `MessageBubble`、拟物按压 `TactilePress`、图标动效卡 `IconMotionCard`、连续圆角 `ContinuousCorners`、液态玻璃 `LiquidGlass`。会动的都跟动效驱动层的时钟走（`freezeMotion()` 能定格、`stepMotion()` 能一帧帧走），减少动态效果时直接到终态；纯 CSS 过渡的几件（段码逐段、卡片离场、按压、拖拽让位）不跟定格。
- **动效驱动层出口 `@katana-ui/react/motion-driver`。** 组件库里的 anime.js、GSAP、dotLottie、motion 都由同一个时钟推：在自己的测试里 `freezeMotion()` 定格整个动效系统、`stepMotion(16)` 一帧一帧走、`resumeMotion()` 继续；另有动效令牌导出（`toAnime` / `toGsap` / `toCss`）、轨迹比对 `traceTrajectory` / `compareTrajectory` 与容差常量。
- **雷达图 `RadarChart`。** N 条轴、可叠一个对照多边形；某条轴缺数时在那里断开；容器窄于 240px 或轴少于 3 根时改成一排条形读数。
- **点阵引擎拆成单独的包 `@katana-ui/dots`，带文档站与 Playground（#303–#312）。** 核心不依赖框架（`createDotField` 控制器），`@katana-ui/dots/react` 出 `DotField`；组件库照旧转出，并新增 `DotAgent`（Agent 的 14 种状态，图标 / 胶囊 / 卡片）、`DotNumber`、`DotIdenticon`、`DotCountdown`、`useDotSequence`（按时长排状态）；玩法上可直接喂数据（bars / line / matrix）、状态墙、指针波纹、图片转点阵；15 种显示器外观（`look`）；换场方式 `morph` 与进退场（`enter`、`active={false}`）、主题即时跟随。经组件库用时点阵跟动效驱动层的统一时钟走（`freezeMotion()` 能定格、`stepMotion()` 能步进），减少动态效果跟 `MotionPreference`，换场时长缓动取令牌；单独用 `@katana-ui/dots` 时可用 `configureDots` 接自己的帧来源。`@katana-ui/react` 的 peerDependencies 多了 `@katana-ui/dots`（同版本）。
- **点阵场 `DotField`。** 一个引擎画所有点阵动效，带预设与图案。
- **行情场景库 `@katana-ui/react/scenarios`。** 带种子、结果确定的编造行情：A 股封涨停、跌停打开、停牌复牌、跳空、集合竞价、带 ST 的长名字，加密的极小价格、无成交、放量等。`scenario(id, { seed })` 取一份，拿去压自己的面板。
- **新鲜度徽标 `FreshnessBadge`、序列导航 `SequenceNav` 与 `useNow`。** `FreshnessBadge` 用一盏灯加「n 秒前」说数据新不新，窄处可传短文案、再窄只留灯，详情卡写来源与读取时刻；`SequenceNav` 是「上一只 · n / N · 下一只」，到头停住不循环，计数变宽时按钮不挪位；`useNow` 给这类读数一个共用的秒级时钟。
- **减少动态效果的开关 `MotionPreference`。** 三档：`full`（默认，不看系统）、`reduce`、`system`（跟系统设置）。减少时弹簧退成 120ms 的淡入与位移，功能不变。

- **实验出口 `@katana-ui/react/labs`：矢量动画 `LottieAnimation`。** 播设计师交付的 Lottie / dotLottie 动画，跟库里别的动效同一个时钟（可一起定格、按帧走）；减少动态效果时停在最后一帧。wasm 默认从 CDN 取，用 `setLottieWasmUrl` 指到自己打包的那份。运行时选型未定，接口会改。

- **实验出口 `@katana-ui/react/labs`：图表自适应解释。** `useAdaptiveExplain` 按用户的反馈调整解释到哪一层（只有图、标注、一句结论、口径）和标注多密；默认关着，学到的只存在用户本地，不回传。接口会改，不承诺兼容。

### Changed

- **`DataGrid`、`NewsFeed` 的滚动区留着滚动条的位置（kubai 028，#319）。** 行数变多变少、滚动条出现或消失时列与卡片不再横跳；内容区比以前窄一个滚动条宽（没有滚动条时也留）。
- **页签选中加粗不再变宽（kubai 028，#319）。** `TabsTrigger` 的文字按粗体宽度占位，切换选中项时旁边的页签不再被推开；`bare` 与函数子节点原样不动。页签整体可能比以前宽一两个像素。
- **`SeasonalChart` 改 366 格日历与上年收盘基准，加表格视图、受控图例与月初键位（#147）。** 同一个日期每年落在同一格（3 月 1 日总是第 60 格），涨跌幅相对上一年最后一个收盘价（没有上一年才用这一年第一个价）；读数里往年最后一个点之后沿用到年底，今年还没到的日子写「—」；图例名字带这一年的涨跌幅；给 `actionLabels` 就在右上出图操作与表格视图（每月一行写月末涨跌幅）；`hidden` / `onHiddenChange` 让调用方管隐去的年；PageUp / PageDown 跳月初。_（Breaking：`seasonalSeries` 的 `day` 换成 366 格日历、基准换成上年收盘，同一份数据有上一年的年份涨跌幅都会变；自己拼 `day` 的调用要按 2 月 29 日占第 59 格来排。）_
- **`OrderTicket` 版式照 OKX 实际面板重做。** 价格、数量、止盈止损只有一份，买、卖两个钮并排，钮下两栏读数；止盈止损换成拨动开关，框内选填法（价格 / 涨跌幅 / 收益率 / 盈亏额），可选触发价类型（`triggerPriceTypes`，随单子带出 `triggerPrice`）；新增 `onOpenPositionBuilder`、`onTransfer`、`onOpenHelp` 与对应文字，`market.maxBuy` / `minSell` 给了就在钮下显示限价。状态切换照旧：报错在钮下方撑开、钮不挪，`submitting` 只让那一边的钮转圈。_（Breaking：`price`、`defaultPrice`、`defaultExits` 不再分两栏各用各的，只有一份，`buy` 优先；按两栏取元素的代码要改。）_
- **浮层避让（#382，照 vibedesign 026）。** 弹层、菜单、Select、Tooltip、HoverCard、Combobox、RichPopover 离触发器统一 8px（原来菜单 / Select 2px、Popover 4px），离窗口四边至少 16px（Tooltip 原来 12px）；放不下先翻、再平移、再限高内部滚动，被截断的一边渐隐。页面上的吸顶 / 吸底栏在根元素写 `data-overlay-inset="top"` / `"bottom"`，浮层就不压它，Toast 停在吸底栏上方 16px。触发器滚进吸顶栏下面时浮层跟着藏起来（Popover 关了 `closeOnScroll` 时）。Tooltip 上下都放不下会换到左右；加了可选的 `arrow`。非模态菜单与 Menubar 在页面一滚时收起。Dialog / AlertDialog 四边留 16px（原来 12px），标题下的分隔线只在正文滚进去时出现。图表跟随气泡按自身宽度决定何时翻到光标左边，并有 24px 回差，不在换边处来回抖。调用不用改；离触发器的距离变了，按像素对过位置的截图会变。
- **动效全部走令牌曲线，motion 不再用物理弹簧（#415）。** `snappy` / `gentle` / `settle` 现在是 `{ type: 'tween', duration, ease }`：同一组弹簧参数解析出的曲线与时长（333 / 497 / 783ms），与 CSS 的 `--ease-*` / `--dur-*`、anime、GSAP 同一条，所以 `freezeMotion()` 定格后继续不再跳。手感变化：从静止起几乎一样；被打断时（悬停移开、展开到一半又收起）从当前位置按新目标重新起算，不再带着原来的速度冲一下，掉头更干脆。跟指针、跟滚动的件（磁吸按钮、倾斜卡片、视差、滚动进度、刻度尺等）与滑动关机的松手仍接速度，用新导出的 `carry(名)`。`DynamicIsland` 的 `bounce` 不再生效。_（Breaking：`snappy` / `gentle` / `settle` 不再带 `stiffness` / `damping` / `mass` / `restDelta`，要参数的直接读 `@katana-ui/tokens/motion.tokens.json`；拿它们配 `useSpring` 的改成 `useFollowValue(源, carry('settle'))`——不要配普通的 `settle`，motion 的跟随会把秒当毫秒、等于不平滑。）_
- **弹层、折叠、页签的进出场有了方向感。** 弹层从触发它的地方出来、关上时回到那里；浮层升起时底层略往后退；折叠推开下面的内容，中途可以打断；页签切换按方向滑动。
- **按下统一成下沉 2px。** 有底色的按钮下沉并去掉顶边高光，ghost 只下沉，图标按钮与链接不沉。
- **`RansomNote` 与 `ScrollRevealParagraph` 换了动画引擎，样子与接口不变。** 前者改用 anime.js（飞入走 snappy 令牌的弹簧曲线），后者改用 GSAP ScrollTrigger；依赖里多了 `animejs`、`gsap`、`@lottiefiles/dotlottie-web`，升级后要重新 `pnpm install`。
- **配色去掉泥土黄。** Console 主题的灰阶改成中性灰，警示色从土黄换成镉黄 `#eebd30`。自己写死过旧色值的覆盖样式要改成读 token。
- **A2UI 目录升到 @a2ui 0.17，跟 v1.0 草案改字段名。** `@katana-ui/react/a2ui` 的可选依赖 `@a2ui/react`、`@a2ui/web_core` 从 0.15.0 升到 0.17.0（写死版本）；`zod` 仍是 3.25.76，别升 zod 4（a2ui 0.17 运行时读 zod 3 的内部结构）。
  - _（Breaking：表单件的检查字段改名。）_ `KatanaButton`、`KatanaCheckbox`、`KatanaCombobox`、`KatanaDateRangePicker`、`KatanaDateTimeInput`、`KatanaDecimalField`、`KatanaNumberInput`、`KatanaPasswordInput`、`KatanaSelect`、`KatanaSlider`、`KatanaSwitch`、`KatanaTextField` 的 `checks` 改成 `@checks`，目录 JSON（`public/a2ui/katana/v1.json`）同步改了。智能体的 payload、提示词里的示例、生成 payload 的代码、测试夹具都要把这 12 个件上的 `checks` 换成 `@checks`；用自己的 zod 去取 `CommonSchemas.Checkable.shape.checks` 的也要换成 `shape['@checks']`。过渡期：0.17 的运行时还认旧名 `checks`（双读），但同一个件上两个名字同时写会被拒（`cannot specify both '@checks' and legacy 'checks'`），旧名迟早会被上游去掉，别再写。
  - _（Breaking：@a2ui 0.17 带进来的、智能体看得到的变化。）_ 检查里的 `regex` 只收 A2UI 的可移植子集（不能用 lookbehind、反向引用、命名组、`\p{...}`，模式最长 256 个码点，嵌套或重叠的无界量词被拒，被检值超过 4096 个码点算不通过）；`length`、`numeric` 至少给一个上下限；函数调用多写未声明的参数被拒；`DynamicBoolean` 属性（如 `disabled`、勾选框与开关的 `value`）按规范转成布尔：只有 `true` 或字符串 `"true"`（不分大小写）、非零数才是真，`null`、缺值、别的字符串都是假；`agentOnly` 的函数不能绑进组件。
  - 目录 JSON 里每个组件不再带 `unevaluatedProperties: false`（上游 0.16 起照已发布的 v1.0 目录这样写），按目录 JSON Schema 校验的一方不会再因多余字段报错；组件自己的 zod schema 仍是严格的，多写字段在渲染时照旧被拒。
  - 宿主要留意：智能体在组件上写的 `@accessibility`，`live`、`hidden` 现在落在 `<a2ui-react-*>` 宿主元素上（`hidden` 同时设 `inert`），`label`、`description` 落在宿主的 `role="group"` 上（Katana 件暂时没有把它转给里面的输入框，输入框的名字仍取自件自己的 `label`）；基础目录并进来的 Row、Column、List、Card、Tabs、Divider、Text 不再把读屏名写在 `<a2ui-basic-*>` 宿主的 `aria-label` 上，改写到里面的语义元素（Row、Column 的宿主带 `role="group"`），按宿主 `aria-label` 取节点的测试要改成按角色与名字取；`MessageProcessor.dispose()` 现在会把所有 surface 一起销毁，要读 surface 的状态须在它之前读。

### Fixed

- **Omnibox 关上后马上再打开，不再带着上次打的字与作用域标签。** 每次打开都是新的一轮。
