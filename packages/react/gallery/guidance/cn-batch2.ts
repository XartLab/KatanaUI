// SPDX-License-Identifier: MIT
// A 股件包第 2 批（#110）的「怎么用 / 无障碍」。口径一律由调用方给（席位清单、交易日历、行情、异动类型），件只负责摆；
// 涨跌色只读语义色调，根上设 data-updown="cn" 得红涨绿跌；文字走 labels（cnLabelsZh 是简体中文默认，可整份换）。
import type { GuidanceMap } from './types'

const cnBatch2: GuidanceMap = {
  'seat-table': {
    aliases: ['龙虎榜', '席位', 'Dragon-tiger board', 'Seat table', '游资席位'],
    use: [
      '一只票上榜后看当日买入前五与卖出前五席位，游资标签（调用方给）一眼看出谁在做。',
      '席位清单与金额由调用方传，件按买入额 / 卖出额取前五、算净额与合计；一只票的上榜总览用 NetBuyBar。',
      '席位标签走 tags（席位名 → {label, kind}），类别是游资、机构、北向、量化、其他；表上方出现过的类别各一枚芯片，单选，再点取消（#435）。',
      '筛中某类：其余席位整行退成三级灰（--k-content-tertiary-foreground），不隐藏，名次、每侧合计与净额合计口径不变；表下多一行该类净额，同一席位两侧都上榜只算一次。',
      '同一份记录在买卖榜分别传入时，两份都给相同的 Seat.id，按首次出现的金额计算。未传 id 时只合并同一对象，同名机构分别计入。',
      '标签胶囊不带涨跌色：游资、量化、其他一级灰，机构、北向二级灰；涨跌色只给净额。昵称最宽 6em，超出省略，悬停看全名。',
    ],
    avoid: ['多只票上榜的横向对比用 NetBuyBar，不要摆多个 SeatTable。', '不要在包里维护游资名单：标签由调用方给。'],
    a11y: [
      '每侧是一张真表格（caption 用 aria-label），列头 scope=col，合计行 scope=row。',
      '净额的涨跌带正负号文字，不只靠颜色。',
      '没有席位时写一行 role="status" 的字。',
      '类别芯片是 ChipGroup（aria-pressed 开关，方向键在芯片间走），每枚带该类席位数。',
    ],
  },
  'auction-step': {
    aliases: ['集合竞价', '竞价台阶', 'Opening auction', 'Call auction chart'],
    use: [
      '看 09:15–09:25 的撮合价怎么一步步走到开盘价，09:20 后不可撤单的分界一眼可见。',
      '表格里用 DataGrid 的 auctionStep 列类型画迷你台阶，可按相对昨收的涨跌幅排序。',
    ],
    avoid: ['盘中分时走势用 EquityCurve 或 Sparkline，竞价件只认 09:15–09:25。'],
    a11y: [
      '整张图是 role="img"，读屏名里写最新撮合价；读数（撮合价、涨跌幅、匹配量）是文字。',
      '涨跌除了颜色还有带正负号的涨跌幅文字；没有昨收就不着色。',
    ],
  },
  'trading-date-picker': {
    aliases: ['交易日选择', '复盘日期', 'Trading day picker', 'Session date picker'],
    use: [
      '复盘、回放、龙虎榜日期切换：只能选开市的日子，前后按钮直接跳到上一个 / 下一个交易日。',
      '交易日历（一组日期或判定函数）由调用方传；包里没有日历数据。',
      '加事件点与洞察：财报、宏观数据（CPI、FOMC）、除权、期权到期、半日市这类会影响选日的事，用 events 标在格子上；一句提醒（「已避开 11-27 半日市」）用 insight。事件与文字都由调用方给，件里没有日历数据与语言。',
    ],
    avoid: ['任意日期或区间用 DateTimeInput、DateRangePicker。'],
    a11y: [
      '日历是 UI SDK 的 Calendar：方向键走日子，PageUp / PageDown 换月，Enter 选中。',
      '休市的日子是 aria-disabled（灰色加删除线），不只靠颜色。',
      '前后按钮有读屏名（上一个 / 下一个交易日），到边界时禁用。',
      '有事件的格子经 aria-describedby 读到当天的事（按语言的列表写法连起来）；格子下的点与读数行对读屏隐藏，免得念两遍；读数行写出文字，不只靠点的颜色。',
    ],
  },
  'flow-race': {
    aliases: ['板块资金', '资金流向', 'Sector money flow', 'Flow race'],
    use: [
      '盘中看各板块分钟累计净流入的多线对比：横轴只有 09:30–15:00，午休不占宽度，右端按最新值排名。',
      '线只用涨跌色（正涨负跌）与粗细区分；悬停或聚焦右端一行，对应的线加粗。',
    ],
    avoid: ['一条净值曲线用 EquityCurve；板块热度矩阵用 ThemeHeatMatrix。'],
    a11y: [
      '线图是装饰性的 aria-hidden，同样的信息在右端排行里：每行可聚焦，读屏名写名次、板块名与最新值。',
      '正负靠带正负号的文字，不只靠颜色。',
    ],
  },
  'mini-k-card-grid': {
    aliases: ['选股结果', '小K线卡片', 'Screener cards', 'Mini candlestick grid'],
    use: [
      '选股结果一屏扫一眼走势：一行 2 / 3 / 4 只，每张卡一个小 K 线加最新价与涨跌幅。',
      '卡片和表格的 MiniKline 都可开 movingAverages 与 volume。MA5、MA10、MA20 按有效收盘价滚动，量柱按最大成交量缩放，灰带标记 hitTime 对应的交易日。',
      '点卡片联动个股页或大图（给 onSelect）。',
      '要表格和卡片两种看法时不单摆它：放进 DataGrid 的 renderCards（#435），表头右端切视图；排序、筛选、选择两边同一份，卡片视图的排序在视图条上（列下拉 + 升降钮）。',
      '选中卡（selected）铺「可选」的选中底，打开的那张（activeCode）左边 2px 一级字色线，跟表格打开的行同一个做法；切视图、换顺序都不加过渡。',
    ],
    avoid: [
      '看单只的走势细节用 MiniChart 或完整图表；要排序、筛选、批量操作用 DataGrid（卡片视图走 renderCards，不另起一套选择）。',
    ],
    a11y: [
      '给了 onSelect 卡片是 button，可 Tab、Enter；读屏名写名称、代码与涨跌幅。给了 selected 卡片带 aria-pressed，打开的那张 aria-current。',
      'K 线是 role="img"，读屏名写根数；涨跌幅是带正负号的文字，不只靠颜色。',
    ],
  },
  'formula-panel': {
    aliases: ['公式搜索', '为什么命中', 'FormulaConditions'],
    use: [
      '按名称或组名筛选。命中数、增减与走势来自同一条公式。',
      '在选股结果的展开行单用 FormulaConditions，实际值和阈值的单位由调用方写入。',
    ],
    avoid: ['判定用调用方给的 status。不要用四舍五入后的展示值重新判断。'],
    a11y: ['搜索框有读屏名，列表用方向键移动、空格选择。', '条件名是行标题，通过、失败、缺数均有文字。'],
  },
  'move-feed': {
    aliases: ['异动', '盘口异动', '异动流', '监控通知', 'Intraday alerts feed', 'Tape', 'Monitor feed'],
    use: [
      '盘中盘口异动的流：一行一条（类型 · 名称 · 主值 · 附值 · 时间），新的从顶上进，点行联动个股。',
      '顶上的类型多选筛：点一个只看它，再点取消，一个都没选是全部。条数是事件数，合并了也按事件算。',
      '看板的监控格（#468，KATANAview #2849）：merge 合并同票同类、timeFormat="relative" 写相对时间、unread 标未读、height="fill" 撑满格子；点行时由调用方标已读（onSelect 的 row.ids 是合进来的全部 id）。',
      '告警混在异动里：类型给 priceAlert（或 tone: alert 的自定义类型），徽记是 info 色，不染涨跌；条件写 detail（普通墨色，不染涨跌），成交价写 price，「成交」二字由 labels.extra 加。',
      '加密市场：条目的 symbol 写币对，传 currentSymbol 多出「只看当前品种」勾选；类型名写进 labels.types（「5 分钟涨幅」），没有的窗口用 types 自定色调。',
      '分档的数（KatanaUI #468、KATANAview #2849 设计评审）：按 feed 的内容宽，<420px 收附值，<300px 折两行并收代码、筛选折行（最多两行，再多竖着滚、底边渐隐 8px）；徽记最宽 10em、300–420px 时 7em、不到 300px 的两行布局里 12em（徽记优先，截断让给名称）（英文类型名 Price alert、Limit-up sealed 比四个汉字长；KATANAview 一律 7em，宽格子里也截掉常见英文名）；告警条件最宽 10em；筛选渐隐 24px；相对时间 15 秒重算一次（「刚刚」变「1 分钟前」最多晚 15 秒）。',
      '列对齐用 grid + subgrid：五列的宽由所有行一起定，不给徽记定最小宽去凑（KATANAview 的写法是 4em 最小宽、主值附值挤一格，长短不一时对不齐）。',
    ],
    avoid: [
      '新闻、公告用 NewsFeed；公司事件用 EventTimeline。',
      '方向色只给主值：价格、成交价是附值，不上色；告警徽记不用 up / down。',
      '高频刷新的面不加装饰动效：新行只有一次 --dur-flash 的底色，不淡入、不位移、不弹。',
    ],
    a11y: [
      '类型筛选是一组 aria-pressed 的按钮；类型徽记上有字，不只靠颜色。',
      '「只看当前品种」是带 label 的勾选框，Space 切换；勾上后顶上的总条数跟着变。',
      '给了 onSelect 行是 button，读屏名就是行上看得见的字、次序也一样（类型、未读、名称、代码、共 N 次、主值、附值、时间；WCAG 2.5.3），合并的起止与相对时间的钟点在 title 里读作说明；联动那一行标 aria-pressed。labels.row 不再用（@deprecated）。',
      '行不可点时列表本身可聚焦（Tab 停一次），键盘能滚；读屏名是 labels.region。',
      '未读点是 role=img、名字取 labels.unread；×N 对读屏隐藏，旁边一段只给读屏的 labels.times（「共 3 次」）。',
      '相对时间的绝对时刻在 <time dateTime> 与悬停里。',
      '新行的底色提示在减少动态效果（MotionPreference 开到 reduce 或 system）下不播（--dur-flash 是 0），列表不使用 aria-live（高频更新会吵）。',
    ],
  },
}

export default cnBatch2
