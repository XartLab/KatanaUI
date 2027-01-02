// SPDX-License-Identifier: MIT
// 生成 registry.json（shadcn registry 的清单，shadcn 4.22.2 的 schema；`pnpm --filter @katana-ui/react registry:build` 先跑它再跑 `shadcn build`）。
// 清单由脚本从源码与文档站的页数据（gallery/registry.ts：每个 item 的说明读它的页）生成，不手写：每个源文件一项（文件名短横线小写就是 item 名），registryDependencies 与 npm dependencies 从 import 扫出来，不会漏。
// 约定（#1862 定）：
//   type：primitives/ → registry:ui；layout/ 的件 → registry:component、间距刻度 → registry:lib；lib/（含 lib/chart/ 与 lib/chart/format/）、katana/、patterns/、quotes/ 的纯函数 → registry:lib；patterns/、quotes/、quant/、katana/、cn/、blocks/ 的件 → registry:component；`style`（token、主题、动效）→ registry:style。
//   命名：`@katana/<文件名>`；同名冲突在源码里就不许有（每层文件名唯一，单测查）。
//   落点：每个文件的 target 保持包内的相对结构（~/src/katana/ui/<层>/<文件>），所以件之间的相对 import 与 theme.css 里的 @source 路径在别的项目里原样有效。
// 用法：node scripts/registry-json.mjs           写 registry.json
//       node scripts/registry-json.mjs --check   与已提交的比对，不一样退出 1
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const TARGET_ROOT = '~/src/katana/ui'

/**
 * 不是组件的 item（样式入口、工具、内部拼件用的零件）的说明：文档站没有它们的页。
 * 有页的件，说明读页数据（gallery/registry.ts 的 PAGES.summary），这里不写第二份。
 */
