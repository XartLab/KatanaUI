// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
export type Seat = {
  /**
   * Stable record ID shared across rankings. Without it, only identical objects are merged.
   * 跨榜重复展示同一份记录时传相同 ID。省略时只合并同一对象，显示名不标识席位。
   */
  id?: string;
  /** Seat name (a brokerage branch or the institutional seat). */
  name: string;
  /**
   * Hot-money tag of the seat, written by the caller; leave it out for unknown seats.
   * 游资标签，由调用方给；不认识的席位不给。
   */
  tag?: string;
  /** Amount bought in yuan; null when unavailable. */
  buy?: number | null;
  /** Amount sold in yuan; null when unavailable. */
  sell?: number | null;
};
export type SeatSide = 'buy' | 'sell';
/**
 * 取某一侧金额最大的前 limit 个席位（默认 5）：买入侧按买入额从大到小，卖出侧按卖出额从大到小；
 * 该侧金额取不到的席位排在最后（不丢，不当 0）；同额保持传入次序。
 */
export declare function rankSeats(seats: readonly Seat[], side: SeatSide, limit?: number): Seat[];
/** 一个席位的净额 = 买入 − 卖出；任一方取不到就是 null（不拿 0 凑）。 */
export declare function seatNet(seat: Seat): number | null;
/** 一侧席位某一列的合计：全部取不到是 null，部分取不到只加有的。 */
export declare function seatTotal(seats: readonly Seat[], field: SeatSide | 'net'): number | null;
/** 席位类别：游资、机构专用、北向（沪股通 / 深股通）、量化、其他。 */
export type SeatTagKind = 'hot-money' | 'institution' | 'northbound' | 'quant' | 'other';
/** 席位标签：显示的字（游资昵称、「机构专用」等）与类别。 */
export type SeatTag = {
  label: string;
  kind: SeatTagKind;
};
/**
 * 席位标签表：键是席位名（跟 Seat.name 全等），由调用方维护（游资昵称表是用户自己的配置，2026-11-30）。
 * 件不内置任何昵称。
 */
export type SeatTagTable = Readonly<Record<string, SeatTag>>;
export declare const SEAT_TAG_KINDS: readonly SeatTagKind[];
/** 一个席位的标签：表里有就用表里的；没有而席位自带 tag 字符串的，当游资标签（旧写法，#110）；都没有是 null。 */
export declare function seatTagOf(seat: Seat, table?: SeatTagTable): SeatTag | null;
/** 两侧席位里出现过的类别与席位数，按 SEAT_TAG_KINDS 的固定次序；同一席位在两侧都上榜只算一次。 */
export declare function seatTagKinds(seats: readonly Seat[], table?: SeatTagTable): {
  kind: SeatTagKind;
  count: number;
}[];
/**
 * 某一类席位的净额：相同 ID（未传时为同一对象）只取第一条，各自买入 − 卖出再相加；
 * 没有该类席位、或该类席位净额全取不到，是 null。
 */
export declare function seatKindNet(seats: readonly Seat[], kind: SeatTagKind, table?: SeatTagTable): number | null;
/** 金额的方向：按两位小数舍入之后正涨、负跌，零（含浮点累加出的 −2.78e-17）或取不到是 flat；跟 formatCnAmount 写出来的号一致。 */
export declare const amountTone: (value: number | null) => 'up' | 'down' | 'flat';
export type CnSessionKey = 'auction' | 'morning' | 'afternoon';
/** 一天里的交易时段，时刻是自 0 点起的分钟数。次序就是时间轴上的次序。 */
export declare const CN_SESSIONS: readonly {
  key: CnSessionKey;
  from: number;
  to: number;
}[];
/** 时间轴的总宽（分钟）：10 + 120 + 120。 */
export declare const CN_AXIS_MINUTES: number;
/** 尾盘从几点开始（分钟）：14:30。 */
export declare const CN_LATE_FROM: number;
/** 着色用的四段：集合竞价、早盘、午盘、尾盘（尾盘是下午的最后半小时）。 */
export type CnPhase = 'auction' | 'morning' | 'afternoon' | 'late';
/** 「09:31」「09:31:05」→ 自 0 点起的分钟数（秒折成小数）；写法不对、越界返回 null。 */
export declare function parseClock(text: string | null | undefined): number | null;
/** 分钟数 → 「HH:MM」（取整分钟，秒舍去）。 */
export declare function formatClock(minutes: number): string;
/**
 * 时刻在时间轴上的位置，0 到 1：竞价、上午、下午三段首尾相接，09:25–09:30 与午休不占宽度（落在空档里的时刻贴到前一段的末尾）。
 * 早于 09:15 或晚于 15:00 返回 null，不硬凑。
 */
