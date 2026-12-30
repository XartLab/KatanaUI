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
/**
 * 异动类型的色调：涨 / 跌 / 量 / 板 / 告警。涨跌跟 data-updown，量是中性，板是警示色；
 * 告警（价格告警这类条件触发）用状态语气 info，不染涨跌色：跟涨停、炸板这类方向事件混在一起时读得出它是告警（KATANAview #2849 设计评审）。
 */
export type MoveTone = 'up' | 'down' | 'volume' | 'board' | 'alert';
/** 随包认识的异动类型与它们的色调；类型名（key）是稳定标识，写什么字由 labels.types 给。调用方也可以传自己的类型表。 */
export declare const MOVE_TYPE_TONES: Readonly<Record<string, MoveTone>>;
/** 调用方自定的异动类型：key、显示的字与色调。盖掉随包的同名类型。 */
export type MoveTypeDef = {
  /** Stable key of the move type. */
  key: string;
  /** Text written on the capsule. */
  label: string;
  /** Up, down, volume, board or alert. */
  tone: MoveTone;
};
export type MoveItem = {
  /** Stable id; new rows are told from old ones by it. */
  id: string;
  /** Time of the move ("09:31" or "09:31:05"); one that cannot be read sinks to the bottom. */
  time: string;
  /** Stock name. */
  name: string;
  /** Stock code. */
  code?: string;
  /**
   * Symbol the row belongs to (`BTC-USDT-SWAP`), compared with `currentSymbol` when only the current symbol is shown.
   * Falls back to `code`, then `name`. 这一行属于哪个品种；不给就用 code，再不给用 name。
   */
  symbol?: string;
  /** Key of the move type. */
  type: string;
  /** The figure; a dash when missing. */
  value?: number | null;
  /** How the figure is written: percent (signed, with direction colour), amount (wan / yi) or price; percent by default. */
  unit?: 'percent' | 'amount' | 'price';
  /**
   * Epoch ms of the move. Needed for relative time; when given it also orders the feed (give it on all items or none).
   * 发生时刻（毫秒）。相对时间要它；给了也按它排（要么都给，要么都不给）。
   */
  at?: number;
  /**
   * Main text in place of `value`, e.g. an alert's condition (「上穿 12.30」). Never coloured: direction colour is only for a percent change.
   * 主值写字而不写数（告警的条件）；不上涨跌色（#486 评审：告警用状态语气，方向色只给涨跌幅）。
   */
  detail?: string;
  /**
   * Secondary figure: the price (an alert's fill price). Never coloured; hidden when the feed is narrower than 420px.
   * 附值：价格（告警的成交价）；不上色，feed 不到 420px 宽时收起。
   */
  price?: number | null;
  /** Not read yet: the row gets a dot and a bold name. The caller marks it read (e.g. in onSelect). 未读。 */
  unread?: boolean;
};
/** 一个类型的色调：先看调用方的类型表，再看随包的，都不认识按 volume（中性）。 */
export declare function moveTone(type: string, defs?: readonly MoveTypeDef[]): MoveTone;
/** 时刻写成「HH:MM:SS」（只有分钟的补 :00）；写不对原样返回。 */
export declare function clockText(time: string): string;
/** 排序用的时刻：给了 at 用 at；否则用钟点（折成当天的毫秒）；都读不出是 -1（沉底）。 */
export declare function moveMoment(item: Pick<MoveItem, 'time' | 'at'>): number;
/** 按时间从新到旧排；同一时刻后传入的在上（新来的从顶上进）；时刻写不对的沉到底。不改原数组。 */
export declare function sortFeed(items: readonly MoveItem[]): MoveItem[];
/** 一行属于哪个品种：symbol，没有就 code，再没有就 name；不分大小写、前后空白不计。 */
export declare const moveSubject: (item: Pick<MoveItem, 'symbol' | 'code' | 'name'>) => string;
/** 只留属于 symbol 的行（不分大小写、前后空白不计）；symbol 为空时不筛，原样给出。一行属于哪个品种看 symbol，没有就看 code，再没有就看 name。 */
export declare function filterBySymbol(items: readonly MoveItem[], symbol: string | null | undefined): MoveItem[];
/** 按选中的类型筛；一个都没选是全部。 */
export declare function filterMoves(items: readonly MoveItem[], selected: readonly string[]): MoveItem[];
/** 各类型的条数：先按随包类型表与调用方类型表的次序，再按首次出现的次序；没出现的不列。 */
export declare function typeCounts(items: readonly MoveItem[], defs?: readonly MoveTypeDef[]): {
  type: string;
  count: number;
}[];
/** 切换一个类型的选中状态；返回新的选中表（保持点选次序）。 */
export declare function toggleType(selected: readonly string[], type: string): string[];
/** 数值的字与方向：取不到写「—」、方向 flat；percent 带正负号。 */
export declare function moveValue(item: Pick<MoveItem, 'value' | 'unit'>): {
  text: string;
  direction: 'up' | 'down' | 'flat';
};
/**
 * 这一轮新出现的 id（上一轮没有的）；上一轮是 null（首次渲染）时没有新的。
 * 合并时拿行上最近一次的 id 来比：合并行又来了一次也算新（KATANAview #2849 按行 id 比，合并行再来一次不提示，这里补上）。
 */
