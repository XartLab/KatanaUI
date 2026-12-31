// SPDX-License-Identifier: MIT
// 读数与状态组的「怎么用 / 无障碍」（照 Salt 组件页）。
import type { GuidanceMap } from './types'

const readouts: GuidanceMap = {
  led: {
    aliases: ['Status indicator', 'Status dot', 'Badge dot', 'Pulse'],
    use: [
      '连接、数据源、任务是否在线的一点小标记。',
      '多个面板按联动组着色，表示它们同步。',
      '状态变了（如行情断线）在灯外闪一圈光晕：变坏用警示色，变好用涨色，各一次。',
      '语气传 tone（Severity 加 off / accent）：在线、进行中是 accent，已连上是 ok；手里是 Severity 的直接传，不用再写映射表。',
    ],
    avoid: ['要读出具体状态词时用 StatusIcon 或文字，不要只放灯。', '表示未读数用 notification-bell 的角标。'],
    a11y: ['role=img，读屏名取 label；只有灯没有文字时 label 必传。', '颜色不单独传意，旁边写状态文字。'],
  },
  'freshness-badge': {
    aliases: ['Data freshness', 'Last updated', 'Staleness indicator', 'Feed status', '数据新鲜度', '更新于'],
    use: [
      '格头、面板工具条上标一路数据还新不新鲜：一盏 6px 的灯加「3 秒前」，悬停看来源、刷新周期、最近成功、最近错误。',
      '五种状态的颜色：实时灯铬绿、字不染；延迟灯与字都是土黄（status warn）；停更灯与字都是玫瑰茜红（status danger）；收盘数据实心的灰点（content tertiary）、次级墨色字；等待数据空心灯、次级墨色字。',
      '阈值由调用方定，件不内置秒数：一般按数据源的刷新周期算（如两个周期内实时、十个周期内延迟、再久停更），收盘后不论多久都给 closed。',
      '读数每秒走一格用 useNow：把徽标单独拆成一个小件在里面调用它，每秒只重画这一枚，不牵动整格；几路数据时画最不新鲜的一路，详情里写共几路。',
      '能重取的来源给 onReload 与 reloadHint（「点一下重新取数」），点一下或 Enter 走调用方的重取；不能重取的不给，徽标只读。',
      '收盘数据与还没取到时不给 reading，徽标写状态字；什么时候取到的写进详情。',
      '放在窄处（表格格头、窄工具条）时传 compactText（「59s」「12m」这类数字加单位缩写）：读数放不下时换成它，再放不下只留灯；不要让它截成「59 …」。宽度够的地方不用传。',
    ],
    avoid: [
      '整个数据源断开、重连要告诉全站的，用 system-status。',
      '只表示在线 / 离线、没有「多久以前」的，用 led 加文字。',
      '要用户设刷新间隔、看下次倒计时的，用 refresh-control。',
    ],
    a11y: [
      '是一个原生 button：Tab 能到，Enter / Space 触发 onReload；只读时 aria-disabled 但仍在 Tab 次序里，详情卡照样能读。',
      '读屏名默认是「状态, 读数, 提示」用逗号连起来；要按语言写成一句的传 label（「延迟：12 秒前，点一下重新取数」）。',
      '详情卡是 Radix 提示框：聚焦或悬停 500ms 出，Esc 收起，经 aria-describedby 读出；里面只放可以错过的补充，状态与读数已在读屏名里。',
      '五种状态都有字，不只靠颜色；收盘与等待灯的形状也不同（实心灰点与空心环）。',
      '读数不进 aria-live：每秒变一次，读屏会读个不停。',
    ],
  },
  'tier-mark': {
    aliases: ['Signal bars', 'Level bars', 'Strength meter', 'Tier indicator', '信号格', '强度格', '分档'],
    use: [
      '表格行、分组标题前标「第几档」：强 4 格、较强 3 格、一般 2 格、偏弱 1 格；数据不足给 null 画虚线。',
      '8px 的色块上同一色相不同明度的前两档几乎分不出（KATANAview #2995 第一轮走查），格数把次序直接说出来，不只靠颜色深浅。',
      '档位色由调用方给：一个色相跟三级墨色按 100% / 68% / 38% 混色（color-mix），最低一档用次级墨色；不用涨跌色。',
      '格数默认 4，可给 steps；5 档以上相邻几格会同高（格高取整到整像素），档太多时考虑改写数字。',
    ],
    avoid: [
      '连续数值或进度用 gauge-bar、meter。',
      '可点的分档筛选用 cn 的 AuctionTierFilter（药丸前的强度格是它自己的）。',
    ],
    a11y: [
      '默认 aria-hidden：档名由旁边的字、悬停或整行的读屏名给出。',
      '旁边没有字、单独出现时传 label，件改成 role=img 带读屏名（「较强，第 2 档，共 4 档」）。',
      '不只靠颜色：亮几格就是第几档，不分档另有虚线框。',
    ],
  },
  lcd: {
    aliases: ['Stat', 'Metric', 'Readout', 'Display value'],
    use: [
      '面板顶部的一个关键读数（净值、持仓数）。',
      '需要标签、数值、注释三层的小读数窗。',
      '数字变大闪涨色、变小闪跌色，约 600ms，同一处 1 秒内最多一次。',
    ],
    avoid: ['带涨跌与迷你图的读数用 metric-card。', '行内的价格用 price-tag。'],
    a11y: ['是普通文本，标签、数字、小字按 DOM 顺序读出。', '没有数据时读到「—」，不会读成 0。'],
  },
  'dot-matrix': {
    aliases: ['Pattern fill', 'Dotted pattern', 'Hatch'],
    use: ['图表里回撤、区间等「面」的填充。', '想给一块面一点材质又不抢数据色时。'],
    avoid: ['要读数的色块用实色。', '需要叠文字的面，先看对比度再用。'],
    a11y: ['纯装饰的 SVG 纹理，不带信息，读屏不应依赖它。', '纹理静止，没有动效。'],
  },
  'rolling-text': {
    aliases: [
      'Odometer',
      'Animated number',
      'Number flow',
      'Price flow',
      'Digit roll',
      'Ticker',
      'rolling-text',
      'Split-flap',
    ],
    use: [
      '实时价格、盈亏这类会跳动的数字。',
      '想让人一眼看出涨还是跌的方向。',
      '品种代码这类字母位换了，给 ramp 让它转过几个中间字再落下。',
      '报价跳动想让个位先转，给 stagger；计数器样子给 boxed；位数会变（999 到 1,000）给 resize。',
    ],
    avoid: ['值不常变的数用 lcd 或普通文字。', '一次性大批量刷新的表格不要逐格滚。'],
    a11y: ['动效只是辅助，别用它承载唯一信息。', '涨跌除了闪色还要有符号或箭头。'],
  },
  badge: {
    aliases: ['Superscript tag', 'Label', 'Marker'],
    use: ['品种名后标板块、风险（ST、科创板）。', '一个名字后挂几个小标记；风险标记给 tone。'],
    avoid: [
      '需要点击或带数字的用 chip-group 或 notification-bell。',
      '必须读到的警告用 alert。',
      '行内（不是上标）的小标签用 tag。',
    ],
    a11y: ['每个徽标是 role=img，读屏名取全称而不是单字。', '悬停的 title 也是全称。'],
  },
  tag: {
    aliases: ['Pill', 'Label', 'Chip', 'Lozenge', 'Badge'],
    use: [
      '行内的一个小标记：延迟、估算、停牌、已成交。',
      '状态语气五种：neutral、ok、warn、danger、info；要强调又不想用底色时用 outlined。',
      '涨跌语气 up / down 给方向事件（涨停、炸板、5 分钟涨幅），颜色跟最近的 data-updown；告警、提示不是方向，用 info，不用 up / down。',
      '类型名有长有短（英文的 Price alert、Resealed 比中文长）：给 maxWidth（MoveFeed 用 7em），超出截断，全名在 title 里。',
      'sm 给品种名后的上标（BadgeGroup 就是它），md 给正文与表格里的标记。',
    ],
    avoid: [
      '可点或可删的选项用 chip-group。',
      '带未读数的用 count-badge 或 notification-bell。',
      '一整句提示用 alert。',
    ],
    a11y: [
      '只是 span，没有角色；读屏读它的字。只放单字时给 role=img 与 aria-label 写全称（BadgeGroup 的做法）。',
      '语气靠字说清，颜色只是重复；各语气的字色在自己的底上过 4.5:1。',
      '截断时 title 带全名；读屏读的是 span 里的全文，不受截断影响。',
    ],
  },
  code: {
    aliases: ['Inline code', 'Command', 'Identifier', '行内代码'],
    use: [
      '命令放在句中用 muted，列表里的提交编号和分支名用 plain。',
      '功能参考 ELY NSH #0063（MIT），字色、底色和间距使用 KatanaUI 令牌。',
    ],
    avoid: ['多行代码或需要独立复制按钮时用 CodeBlock。'],
    a11y: [
      '原生 code 保留完整文本和连续空格。选中后可用系统复制快捷键复制全文。',
      '截尾只作用于显示，悬停可查看全文。',
    ],
  },
  kbd: {
    aliases: ['Keyboard key', 'Shortcut', 'Key cap', 'Hotkey'],
    use: ['菜单、命令面板、提示里标注快捷键。', '说明文字里指一个按键组合。'],
    avoid: ['要让用户录入快捷键用 shortcut-recorder。'],
    a11y: ['外层 span 带 aria-label，读成完整组合而不是一串单键。', '只是展示，不可聚焦。'],
  },
  'flag-mark': {
    aliases: ['Flag', 'Color label', 'Marker', 'Watchlist flag'],
    use: [
      '自选、筛选结果里给行做私人标记（要盯、待入场、已持有），再按旗过滤。照 TradingView 自选表（2026-11-18 实看）。',
      '旗在行最左端，10×12 燕尾旗，格子 16×18；没插时空心三级灰，平时透明，行悬停或键盘落在这一行才出。',
      '点旗：插着就拔掉，没插就插上最近用过的那面（头一次是第一面）；选别的颜色走右键菜单（useFlags 的 menu(id)，每面旗一项，最后「拔掉」）。',
      '颜色只用状态色：danger 玫瑰茜红、warn 镉黄、ok 铬绿、neutral 灰，最多 4 面；名字由调用方给。TradingView 有 7 色，我们不为它造新色（待用户定是否要更多）。',
      '按旗过滤：FlagFilter 一排旗加个数的按钮，按下的那面是浅底加描边，再点取消；过滤中挪行，藏起来的行留在原位。',
    ],
    avoid: ['表达状态好坏（成交、告警），用 status-icon 或 tag。', '不要用品牌橙当旗色：橙只给焦点角括号。'],
    a11y: [
      '可点的旗是 button，aria-pressed 表示插没插，读屏名由调用方给（「给 BTCUSDT 插旗」），插着时 title 带旗名。',
      '在 DataGrid 里设 focusable={false}：表只占一个 Tab 停靠点，键盘用户从行的右键菜单（菜单键 / Shift+F10）插旗、换色。',
      '过滤按钮是 role=group 里的 aria-pressed 按钮，读屏名是旗名加个数，不只靠颜色。',
      'Alt+Enter 插旗 / 拔旗（照 TradingView 自选表，#87）：DataGrid 不认识旗，由调用方用 useHotkeys 登记（scope 写 watchlist），作用在 onCursorChange 给的键盘所在行上；enabled 接表的焦点（focus-within），表没焦点时这个键留给别处。分节标题行上不插。',
    ],
  },
  'notification-bell': {
    aliases: ['Notification', 'Bell icon', 'Alert indicator', 'Badge'],
    use: [
      '顶栏放提醒入口并显示未读数。',
      '只想提示「有新内容」不报数时用 dot 变体。',
      '未读数变多时按钮底色闪一下（橙色，600ms），变少不闪；列表里的新通知由调用方用 useEnterMarks 高亮 1.2 秒。',
    ],
    avoid: ['不是未读数而是状态时用 led。', '要列出提醒内容用 popover 或 sheet 接在它后面。'],
    a11y: ['本身是按钮，读屏名取 label，必传。', '带一个 role=status、aria-live=polite 的隐藏播报，未读数变了会读。'],
  },
  'dot-field': {
    aliases: ['Dot matrix loader', 'Dots engine', 'LED matrix', 'Activity indicator', 'Status animation'],
    use: [
      '连交易所、同步数据、Agent 在想、行情在流、实时心跳这类状态：先挑预设（preset），不够再改 pattern / layout / shape。',
      '有真实百分比的回补、导入：preset="progress" 或 "progress-ring" 加 value。',
      '站牌式的短讯（时钟、同步时间、一行代码与价）：preset="departures" 加 text。',
      '要在白板、图表角标上画同样的点阵：用 buildLattice 与 sampleField 自己画。',
      '跳动的价格、盈亏大字用 DotNumber（调用方格式化）；bot / 策略 / 账户的头像用 DotIdenticon；资金费结算、K 线收线用 DotCountdown。',
      'Agent 在列表、卡片、对话里的状态：DotAgent（status 传 14 种之一，文字由调用方给）；工具调用分开报 searching / reading / running，不要一直停在 thinking。',
      '待机页、晨报、营销页要换显示器风格：look（led-amber、vfd、nixie、lcd、crt、neon 等 15 种）；工作台的数据面保持默认 signature。',
    ],
    avoid: [
      '3×3 的极小转圈（按钮里）用 grid-loader。',
      'Agent 的六态与语音电平用 matrix-orb。',
      '等一整块数据用 skeleton 与 Loading。',
      '要写具体进展用 ai-status。',
    ],
    a11y: [
      '没有 value 时 role=status，读屏名取 label（必填）；有 value 时 role=progressbar，带 aria-valuenow（0 到 100）。',
      'canvas 对读屏隐藏；状态变化要播报时把 label 跟着改。',
      '跟 MotionPreference（开到 reduce 或 system 时）：停在静帧，不靠运动传意（色相也跟语义色走）。',
    ],
  },
  'matrix-orb': {
    aliases: ['Voice orb', 'AI orb', 'Activity indicator', 'Agent status'],
    use: [
      '展示 Agent 正在待命、聆听、思考、流式输出、完成或出错。',
      '语音输入时让波纹跟着音量走。',
      '同一个状态名也传给 AiPromptInput 的 state，整面一起动。',
    ],
    avoid: ['要写具体进展用 ai-status。', '后台任务进度用 progress。'],
    a11y: ['role=img，读屏名取 label，必传。', '状态变化不会自动播报，要读出变化时配 ai-status。'],
  },
  'arcade-pixel': {
    aliases: ['Pixel display', 'LED matrix', 'Marquee', 'Retro banner'],
    use: ['装饰性的状态牌、空态、欢迎屏。', '短的拉丁文字或精灵图的像素风展示。'],
    avoid: ['行情与价格读数用 lcd。', '含中文的文字，用普通文本。'],
    a11y: [
      '画布 aria-hidden，真正的文字放在 sr-only 里读屏读它；纯精灵给 label，不给就整块当装饰。',
      'marquee 在屏外或标签页隐藏时暂停。',
    ],
  },
  'json-viewer': {
    aliases: ['Tree view', 'JSON tree', 'Object inspector', 'Data inspector'],
    use: ['看原始消息、Agent 调用结果、连接调试输出。', '要在一大块 JSON 里查键名或值。'],
    avoid: ['要复制或高亮代码用 code-block。', '规整的行列用 data-grid。', '层级是业务目录时用 tree-view。'],
    a11y: [
      '底座是 UI SDK 的 Tree（tree 角色），整棵树的名字取 label；行右端的箭头不是按钮，展开收起用方向键或点箭头。',
      '查找框有 aria-label，命中数在 role=status 里播报。',
    ],
  },
  'step-player': {
    aliases: ['Stepper', 'Story progress', 'Slideshow indicator', 'Pagination dots'],
    use: ['按时间自动走的演示或引导，可暂停重放。', '要让人跳到某一步时打开 seekable。'],
    avoid: ['真实任务进度用 progress。', '多步表单的步骤导航用 tabs 或普通按钮。'],
    a11y: [
      '播放钮的读屏名随状态换（播放、暂停、重放），文案由调用方传。',
      '圆点条是 role=group，当前步带 aria-current=step。',
    ],
  },
  'code-block': {
    aliases: ['Code snippet', 'Syntax highlighter', 'Pre', 'Code viewer'],
    use: ['展示一段要复制的代码或配置。', '带文件名和行号的示例。'],
    avoid: ['看结构化数据用 json-viewer。', '行内一个词的代码用普通文字。'],
    a11y: [
      '滚动区是 role=region 且可聚焦，键盘能滚动。',
      '行号对读屏隐藏，不会混进代码。',
      '复制钮的读屏名由调用方传（labels.copy），复制后换成 labels.copied。',
    ],
  },
  'uptime-bars': {
    aliases: ['Status history', 'Uptime bar', 'Heartbeat', 'Availability chart'],
    use: [
      '数据源、连接按天或按小时的健康历史。',
      '一眼看哪天断过流。',
      '新进来的格子高亮 1200ms（按格子的 id 认新旧）。',
    ],
    avoid: ['连续数值（延迟、用量）用 spark-tile 或 sparkline。', '当前状态一个点用 led。'],
    a11y: ['整条是 role=group，每格 role=img，读屏名取该格的 label。', '状态用颜色加高度两路表达，不靠颜色单独传意。'],
  },
  'dither-chart': {
    aliases: ['Pixel chart', 'Halftone chart', 'Bayer dither', 'Retro chart'],
    use: ['总览卡里装饰性的小图，要像素风。', '线、柱、堆叠、环、仪表、漏斗、热力一套调子。'],
    avoid: ['要读精确数的图用 sparkline、equity-curve。', '需要悬停取值的图不要用它。'],
    a11y: ['画布 aria-hidden，读屏读 description（必填）。', '序列靠点阵密度区分，不只靠颜色。'],
  },
  'count-badge': {
    aliases: ['Badge', 'Notification dot', 'Counter', 'Status dot'],
    use: ['头像、标签页、图标按钮角上的未读数或状态点。', '数字会涨会落，想看到增减方向。'],
    avoid: ['铃加未读数用 notification-bell。', '品种名后的上标用 badge。'],
    a11y: ['角标是 role=status，读屏名取 label（要带数字），变了会播报。', '状态点除了颜色，label 里写状态词。'],
  },
  'switchboard-card': {
    aliases: ['LED board', 'Light grid', 'Activity card', 'Dot display'],
    use: ['「市场活跃度」「在线品种」这类带装饰意味的总览卡。', '用 lit 矩阵点亮一个字或形状。'],
    avoid: ['要读数的用 lcd 或 metric-card。', '一页放多块随机闪的卡。'],
    a11y: ['灯阵是装饰性的，信息写在标题与说明里。', '有 onClick 时整卡是按钮，读屏名取 title。'],
  },
}

export default readouts