export declare function cnAxisPosition(minutes: number | null): number | null;
/** 两个时刻之间实际交易的分钟数（午休与 09:25–09:30 不算）；任一方不在交易时间内、或 to 早于 from 返回 null。 */
export declare function cnTradingMinutesBetween(from: number | null, to: number | null): number | null;
/** 时刻属于哪一段：09:30 之前是集合竞价，09:30–11:30 早盘，11:30 之后到 14:30 午盘，14:30 起尾盘；早于 09:15 或晚于 15:00 返回 null。 */
export declare function cnPhaseOf(minutes: number | null): CnPhase | null;
/** Where a stock stands: watched, near the warning line, triggered, or past its supervision period. */
export type ThresholdGapState = 'watch' | 'near' | 'triggered' | 'ended';
/** 离阈值还差多少（百分点）：阈值 − |偏离值|；正数是还差、0 或负数是已达到（负数的绝对值是超出多少）。任一方取不到返回 null。 */
export declare function thresholdGap(value: number | null | undefined, threshold: number): number | null;
/**
 * 处在哪一档：监管期结束由调用方说（ended）；|偏离值| 达到阈值是已触发；达到预警线是临近；其余是监控中。
 * 偏离值取不到返回 null（不猜）。
 */
export declare function thresholdState(value: number | null | undefined, threshold: number, warnAt?: number, ended?: boolean): ThresholdGapState | null;
export type StreakLabels = {
  /** 首板。 */
  first: string;
  /** 几板，例「2板」。 */
  boards: (boards: number) => string;
  /** 几天几板，例「5天3板」。 */
  daysBoards: (days: number, boards: number) => string;
  /** 晋级口径，例「一进二」。 */
  promotion: (from: number, to: number) => string;
  /** 取不到连板数时悬停写的原因（缺省不写）。 */
  unavailable: string;
};
type OriginalLimitStatus = 'sealed' | 'broken' | 'resealed' | 'limitDown' | 'oneWord' | 'auctionLimit';
export type LimitStatusKey = OriginalLimitStatus | 'priedOpen' | 'stopped';
export type LimitStatusLabels = {
  status: Record<OriginalLimitStatus, string> & Partial<Record<'priedOpen' | 'stopped', string>>;
  /** 连续跌停天数大于 1 时的文字。 */
  consecutiveDown?: (days: number) => string;
  /** 封单额文字，例「封单 3.20亿」；amount 是已经写好的金额。 */
  sealAmount: (amount: string) => string;
  unavailable: string;
};
export type BoardKind = 'main' | 'gem' | 'star' | 'bj' | 'st';
export type BoardMarkLabels = {
  kind: Record<BoardKind, string>;
  /** 涨跌幅限制，例「20cm」。 */
  limit: (percent: number) => string;
  unavailable: string;
};
export type SessionLabels = Record<CnPhase, string>;
export type PulseLabels = {
  /** 整条的读屏名。 */
  region: string;
  /** 半圆表盘下的字。 */
  shareCaption: string;
  /** 表盘的读屏名，例「上涨占比 5.4%」。 */
  shareAria: (percent: string) => string;
  /** 三段表盘的读屏名（占比与三个家数）；不给用 shareAria。 */
  breadthAria?: (percent: string, rising: string, flat: string, falling: string) => string;
  unit: string;
  counts: {
    rising: string;
    falling: string;
    limitUp: string;
    limitDown: string;
    flat: string;
  };
  readings: {
    nonStLimitUp: string;
    broken: string;
    highestBoard: string;
    limitUpAmount: string;
    sealEstimate: string;
    yesterday: string;
    yesterdayLimitUp: string;
    yesterdayLimitDown: string;
    yesterdayBroken: string;
    turnover: string;
    turnoverForecast: string;
    mainNetInflow: string;
    /** 平均涨跌（#433）；不给用「平均涨跌」。 */
    avgChange?: string;
    /** 中位涨跌（#433）；不给用「中位涨跌」。 */
    medianChange?: string;
  };
  /** 大数下面「昨日」对照的前缀（#433，「昨」）；不给用「昨」。 */
  previous?: string;
  /** 各档数字后的单位，例「家」「板」。 */
  suffix: {
    count: string;
    boards: string;
  };
  /** 取不到又没给原因时悬停写的字。 */
  unavailable: string;
  distribution: string;
  distributionTotals: {
    up: string;
    muted: string;
    down: string;
  };
};
export type ThemeCardLabels = {
  firstBoardCount?: (count: number | string) => string;
  brokenCount?: (count: number | string) => string;
  memberDetail?: (first: string, last: string, opens: string, amount: string, reason: string) => string;
  limitUpCount: (count: number) => string;
  highestBoard: (boards: number) => string;
  /** 卡脚，例「查看 6 只涨停」。 */
  viewAll: (count: number) => string;
  catalystSource: (source: string) => string;
  noCatalyst: string;
  noMembers: string;
  unavailable: string;
  /** 卡的读屏名，例「题材 PCB板」。 */
  card: (name: string) => string;
  row: string;
  /** 成交额一行，例「成交 1408.33亿」；传进来的是写好的金额（取不到是「—」）。 */
  amount: (text: string) => string;
  /** 卡头按钮的提示，例「只看 PCB板」。 */
  pick: (name: string) => string;
  /** 成员分时迷你线的读屏名，例「示例甲 分时」。 */
  memberSpark: (name: string) => string;
};
export type TimelineLabels = {
  region: string;
  title: string;
  /** 标题旁的汇总，例「共 25 只 · 20 个封板时刻」。 */
  summary: (stocks: number, stations: number) => string;
  sort: {
    label: string;
    latestFirst: string;
    earliestFirst: string;
  };
  /** 时段图例里的计数，例「1站 1只」。 */
  phaseCount: (stations: number, stocks: number) => string;
  phases: SessionLabels;
  themeFilter: string;
  allThemes: string;
  /** 题材 chip 上的计数文字。 */
  themeChip: (name: string, count: number) => string;
  /** 一行的标记，例「R1 14:49 — 13:00」。 */
  rowRange: (index: number, from: string, to: string) => string;
  /** 行尾提示，例「越来越早」。 */
  towardsEarlier: string;
  towardsLater: string;
  station: (time: string, count: number) => string;
  /** 没有封板时刻的票数提示，例「3 只没有封板时刻」。 */
  noTime: (count: number) => string;
  /** 一站的票超过 8 张时，展开余下的按钮字，例「+32 只」；不给写「+32」（#501）。 */
  moreCards?: (count: number) => string;
  /** 展开后收起的按钮字，例「收起」；不给写「−」。 */
  lessCards?: string;
  empty: string;
  unavailable: string;
};
export type SentimentLabels = {
  region: string;
  /** 五档，从低到高。 */
  levels: readonly [string, string, string, string, string];
  /** 今昨对比的四行名字。 */
  rows: {
    limitUp: string;
    limitDown: string;
    sealRate: string;
    broken: string;
  };
  today: string;
  yesterday: string;
  scoreCaption: string;
  unavailable: string;
  scoreAria: (score: string, level: string) => string;
};
export type SeatTableLabels = {
  region: string;
  buyTitle: string;
  sellTitle: string;
  /** 列头：席位、买入额、卖出额、净额。 */
  columns: {
    seat: string;
    buy: string;
    sell: string;
    net: string;
  };
  /** 合计行的字。 */
  total: string;
  /** 两侧合计下面的一行，例「买入前五合计净额」。 */
  netTotal: string;
  empty: string;
  unavailable: string;
  /** 一张表的读屏名，例「买入前五席位」。 */
  tableAria: (title: string) => string;
  /** 席位类别的名字；不给用简体中文默认。 */
  tagKinds?: Record<SeatTagKind, string>;
  /** 类别筛选芯片组的读屏名。 */
  tagFilter?: string;
  /** 筛中某类时表下多出的一行，例「游资净额」。 */
  kindNet?: (kind: string) => string;
};
export type AuctionStepLabels = {
  region: string;
  /** 横轴两端与 09:20 分界的字。 */
  axis: {
    from: string;
    cancelCutoff: string;
    to: string;
  };
  /** 底部读数：撮合价、累计量。 */
  price: string;
  volume: string;
  /** 昨收参考线的字。 */
  prevClose: string;
  empty: string;
  unavailable: string;
  /** 图的读屏名，例「竞价台阶 09:15–09:25，撮合价 12.34」。 */
  aria: (last: string) => string;
};
export type TradingDatePickerLabels = {
  /** 触发按钮的读屏名与日历弹层的名字。 */
  pick: string;
  calendar: string;
  previousMonth: string;
  nextMonth: string;
  previousDay: string;
  nextDay: string;
  /** 没有选日期时按钮上的字。 */
  placeholder: string;
  /** 非交易日日期格的读屏补充，例「休市」。 */
  closed: string;
  /** min 到 max 之间一个交易日都没有（含 min 晚于 max）时日期按钮上的字；不给写「无可选交易日」。 */
  empty?: string;
};
export type FlowRaceLabels = {
  region: string;
  /** 右端排行的读屏名。 */
  ranking: string;
  /** 横轴两端的字。 */
  axis: {
    from: string;
    mid: string;
    to: string;
  };
  empty: string;
  unavailable: string;
  /** 排行的一行，例「第 1 名 机器人 +3.2亿」。 */
  rankAria: (rank: number, name: string, value: string) => string;
};
export type MiniKCardLabels = {
  region: string;
  /** 读屏名按可见文字顺序包含名称、代码、无数据提示、价格和涨跌幅。 */
  card: (name: string, code: string, change: string, price?: string, emptyText?: string) => string;
  /** K 线图的读屏名，例「最近 30 根日 K」。 */
  chart: (count: number) => string;
  hit?: (time: string) => string;
  noCandles: string;
  empty: string;
  unavailable: string;
};
export type MoveFeedLabels = {
  region: string;
  /** 类型多选筛的读屏名与「全部」。 */
  filter: string;
  all: string;
  /** 「只看当前品种」开关上的字，例「当前币对」；缺省就不画这个开关（也不按品种筛），传了还要有 currentSymbol 才画。 */
  onlyCurrent?: string;
  /** 一类异动的名字，key 是 MOVE_TYPE_KEYS 里的。 */
  types: Record<string, string>;
  /** 筛选 chip 上的计数文字。 */
  typeChip: (name: string, count: number) => string;
  /** 顶上的汇总，例「共 120 条」。 */
  summary: (count: number) => string;
  empty: string;
  /** 一行的读屏名，例「09:31:05 机器人 火箭发射 +3.2%」。 */
  row: (time: string, name: string, type: string, value: string) => string;
  unavailable: string;
};
export type RangeScrubberLabels = {
  region: string;
  /** 起点、终点把手的读屏名。 */
  low: string;
  high: string;
  /** 读数行，例「09:45–10:30 · 45 分钟」；minutes 是交易分钟（午休不算）。 */
  span: (from: string, to: string, minutes: number) => string;
  /** 快捷钮组的读屏名与一个钮上的字，例「近 15 分」。 */
  presetGroup: string;
  preset: (minutes: number) => string;
  /** 口径切换的读屏名与各口径的名字（键是调用方给的 metrics）。 */
  metricGroup: string;
  metrics: Record<string, string>;
  /** 「现在」之后那段斜纹的悬停提示。 */
  future: string;
  /** 给了背景柱却没有一个能画的值（空数组、整段取不到）时轨道里的字；不给写「暂无数据」。 */
  empty?: string;
  /** 「现在」早于 09:30（竞价、盘前）时读数行的字；不给写「未开盘」。 */
  beforeOpen?: string;
};
export type AuctionBarLabels = {
  /** 09:25 之前格里写的字。 */
  pending: string;
  /** 整格的读屏名（也是悬停提示）；金额已写成万 / 亿，取不到是「—」，没有涨停委买是 null。 */
  aria: (parts: {
    amount: string;
    previous: string;
    ratio: string;
    limitBid: string | null;
    pending: boolean;
  }) => string;
};
export type ThresholdGapLabels = {
  state: Record<ThresholdGapState, string>;
  /** 离阈值还差多少，例「差 0.04%」。 */
  gap: (percent: string) => string;
  /** 越过阈值多少，例「超出 1.20%」。 */
  over: (percent: string) => string;
  /** 正好落在阈值上（超出不到 0.01 个百分点）时的说法，例「已达阈值」；不给就照 over 写「超出 0.00%」。 */
  reached?: string;
  /** 读屏里阈值与预警线的说法，例「阈值 20.00%」。 */
  threshold: (percent: string) => string;
  warn: (percent: string) => string;
  unavailable: string;
};
/** 上涨占比表盘（#434）。 */
export type BreadthDialLabels = {
  /** 表盘下的说明，例「上涨占比」。 */
  caption: string;
  counts: {
    rising: string;
    flat: string;
    falling: string;
  };
  /** 读屏名：占比与三个家数（取不到的是「—」）。 */
  aria: (percent: string, rising: string, flat: string, falling: string) => string;
  unavailable: string;
};
/** 涨停瀑布图（#434）。 */
export type LimitUpWaterfallLabels = {
  region: string;
  title: string;
  /** 标题旁的汇总，例「在板 28 · 封板 35 次 · 炸板 7 次」。 */
  summary: (onBoard: number, sealed: number, broken: number) => string;
  legend: {
    sealed: string;
    broken: string;
    level: string;
  };
  /** 一桶的读数，例「10:14 封板 +3 炸板 −1 在板 28」。 */
  bucket: (time: string, sealed: number, broken: number, after: number) => string;
  /** 没上轴的事件，例「2 条事件时刻取不到」。 */
  dropped: (count: number) => string;
  empty: string;
};
/** 预测成交读数（#434）。 */
export type TurnoverForecastLabels = {
  external?: string;
  history?: string;
  latest?: string;
  versusTotal?: string;
  region: string;
  today: string;
  forecast: string;
  /** 「较昨日同时刻」。 */
  versus: string;
  yesterdayTotal: string;
  method: {
    sameTime: string;
    elapsed: string;
    closed: string;
  };
  /** 时刻写在读数旁，例「截至 10:42」。 */
  asOf: (time: string) => string;
  unavailable: string;
  /** 进度条的读屏名，例「已成交占预测 46%」。 */
  progress: (percent: string) => string;
};
/** 竞价评分分档筛选（#434）。 */
export type AuctionTierLabels = {
  group: string;
  clear: string;
  /** 没落进任何一档的，例「未评分」。 */
  none: string;
  /** 档位药丸的强度格读屏名，例「第 5 档（共 5 档）」。 */
  level: (level: number, of: number) => string;
};
declare const formulaPanel: {
  search: string;
  list: string;
  empty: string;
  noMatch: string;
  count: string;
  delta: string;
  condition: string;
  actual: string;
  operator: string;
  threshold: string;
  result: string;
  pass: string;
  fail: string;
  missing: string;
  noConditions: string;
};
export type FormulaPanelLabels = typeof formulaPanel;
export type LimitUpSealChartLabels = {
  region: string;
  empty: string;
  sealed: string;
  reopened: string;
  broken: string;
  missing: string;
  memberDetail?: ThemeCardLabels['memberDetail'];
  streak?: StreakLabels;
};
export type CnLabels = {
  formulaPanel?: FormulaPanelLabels;
  limitUpSealChart?: LimitUpSealChartLabels;
  streak: StreakLabels;
  limitStatus: LimitStatusLabels;
  board: BoardMarkLabels;
  pulse: PulseLabels;
  themeCard: ThemeCardLabels;
  timeline: TimelineLabels;
  sentiment: SentimentLabels;
  seatTable: SeatTableLabels;
  auctionStep: AuctionStepLabels;
  tradingDate: TradingDatePickerLabels;
  flowRace: FlowRaceLabels;
  miniK: MiniKCardLabels;
  moveFeed: MoveFeedLabels;
  rangeScrubber: RangeScrubberLabels;
  auctionBar: AuctionBarLabels;
  thresholdGap: ThresholdGapLabels;
  breadthDial: BreadthDialLabels;
  limitUpWaterfall: LimitUpWaterfallLabels;
  turnoverForecast: TurnoverForecastLabels;
  auctionTier: AuctionTierLabels;
};
/** 简体中文默认文案。整份换掉就是别的语言；换一段就只换那一件的字。 */
export declare const cnLabelsZh: CnLabels & Required<Pick<CnLabels, 'formulaPanel' | 'limitUpSealChart'>>;
/** 连板：几板（null 是取不到），可带几天几板的天数、昨天的板数（晋级口径）、取不到的原因。 */
export type StreakValue = {
  /** Boards in a row; null means unavailable. */
  boards: number | null;
  /** Days since the run started (writes N days M boards when larger than boards). */
  days?: number;
  /** Boards yesterday, for the promotion form. */
  promotedFrom?: number;
  /** Why the number is unavailable (shown on hover). */
  reason?: string;
};
/** 数字当作板数；对象照用；空是取不到。 */
export declare function normalizeStreak(input: number | StreakValue | null | undefined): StreakValue;
/** 醒目程度：0 取不到，1 首板，2 二板，3 三板，4 四板及以上。件按它升色调（只用 tone，不传色值）。 */
export declare function streakLevel(boards: number | null): 0 | 1 | 2 | 3 | 4;
/** 写法：首板；2板；天数多于板数写「5天3板」；form 为 promotion 且有昨天的板数写「一进二」。取不到写「—」。 */
export declare function streakText(input: number | StreakValue | null | undefined, labels: StreakLabels, form?: 'boards' | 'promotion'): string;
/** 排序值：板数为主，天数（没写就当等于板数）为次；取不到是 undefined（排在最后）。 */
export declare function streakSortKey(input: number | StreakValue | null | undefined): number | undefined;
/** 涨停状态：只写状态，或带封单额（元）与取不到的原因。status 为 null 是取不到。 */
export type LimitStatusValue = LimitStatusKey | {
  status: LimitStatusKey | null;
  days?: number;
  sealAmount?: number | null;
  reason?: string | undefined;
};
/** 保留原排序，跌停后依次是翘板、止跌。 */
export declare const LIMIT_STATUS_ORDER: readonly LimitStatusKey[];
/** 翘板用警示色，止跌用涨色。 */
export declare const limitStatusTone: (status: LimitStatusKey) => 'up' | 'warn' | 'down';
export declare function normalizeLimitStatus(input: LimitStatusValue | null | undefined): {
  status: LimitStatusKey | null;
  days?: number;
  sealAmount: number | null;
  reason: string | undefined;
};
/** 屏幕上的字：「封板」或「封板 3.20亿」；取不到写「—」。 */
export declare function limitStatusText(input: LimitStatusValue | null | undefined, labels: LimitStatusLabels): string;
/** 各板块的涨跌幅限制（%）：主板 10，ST 5，创业板与科创板 20，北交所 30。 */
export declare const BOARD_LIMIT_PERCENT: Readonly<Record<BoardKind, number>>;
/**
 * 从代码（与名称）判断板块：ST（名称以 ST、*ST 或全角 ＊ST 开头）优先；300 / 301 / 302 创业板，688 / 689 科创板，4 / 8 开头与 920 北交所，其余当主板。
 * 认不出返回 null：代码里要有一段正好六位、前后不连着别的数字（八位的期权代码 10004568 不从中间截六位当主板，#501）。
 */
