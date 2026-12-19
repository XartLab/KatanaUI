// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3780,
  id: 'derivatives-board',
  group: 'blocks',
  cardHeight: 520,
  title: 'DerivativesBoard 交易数据看板',
  summary:
    '永续合约的「交易数据」（OKX 永续页，XartLab/KatanaUI#245）：六张卡的网格，每张自己的标题、信息提示与周期按钮。持仓量及成交量（成交量柱在左轴、持仓量线在右轴，两轴共用一套网格）、资金费率（柱按正负着色，零线居中，周期近 7 / 14 天）、主动买卖量（买入在零线上、卖出镜像在零线下）、多空账户比与精英多空趋向（多空 100% 堆叠柱，加多空比折线在右轴）、合约基差（上面合约价与指数价两条线，下面基差柱）。数据按卡由调用方给（时间戳加数值的序列），缺哪张就显示那张的空态，不画假数；没有数的点留缺口，不当零画。周期可受控（period）也可不受控（defaultPeriod），切换只发 onPeriodChange(kind, period)，换数据是调用方的事。悬停或 ← → 扫读出悬停窗。卡可以单独用：DerivativesCard 一个 kind 一张。文字走 labels（必填，包里不带语言；演示用的简体中文那份在 gallery/usage/derivatives-labels-zh.ts）。',
  exports: [
    'DerivativesBoard',
    'DerivativesCard',
    'DERIVATIVES_KINDS',
    'DEFAULT_PERIODS',
    'hasData',
    'alignedAxes',
    'symmetricAxis',
    'longShare',
    'longShortRatioOf',
    'basisOf',
    'signedBars',
  ],
  propParts: [
    {
      part: 'DerivativesBoard',
      note: '渲染一个 section；data、periods、period、defaultPeriod 都按 kind 给。kinds 选画哪几张与次序。',
    },
    {
      part: 'DerivativesCard',
      note: 'kind 决定画法，data 的形状跟着 kind 走（见下面各点的类型）；onPeriodChange 带上 kind。',
    },
    {
      part: 'DerivativesLabels',
      note: '必填。卡名与信息提示、周期按钮的字、序列名、空态、读屏名与读数之间的分隔符（separator）；包里不带语言，整份由调用方传。',
    },
    { part: 'OpenInterestVolumePoint', note: '{ time, openInterest, volume }；缺的值写 null，留缺口。' },
    { part: 'FundingRatePoint', note: '{ time, rate }；rate 是百分数，0.01 就是 0.01%。' },
    { part: 'TakerVolumePoint', note: '{ time, buy, sell }；两个都是非负数，卖出由卡镜像到零线下。' },
    { part: 'LongShortPoint', note: '{ time, long, short }；账户数或持仓量都行，只画比例，多空比是 long / short。' },
    { part: 'BasisPoint', note: '{ time, contract, index }；基差是两者之差，有一个缺就没有基差柱。' },
    { part: 'hasData(kind, points)', note: '纯函数：卡有没有东西可画；空、缺、全是缺失值都是没有。' },
    {
      part: 'alignedAxes(left, right, count, lockLeft)',
      note: '纯函数：左右双轴取同样个数的刻度，右轴的字落在左轴的网格线上；lockLeft 时左轴不动（百分比轴不能长过 100）。',
    },
    { part: 'symmetricAxis(values, count)', note: '纯函数：以零为中心、盖住最大绝对值的轴，给带符号的柱用。' },
    { part: 'longShare(point)', note: '纯函数：多头占比 0 到 1；缺值、负数或两边都是零给 null。' },
    { part: 'longShortRatioOf(point)', note: '纯函数：多空比；空头不是正数给 null。' },
    { part: 'basisOf(point)', note: '纯函数：合约价减指数价；缺一个给 null。' },
    { part: 'signedBars(values)', note: '纯函数：带符号的柱：序号、值与方向；缺失值没有柱。' },
    { part: 'DERIVATIVES_KINDS', note: '六种 kind，次序同 OKX。' },
    { part: 'DEFAULT_PERIODS', note: '每种卡默认给的周期 id；字由 labels.periods 给。' },
  ],
  states: [
    '图表契约（#291）三种状态：loading、error 按卡给（看板上 loading 可以是 true 或按 kind 的表），盖在同高的绘图区上，网格照画、不画数据；空态的字仍是 labels.empty（emptyDescription 加一行说明）。',
    '联动：看板默认自带一个组，组名是「组 + 周期」，只有同一周期的卡互相联动（切了周期的那张自动退出）；linkGroup 给 null 关掉，给字符串当看板的组（别的图按 `${linkGroup}:${周期}` 入组）。单卡的 linkGroup 可以是函数 (period) => 组名。联动的一方画线并在左上角写那一刻的全部读数，不出浮窗。',
    '图例：labels.legend 给了文字就换成共用图例（方块色块），点一项隐去那条量、不进提示框与读数，纵轴不跟着重算（免得其余的量跳位），至少留一条；不给照旧是静态的一行。提示框只有 shared（多空比的多、空、比值缺一不可），不设 nearest。',
    'thresholds 叠在第一块面板（基差卡是价格那块）；annotations 挂在横轴下（轨名在左侧留白里，跟左轴同宽）；gaps 只管线（柱缺一格就是空一格）。卡的绘图区固定高（chartHeight），不设 fill，变矮三档不适用。',
    '左右轴字留白默认 48px，最长的刻度字（8 位小数的币价）放不下就按字宽加宽；超过 200 根柱时柱之间不留缝（每根不到一像素，留缝会出摩尔纹）。',
    '周期：每张卡自己一组按钮，选中项高亮；资金费率默认近 7 / 14 天，别的卡 5 分钟 / 1 小时 / 1 天（待核对 OKX 的实际档位，用 periods 改）。',
    '空态：没给 data、空序列、序列里全是缺失值，这张卡写 labels.empty，高度与有图时一样，别的卡不受影响。',
    '缺值：折线断开、柱不画，不当零；悬停窗里写「—」。',
    '悬停或 ← → 扫读：竖线加悬停窗，写时间与这一格各序列的值；Home / End 到头尾，Esc 清掉。',
    '涨跌色：正资金费率、买入、多头、升水读 --pnl-up，反之读 --pnl-down，随 data-updown 互换；图例与悬停窗写字，不只靠颜色。',
  ],
  donts: [
    '不要在件里取数或轮询：数据与周期由调用方按 onPeriodChange 换。',
    '不要把缺失值补成 0：传 null。',
    '不要拿它画单品种的 K 线：用图表包。',
  ],
  composition:
    'DerivativesBoard\n  DerivativesCard × 6（article）\n    标题 · 信息钮（Tooltip）· 周期按钮（ToggleGroup）\n    图例\n    图（面板 × 1–2 · 左右轴 · 十字线与悬停窗 · 时间轴）或 空态',
  keys: [
    ['Tab', '到信息钮、周期按钮、图（图是一个停靠点）'],
    ['← / →', '图上扫读一格；Shift 一次三格'],
    ['Home / End', '图上到头尾'],
    ['Esc', '清掉扫读'],
  ],
  guidance: {
    aliases: ['Trading data', 'Derivatives data', 'Market stats', '交易数据', '衍生品数据'],
    use: [
      '永续合约详情页的「交易数据」：持仓量、资金费率、主动买卖、多空比、大户多空、基差一屏看。',
      '一张卡一个周期：onPeriodChange(kind, period) 里换那张卡的数据，别的卡不动。',
      '只要其中几张：kinds 选画哪几张与次序；单张放进自己的面板用 DerivativesCard。',
    ],
    avoid: [
      '默认周期照 OKX：持仓量、主动买卖、多空比 5 分钟 / 15 分钟 / 1 小时 / 4 小时 / 1 日，精英多空 5 分钟 / 1 小时 / 1 日，基差 1 分钟 / 5 分钟 / 1 小时 / 4 小时 / 1 日，资金费率近 7 / 14 天；数据源不支持的档用 periods 去掉。',
      '单品种的价格走势用图表包；这里只放衍生品的统计序列。',
    ],
    a11y: [
      '每张卡是 article，标题是 h3；信息钮的读屏名写「某某的说明」，说明在悬停或焦点出的提示里。',
      '周期按钮组是 role=group，读屏名写「某某的周期」，选中项 aria-pressed。',
      '图是一个 role=group 的停靠点，读屏名写卡名与最新值；← → 扫读时一个 aria-live 区读出时间与各序列的值。',
      '序列靠图例的字与悬停窗的字区分，涨跌不只靠颜色；空态是 role=status。',
    ],
  },
} satisfies DocPage