const INTERNAL = {
  'dial-ruler': '刻度尺拨盘共用的交互与渲染内核（供 ExposureSlider 与 RulerSlider 复用）。',
  'interactive-svg-chart': 'Ridgeline 与 SlopeChart 共用的 SVG 图框外壳与纵向键盘漫游钩子。',
  'scatter-plot-shell': 'ConnectedScatter 与 ParamScatter 共用的二维散点图框与坐标轴外壳。',
  'no-signal': '等不到数据时的像素牌「无信号」。',
  'insight-plot': '指标洞察的双序列走势、焦点读数与编号标注。',
  'agent-handoffs-field': '按时间轨道绘制前向和返回路径，遵守减少动态效果设置。',
  'agent-handoffs-model': '换算交接时间、进度、节点和键盘步进位置。',
  'beeswarm-controls': '蜂群图的点选、区间选择、键盘移动和图例开关。',
  'beeswarm-model': '蜂群图的数轴、分组、防碰撞定位和相邻点查找。',
  'beeswarm-motion': '蜂群图在不同指标和分组之间按记录编号过渡。',
  'branch-graph-model': '解析父节点、分支轨道与连接曲线。',
  'branch-graph-motion': '按节点编号连接前后两帧的分支与轨道。',

  'heat-terrain-model': 'HeatTerrain 的几何：镜头、装框、遮挡次序与命中，纯函数。',
  'canvas-runtime':
    'Canvas 画布的 DPR 缩放、reduced-motion 读取与主题色板解析共用工具，供 motion 与 quant 画布组件复用。',
  'symbol-mark-view': 'SymbolMark 底层实现（L2），供 katana/animated-avatar-group 与 quotes/symbol-mark 复用。',
  'lettering-svg': 'Lettering 几何工业字 SVG 实现（L1），供 katana/lettering 与 motion/geometric-title 复用。',
  'meter-view': 'Meter 刻度计量条底层实现（L2），供 blocks/meter 与 quant 复用。',
  'flow-gauges-model':
    'FlowGauges 资金流仪表盘纯几何与跨度模型，供 patterns/flow-gauges-view 与 blocks/flow-gauges 复用。',
  'flow-gauges-view': 'FlowGauges 资金流仪表盘底层实现（L2），供 blocks/flow-gauges 与 quant 复用。',
  'regime-strip-view': 'RegimeStrip 市场状态条底层实现（L2），供 blocks/regime-strip 与 quant 复用。',
  'consensus-block-view': 'ConsensusBlock 共识阻断块底层实现（L2），供 blocks/consensus-block 与 quant 复用。',
  'regime-strip-model':
    'RegimeStrip 市场状态条的纯数据模型与分段比例计算，供 blocks/regime-strip 与 quant/limit-ladder 复用。',
  'cn-sentiment-levels': '情绪温度区间与语义分级（从 lib/sentiment-levels 透传，供 cn 出口与 A 股情绪组件使用）。',
  'sentiment-levels': '情绪温度区间与语义分级纯函数，供 cn/sentiment-levels 与 blocks/sentiment-cycle 复用。',
  'safe-href':
    '链接协议消毒（safeHref）：仅放行 http / https / mailto / tel 与相对路径，拦截 javascript:/data:/vbscript: 与控制字符混淆；全库运行期 <a> 共用，源码扫描测试守着不绕过。',
  'use-clock-frame':
    '经统一时钟（motion-driver/timers.ts 的 clockFrame）调度一次性单帧回调并在组件卸载时自动取消未触发帧，避免卸载后 setState 或残留 DOM 操作。',
  'aria-number':
    'aria-valuenow / min / max 写十进制（#506）：浮点残差写 0、大数展开、最多 10 位小数与 15 位有效数字，NaN 与 ±Infinity 不写属性；滑条、数字框、刷选条、量表等件共用，源码扫描测试守着只经它输出。',
  room: '占位模型（kubai 028，#319）：一个位置要放得下它会切到的每种状态，宽高取各状态的最大值（reserve）；页签选中加粗不变宽、滚动区留滚动条位置都按它算，配 fast-check 性质测试。',
  'use-overflow-edges':
    '横向滚动条哪一侧还有被截的内容（#468，搬自 KATANAview #2849）：滚动、容器或内容变宽窄时重算，给被截的那一侧加渐隐；判定是纯函数 overflowEdges，一像素余量。',
  'stable-weight':
    '选中变粗不变宽（kubai 028）：文字外包一层，伪元素复写一份不可见的粗体字撑宽，页签切换时不推开旁边的项；读屏与 textContent 不变。',
  'dots-wiring':
    '把 @katana-ui/dots 接到动效驱动层（#303）：点阵场的帧由统一时钟推（定格、步进一起生效），减少动态效果跟 data-motion，换场时长缓动取令牌 gentle / hover。',
  'motion-driver':
    '动效驱动层（#409）：全库一个可注入的时钟（raf / manual，step / seek），anime.js 5、GSAP、dotLottie、motion 都由它推；动效令牌导出成各引擎的缓动与时长；同一属性只归一家引擎的运行时检查；减少动态效果统一落终态；轨迹测试工具。',
  'lottie-animation':
    'LottieAnimation（实验出口 labs）：设计师交付的 Lottie / dotLottie 矢量动画，由动效驱动层的时钟推，减少动态效果时停在最后一帧；运行时选型待定（#405）。',
  'use-distribution-brush': '给 DistributionBars 提供拖选、方向键扩选与清空操作，松开时返回左闭右开的列区间。',
  'use-motion-frames':
    '订统一时钟的每一帧（elapsed、dt、now）：按帧画的 fx（等高线、流体、冲击波、锁定框）不再自开 requestAnimationFrame，定格、单步、审核时间轴与减少动态效果都生效（#417）。',
  'continuous-corners-model':
    '连续圆角的超椭圆轮廓（|x|^n + |y|^n = 1，n = 2 是圆角矩形）、描边路径、corner-shape 的 K = log2 n 与嵌套圆角 r = max(0, R − p)，ContinuousCorners 与 LiquidGlass 用。',
  'liquid-glass-model':
    '液态玻璃的折射位移图（凸面高度场 → 法线 → 斯涅尔定律，最外沿等于设定的最大位移、往里单调减到 0）与着色层的最小不透明度（任意背景上文字对比度达标），LiquidGlass 用。',
  'drag-ripple-model':
    '拖拽重排的数：原槽位收起、按原中线算落点、落点线位置、随距离衰减的涟漪位移（A × 0.7^n），以及只挪被拖项的重排，DragRipple 用。',
  'image-loading-model':
    '生成图加载的九种点阵呼吸图案（亮度在 [0, 1]、按设定周期精确重复）与半调显影的网点半径（单调变大、完成时铺满），ImageLoading 用。',
  'pixel-grow-model':
    '像素生长的顺序：8 邻接广度优先的步数、同一步按角度、不连通块的接续，以及按步数升的五声音阶，PixelGrow 用。',
  'book-hinge': '书页铰链的姿态：翻开角、书脊折痕、投影与背面暗化，以及翻过 90° 后的居中平移量，BookCard 用。',
  'bubble-shape': '消息气泡的圆角、尾巴几何与弹出原点（尾尖），MessageBubble 用。',
  'marginal-plot-model':
    'MarginalPlot 的纯逻辑：二维格按 bin 聚合（和、有效数、最大三份，三种投影降采样前后不变）、两条边缘投影、排版、十字准线几何与键盘走格，配 fast-check 性质测试。',
  'marginal-plot-draw':
    'MarginalPlot 的绘制：格子画成一格一像素的图再放大到画布，等高线经 contour-math 每条等级一条 path，投影条合成一条 path。',
  'card-exit-model': '卡片离场的四种方式与收高：离场后列表总高度守恒，CardExit 用。',
  'svg-text-measure':
    '量 SVG 文字的实际宽高（getBBox，字体加载完重量），量不到时按字形估算；Dimension、Leaders、ScaleBar 用。',
  'leader-model':
    '引线标签的排布 layoutLeaders：左右两列、列内竖排不相交、全在 bounds 里、与输入次序无关，Leaders 用。',
  'css-duration': '把元素上的时长令牌（--dur-*、--stagger）读成秒，JS 驱动的动效跟着主题与减少动态效果走。',
  'depth-ring-model': '环形卡片的等角分布、吸附到最近一张与随距离单调的模糊和变暗，DepthRing 用。',
  'dot-reveal-model': '点阵等待的环形相位与显影阈值（随时间单调下降、最后全亮），DotReveal 用。',
  'fluid-field': '带种子的两层域扭曲噪声场与分段 smoothstep 调色，FluidGradient 用。',
  'scroll-card-maps':
    '五种滚动映射（stack、fan、depth、carousel、parallax）：进度到 transform 的纯函数与 WAAPI 关键帧，ScrollCards 用。',
  shockwave: '冲击波环的半径、厚度与能量守恒衰减，ShockwaveRing 用。',
  'stroke-draw': '描边绘入：dasharray 等于路径长度、按段错峰，IconMotionCard 用。',
  'tactile-light': '拟物按压的光向、投影与按下位移（位移等于阴影高度差），TactilePress 用。',
  'target-lock-model': '四角括号收拢到目标框与扫描光柱的帧数，TargetLock 用。',
  'contour-math': '带种子的梯度噪声高度场与行进方块等高线（移植自 design-pipeline 的 contours.cjs），ContourField 用。',
  'slice-model': '切片叠层的数学：层的屏幕位移、拆层、填缝份数、层明暗、局部格到屏幕，SliceStack 用。',
  'wind-model': '风场草地的数学：底风加一对反向旋转的 Rankine 涡、草丝布局与弯折、风场网格、水面同心波，WindField 用。',
  'ground-camera': '针孔相机投影、可见地面范围与方格线位置（移植自 design-pipeline 的 camera.cjs），ChartGround 用。',
  'segment-glyphs':
    '七段与十四段的段表、段几何与变值差异段（七段移植自 design-pipeline 的 segments.cjs），SegmentCounter 用。',
  'slash-bands': '45° 斜带转场的几何：错峰进度、带多边形与覆盖面积的闭式解，SlashWipe 用。',
  'lettering-engine':
    '几何工业字引擎（移植自 design-pipeline 的 lettering.cjs）：笔画骨架加粗、切角、字距，Lettering 与 GeometricTitle 用。',
  lettering:
    '几何工业字的 SVG 件（画不出的字符回退成文字），GeometricTitle 用来回退；它的文档页随 HUD 一组（#376）合并。',
  continuity:
    '连续性的共用小件：键盘触发的展开、切换不播过渡（keyboardInstant 在宿主上挂 data-instant，指针按下摘掉），Accordion、Collapsible、Tabs 共用。',
  'trigger-morph':
    'DropdownMenuContent 的 morph：量触发按钮相对菜单的位移、缩放与圆角补偿写成变量，菜单从按钮本身长出来、收起缩回按钮（useTriggerMorph、morphVars）。',
  'xy-plot':
    '几条线或几组柱共用的绘图区（网格、轴、线、柱、阈值、十字线、提示窗、状态盖层），KpiChart、LineChart、BarChart 用。',
  'xy-chart': 'LineChart 与 BarChart 共用的外壳：图例、均值线、表格视图、三种状态、变矮三档。',
  'xy-model': 'LineChart 与 BarChart 的纯逻辑：柱的几何、从 0 起的区间、横轴字放得下几个、均值。',
  'donut-model': 'DonutChart 的纯逻辑：小份折叠、环上的分段、圆环一段的路径、按角度找份、占比写法。',
  'label-fit': 'SVG 里名字放不下时的中间截断：量字宽，保留末尾几个字，前面截成省略号（山脊图、斜率图、分层图共用）。',
  'doc-reader-model':
    'DocReader 的纯逻辑：从块里抽目录、按关键词找命中块、把一段字切成命中与非命中的片段（不分大小写）。',
  'statement-model':
    'StatementTable 的纯逻辑：科目树按先序排可见行（收起的父科目不带子孙，缺父或成环的当顶层）、同比环比的变化率（分母取绝对值）。',
  'comps-model': 'CompsTable 的纯逻辑：中位数、按 better 方向算相对中位数的好坏与着色量程、本公司置顶的排序。',
  'valuation-band-model':
    'ValuationBand 的纯逻辑：正倍数的历史分位（线性插值）、按分位倍数折回价格的带线、当前倍数的分位。',
  'command-steps':
    'CommandPalette 的步骤页：头部句子（命令名加已选标签）、筛选框、多选清单（role=checkbox，全选三态）或调用方的内容、脚栏（已选数、返回、主操作）。',
  'command-steps-model':
    'CommandPalette 多步命令的纯逻辑：按输入筛选选项、勾选与全选三态、头部标签折叠、步骤退一步时选择怎么清。',
  'calendar-events':
    '四个日历（Calendar、DateTimeInput、DateRangePicker、TradingDatePicker）共用的可选能力：有事件的格子下画点、悬停与聚焦读出当天的事、日历脚的一行洞察。',
  'calendar-events-model': '日历事件点与洞察的纯函数：取某天的事件、格子上的点、把一天的事件读成一句话、日期标签。',
  'file-import-model': 'FileImport 的纯逻辑：文件类型、状态语气、清单计数、粘贴的链接是否合法。',
  'template-library-model': 'TemplateLibrary 的纯逻辑：按标题过滤整棵树、命中字的切分、按 id 找模板。',
  'tag-input-model':
    'TagInput 的纯逻辑：草稿与粘贴的拆分（逗号、分号、换行、制表符）、判重（不分大小写）、校验与上限，以及键盘在标签之间怎么走。',
  'tag-combobox-model':
    'TagCombobox 的纯逻辑：过滤与命中位置（大小写、重音不分，几个词都要命中）、高亮项怎么走、键盘在标签、输入框与列表之间怎么走。',
  'time-picker-model': 'TimePicker 的纯逻辑：按范围与步长列出时刻（可跨零点）、是否在范围内、打开列表时停在哪一格。',
  'color-picker-model': 'ColorPicker 的纯逻辑：颜色写法转换、存色的增删挪、叠在底色上的对比度与分级。',
  'mention-input-model': 'MentionInput 的纯逻辑：把几类来源按触发字符并成候选列表的 triggers。',
  'delayed-flag':
    '「晚出、出了就留够」的旗子：等了 delay 才出、出了至少留 min（Button 的 pending 与 Loading 的骨架共用），以及图标停在整圈上的 useSpinWholeTurns。',
  'scaled-decimal':
    '盘口三件（订单簿、深度图、成交明细）共用的十进制整数运算：价格与数量按小数位乘成整数再加减比，不经浮点累加。',
  'research-color':
    '研究报告件共用的色阶：涨跌发散色（零附近中性灰）与顺序色，周期收益表与参数曲面热力图用，只引用 token。',
  'order-ticket-fields':
    'OrderTicket 的 OKX 版式小件：框内带标签的输入框、框外小钮、虚下划线标签、读数行、五个停靠点的百分比滑杆。',
  'order-ticket-parts':
    'OrderTicket 与 PositionCalculator 共用的小件：买卖切换、带标签与单位的数字框、读数行、数字格式。',
  'arcade-pixel-sprites': 'ArcadePixel 的数据：5x7 点阵字形、现成精灵与把文字排成格子的纯函数。',
  'arcade-pixel-paint': 'ArcadePixel 的画法：把调色板里的 var(--token) 读成颜色、画一帧（亮点、荧光、熄灭的点阵）。',
  'sparkline-ascii': 'Sparkline 的 ascii 画风：方块或盲文字形画走势，一个 pre，新列乱码落定。',
  'sparkline-instrument': 'Sparkline 的 instrument 画风：点阵、对位角标、投影谱、极值十字与批注、档案编号与 SOURCES。',
  'sparkline-shared': 'Sparkline 各画风共用的钩子：量容器、设备像素比、文字测量重置。',
  'cascade-model':
    '级联菜单的时间与几何（#250）：打开 220ms、安全窗口 1200ms、关闭 360ms 等具名常量，安全三角（三条边叉积同号）与保护带的纯函数。',
  'cascade-controller':
    '级联菜单的悬停控制器（#250）：在父菜单 Content 的捕获阶段接管子菜单的悬停开合、安全三角、1.2s 安全窗口与 360ms 关闭延时；下拉菜单与右键菜单共用。',
  'theme-restyle':
    '换主题不闪：根节点或子树的 data-theme / data-updown / data-density 一变，这一帧里过渡时长为 0（#460）。',
  'truncation-title':
    '真被截断时悬停出全文：installTruncationTitles() 装一个委托监听，只给真放不下的省略号文字补 title（#250）。',
  'use-title-when-truncated':
    '单个省略号元素的「真被截断时补 title」：useTitleWhenTruncated() 每次渲染后与尺寸变化时量一次（#485，OpStatus、BatchProgress 用）。',
  'flash-price': '最新价只闪变了的尾数（照 TradingView 自选栏）：Watchlist 与 QuoteTable 的价格格共用。',
  'cell-type':
    '表格的格内排版（#92）：代码芯片 CodeChip、全称 CodeName、单位小字 UnitValue、按 locale 缩写的 CompactValue；DataGrid、QuoteTable、Watchlist、LimitLadder、EventCalendar 共用，样式在 theme/cell-type.css。',
  'readout-value': '读数壳里的数值一格：没有数据写「—」，变了闪涨跌色或滚轮，单位小字；MetricCard 的卡与瓦片共用。',
  'metric-tile': 'MetricCard variant="tile" 的瓦片本体（原 SparkTile 的画法）与它的几何 sparkTileShape。',
  'gravity-model':
    'GravityLetters 的纯物理：掉落（重力、地面与墙的反弹、摩擦、静止判定）与回位（弹簧把每个字拉回原位）。',
  split: '文字动效共用的切分：按字、词（Intl.Segmenter，中文按词）、行切成片段，保留空白。',
  'agent-avatar-model': 'AgentAvatar 的纯逻辑：名字取首字、按 id 稳定取色调、状态到光环的映射。',
  'ai-context-model': 'AiContextMeter 的纯逻辑：用量比例、80% 琥珀与 95% 红的分档、数字缩写。',
  'ai-core': 'AI 件共用的状态名（与 MatrixOrb 的 OrbState 同一组）与各态动效参数、语义色。',
  'ai-diff-model': 'AiDiff 的纯逻辑：前后两版逐行比对出增删与上下文行。',
  'ai-prompt-model': 'AiPromptInput 的纯逻辑：回车发送与输入法选词判断、字数上限。',
  'ai-response-model': 'AiResponse 的纯逻辑：按 Intl.Segmenter 切词（中文一词一词进场）与 [n] 引用切分。',
  'ai-task-model': 'AiTaskList 的纯逻辑：计划与子步骤的状态汇总、进度。',
  'fine-pointer': '判断是否精细指针（鼠标、触控板）的钩子，倾斜卡、玻璃卡、光斑卡这类跟手装饰件用，触屏上不开。',
  'cn-session':
    'A 股件包的时段轴（纯函数）：09:15–09:25 竞价、09:30–11:30、13:00–15:00，午休不占宽度；时刻解析、时段归类。',
  'cn-format':
    'A 股件包的金额写法 formatCnAmount（万 / 亿），从 quant-format 再导出（#158：compact 在中文下也用它，源码挪到下层）。',
  'cn-intraday-chart-model':
    '个股分时（IntradayChart，#536）的纯几何：A 股时段轴上落点、以昨收为轴心对称的纵轴、按基准分两边的面积、M4 降采样、量柱、刻度挑选与读数框换边。',
  'cn-candle-chart-model':
    '日 K（CandleChart，#536）的纯几何：放得下的最后一段蜡烛按整像素排、一字板按前收定涨跌、均线按全部历史算、区间最高最低标注与悬停落格。',
  'cn-labels': 'A 股件包的文案结构与随包的简体中文默认（cnLabelsZh），可整份换。',
  'cn-value': 'A 股件包的「取不到写 —」读数写法：数或 { value, reason }。',
  'cn-badge-model':
    'StreakBadge、LimitStatus、BoardMark 与 cn 列定义共用的纯函数：连板写法与排序、涨停状态、板块判断。',
  'cn-grid-columns':
    'A 股 DataGrid 列定义（streakColumn / limitStatusColumn / boardColumn / auctionStepColumn）：由 cn 侧组装纯 custom 列，保持 blocks 市场中立。',
  style: '设计 token（Console 与 Graphite 两个主题、红涨绿跌切换）、Tailwind v4 主题与动效 CSS。ui.css 最后引。',
  cn: 'shadcn-ui/cn 引擎（替 clsx 加 tailwind-merge），认得 k-text-* 字号档。',
  focus: '各控件共用的焦点环类名。',
  tone: '涨跌三态 Tone（up / down / flat）的唯一定义与 --k-tone-* 取色；QuoteTone、EconomicTone 是它的旧名。',
  severity:
    '状态语气 Severity（neutral / ok / warn / danger，加 off / accent 为 SeverityExt）、ledOf 映射到状态灯、--k-status-* 取色。',
  num: '数字小工具：clamp、pad（补零）、signed（带正负号）、extent（最低最高）、pct（百分比字符串）。',
  ime: '输入法组字判断（#213）：isImeKey(event)，isComposing 与 keyCode 229 都判，合成事件与原生事件都接；全仓只许走它，单测扫源码守着。',
  date: '日期与钟点的文字：UTC 的 YYYY-MM-DD、时区里的日期键、HH:MM、M:SS。',
  'font-catalog':
    '字体目录（纯数据与函数）：界面、汉字、数据字、代码四个角色可选的系统、开源、本机字体，与选择算出的字体变量。RenderingSettings 用。',
  motion: '三条弹簧参数（snappy、gentle、settle），给 motion/react 用。',
  'motion-shared':
    '过场、背景、特效、媒体共用的小工具：DPR 封顶、CSS 颜色解析成画布能用的数值、离屏与标签页隐藏时暂停的钩子。',
  spring: '把三条弹簧的停止阈值收到 0.001，给 scale、opacity、pathLength 这类 0 到 1 的量用。',
  'series-geometry':
    '序列图共用的几何（纯函数）：好看的刻度、比例尺、折线与面积路径，BrushChart、HorizonChart、SmallMultiples、SeriesExplorer 都用。',
  'brush-model': 'BrushChart 与 SeriesExplorer 共用的刷选窗口几何（纯函数，lib/chart）：夹取、平移、缩放、居中。',
  'event-calendar-model': 'EventCalendar 的纯函数：按显示时区分天、今天 / 本周 / 下周区间、筛选、倒计时分钟。',
  'attribution-model':
    'AttributionBars 的排序与折叠（纯函数）：正负分组降序、超 7 项折「其他 ×n」、费用·税放底、对称刻度。',
  'symbol-overview-model':
    'SymbolOverview 的纯逻辑：相对起点的百分比口径、按时刻摆的横坐标、二分找最近的点、几条序列合起来的时间范围。',
  'cross-rates-model': 'CrossRates 的纯逻辑：报价摆成货币矩阵、汇率的默认位数、方向键在格子间怎么走（照 APG grid）。',
  'equity-curve-model': 'EquityCurve 的纯逻辑：按时刻摆的横轴、线性 / 对数纵轴、镜像回撤的纵轴、默认横轴刻度。',
  'chart-kit':
    '图表共用底座：配色分配（series / seq / div）、点阵纹理、LCD tooltip、末点、轴与网格、图右上三件（表格视图、导出、全屏）。',
  'market-heatmap-types': 'MarketHeatmap 的公开类型：格子数据、大小与着色指标、文案、属性。',
  'market-heatmap-toolbar':
    'MarketHeatmap 的工具条：数据集、大小、颜色、分组（下拉或分段），全屏，显示开关，「在选股器打开」。',
  'market-heatmap-cell':
    'MarketHeatmap 的一格：按格子真实像素分四档写字（徽标 + 代码 + 读数 / 代码 + 读数 / 只有徽标 / 只有色块）。',
  'market-heatmap-card': 'MarketHeatmap 的悬停卡片：跟着鼠标，写价格、各着色指标、大小指标与分组，不伸出图外。',
  'market-heatmap-legend': 'MarketHeatmap 的图例：七档色块与值边界，悬停预览、点一档隐藏。',
  'market-heatmap-hooks':
    'MarketHeatmap 的副作用钩子：量绘图区尺寸、放大返回的焦点、按底色现算字色、格子位置的弹簧过渡、涨跌翻向时闪一下。',
  'event-calendar-types': 'EventCalendar 的公开类型：四类事件的行、文案（labels）、财报行下的链接、属性。',
  'event-calendar-cells': 'EventCalendar 的表格部分：四个类别的列集、一行的单元格、重要程度格条、经济事件的详情行。',
  'event-calendar-regions':
    'EventCalendar 的国家选择：触发按钮加模态框（搜索、两个预设、按地区分组复选、取消 / 应用）。',
  'market-heatmap-model':
    'MarketHeatmap 的纯函数：色阶七档的档宽取好数、值落在哪一档、图例的值边界、方向键找邻居的格子。',
  'chart-target': '斜率图与山脊图按标识跟踪悬停与焦点，数据移除后清空旧读数。',
  'theme-heat-model':
    'ThemeHeatMatrix 的数据形状、五档档位（与 CalendarHeatmap 换手视图同一条规则）与键盘走格（纯函数）。',
  'calendar-model': 'CalendarHeatmap 的格子排布、档位与键盘（纯函数）：日历日按 UTC 算，一周一列。',
  'horizon-model': 'HorizonChart 的分带（纯函数）：把带正负的一列数折成几条叠起来的窄带。',
  fill: '条长与标记位置的写法：把 0 到 1 的比例写成自定义属性 --fill（带起点的写 --from），样式用 scale / translate 画，不对 width / left 做过渡。盘口深度条、行情条、仪表条用。',
  'leave-quietly': '带 layoutId 的滑块随整组一起拆掉时不量位置：免得切页时逼浏览器把整页当场重算；换选中项照旧滑。',
  'live-line':
    '走势线新点追加时的延伸过场（钩子加纯函数）：旧线各点平滑走到新位置，新点从末端长出来，Sparkline、SparkTile、EquityCurve 用。',
  'live-readout':
    '读数变了闪涨跌色的外壳与取数：从已格式化的文字里取开头的数，走 live 的 useValueFlash。MetricCard、QuoteCard、PriceTag、KeyStats、Lcd、StatusBar 用。',
  'scroll-dismiss': '非模态浮层的滚动即关：页面或装着锚点的容器把锚点滚走了就关（Popover、DropdownMenu、Menubar 用）。',
  'overlay-room':
    '浮层避让共用的数与钩子：离视窗四边 16px、扣吸顶 / 吸底固定栏、离触发器 8px、限高与渐隐、跟随光标气泡换边的 24px 回差。',
  'hover-intent': '悬停意图：停一会儿才开、离开等一会儿再收、键盘聚焦立即开的钩子。',
  'code-highlight': 'CodeBlock 用的小型词法切分：注释、字符串、数字、关键字、函数、标点（纯函数，不加依赖）。',
  'date-parts':
    'Calendar、DateTimeInput、DateRangePicker、TradingDatePicker 共用的月历头与格、分段输入的段（UI SDK 上的薄封装）。',
  'slot-name': '把 UI SDK 部件自带的 data-slot 写回我们原来的名字（样式与调用方的选择器认它）。',
  'legacy-attrs':
    '把迁移前（Radix 时代）的 data-slot、data-state 与几个属性写回 UI SDK 部件（样式、测试与调用方的选择器认它们）。',
  'roving-rows':
    '只读行列表整块只占一个 Tab 站（roving tabindex）：当前行 tabIndex=0，↑ ↓ 走行，Home / End 到头尾、不环绕，上次聚焦的行是下次 Tab 进来的落脚处；题材成员与封板时间轴用。',
  'roving-keys': '方向键、Home / End 在一组部件里走：跳过禁用项、两头回绕（UI SDK 的部件默认不跳过禁用项）。',
  'matrix-orb-model': 'MatrixOrb 的纯数学：某状态下圆盘上一点在某一时刻的亮度。',
  'step-player-model': 'StepPlayer 的纯逻辑：一步放完后是前进、循环还是结束。',
  'toast-stack-model':
    'ToastStack 的几何与手势判定（纯函数）：收拢与展开时每条的位置、缩放、不透明度，滑动关的距离与速度判定。',
  overlay: '浮层内容的 Portal 包装：平时挂到 body，包在 InlineOverlays 里时原地渲染（静态预览用）。',
  'hover-open': '悬停打开弹层、延迟关闭的钩子。',
  'menu-any': '同一份菜单内容既能下拉又能右键时，按种类挑对应的零件。',
  'menu-kind': '告诉菜单零件自己在哪一种菜单里的上下文。',
  'menu-parts': '菜单共用的容器、行、分隔线与勾选列样式。',
  'tone-text': 'ChangeText 与 PnlText 共用的底：方向到颜色与箭头。',
  'number-field-model': 'NumberInput 的解析与取整（纯函数）。',
  'sparkline-model':
    'Sparkline 的几何（纯函数）：断点分段、刻度、设备像素对齐、单调曲线、基准切分、最高最低、标签放左放右、悬停取点。',
  'number-expression': 'NumberInput 的算式输入：+10%、*2、100*1.5 按当前值算（纯函数，不用 eval）。',
  'shortcut-model': 'ShortcutRecorder 的规则：一次按键变成规范组合串（修饰键次序、物理键）。',
  'date-range-model': 'DateRangePicker 的预设规则：今天、本周、本月、年初至今（截至今天）与区间认预设（纯函数）。',
  'json-viewer-model': 'JsonViewer 的数据模型：把任意值建成带稳定 id 的节点树，查找命中与要展开的祖先（纯函数）。',
  'hold-model': 'HoldToConfirm 的进度规则：按住填满、松手退回的时长与每帧推进（纯函数）。',
  'duration-picker-model': 'DurationPicker 的输入规则：框里的字与数互转，空当 0，超上限夹住并标记要抖一下（纯函数）。',
  'password-input-model': 'PasswordInput 的眼睛轮廓：睁开程度 0..1 到 SVG 路径（纯函数）。',
  'task-list-model': 'TaskList 的任务形状与次序：没完成的保持原位，划完的按沉下去的先后排到底部（纯函数）。',
  'theme-selector-model': 'ThemeSelector 的键盘规则：方向键与 Home / End 移到哪一张，到头循环（纯函数）。',
  'loading-gate': 'Loading 的计时与行数量取（纯函数）。',
  'radix-compat':
    '浮层的 Radix 写法兼容层：asChild、onOpenAutoFocus / onCloseAutoFocus、onEscapeKeyDown 等翻成 UI SDK 的 render、initialFocus / finalFocus、onOpenChange。',
  label: 'Radix Label，Field 用它做标签（文档站在 field 页）。',
  'chart-scale':
    '分布与关系类的图（Ridgeline、SlopeChart、ConnectedScatter）共用的纯函数：线性比例尺、好看的刻度、分位数。',
  'loading-wait': 'Loading 的计时外壳：500ms、2s、10s 三个阶段。',
  space: '排版原语共用：间距刻度名（对应 tokens 的 space-*）、它们的 CSS 值，与原语可以渲染成的元素。',
}