export declare function boardKindOf(code: string | null | undefined, name?: string | null): BoardKind | null;
/** 竞价开始 / 结束 / 起不可撤单（自 0 点起的分钟数）。 */
export declare const AUCTION_FROM: number;
export declare const AUCTION_TO: number;
export declare const AUCTION_CANCEL_CUTOFF: number;
export type AuctionPoint = {
  /** Clock time such as "09:15" or "09:21:30". */
  time: string;
  /** Matched price; null drops the point. */
  price: number | null;
  /** Matched volume (the unit is the caller's); null draws no bar. */
  volume?: number | null;
};
export type AuctionStepPoint = {
  minutes: number;
  x: number;
  price: number;
  volume: number | null;
};
/** 时刻在竞价这十分钟里的位置，0 到 1。 */
export declare const auctionX: (minutes: number) => number;
/**
 * 整理竞价点：丢掉时刻写不对、不在 09:15–09:25 内、价格取不到的点，按时刻排序（同一时刻后到的在后，台阶只认最后一个）。
 * 量取不到留 null，不写 0。
 */
export declare function auctionSteps(points: readonly AuctionPoint[] | null | undefined): AuctionStepPoint[];
/** 价格区间：含昨收（给了就把参考线算进去）、上下各留一成；全平时给一个很窄的区间，台阶不贴边。 */
export declare function priceDomain(steps: readonly AuctionStepPoint[], prevClose?: number | null): [number, number] | null;
/**
 * 台阶折线：先横后竖（M x0 y0 H x1 V y1 …），价格在时刻之间不变，到下一个时刻才跳；最后一段停在最后一个点（不往右延伸，没到的时刻不画）。
 * 一个点也画一小段横线（在右边缘就往左画），免得整条线消失。
 */
