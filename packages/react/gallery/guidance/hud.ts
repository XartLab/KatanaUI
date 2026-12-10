// SPDX-License-Identifier: MIT
// HUD 族（#376）的「怎么用 / 无障碍」。语法出处：XartLab/design-pipeline examples/arknights-endfield-ui-kit 的 GRAMMAR.md（MIT，同组织，2026-12-10 读）。
// 共同的数：数据字 ≥ 12px；关键读数比标签大两档；标题 ≤ 标签约 3 倍（HudTitle 28 / 12 = 2.3）；文字对比度 ≥ 4.5:1，tertiary（ink-400 那一级）不当字；
// 强调色只表选中 / 焦点；状态 = 灯 + 固定词。
// HUD 组件族 B（#376）的「怎么用 / 无障碍」。两套语法（主人 2026-12-10 选定）：日常 HUD 用「终末地左线终端」（Graphite），研读复盘用「Tufte 小多图纸面」（Paper）。
import type { GuidanceMap } from './types'

const hud: GuidanceMap = {
  lettering: {
    aliases: ['Display lettering', 'Stencil type', 'Tactical lettering', '战术字', '工业字'],
    use: [
      '页名前缀 `//`、导航代号 K-03、模式标记 SIM、品牌字 KATANA 这类 2–12 个字符的装饰短串。',
      '字高 9–32px；HudTitle 的 `//` 是 9px，品牌字 24px。',
      '要窄体：glyphWidth 0.46、stroke 0.15、chamfer 0.12（套件页名用的那组）；要模板字：stencil 0.07。',
    ],
    avoid: [
      '中文、句子、读数都不用它：中文用正文字体，读数用 Lcd 或数字字体。',
      '可点的文字不用它：按钮与链接的字要能被选中、能缩放。',
    ],
    a11y: [
      '默认 role=img、aria-label 是原文，读屏读原文；纯装饰的给 decorative，对读屏隐藏。',
      '填色 currentColor：对比度跟随所在文字色，放在 secondary 以上的字色里（≥ 4.5:1）。',
      '回退成文字时（有画不出的字符）照样是可读的文字，并在控制台警告一次，提醒换成画得出的写法。',
    ],
  },
  'hud-title': {
    aliases: ['Page title', 'Page header', 'Title block', '页头', '标题块'],
    use: [
      '「终末地左线终端」布局的每页页头：左边 SideNav rail，右上角放它，左导航与右对齐标题成对角平衡。',
      'page 写所在模块与页名（「自动化运行 · 一屏总览」），title 写页名本身（「运行中心」）。',
      'meta 依次放连接灯 + 词、时钟（等宽数字）、模式 Tag（SIM / LIVE），间距 16px，放不下换行仍靠右。',
    ],
    avoid: ['面板里的小标题用 Panel 的标题或 Toolbar，不用它。', '不需要右对齐的普通页面用常规的 h1。'],
    a11y: [
      '标题是真的 h1（as 可换 h2 / h3），读屏名就是 title；[ ] 两个括号 aria-hidden，不读。',
      '`//` 是装饰 svg（aria-hidden）；页名是普通段落文字。',
      '页名、括号、meta 用 secondary 字色（Graphite 下 #a0a0a0 压底色约 8:1），不用 tertiary。',
      'meta 里的连接灯必须旁边写词（已连接 / 已断开），灯本身的 label 与词一致。',
    ],
  },
  'source-line': {
    aliases: ['Data source', 'Attribution', 'Freshness indicator', 'Stale banner', '来源行', '数据口径'],
    use: [
      '每屏底部写清数据从哪来、什么口径（「来源 / 模拟 L2 · 固定种子 20261210」）。',
      '行情源断了、超过刷新周期没来：传 stale={{ since, source }}，读数保留最后的值不清空。',
      'since 传过期那一刻（Date 或毫秒数，写成本地时:分:秒），不是现在的时间。',
    ],
    avoid: ['要人马上处理的断线用 SystemStatus（全站消息条）；这一行只说明数据新旧。', '一屏只放一条来源行。'],
    a11y: [
      '过期那段是 role=status：后来才过期时读屏会读一遍，之后不重复读。',
      '颜色只上 6px 的灯（status-warn），字是 body 字色（Graphite 下 ink-200 那一级，约 12:1）；「过期」这个词总在，不只靠颜色。',
      '灯对读屏隐藏：词已经说了，不重复读。',
    ],
  },
  slogan: {
    aliases: ['Tagline', 'Wordmark strip', 'Decorative caption', '标语', '页脚标语'],
    use: [
      '页脚或品牌下方一条：品牌 · 产品口号 · 数据源，一屏只出现一次。',
      '容器要比字宽：字距 0.6em，20 个字符约 230px。',
    ],
    avoid: ['任何需要被读到的信息都不放这里：它对读屏隐藏。', '不做跑马灯、不打字机。'],
    a11y: [
      'aria-hidden、data-deco：读屏跳过，自动检查按装饰算。',
      '字色 secondary（≥ 4.5:1），12px：虽是装饰也看得清。',
    ],
  },
  'runner-board': {
    aliases: ['Strategy board', 'Bot status list', 'Run center', '策略运行板', '运行中心'],
    use: [
      '日常 HUD 一屏看谁在跑：一行一个策略，编号（12px 等宽次要色）、名（15px 600）、灯 + 固定词 + 原因、迷你线、盈亏与百分比、行底容量条。',
      '状态只有四个固定词：运行（绿灯）、暂停（熄灯）、越限（红灯）、待命（空心灯），词由 labels.states 给；越限带原因，原因一行截断，全文在 title。',
      '强调色 --accent 只表焦点：焦点行左边 2px 条；越限行在它右边 4px 另画一道 2px 危险色标记，两者同时在都看得见。',
      '只有越限的词、原因、迷你线、容量条上危险色；其余词用正文色，颜色只在灯上。',
      '涨跌色只上盈亏数字（15px 600，比标签大两档）与百分比（12px），迷你线是次要前景色，不按涨跌着色。',
      '所有行同一时间轴 points 个点（如一天 240 分钟）、同一把纵轴（含 baseline 虚线）：开得晚的策略线短，各行高低可比。',
      '行高固定 56px，四种状态一样高（几何不变量守着）；行底容量条 2px，0–100%，超过 100 按 100 画。',
      '没有序列的行在迷你线位置写 labels.noSeries（如「尚未开始」），盈亏写「—」，不写 0。',
      '上千行给 height：按 56px 行高虚拟滚动，只画视口里的行加上下各 6 行；一万行的演示在页上。',
    ],
    avoid: [
      '要排序、改列、筛选的策略表用 data-grid。',
      '不要把盈亏或迷你线染强调色：强调色只表焦点。',
      '不要只靠灯的颜色表达状态：词必须给。',
    ],
    a11y: [
      '给了 onFocusChange 是 listbox：上下键、Home / End、PageUp / PageDown 换焦点行，aria-activedescendant 指当前行，行是 option（aria-selected）；没给是 list。',
      '虚拟滚动时每行带 aria-setsize / aria-posinset，读屏念得出「第几行，共几行」。',
      '灯对读屏隐藏，读屏念旁边的词；容量条是 role=meter，读屏名取 labels.capacity(百分比)。',
      '行里的旁注上标在 listbox 里不画链接（链接不能套在 option 里），由行挂 aria-describedby 指向旁注。',
      '文字对比度 ≥4.5:1：编号、原因用次要色（Graphite 7.7:1），不用 tertiary（3.95:1）。',
    ],
  },
  'hud-readout': {
    aliases: ['Readout', 'Stat row', 'KPI readout', 'Index ticker', '读数'],
    use: [
      '一组「标签 / 值 / 涨跌」：指数、账户权益这类关键读数；rows 是一行一个（标签左、值与涨跌右），columns 是一列一个。',
      '标签 12px 次要色；值 lg 28px（--font-display 窄体，合并后换 Lettering，经 renderValue 槽）或 md 15px，都比标签大两档以上，lg 不超过标签的 3 倍（36px）。',
      '涨跌色只上涨跌那一列，值本身是主前景色；数字默认走 formatPrice（两位）与 formatPercentChange，tabular-nums。',
      '每个值给 reserve（这个读数可能出现的最宽的数）：按它预留列宽，值从 9.99 跳到 10,000.00 列的 left / width 不变（几何不变量守着）。',
      '涨跌列默认按 formatDelta(-99.99) 预留。',
      '值变了原地换字，背后闪一次方向底色 240ms（--dur-reorder，≤300ms，不循环）；减少动态效果时不闪。',
      '取不到写「—」。',
    ],
    avoid: ['带走势、可点开细看的用 metric-card 或 series-explorer。', '一行里的大段说明用 narrative-lede。'],
    a11y: [
      '外层是 dl（读屏名取 label），每个读数是 dt 标签 + dd 值 + dd 涨跌。',
      '预留宽度的占位层 aria-hidden，读屏只念当前值。',
      '涨跌不只靠颜色：正数带 +、负数带 -。',
    ],
  },
  'breadth-strip': {
    aliases: ['Market breadth', 'Advance / decline', '涨跌家数', '市场宽度'],
    use: [
      'A 股 HUD 上的一行市场宽度：涨 / 跌家数、涨停 / 跌停、停牌 · 成交额三组；标签 12px 次要色，数 20px 600。',
      '涨跌色只上数（红涨绿跌在根上设 data-updown="cn"）；停牌数主前景色、成交额正文色 12px（默认按万 / 亿写，到万亿写「x.xx万亿」）。',
      'bar 打开时数下面一道 2px 的涨 / 平 / 跌比例条。',
      '取不到的数写「—」（次要色），不写 0；文字全由 labels 给。',
    ],
    avoid: ['要表盘、分布柱、两行小字读数的全景条用 market-pulse。'],
    a11y: [
      '整条是 role=img，读屏名是 labels.summary（调用方拿数拼好的整句），斜杠分隔的数读屏念不顺。',
      '比例条对读屏隐藏，数都在 summary 里。',
    ],
  },
  'narrative-lede': {
    aliases: ['Lede', 'Narrative summary', 'Word-sized graphics', 'Sparkline in text', '导语'],
    use: [
      '研读复盘的开头：把当下说成一句话，数值嵌在句子里，旁边一根字高的迷你线（Tufte word-sized graphics，2.6em × 0.7em，末点 3px 圆点）。',
      '调用方给片段数组：文字、数值（tone：up / down / danger / flat）、迷你线、上标注号；件只管排版：20px、行高 1.75、最宽 44em。',
      '衬线正文栈 "Noto Serif CJK SC", "Source Han Serif SC", serif（serif 默认开，可关成无衬线）。',
      '颜色只上数字与异常；没有 warn 色调：要提醒的事用上标链到旁注，在旁注里带灯与词。',
      'Paper 下放在 --k-container-primary-background（纸面）上：涨色在纸面上 4.66:1，放在 surface-base 上只有 4.14:1，不够 4.5。',
    ],
    avoid: ['要逐项对齐比较的数用 hud-readout 或表。', '不要把整段都染色：一句里上色的数不超过几个。'],
    a11y: [
      '整段是 p；迷你线是 role=img，读屏名取片段的 label（如「上证午后走高」）。',
      '上标注号是链接，href 与 aria-describedby 都指旁注的 id：读屏念上标时连注一起念，点了焦点落到注上。',
    ],
  },
  sidenotes: {
    aliases: ['Sidenote', 'Margin note', 'Footnote', 'Annotation list', '旁注'],
    use: [
      '正文旁边一列编号短注（Tufte sidenote）：编号 12px 次要色、时间 12px 次要色、正文 13px 正文色，注间距 16px。',
      '级别 neutral 不画灯；ok 画灯；warn、danger 画灯并写词（labels.levels）——异常不只靠颜色。',
      '只 danger 的词上危险色；warn 的词用正文色、琥珀只在灯上：Paper 下琥珀小字在纸上只有 3.62:1（纸面 4.07:1），不到 4.5。',
      '与 NarrativeLede / RunnerBoard / HudReadout 的上标用同一个 id 互链：注的 id 页内唯一，上标用 SidenoteRef。',
      '长正文与不断行的串（回执号）在任意处换行，不撑破栏宽。',
    ],
    avoid: ['按时间轴看事件流、要筛选分天的用 event-timeline。'],
    a11y: [
      '外层是 section（读屏名取 label），注是有序列表 ol。',
      '注是 tabIndex=-1：从上标跳过来焦点落在注上，:target 画 2px 焦点线。',
      'warn / danger 的灯对读屏隐藏（念旁边的词）；ok 的灯读屏名取 labels.levels.ok。',
    ],
  },
}

export default hud
