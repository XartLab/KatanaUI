// SPDX-License-Identifier: MIT
// A 股对齐 · 模块 2（KatanaUI #434）首屏与竞价件的「怎么用 / 无障碍」（ThemeCard 的催化来源链接随 #452 一起写在这里）。只用复盘吧 / TSP 的功能，不用它们的设计（用户 2026-12-13 定）：样子是我们的 Graphite 与图表契约。
// 数据、口径与文字一律由调用方给；涨跌色只读语义色调，根上设 data-updown="cn" 得红涨绿跌。行情面高频刷新，这几件都不加动效。
import type { GuidanceMap } from './types'

const cnFirstScreen: GuidanceMap = {
  'market-pulse': {
    aliases: ['市场全景条', '市场宽度', '首屏全景', 'Market pulse'],
    use: [
      '涨跌分布的柱区高用 distHeight（#512）：默认 52px；又高又窄的看板格子给 distHeight="fill"，分布柱吃掉全景条留给它的高，最矮 36px（家数一行 16px 加 20px 柱，KATANAview #2872 实测）。',
      'distHeight="fill" 时全景条要有确定的高（它自己 height: 100%，跟着格子走）；宽时三块一行、这一行拉满，窄于 900px 分布柱在第二行、第二行吃掉剩余；外框再矮由 DistributionBars 的高度档让位（< 160 不画汇总行，< 50 只画柱）。',
      '五个大数一行放不下（约 300px 以下的格子）时整项折到下一行，大数之间行距 2px，不叠成一串、不把「平盘」挤成竖排。',
    ],
    avoid: [
      '不要在应用里用 !important 盖分布柱的柱区高：用 distHeight。',
      '十一档以外的分布图不要塞进来：它只嵌 DistributionBars。',
    ],
    a11y: ['整条是 role="group"，读屏名走 labels.region；分布柱的读屏规则同 DistributionBars。'],
  },
  'breadth-dial': {
    aliases: ['上涨占比', '涨跌比', '市场宽度表盘', 'Breadth dial', 'Advance decline gauge'],
    use: [
      '首屏一眼看今天是涨多还是跌多：三段长度正比于上涨、平盘、下跌家数，中间写上涨占比（一位小数）。',
      '放在 MarketPulse 里是半圆；单独放进看板格子可用整环（shape="ring"）并 showCounts 写出三个家数。',
      '几何：段首尾相接铺满一圈，段间 1° 的缝从段里扣，不挪段的起止（breadthSegments 的性质测试守着）。',
      '非零家数的段最短画 1.5°（半圆、整环都是），扣完缝不够的补到 1.5°，差额从最长那段借（breadthDrawn，#452）：上涨 1 家对 5,000 多家下跌也看得见。这一条压过上一条的「不挪段的起止」：被撑开时段的起止跟着挪，家数与占比照实写。',
    ],
    avoid: ['十一档涨跌分布用 DistributionBars，这里只分三段。', '仓位、胜率这类占比不要借它的涨跌色。'],
    a11y: [
      'role="img"，读屏名是整句「上涨占比 23.8%，上涨 1,302 家，平盘 131 家，下跌 4,039 家」，取不到的写「—」。',
      '三段不只靠颜色：有 showCounts 时下面写字；没有时读屏名里有三个数。',
    ],
  },
  'limit-up-waterfall': {
    aliases: ['涨停瀑布', '涨停累计', '封板炸板', 'Limit-up waterfall'],
    use: [
      '盘中看涨停是怎么一分钟一分钟堆起来、又在哪一分钟成片炸开的：浮柱从上一分钟的在板家数起，封板往上、炸板往下。',
      '跟涨停时间线放在一起，activeMinute 交给上层持有：悬停瀑布的一根柱，时间线里同一分钟的站点就亮，反过来也一样。',
      '事件由调用方从涨停池拿：首封、炸板、回封各一条（回封写 seal）。',
      '同一分钟里一只票只计一次，按分钟末的状态：炸了又回封的仍在板、这一分钟不出柱；封了又炸的计一封一炸；同一分钟里谁先按秒与传入次序（#465）。',
    ],
    avoid: [
      '看每只票几点封板用 LimitUpTimeline；看连板梯队用 LimitLadder。',
      '日以上的涨停家数走势用 IntradaySeries 或日序列图。',
    ],
    a11y: [
      '绘图区可聚焦（Tab 停一次），← → 一桶、Shift 三桶、Home / End、Esc；读屏名随选中的桶改成整句。',
      '下面一行读数是可见文字（output），不靠悬停窗。',
      '封板 / 炸板 / 在板三项在图例里能点显隐，键盘可达。',
    ],
  },
  'limit-up-seal-chart': {
    aliases: ['逐股封板', '回封', '炸板时段', 'Seal chart'],
    use: ['盘中传 now 截止时刻和同一时刻的股票状态。看开板后是否回封，读虚线之后的实线。'],
    avoid: ['虚线没有标出每次开板的时间，不能拿来算实际开板时长。'],
    a11y: [
      '整张图只占一个 Tab 站：Tab 进来落在上次聚焦的行，↑ ↓ 走行、Home / End 到头尾。行是列表项，读屏名「简称 · 状态」，封板详情放在描述里。',
      '行尾用文字区分状态，不只靠颜色。',
    ],
  },
  'theme-card': {
    use: [
      '催化给了 source 与 href：催化行后面常驻来源名链接（新标签页打开），点卡的人不用先悬停就能跳到出处；悬停卡里只放全文与时刻的补充（#452）。',
    ],
    a11y: [
      '来源链接是催化行后面的普通链接，Tab 直接停上去、触屏直接点，不靠悬停卡（悬停卡键盘与触屏都不可靠）；只给 source 不给 href 时来源名进读屏、不出链接。',
    ],
  },
  'turnover-forecast': {
    aliases: ['预测成交', '两市成交额', '量能预测', 'Turnover forecast', 'Volume projection'],
    use: [
      '盘中看今天放量还是缩量：比昨天同一时刻多了多少，按这个比例全天大概多少。',
      '有外部预测就传 series，按 09:30 到 15:00 的分时轴拖动。读数、同刻差额和昨日全天比较一起回看。',
      '口径写在脚注里：有昨日同一时刻与昨日全天时用同时刻比法；没有时退到时间比法（早盘偏高）。调用方换文案时也要保留「用了哪种」。',
      '开盘头 minElapsed（默认 5）个交易分钟两种算法都不出预测；不传 time 时件不知道走了多久，只按同时刻比法出数，开盘头几分钟要由调用方自己挡（#455）。',
    ],
    avoid: ['个股的量比用 DataGrid 的列或 AuctionBarCell。', '不要把预测当成结论写进别处：它是外推。'],
    a11y: ['整块是 section（读屏名「两市成交额」），数都是文字；进度条 role="img"，读屏名「已成交占预测 46%」。'],
  },
  'auction-tier-filter': {
    aliases: ['竞价评分', '竞价分档', '竞价牛', '信号分档', 'Auction tiers'],
    use: [
      '竞价榜按评分分档筛：强信号先看，偏弱的收起来。档名、下限、分数都由调用方给，口径写在调用方自己的页上。',
      '竞价表里放 auctionStep 列看 09:15–09:25 的走势；点行用 DataGrid 的 onOpen 加 renderSubRow 展开 AuctionStep 大图，不另开弹窗。',
      '想按档分组而不是筛选，用 GroupedTable（groupBy 写 auctionTierOf）。',
    ],
    avoid: ['不要按档上红绿：分数不是涨跌。', '档位超过七档就不是药丸的活了，换成最低分滑块或排序。'],
    a11y: [
      '就是 ChipGroup：每个药丸是 aria-pressed 的开关，方向键在药丸间走，Tab 只停一个；强度格 aria-hidden，档位在名字里。',
    ],
  },
}

export default cnFirstScreen