export declare function stepPath(steps: readonly AuctionStepPoint[], domain: readonly [number, number], width: number, height: number): string;
export type VolumeBar = {
  x: number;
  width: number;
  ratio: number;
};
/** 量柱：每个有量的点一根，宽度是到下一个点（或 09:25）的间隔，高度按最大量归一（0 到 1）。 */
export declare function volumeBars(steps: readonly AuctionStepPoint[]): VolumeBar[];
export type AuctionSummary = {
  last: number | null;
  /** 相对昨收的涨跌幅（百分数）；没有昨收或昨收为 0 是 null。 */
  change: number | null;
  /** 最后一个点的匹配量；取不到是 null。 */
  volume: number | null;
  tone: 'up' | 'down' | 'flat';
};
/** 读数：最新撮合价、相对昨收的涨跌幅、匹配量与方向（没有昨收就是 flat，不猜；舍入到两位是 0 也是 flat）。 */
export declare function auctionSummary(steps: readonly AuctionStepPoint[], prevClose?: number | null): AuctionSummary;
/**
 * 迷你台阶的采样（#434）：一格表格只有几十个像素，逐笔（约 3 秒一个点）的竞价有两百个点，画不下也没必要。
 * 按横向像素分桶，每个桶留首、最低、最高、末四个点（按时刻次序、去重），台阶的起点、终点与每个像素里的极值都还在。
 * 点数不多于 2 × columns 时原样返回。纯函数。
 */