// 每个源文件只读一次：buildRegistry 里「页 × 出口 × item × 文件」的嵌套查找原来每次都重读，一次生成约 7 秒（#199）。
const fileCache = new Map()
const read = (rel) => {
  let text = fileCache.get(rel)
  if (text === undefined) {
    text = readFileSync(join(pkgDir, rel), 'utf8')
    fileCache.set(rel, text)
  }
  return text
}
const listDir = (rel) => (existsSync(join(pkgDir, rel)) ? readdirSync(join(pkgDir, rel)).sort(compare) : [])
function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

/** 源文件 → item 的描述（不含依赖）。 */
function collectItems() {
  const items = []
  const add = (name, type, files, extra = {}) => items.push({ name, type, files, ...extra })
  const isCode = (f) => /\.(?:tsx?|json)$/.test(f) && !/\.test\./.test(f)
  const byFile = (dir, type, filter = isCode) =>
    listDir(dir)
      .filter((f) => filter(f) && !f.endsWith('.json'))
      .forEach((f) => add(f.replace(/\.[^.]+$/, ''), type, [`${dir}/${f}`]))

  add(
    'style',
    'registry:style',
    [
      'src/ui.css',
      'src/tokens.css',
      'src/theme/theme.css',
      ...listDir('src/theme')
        .filter((f) => f.endsWith('.css') && f !== 'theme.css')
        .map((f) => `src/theme/${f}`),
    ],
    {
      fileType: 'registry:file',
      extraDependencies: [
        `tailwindcss@${pkg.dependencies.tailwindcss}`,
        `@katana-ui/tokens@${pkg.peerDependencies['@katana-ui/tokens']}`,
      ],
    },
  )
  for (const f of listDir('src/lib').filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))) {
    const name = f.replace(/\.tsx?$/, '')
    add(name, 'registry:lib', [`src/lib/${f}`])
  }
  // lib/chart/：图表共用底座（G5 从 quant 下沉，blocks 与 quant 都用）。比例尺、几何、刷选窗口一文件一项；
  // chart-kit/（带 JSX 的零件与配色）合成一项；format/（价格、涨跌幅、数量的纯函数）合成 quant-format 一项。
  for (const f of listDir('src/lib/chart').filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f)))
    add(f.replace(/\.tsx?$/, ''), 'registry:lib', [`src/lib/chart/${f}`])
  add(
    'chart-kit',
    'registry:component',
    listDir('src/lib/chart/chart-kit')
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
      .map((f) => `src/lib/chart/chart-kit/${f}`),
  )
  // lib/motion-driver/：动效驱动层（#409），时钟、令牌导出、各引擎的适配、归属与轨迹工具合成一项。
  add(
    'motion-driver',
    'registry:lib',
    listDir('src/lib/motion-driver')
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
      .map((f) => `src/lib/motion-driver/${f}`),
  )
  add(
    'quant-format',
    'registry:lib',
    listDir('src/lib/chart/format')
      .filter((f) => f.endsWith('.ts') && !/\.test\./.test(f))
      .map((f) => `src/lib/chart/format/${f}`),
  )
  byFile('src/primitives', 'registry:ui')
  // layout/：排版原语（#115）与分量。带 JSX 的是 component，间距刻度（纯函数与类型）是 lib。
  for (const f of listDir('src/layout').filter(isCode)) {
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/layout/${f}`])
  }
  // katana/ 自有的件：带 JSX 的是 component，纯函数（解析、计时）是 lib。
  for (const f of listDir('src/katana').filter(isCode)) {
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/katana/${f}`])
  }
  // patterns/ 同 katana/：带 JSX 的是 component，纯函数（模型、目录数据）是 lib。
  for (const f of listDir('src/patterns').filter(isCode)) {
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/patterns/${f}`])
  }
  // #224 万能框：patterns/ 下的子目录，组件与它的纯函数合成一项一起装。
  add(
    'omnibox',
    'registry:component',
    listDir('src/patterns/omnibox')
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
      .map((f) => `src/patterns/omnibox/${f}`),
  )
  // quotes/：行情套件（G4 从 katana、quant、patterns 收拢）：带 JSX 的是 component，纯函数（模型、涨跌三态）是 lib。
  for (const f of listDir('src/quotes').filter((f) => isCode(f) && f !== 'index.ts'))
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/quotes/${f}`])
  // AI 对话类件（改自 SmoothUI）：一文件一项，带 JSX 的是 component，纯函数（切词、计数、种子散列）与状态约定是 lib。
  for (const f of listDir('src/ai').filter(isCode))
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/ai/${f}`])
  // 文字动效（改自 SmoothUI）：一文件一项，带 JSX 的是 component，纯函数（切分、物理）是 lib。
  for (const f of listDir('src/motion/text').filter(isCode))
    add(f.replace(/\.[^.]+$/, ''), f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [`src/motion/text/${f}`])
  // 过场、背景、特效、媒体（改自 SmoothUI）：共用的 shared.ts 一项；着色器过场的引擎（shader-reveal/ 子目录）合成一项，其余一文件一项。
  add('motion-shared', 'registry:lib', ['src/motion/shared.ts'])
  add(
    'shader-reveal',
    'registry:component',
    listDir('src/motion/transition/shader-reveal')
      .filter(isCode)
      .map((f) => `src/motion/transition/shader-reveal/${f}`),
  )
  // 帧数据随信号动效一起分发，运行时再按需加载。
  add('signal-motion', 'registry:component', [
    'src/motion/effect/signal-motion.tsx',
    'src/motion/effect/signal-frames.tsx',
    ...listDir('src/motion/effect/cuvii')
      .filter(isCode)
      .map((f) => 'src/motion/effect/cuvii/' + f),
  ])
  for (const dir of ['transition', 'background', 'effect', 'media', 'icon', 'surface'])
    for (const f of listDir(`src/motion/${dir}`).filter(
      (f) => isCode(f) && f.endsWith('.tsx') && f !== 'signal-motion.tsx' && f !== 'signal-frames.tsx',
    ))
      add(f.replace(/\.[^.]+$/, ''), 'registry:component', [`src/motion/${dir}/${f}`])
  if (existsSync(join(pkgDir, 'src/quant'))) {
    byFile('src/quant', 'registry:component', (f) => isCode(f) && f !== 'index.ts')
  }
  // cn/：A 股件包（#110）。带 JSX 的是 component，纯函数（金额、时段、模型、文案）是 lib；文件名加 cn- 前缀避开别的层。
  if (existsSync(join(pkgDir, 'src/cn'))) {
    for (const f of listDir('src/cn').filter((f) => isCode(f) && f !== 'index.ts')) {
      add(`cn-${f.replace(/\.[^.]+$/, '')}`, f.endsWith('.tsx') ? 'registry:component' : 'registry:lib', [
        `src/cn/${f}`,
      ])
    }
  }
  // blocks/：拼面板用的积木（#1869）。数据表与工具条各自一个子目录合成一项，空态、估算标记一文件一项。
  if (existsSync(join(pkgDir, 'src/blocks'))) {
    const codeIn = (dir) => listDir(dir).filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
    add(
      'data-grid',
      'registry:component',
      codeIn('src/blocks/data-grid')
        .filter(
          (f) =>
            f !== 'column-set-tabs.tsx' &&
            f !== 'grid-summary-row.tsx' &&
            f !== 'grouped-table.tsx' &&
            f !== 'grouped-model.ts',
        )
        .map((f) => `src/blocks/data-grid/${f}`),
    )
    // 列集标签行有自己的文档页，页的说明要有归属：单独一项，依赖 data-grid（引它的模型）。
    add('column-set-tabs', 'registry:component', ['src/blocks/data-grid/column-set-tabs.tsx'])
    // 表尾合计行也有自己的页（#77），同样单独一项。
    add('grid-summary-row', 'registry:component', ['src/blocks/data-grid/grid-summary-row.tsx'])
    // 分组表（#260）：DataGrid 加分组，有自己的页，单独一项，依赖 data-grid。
    add('grouped-table', 'registry:component', [
      'src/blocks/data-grid/grouped-table.tsx',
      'src/blocks/data-grid/grouped-model.ts',
    ])
    add(
      'toolbar',
      'registry:component',
      codeIn('src/blocks/toolbar').map((f) => `src/blocks/toolbar/${f}`),
    )
    add(
      'series-explorer',
      'registry:component',
      codeIn('src/blocks/series-explorer').map((f) => `src/blocks/series-explorer/${f}`),
    )
    add(
      'attribution-bars',
      'registry:component',
      codeIn('src/blocks/attribution-bars').map((f) => `src/blocks/attribution-bars/${f}`),
    )
    add(
      'symbol-galaxy',
      'registry:component',
      codeIn('src/blocks/symbol-galaxy').map((f) => `src/blocks/symbol-galaxy/${f}`),
    )
    // 面板壳、状态栏、工作区标签（#1901）：各一个子目录，文件合成一项（组件与它的纯函数一起装）。
    for (const dir of [
      'panel-frame',
      'status-bar',
      'workspace-tabs',
      'news-feed',
      'doc-reader',
      'decision-queue',
      'hypothesis-ledger',
      'system-monitor',
      'strategy-report',
      'transmission-chain',
      // G6：事件时间线挪进子目录；仪表、必要条件块、状态带、订单流仪表、可用条从 src/quant 挪来（体检 §2）。
      'event-timeline',
      'meter',
      'consensus-block',
      'regime-strip',
      'flow-gauges',
      'uptime-bars',
      // #77：品种搜索（组件与纯函数一起装）。
      'symbol-search',
      // 面板页签组与添加组件的目录（2026-11-19）。
      'panel-tabs',
      'component-catalog',
      'workspace-library',
      'latency-distribution',
      'sunburst',
      'sortable-table',
      'comparison-matrix',
      'notification-center',
      // #11 A 股面板：情绪周期、涨停原因分组、板块强度、龙虎榜净买，各一个子目录（组件与它的纯函数一起装）。
      'sentiment-cycle',
      'reason-group-list',
      'board-strength-rank',
      'net-buy-bar',
      // #104 账户四件：各一个子目录（组件与它的纯函数一起装）。
      'positions-table',
      'orders-table',
      'account-equity',
      'funding-rate',
      // #245 交易数据看板：六张卡、画法与纯函数在一个子目录里。
      'derivatives',
      'options-chain',
      'options-surface',
      // #104 盘口三件：订单簿、深度图、成交明细，各一个子目录（组件与它的纯函数一起装；深度图用订单簿的档位合并）。
      'order-book',
      'depth-chart',
      'trade-tape',
      // 白板（#51）：组件、节点与边、纯函数合成一项。
      'whiteboard',
      // #121：前向测试与回放的件，各一个子目录。
      'portfolio-run-grid',
      'replay-transport',
      'run-mode-badge',
      // KATANAview #1908：参照 affectUI 补的数据处理件，各一个子目录（组件与它的纯函数一起装）。
      'root-cause-tree',
      'trace-waterfall',
      'fallback-chain',
      'rate-limit-planner',
      'scheduled-runs',
      'agent-queue',
      'cost-waterfall',
      'flow-builder',
      'agent-tree',
      'agent-fleet',
      'agent-crew',
      // KatanaUI #196：Agent 单次运行详情与运行列表。
      'agent-run-detail',
      'agent-run-list',
      // KatanaUI #223：规则构建器（组件、行内格子、模型与文案类型合成一项）。
      'rule-builder',
      'agent-drawer',
      // #245 模块 2：策略入口。
      'strategy-launcher',
      'floating-window',
    ])
      add(
        dir,
        'registry:component',
        codeIn(`src/blocks/${dir}`)
          .filter((f) => !(dir === 'news-feed' && f === 'news-reader.tsx'))
          .map((f) => `src/blocks/${dir}/${f}`),
      )
    // 阅读窗有自己的文档页，页的说明要有归属：单独一项。
    add('news-reader', 'registry:component', ['src/blocks/news-feed/news-reader.tsx'])
    byFile('src/blocks', 'registry:component', (f) => isCode(f) && f !== 'index.ts')
  }
  return items
}

/** 页数据（文档站的 PAGES）：说明与「哪一页覆盖哪些出口」只写在那里。node 直接载入 .ts（registry.ts 只有类型与常量，没有引入）。 */
async function loadPages() {
  const { PAGES } = await import(pathToFileURL(join(pkgDir, 'gallery/registry.ts')).href)
  return PAGES
}

/**
 * 某个源文件声明了（或转出了）哪些名字：`export function/const/class/type/interface/let X`，与 `export { A, B as C }` 里出现的每个词。
 * 每个文件只扫一次（#199：原来对「页 × 出口 × item × 文件」每一组都重新拼正则、重扫全文，一次生成约 7 秒）。
 */
const DECLARED_NAME =
  /export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|type|interface|let)\s+([A-Za-z_$][\w$]*)/g
const EXPORT_LIST = /export\s*(?:type\s*)?\{([^}]*)\}/g
const declaredCache = new Map()
const declaredNames = (file) => {
  let names = declaredCache.get(file)
  if (!names) {
    const source = read(file)
    names = new Set([...source.matchAll(DECLARED_NAME)].map((m) => m[1]))
    for (const list of source.matchAll(EXPORT_LIST))
      for (const w of list[1].match(/[A-Za-z_$][\w$]*/g) ?? []) names.add(w)
    declaredCache.set(file, names)
  }
  return names
}

const IMPORT = /(?:from|import)\s+['"]([^'"]+)['"]/g

export async function buildRegistry() {
  // 缓存只管这一次生成（一次里每个文件读一次、扫一次）；进程常驻时（vitest watch、isolate: false）下一次要重新读源码。
  fileCache.clear()
  declaredCache.clear()
  const items = collectItems()
  const pages = await loadPages()
  const owner = new Map() // 文件 → item 名
  for (const item of items) for (const f of item.files) owner.set(f, item.name)
  const names = items.map((i) => i.name)
  const dup = names.filter((n, i) => names.indexOf(n) !== i)
  if (dup.length) throw new Error(`registry：item 名重复 ${dup.join('、')}（每层文件名要唯一）`)

  // 每页归到声明它第一个出口的那个 item；每页都要有归属，页上写的出口都要找得到。
  const SUNK_VIEWS = new Set([
    'symbol-mark-view',
    'lettering-svg',
    'meter-view',
    'flow-gauges-model',
    'flow-gauges-view',
    'regime-strip-view',
    'consensus-block-view',
  ])
  const pageOf = new Map() // item 名 → 页
  for (const page of pages) {
    for (const name of page.exports) {
      const matchesExport = (item) =>
        item.files.some((f) => /\.tsx?$/.test(f) && !f.endsWith('/index.ts') && declaredNames(f).has(name))
      const hit = items.find((item) => !SUNK_VIEWS.has(item.name) && matchesExport(item)) ?? items.find(matchesExport)
      if (!hit) throw new Error(`registry：文档页 ${page.id} 的出口 ${name} 在源码里找不到声明`)
      if (!pageOf.has(hit.name)) pageOf.set(hit.name, page)
    }
  }

  const out = items.map((item) => {
    const npm = new Set(item.extraDependencies ?? [])
    const deps = new Set()
    const types = new Set()
    for (const file of item.files) {
      if (!/\.tsx?$/.test(file)) continue
      for (const [, spec] of read(file).matchAll(IMPORT)) {
        if (spec.startsWith('.')) {
          const base = relative(pkgDir, resolve(pkgDir, dirname(file), spec))
            .split('\\')
            .join('/')
          const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}.json`, `${base}/index.ts`].find((c) => owner.has(c))
          if (!hit) throw new Error(`registry：${file} 引入 ${spec}，找不到属于哪个 item`)
          if (owner.get(hit) !== item.name) deps.add(owner.get(hit))
        } else if (!spec.startsWith('node:')) {
          const bare = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
          if (bare === 'react' || bare === 'react-dom') continue
          const version = pkg.dependencies[bare] ?? pkg.peerDependencies?.[bare]
          if (!version) throw new Error(`registry：${file} 引入 ${bare}，但 package.json 的 dependencies 里没有`)
          npm.add(`${bare}@${version}`)
          // @ui-sdk/react 把 @ui-sdk/core 当 peer 依赖：别的项目装件时两个要一起装（它的安装说明也这么写）。
          if (bare === '@ui-sdk/react') npm.add(`@ui-sdk/core@${pkg.dependencies['@ui-sdk/core']}`)
          // 类型包（DefinitelyTyped：@scope/name → @types/scope__name）在 devDependencies 里就跟着写进 item，
          // 否则别的项目装完件 tsc 找不到类型（#1890 treemap 的 d3-hierarchy）。
          const typesName = `@types/${bare.startsWith('@') ? bare.slice(1).replace('/', '__') : bare}`
          const typesVersion = pkg.devDependencies?.[typesName]
          if (typesVersion) types.add(`${typesName}@${typesVersion}`)
        }
      }
    }
    const description = pageOf.get(item.name)?.summary ?? INTERNAL[item.name]
    if (!description)
      throw new Error(
        `registry：${item.name} 没有说明：文档站没有覆盖它的页，也不在 scripts/registry-json.mjs 的 INTERNAL 里`,
      )
    return {
      name: item.name,
      type: item.type,
      title: item.name
        .split('-')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' '),
      description,
      ...(npm.size ? { dependencies: [...npm].sort(compare) } : {}),
      ...(types.size ? { devDependencies: [...types].sort(compare) } : {}),
      ...(deps.size ? { registryDependencies: [...deps].sort(compare).map((n) => `@katana/${n}`) } : {}),
      files: item.files.map((path) => ({
        path,
        type: item.fileType ?? item.type,
        target: `${TARGET_ROOT}/${path.replace(/^src\//, '')}`,
      })),
    }
  })
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'katana',
    homepage: 'https://github.com/XartLab/KatanaUI/tree/main/packages/react',
    items: out,
  }
}

export const registryText = async () => `${JSON.stringify(await buildRegistry(), null, 2)}\n`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = await registryText()
  const file = join(pkgDir, 'registry.json')
  if (process.argv.includes('--check')) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) {
      console.error('registry.json 与源码对不上，跑 pnpm --filter @katana-ui/react registry:build')
      process.exit(1)
    }
    console.log('registry.json 与源码一致')
  } else {
    writeFileSync(file, text)
    console.log(`registry.json 已生成（${JSON.parse(text).items.length} 项）`)
  }
}
