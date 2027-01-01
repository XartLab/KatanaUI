// SPDX-License-Identifier: MIT
// 量化组的「怎么用 / 无障碍」（照 Salt 组件页）。
import type { GuidanceMap } from './types'

const quant: GuidanceMap = {
  'event-calendar': {
    aliases: ['Economic Calendar', 'Earnings Calendar', 'ECO', 'Events calendar'],
    use: [
      '盘前看当天与本周的宏观数据发布、财报、分红、IPO。',
      '回测或研究时核对某个事件落在哪一天。',
      '营收与市值后的币种是共用的单位小字（.k-num-unit：10px w500 次要色，跟在数后空一格，#92），跟 DataGrid 的 format.unit 一样。',
    ],
    avoid: ['按日看收益或成交的月历格用 calendar-heatmap。', '没有数据时传空数组，别拿它放占位样本。'],
    a11y: [
      '经济与财报表用 table 语义，列头可被读屏关联。',
      'EPS / 营收意外带正负号，不只靠涨跌色。',
      '类别药丸、重要性开关用 aria-pressed 报状态；条数变化用 aria-live 播报。',
    ],
  },
  'limit-ladder': {
    aliases: ['涨停梯队', '跌停梯队', 'Limit-up ladder', 'Streak board', '连板榜'],
    use: [
      'A 股盘中看各板位的涨停只数与晋级率。',
      'A 股件按 A 股约定红涨绿跌：调用方在根上设 data-updown="cn"，件里不写死颜色；文档站这一页挂着时根上是 cn，离开还原（评审 #78）。',
      '跌停方向传 direction="down" 和 DownLadderLabels。board 传连跌天数，down、priedOpen、stopped 分别标跌停、翘板、止跌。开板次数只用于统计跌停池中撬开过的家数。',
      '五项分位都含并列，完整度历史传 0–1 原值，晋级率历史传 0–100 百分数。',
      '刷新：封单额与涨幅变了闪涨跌色，汇总读数滚动；封板转炸板整行琥珀警示闪（跌停用跌色），回封闪涨色；升板时整行移到新层并闪涨色，新晋的票蓝线高亮 1.2 秒。',
      '封单额按 locale 缩写（#92）：A 股传 locale="zh-CN"，写法同 cnAmount（#158）：≥1 亿写「5.20亿」，1 万–1 亿写「8,800万」；中文缩写自带量级，不再挂币种（labels.sealUnit 只在非中文时写成小字）；封单额列宽 92；行高照旧 30。',
      '加载、出错传 loading / error：列表的位置换成 160px 的框盖状态层；空照旧写 labels.empty。',
    ],
    avoid: ['非 A 股市场没有连板概念，用 market-heatmap。', '只看某一只票的状态用 rating-text 或 change-text。'],
    a11y: [
      '列表是 listbox，每行是 option，选中状态由读屏报出。',
      '状态用文字胶囊写出（封住、炸板、跌停），不只靠颜色与淡显。',
      '汇总用 dl 配对读数名和值。',
    ],
  },
  'market-heatmap': {
    aliases: ['Stock Heatmap', 'Treemap', 'Market map', 'Finviz map'],
    use: ['盘中扫一眼全市场或板块的涨跌与资金分布。', '按行业分组找出领涨、领跌的板块。'],
    avoid: ['要精确比较几只票的数值时用表格（watchlist）。', '看一个因子的时间变化用 horizon-chart。'],
    a11y: [
      '每组一个停靠点，格子可聚焦，焦点所在格子出悬停卡片。',
      '格内字色按底色亮度现算黑白，保证对比。',
      '图例写出每档值边界，点一档隐藏这一档，颜色之外有数。',
    ],
  },
  'quant-format': {
    aliases: ['Number formatter', 'Intl.NumberFormat', 'Price formatter', 'Tick size format'],
    use: ['表格、图表、画布与 Worker 里统一价格、涨跌幅、数量的写法。', '回测报告输出前统一小数位。'],
    avoid: [
      '要显示盈亏颜色时用 pnl-text 或 change-text，它们读 toneOf 的方向。',
      '币种与语言不在这里猜，小数位由调用方传。',
    ],
    a11y: ['不是有限数时写 —，读屏读到的是明确的缺失而不是 NaN。', '舍入成 0 的小负数当「平」，不带负号。'],
  },
  'use-scrubber': {
    aliases: ['Crosshair hook', 'Chart scrub', 'Tooltip tracking', 'Trace cursor'],
    use: ['自己写序列图时接上指针与键盘扫读。', '几张图共用一个选中格（受控）。'],
    avoid: ['选一段区间用 brush-chart。', '现成的图（equity-curve、horizon-chart）已内置，不用再接。'],
    a11y: [
      '给容器的键盘事件，←→ Home End Esc 与指针等价。',
      '不拦截 Ctrl、Alt、Meta 组合键；没选中时 Esc 照常往外冒。',
      '图上要配读数行（aria-live），选中格的值才有文字出口。',
    ],
  },
  'brush-chart': {
    aliases: ['Range slider', 'Navigator', 'Zoom brush', 'Context chart'],
    use: ['回测权益线先看全貌，再拖窗口细看某一段。', '研究时在长序列里框出一段对比。'],
    avoid: ['多条序列用 series-explorer 或 small-multiples。', '需要表格视图与回撤区时用 equity-curve。'],
    a11y: [
      '窗口与两端手柄是 role="slider"，各有读屏名与 aria-valuenow。',
      '扫读读数行用 aria-live 播报时间与值。',
      '此图没有表格视图，精确值靠读数行。',
    ],
  },
  'equity-curve': {
    aliases: ['Equity Curve', 'Cumulative P&L', 'Strategy Report', 'Drawdown chart'],
    use: [
      '回测结束后看权益线、基准与回撤。',
      '实盘监控账户权益与最大回撤。',
      '新点追加时权益线与基准线平滑延伸、末点闪一圈光晕；窗口停在最新点时跟着走，拖到别处就不动。',
    ],
    avoid: ['要看分层累计收益用 quantile-layers。', '多策略同图对比用 series-explorer。'],
    a11y: [
      '图头有「表格视图」，可切到逐点的表格读数。',
      '回撤用纹理区分，权益与基准线型不同，不靠颜色。',
      '概览窗口是 slider，有读屏名与 aria-valuenow。',
    ],
  },
  meter: {
    aliases: ['Progress bar', 'Gauge', 'Level meter', 'Utilization bar'],
    use: ['保证金占用、仓位敞口、风控额度的占用比。', '同步率、延迟等 0 到 100 的状态读数。'],
    avoid: ['高频（> 2Hz）更新的量用读数。', '普通任务进度别用 sync 形态，用 bar 形态。'],
    a11y: [
      '是 role="meter"，带 aria-valuenow 与 aria-labelledby 指向名字。',
      '越界、受限在名字或数里写字，不只靠琥珀色。',
    ],
  },
  'flow-gauges': {
    aliases: ['Order Flow gauges', 'Market Pressure', 'DOM Pressure', 'Delta divergence'],
    use: ['盘中看买卖压力、盘口挂单与多周期 delta 背离。', '下单前看一眼订单流是否同向。'],
    avoid: ['看长期走势用 horizon-chart 或 equity-curve。', '告警走告警中心，这里不加声音与闪烁。'],
    a11y: [
      '每个仪表是 role="img" 加读屏名，数字带符号写在字里。',
      '窗口不足写 N/A，读屏读到明确的缺失。',
      '压力不用涨跌色，不依赖红绿区分。',
    ],
  },
  'regime-strip': {
    aliases: ['Regime band', 'Market regime', 'State timeline', 'Hidden Markov states'],
    use: ['在权益线或价格图下标出牛熊、高低波动等状态段。', '回测报告里看策略在哪个状态下赚钱。'],
    avoid: ['需要表示好坏时用涨跌语义的件，状态色是类别。', '状态超过 6 个时合并后再画。'],
    a11y: [
      '色带是 role="img" 加读屏名，图例逐个写出状态名。',
      '图例按钮用 aria-pressed 报高亮状态。',
      '估算段叠斜纹并在图例写「估算」，不只靠颜色。',
    ],
  },
  'consensus-block': {
    aliases: ['Pre-trade checks', 'Approval gate', 'Risk checklist', 'Compliance check'],
    use: ['下单、改单、撤单提交前列出风控与合规的必要条件。', '实盘命令确认时显示意图与参数 hash。'],
    avoid: ['研究类命令不需要它，直接执行。', '它不做裁决，授权永远在执行网关，不要拿它当最终判定。'],
    a11y: [
      '每一格都有状态字与一句话，不只靠灯色与形状。',
      '有详情的格用 aria-expanded 报展开状态。',
      '结论用 role="status" 播报。',
    ],
  },
  'calendar-heatmap': {
    aliases: ['日历热力图', 'Activity heatmap', 'PnL Calendar', 'GitHub contributions', 'Calendar view'],
    use: [
      '回测或实盘按日看收益的分布，找连续亏损的日子。',
      '看换手、事件在月内的节奏。',
      '图第一次出现时想要进场感，给 reveal；之后换月、换视图不必再给。',
    ],
    avoid: [
      '要看宏观事件与时间用 event-calendar（页名「日历」）；这页叫「日历热力图」，两者不混用一个名字（2026-11-17 体检定）。',
      '要精确读数用表格视图，不要靠颜色深浅。',
    ],
    a11y: [
      '月历是 grid，行、列头与格子有读屏名。',
      '图头有「表格视图」；数值写在格内右下，不靠颜色。',
      '休市写「休」、无数据写「·」，与持平区分。',
    ],
  },
  'horizon-chart': {
    aliases: ['Horizon graph', 'Stacked band chart', 'Heat strip', 'Time series small multiples'],
    use: ['盘中十几个品种的收益叠成窄带，一屏对比。', '板块或因子的日内走势一览。'],
    avoid: ['超过四十行先筛再画。', '要读精确值时看右列读数，不要看颜色深浅。'],
    a11y: [
      '图有读屏名，扫读读数行用 aria-live 播报。',
      '每行右侧写最新值与扫读值，不靠颜色深浅。',
      '右上有表格视图；行名给了 onSelect 就是按钮，报出选没选中。',
    ],
  },
  ridgeline: {
    aliases: ['Joyplot', 'Ridge plot', 'Density stack', 'Distribution by group'],
    use: ['比较各因子分层或各策略收益的分布形状。', '研究时看分布位置与宽窄随分组的变化。'],
    avoid: ['样本很少的组用箱线或直接列数。', '比较随时间的变化用 quantile-layers。'],
    a11y: [
      '图是 role="img" 加读屏名，每条有整句读数。',
      '图头有「表格视图」。',
      '分层是序数色，中位数竖标与读数写出数值。',
    ],
  },
  'quantile-layers': {
    aliases: ['Quantile returns', 'Factor layers', 'Decile chart', 'Alphalens quantile plot'],
    use: ['因子研究看分层累计收益是否单调。', '检查多空差在样本内外是否稳定。'],
    avoid: ['看分层的收益分布用 ridgeline。', '层数超过 10 改看表格视图或热力图。'],
    a11y: [
      '图头有「表格视图」，列各层与多空差的值。',
      '单调性是灯加词，通过与不通过各一个词。',
      '层按钮用 aria-pressed 报锁定状态，同色曲线用实线和虚线区分，按钮里的线样与曲线一致。',
    ],
  },
  'slope-chart': {
    aliases: ['Slopegraph', 'Rank change chart', 'Before-after chart', 'Dumbbell'],
    use: ['看再平衡前后的权重变化。', '因子或股票池排名在两个时点的升降。'],
    avoid: ['连续走势用折线（brush-chart、equity-curve）。', '项超过二三十条改用表格。'],
    a11y: [
      '图有读屏名，每条线有整句读数，聚焦即读。',
      '图头有「表格视图」。',
      '涨跌色只上变化后的数字，前后值都写在文字里。',
    ],
  },
  'radar-chart': {
    aliases: ['Radar chart', 'Spider chart', 'Web chart', 'Star plot', '情绪雷达'],
    use: [
      '几个同为 0–100 的子分一起看（情绪的六个维度、策略的多项评分），中心写总分。',
      '跟昨日或 N 日均值比形状：对照多边形是虚线，不填色。',
    ],
    avoid: [
      '轴多于 8 根改用条形或表格。',
      '量纲不同的数先归一到同一个 0–max 再放。',
      '高频刷新的面不加过渡动画：数变了直接重画。',
    ],
    a11y: [
      '每根轴是一个带整句名的 role=img，方向键在轴间走，聚焦即读。',
      '读数直接写在轴名下，不靠悬停；缺数写「—」，多边形断开，不靠颜色区分。',
      '窄格的条形读数每行带同一句读屏文字；给了表格视图的标签就有表格视图。',
    ],
  },
  'connected-scatter': {
    aliases: ['Connected scatterplot', 'Trajectory plot', 'Path plot', 'Style drift chart'],
    use: ['看策略的波动与收益按月的路径。', '风格漂移、因子暴露随时间的移动。'],
    avoid: ['两个量没有先后顺序用 param-scatter。', '只看一个量随时间的变化用折线。'],
    a11y: [
      '图头有「表格视图」。',
      '起点是空心圈，终点是实心圈加箭头，超过五个点时较长的中间线段也标方向。',
      '每个点有整句读数，图例与读数里都有轨迹名。',
    ],
  },
  'mae-mfe-scatter': {
    aliases: ['MAE MFE chart', 'Excursion scatter', 'Trade excursion', 'Strategy Performance Report excursions'],
    use: ['判断止损放得对不对：看亏单的最大浮亏（MAE）分布。', '判断止盈放得对不对：看亏单曾经有多大浮盈（MFE）。'],
    avoid: ['看盈亏分布用 distribution-bars。', '没有逐笔 MAE / MFE（要逐笔行情）时别传，件不会替你算。'],
    a11y: [
      '图头有「表格视图」，同一份数据写成表。',
      '赢是圆、亏是方，不只靠颜色；读数区写数字。',
      '图可聚焦，← → 沿横轴走点，Esc 取消。',
    ],
  },
  'underwater-chart': {
    aliases: ['Underwater plot', 'Drawdown chart', 'Underwater equity', 'Drawdown periods'],
    use: ['看回撤多深、持续多久、恢复了没有。', '与 equity-curve 叠放，两张图共用横轴。'],
    avoid: ['只要一条曲线加镜像回撤用 equity-curve。', '没有时间的序列（逐笔）也要给每笔的时刻。'],
    a11y: [
      '图头有「表格视图」。',
      '图是 slider，← → 扫读，读屏名里有时刻与回撤。',
      '最大回撤的深度、前高到谷底、恢复用时都写成文字（头里一行），未恢复写「尚未恢复」。',
    ],
  },
  'period-returns-table': {
    aliases: ['Monthly returns table', 'Returns heatmap', 'Calendar returns', 'Period analysis'],
    use: ['看策略各年各月的收益分布与季节性。', '切季、切周看收益是否集中在个别周期。'],
    avoid: ['按日看收益的月历格用 calendar-heatmap。', '收益样本要给小数收益与毫秒时刻，别传已经按月汇总的数。'],
    a11y: [
      '用 table 语义，列头与行头可被读屏关联；每格仍写数字。',
      '周视图格子窄只留颜色，数字在读数区与 title 里；格可聚焦，方向键走。',
      '颜色是辅助：涨跌也写正负号（由 formatPercent 定）。',
    ],
  },
  'statement-table': {
    aliases: ['Financial statements', 'Income statement', 'Fundamentals table', 'FA'],
    use: ['看一家公司三张报表的科目在各期的值与变化率。', '查某一期的数有没有更正过。'],
    avoid: ['几家公司横向比用 comps-table。', '只看一两个指标的走势用 series-explorer 或 sparkline。'],
    a11y: [
      '表按 treegrid 读：行带 aria-level，父科目行带 aria-expanded；科目格是 rowheader。',
      '折叠钮是 button，读屏名写「收起 / 展开 + 科目名」。',
      '更正标记有读屏名（第几版），不只靠一个小点。',
    ],
  },
  'comps-table': {
    aliases: ['Comparable companies', 'Comps', 'Peer comparison', 'Relative valuation', 'RV'],
    use: ['把一家公司放进同业里比估值、增长、盈利。', '看本公司在哪几个指标上明显高于或低于同业中位数。'],
    avoid: ['一家公司多期比较用 statement-table。', '只想看同业的价格涨跌用 peer-cards。'],
    a11y: [
      '本公司行写「本公司」文字，不只靠竖线。',
      '底色是辅助：每格仍写原数；表尾中位数、均值是独立的行。',
      '列集页签是 tablist，键盘可走。',
    ],
  },
  'valuation-band': {
    aliases: ['PE band', 'PB band', 'Valuation band', 'Historical multiple band'],
    use: ['看当前价格在历史估值区间里的位置。', '看历史上价格在哪个估值档位附近反转。'],
    avoid: [
      '估值倍数本身的走势用 series-explorer。',
      '多家公司比当前估值用 comps-table。',
      '要看估值倍数（或任意序列）本身在自己历史里的分位，用 PercentileBand：它画序列本身、背后是自身历史分位；本件画价格线、背后是 PE / PB 倍数折出来的价格带。',
    ],
    a11y: [
      '图是 slider，← → 扫读，读数里写价格、倍数与各带价位。',
      '当前分位写成文字（「当前分位 P63」），不只靠位置。',
      '图右上有「表格视图」。',
    ],
  },
  'param-surface-heatmap': {
    aliases: ['Optimization heatmap', 'Parameter surface', '2D parameter sweep', 'Strategy optimization report'],
    use: ['看两个参数下目标值的形状：平台还是孤峰。', '参数多于两个时选两轴、固定其余。'],
    avoid: ['点不在规则网格上、或没有邻接关系用 param-scatter。', '格子超过几百个先聚合再画。'],
    a11y: [
      '网格是 role=grid，每格读屏名写两个参数、目标值与「最优」。',
      '方向键走格，Enter 钉住；最优格琥珀环加「最优」字，孤峰有文字标记。',
      '读数区列出该格全部指标，不只靠颜色。',
    ],
  },
  'walk-forward-matrix': {
    aliases: ['Walk-Forward Optimizer', 'WFO table', 'Rolling windows', 'Anchored windows'],
    use: [
      '看步进优化每个窗口选了什么参数、样本外表现如何。',
      '用步进效率判断样本内的好成绩有多少带到了样本外。',
      '加载、出错传 loading / error：表格的位置换成 160px 的框盖状态层；样本外收益缺（NaN）写 labels.noValue。',
    ],
    avoid: ['单次样本内外切分用普通回测报告。', '步进效率单独不够，配稳健性门一起看。'],
    a11y: [
      '用 table 语义；通过与否有对勾、叉加文字。',
      '时间轴小条是辅助（aria-hidden），区间日期写在文字里。',
      '汇总用 dl 列出每一项。',
    ],
  },
  'robustness-gate': {
    aliases: ['Robustness checks', 'Go-live gate', 'Acceptance gate', 'Pass/fail checklist'],
    use: ['上线前把一组稳健性判据摆在一起：实测值、阈值、通过与否。', '阈值由策略负责人定，调用方传进来。'],
    avoid: ['只有一个数时用 metric-card。', '没测出的项传 null，不要拿 0 顶替。'],
    a11y: [
      '状态用对勾、叉、短横加文字，不只靠颜色。',
      '每行实测值、比较符号、阈值都是文字；条只是辅助（aria-hidden）。',
      '整组有读屏名，头里写过门与否和计数。',
    ],
  },
  'param-scatter': {
    aliases: ['Parameter sweep', 'Optimization heatmap', 'Strategy Tester optimizer', 'Grid search plot'],
    use: ['回测参数扫描后找最优一组参数。', '看目标值在参数平面上是尖峰还是平台，判断是否过拟合。'],
    avoid: ['有时间顺序的轨迹用 connected-scatter。', '点超过几千个先聚合再画。'],
    a11y: [
      '图头有「表格视图」。',
      '点可聚焦，读数区写两个参数与目标值，不只靠颜色。',
      '最优点用琥珀环加「最优」字标出；无结果的点画空心灰点。',
    ],
  },
  'flow-sankey': {
    aliases: ['Sankey diagram', 'Flow of funds', 'Capital flow', 'Alluvial diagram'],
    use: ['看资金从来源到用途与受益方的流向。', '拆开交易流量与价格重估，判断资金是否真的移动。'],
    avoid: ['有环（回流）时先拆成另一个节点再画。', '演示数据是虚构的，不要当真实资金流向。'],
    a11y: [
      '图头有「表格视图」。',
      '节点可聚焦并钉住上下游；钉住的按钮用 aria-pressed。',
      '价格重估是斜纹带，图例分开写，不只靠颜色。',
      '节点名放不下时截断加省略号，全文在 title 里。',
    ],
  },
  'vintage-series': {
    aliases: ['Point-in-time series', 'Vintage data', 'ALFRED vintages', 'Revision chart'],
    use: ['回测宏观因子时只用当时已知的值，避免偷看未来。', '看某个指标被修订了多少、往哪个方向。'],
    avoid: ['不涉及修订的普通序列用 brush-chart。', '没有发布时刻的数据别传，件要每次发布的值与时刻。'],
    a11y: [
      '图头有「表格视图」。',
      '十字线是 role="slider"，有读屏名与 aria-valuenow。',
      '修订柱带符号与数，空心点、灰点各有图例，不只靠颜色。',
    ],
  },
  'seasonal-chart': {
    aliases: ['Seasonals', 'Seasonal chart', 'Year-over-year overlay', '季节性'],
    use: [
      '看一个品种每年同一段时间通常怎么走、今年走到哪了：各年同期叠在一张图上。',
      '横轴是 366 格日历：1 月 1 日第 0 格，2 月 29 日第 59 格（平年空着），3 月 1 日总是第 60 格，12 月 31 日总是第 365 格，同一个日期每年同一格。',
      '纵轴是相对年初基准的涨跌幅：基准是上一年最后一个收盘价（年初至今的通常算法），数据里没有上一年才用这一年第一个价。',
      '#147 起基准由「这一年第一个价」改成「上一年最后一个收盘价」：同一份数据，有上一年的年份每个点的涨跌幅都会变（今年第一个点不再是 0）。',
      '最新一年（或 highlight 指定的年）2px 实线，其余年 1.25px、60% 不透明度；颜色按年份在完整列表里的次序取 series-*，关掉一年不让其余换色。',
      '图例是图表契约的共用图例：每个年份开关的名字写「年份 涨跌幅」，涨跌幅是这一年最后一个点（往年是全年，今年是至今）；关掉的年色块变空心，线不画，纵轴按剩下的年重算，最后一年关不掉；Alt 加点只看这一年。',
      '读数：往年最后一个点之后沿用到 12 月 31 日，今年过了最后一个点写「—」。',
      '给了 actionLabels 右上画共用的图操作；「表格视图」每月一行、每个看得见的年一列，写这个月最后一个点的涨跌幅，没到的月写「—」。',
      '图例状态要放在调用方（几张图同步、存进链接）时传 hidden 与 onHiddenChange；不传是内部状态，起始隐去用 defaultHidden。',
      '窄面板：图例照契约 auto 从右侧挪到下方，月份字放不下就隔几个写一个（按最长的月名量）；height="fill" 变矮时先收图例与图操作。',
    ],
    avoid: [
      '看一段连续的走势用 brush-chart 或 series-explorer，不要按年拆开。',
      '只有一两年数据时季节性没有意义，用普通折线。',
      '季节性是历史统计，不要写成预测或买卖建议。',
    ],
    a11y: [
      '图是 role="slider"：aria-valuenow 是第几格（0–365），aria-valuetext 写「月 日」和每一年的涨跌幅，没有数的年写「—」。',
      '键盘：← / → 一天，Shift 三天，PageUp / PageDown 上一个 / 下一个月初，Home / End 年头年尾，Esc 清掉；没选中时第一下 ← / → 落在今年最后一个点。',
      '年份开关用 aria-pressed 报开关，按钮名是「年份 涨跌幅」。',
      '加粗的年除了颜色还有线宽，各年靠图例与读数里的年份分辨，不只靠颜色。',
      '「表格视图」按钮用 aria-pressed 报开关；表是可聚焦的滚动区，读屏名是 tableLabel（没给用 labels.chart）。',
    ],
  },
}

export default quant