export declare function sampleSteps(steps: readonly AuctionStepPoint[], columns: number): AuctionStepPoint[];
/** 跟 `formatQuantity` 的 SizeFormat 同一套接口：abbreviate 为 false 就不缩成万 / 亿；digits 盖掉默认小数位。 */
export type CnAmountSize = {
  abbreviate?: boolean;
  digits?: number;
  signed?: boolean;
};
/** 万、亿、万亿的单位字（由调用方换，比如繁体）；默认「万」「亿」「万亿」。这几个字是中国市场的计数单位，不算文案。wanyi 不给就是「万亿」（旧调用方只传 wan 与 yi 照常用）。 */
export type CnAmountUnits = {
  wan: string;
  yi: string;
  wanyi?: string;
};
/**
 * 金额写成万 / 亿 / 万亿：≥1 万亿写「x.xx万亿」（两位小数，跟亿档一致，#260），≥1 亿写「x.xx亿」（两位小数），≥1 万写「x万」（不到 100 万保留一位小数，去掉多余的 0；100 万以上取整），否则原样（千分位）。
 * 取不到（null、NaN）写「—」，不写 0。负数带 -，`signed` 给正数带 +；舍入成 0 的写「0」不带号（不写 -0.00，定了 digits 的写那么多位）。进位后到了下一档的写下一档（9999.6 万 → 1.00 亿；9999.999 亿 → 1.00 万亿）。
 * 万亿档的界线是 1e12：9.99e11 仍写「9,990.00亿」。
 */
export declare function formatCnAmount(value: number | null | undefined, { abbreviate, digits, signed }?: CnAmountSize, units?: CnAmountUnits): string;
export {};