export declare function freshIds(previous: ReadonlySet<string> | null, items: readonly MoveItem[]): Set<string>;
/** 流里的一行：一条异动，或同一品种同一类型合起来的几条。 */
export type MoveRow = {
  /** Stable key of the row: the item id, or `type|subject` when merged. 行的稳定键。 */
  key: string;
  /** The latest move of the row; its value, price and time are shown. 最近一次。 */
  item: MoveItem;
  /** The earliest move of the row (the same as `item` when count is 1). 最早一次。 */
  first: MoveItem;
  /** How many moves the row stands for. 几次。 */
  count: number;
  /** Ids of all moves in the row, newest first. 合进这一行的全部 id，新的在前。 */
  ids: readonly string[];
  /** Any of them unread. 其中有没读的。 */
  unread: boolean;
};
/**
 * 排成行，新的在上：merge 时同一品种（moveSubject）同一类型合成一行，行上是最近一次的条目，记最早一次、次数、全部 id 与有没有未读；
 * 行的次序按最近一次排（同 sortFeed：同一刻后传入的在上）。不 merge 时一条一行。不改原数组。
 */
export declare function mergeMoves(items: readonly MoveItem[], merge?: boolean): MoveRow[];
/** 相对时间（字由 labels 写，这里不碰语言）：不到一分钟是「刚刚」，一小时内按分钟，再往上按小时。 */
export type MoveAge = {
  unit: 'now';
} | {
  unit: 'm' | 'h';
  value: number;
};
/** 距今多久；事件比「现在」还晚（服务与页面的钟差一点）也算刚刚。 */
export declare function ageOf(at: number, now: number): MoveAge;
/** 主值的字与方向：给了 detail 写 detail、方向一律 flat（字不上涨跌色）；否则同 moveValue（只有百分数有方向）。 */
export declare function moveMain(item: Pick<MoveItem, 'value' | 'unit' | 'detail'>): {
  text: string;
  direction: 'up' | 'down' | 'flat';
};
/** 附值（价格）的写法：千分位，至少两位小数，最多八位（币价）；取不到是 null（不画，也不写「—」占位）。 */
export declare function movePrice(price: number | null | undefined): string | null;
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
  /**
   * @deprecated #468 起不再用：行的读屏名取行上看得见的字（类型、未读、名称、代码、次数、主值、附值、时间），跟看到的次序一致
   * （WCAG 2.5.3 label in name，axe label-content-name-mismatch）；合并的起止与钟点在 title 里，读作说明。留一个版本后删。
   */
  row?: (time: string, name: string, type: string, value: string) => string;
  unavailable: string;
  /** 相对时间（display.timeFormat = 'relative'，#468）：刚刚、N 分钟前、N 小时前。缺省时照旧写钟点。 */
  ago?: {
    now: string;
    minutes: (count: number) => string;
    hours: (count: number) => string;
  };
  /** 合并行（display.merge，#468）的悬停提示，例「09:31:05 起，最近一次 10:02:11，共 3 次」；钟点已写成 HH:MM:SS。 */
  merged?: (first: string, last: string, count: number) => string;
  /** 合并次数的读屏字，例「共 3 次」；行上写 ×3。缺省读「×3」。 */
  times?: (count: number) => string;
  /** 未读点（#468）的读屏名，例「未读」；缺省时点照画，读屏不读它。 */
  unread?: string;
  /** 附值（价格）的写法，例告警写「成交 12.30」；price 已按千分位、两到八位小数写好。缺省原样写。 */
  extra?: (price: string, item: MoveItem) => string;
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
