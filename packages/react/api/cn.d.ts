// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { CnAmountSize, CnAmountUnits, GridColumn, formatCnAmount } from "./_shared/columns.js";
import { ReactNode } from "react";
import { DistributionBarsProps } from "./_shared/distribution-bars.js";
import { ChartErrorInfo, ChartStatusProps } from "./_shared/rating-text.js";
import { RegimeSegment, RegimeState } from "./_shared/regime-strip-model.js";
import { CalendarEventProps } from "./_shared/calendar-events.js";
import "./_shared/index.js";
type CnSessionKey = 'auction' | 'morning' | 'afternoon';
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
type CnPhase = 'auction' | 'morning' | 'afternoon' | 'late';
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
type Seat = {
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
type SeatSide = 'buy' | 'sell';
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
type SeatTagKind = 'hot-money' | 'institution' | 'northbound' | 'quant' | 'other';
/** 席位标签：显示的字（游资昵称、「机构专用」等）与类别。 */
type SeatTag = {
  label: string;
  kind: SeatTagKind;
};
/**
 * 席位标签表：键是席位名（跟 Seat.name 全等），由调用方维护（游资昵称表是用户自己的配置，2026-11-30）。
 * 件不内置任何昵称。
 */
type SeatTagTable = Readonly<Record<string, SeatTag>>;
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
/** Where a stock stands: watched, near the warning line, triggered, or past its supervision period. */
type ThresholdGapState = 'watch' | 'near' | 'triggered' | 'ended';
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
type MoveTone = 'up' | 'down' | 'volume' | 'board' | 'alert';
/** 随包认识的异动类型与它们的色调；类型名（key）是稳定标识，写什么字由 labels.types 给。调用方也可以传自己的类型表。 */
export declare const MOVE_TYPE_TONES: Readonly<Record<string, MoveTone>>;
/** 调用方自定的异动类型：key、显示的字与色调。盖掉随包的同名类型。 */
type MoveTypeDef = {
  /** Stable key of the move type. */
  key: string;
  /** Text written on the capsule. */
  label: string;
  /** Up, down, volume, board or alert. */
  tone: MoveTone;
};
type MoveItem = {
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
type MoveRow = {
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
type MoveAge = {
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
type StreakLabels = {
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
type LimitStatusKey = OriginalLimitStatus | 'priedOpen' | 'stopped';
type LimitStatusLabels = {
  status: Record<OriginalLimitStatus, string> & Partial<Record<'priedOpen' | 'stopped', string>>;
  /** 连续跌停天数大于 1 时的文字。 */
  consecutiveDown?: (days: number) => string;
  /** 封单额文字，例「封单 3.20亿」；amount 是已经写好的金额。 */
  sealAmount: (amount: string) => string;
  unavailable: string;
};
type BoardKind = 'main' | 'gem' | 'star' | 'bj' | 'st';
type BoardMarkLabels = {
  kind: Record<BoardKind, string>;
  /** 涨跌幅限制，例「20cm」。 */
  limit: (percent: number) => string;
  unavailable: string;
};
type SessionLabels = Record<CnPhase, string>;
type PulseLabels = {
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
type ThemeCardLabels = {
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
type TimelineLabels = {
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
type SentimentLabels = {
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
type SeatTableLabels = {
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
type AuctionStepLabels = {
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
type TradingDatePickerLabels = {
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
type FlowRaceLabels = {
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
type MiniKCardLabels = {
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
type MoveFeedLabels = {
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
type RangeScrubberLabels = {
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
type AuctionBarLabels = {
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
type ThresholdGapLabels = {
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
type BreadthDialLabels = {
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
type LimitUpWaterfallLabels = {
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
type TurnoverForecastLabels = {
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
type AuctionTierLabels = {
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
type FormulaPanelLabels = typeof formulaPanel;
type LimitUpSealChartLabels = {
  region: string;
  empty: string;
  sealed: string;
  reopened: string;
  broken: string;
  missing: string;
  memberDetail?: ThemeCardLabels['memberDetail'];
  streak?: StreakLabels;
};
type CnLabels = {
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
/** 一个读数：数，或取不到（null / undefined），或带原因的数。 */
type CnValue = number | null | undefined | {
  value: number | null | undefined;
  reason?: string;
};
/** 拆成数与原因；非有限数当作取不到。 */
export declare function readCnValue(input: CnValue): {
  value: number | null;
  reason: string | undefined;
};
/** 连板：几板（null 是取不到），可带几天几板的天数、昨天的板数（晋级口径）、取不到的原因。 */
type StreakValue = {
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
type LimitStatusValue = LimitStatusKey | {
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
/** 板块的值：板块名（BoardKind）照用，六位代码或 { code, name } 用 boardKindOf 判断；认不出、空是 null。DataGrid 的 board 列用。 */
type BoardInput = string | {
  code: string;
  name?: string | null;
} | null | undefined;
type StreakBadgeProps = {
  /**
   * Boards in a row (1 is the first board); a number, or an object with days, yesterday's boards and a reason. Null or missing means unavailable.
   * 连板数：数字，或带天数、昨日板数、原因的对象；空是取不到。
   */
  streak: number | StreakValue | null | undefined;
  /**
   * Writes first board, N boards or N days M boards; `promotion` writes the promotion form (one-to-two) when the previous boards are known.
   * 板数写法（首板 / 2板 / 5天3板），或晋级口径（一进二）。
   */
  form?: 'boards' | 'promotion';
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: StreakLabels;
  /** Extra class names. */
  className?: string;
};
export declare function StreakBadge({ streak, form, labels, className }: StreakBadgeProps): import("react").JSX.Element;
type LimitStatusProps = {
  /**
   * The status key, or an object with the seal amount (yuan) and a reason; null status means unavailable.
   * 状态由调用方给，limitDown 可给连续跌停天数 days，priedOpen 为翘板，stopped 为止跌。status 为 null 是取不到。
   */
  status: LimitStatusValue | null | undefined;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: LimitStatusLabels;
  /** Extra class names. */
  className?: string;
};
export declare function LimitStatus({ status, labels, className }: LimitStatusProps): import("react").JSX.Element;
type BoardMarkProps = {
  /**
   * The board; null or missing means unavailable.
   * 板块；空是取不到。
   */
  kind: BoardKind | null | undefined;
  /**
   * Writes the price-limit width (and nothing for the main board), the board name, or both.
   * cm 写涨跌幅限制（主板不画），name 写板块名，both 都写。
   */
  display?: 'cm' | 'name' | 'both';
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: BoardMarkLabels;
  /** Extra class names. */
  className?: string;
};
export declare function BoardMark({ kind, display, labels, className }: BoardMarkProps): import("react").JSX.Element | null;
type ThemeMember = {
  /** Unique stock code. */
  code: string;
  /** Stock display name. */
  name: string;
  /** Decorative mark before the name, for example the company logo. */
  mark?: ReactNode;
  /**
   * First seal time in HH:mm or HH:mm:ss; pass null when unknown and the row shows a dash.
   * 涨停（首次封板）时刻，「09:36」；取不到传 null，行上写「—」。
   */
  time?: string | null;
  /** Last seal time, if known. */
  lastSeal?: string | null;
  /** Number of breaks. Leave unknown counts unset. */
  openCount?: number | null;
  /** Outstanding limit-up bid amount in yuan. */
  sealAmount?: number | null;
  /** Full reason for the limit-up move. */
  reason?: string | null;
  /** Board count or streak details. */
  streak?: number | StreakValue | null;
  /**
   * Intraday line of this member, oldest first; fewer than two points draws a dash.
   * 这只票当天的分时走势（一列数，从早到晚）；不到两个点写「—」。这张卡里有成员给了才多这一列。
   */
  spark?: readonly number[] | null;
};
type ThemeCatalyst = {
  /** The catalyst sentence. 催化那一句。 */
  text: string;
  /** Where it came from (outlet or notice name). 来源名。 */
  source?: string;
  /**
   * Link of the source; the source name is shown as a link beside the catalyst line (reachable by keyboard and touch) and in the hover card, opening in a new tab.
   * 来源链接；给了催化行旁就多一个来源名链接（键盘与触屏能点到），悬停卡里的来源也是链接（新标签页打开）。#434
   */
  href?: string;
  /**
   * When the sentence was written or published ("08:42" or "2026-12-13 08:42"), shown after the source.
   * 这句写于 / 发布于几时，写在来源后面。#434
   */
  time?: string;
};
type ThemeCardData = {
  /** Stable key of the theme. */
  key: string;
  /** Theme name. */
  name: string;
  /**
   * Number of limit-up stocks; counted from the members when omitted, null writes a dash.
   * 涨停家数；不给就数成员；null 写「—」。
   */
  limitUpCount?: number | null;
  /** First-board count. Omit to hide or pass null for unknown. */
  firstBoardCount?: number | null;
  /** Broken-board count, independent of the displayed members. */
  brokenCount?: number | null;
  /**
   * Highest board; taken from the members when omitted, and nothing is drawn below two boards.
   * 最高几板；不给就取成员里的最高板；两板以下不画胶囊。
   */
  highestBoard?: number | null;
  /**
   * The catalyst line with its source; null or empty writes a dash.
   * 催化：一句话与来源；null 或空写「—」。
   */
  catalyst?: ThemeCatalyst | null;
  /**
   * Why the catalyst is unavailable (shown on hover).
   * 催化取不到的原因（悬停）。
   */
  catalystReason?: string;
  /**
   * Turnover value of the theme in CNY; draws an amount row with a bar when given, null writes a dash.
   * 题材成交额（元）；给了就画「成交 x 亿」一行加一根条，null 写「—」，不给不画这一行。
   */
  amount?: number | null;
  /** Member stocks in display order. */
  members: readonly ThemeMember[];
};
type ThemeCardProps = {
  /**
   * The theme to show: name, counts, catalyst and members.
   * 这张卡的题材：名称、家数、催化与成员。
   */
  theme: ThemeCardData;
  /**
   * Position number shown before the name (written 01, 02…); omit for none.
   * 序号（写成 01、02…）；不给就不画。
   */
  index?: number;
  /**
   * Whether this card is the picked one: outlined, and its head button reads as pressed.
   * 这张卡是不是选中的：描边加底色，卡头按钮读作按下。
   */
  selected?: boolean;
  /**
   * Called with the theme key when the card head is picked; with it the head (index and name) is a button.
   * 点卡头的回调（题材 key）；给了卡头（序号与题材名）就是按钮。再点选中的卡也会调，取消选中由调用方决定。
   */
  onSelect?: (key: string) => void;
  /**
   * Length of the amount bar, 0 to 1: this card's amount over the largest in the row. ThemeCards fills it in.
   * 成交额条的长度（0 到 1）：这张卡的成交额 ÷ 这一排里最大的；ThemeCards 会算好传进来，单张卡不给就画满。
   */
  amountShare?: number;
  /**
   * Called by the footer button with the theme key; without it the footer is plain text.
   * 卡脚按钮的回调（题材 key）；不给卡脚就是普通文字。
   */
  onOpen?: (key: string) => void;
  /**
   * Called when a member row is picked; without it the rows are plain.
   * 点成员行的回调；不给成员行就是普通行。
   */
  onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: ThemeCardLabels;
  /** Extra class names. */
  className?: string;
};
/** 题材卡里的数：涨停家数（不给就数成员）与最高板（不给就取成员里最高的，两板以下返回 null 不画胶囊）。纯函数。 */
export declare function themeCardFigures(theme: ThemeCardData): {
  count: number | null;
  highest: number | null;
};
/** 成交额条画多长（百分数，0 到 100）：没有成交额是 0；没给占比画满；占比收在 0 到 1 之间。纯函数。 */
export declare function amountBarPercent(amount: number | null | undefined, share: number | undefined): number;
export declare function ThemeCard({ theme, index, selected, onSelect, amountShare, onOpen, onSelectMember, labels, className }: ThemeCardProps): import("react").JSX.Element;
type ThemeCardsProps = {
  /**
   * The themes in display order; the caller sorts (by limit-up count, time, boards or change).
   * 题材，按显示次序；排序由调用方排（涨停家数、时间、连板、涨幅）。
   */
  themes: readonly ThemeCardData[];
  /**
   * Key of the picked theme; that card is outlined. Null or omitted picks none.
   * 选中的题材 key：那张卡描边；null 或不给就是都没选。
   */
  selectedKey?: string | null;
  /**
   * Called with the theme key when a card head is picked; with it every card head is a button.
   * 点卡头的回调（题材 key）；给了每张卡的卡头都是按钮。
   */
  onSelect?: (key: string) => void;
  /**
   * Called by each card's footer button with the theme key.
   * 每张卡卡脚按钮的回调（题材 key）。
   */
  onOpen?: (key: string) => void;
  /**
   * Called when a member row is picked.
   * 点成员行的回调。
   */
  onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void;
  /**
   * Text pack shared by the cards; the Simplified Chinese default is used when omitted.
   * 每张卡共用的文案；不传用简体中文默认。
   */
  labels?: ThemeCardLabels;
  /** Extra class names. */
  className?: string;
};
/** 多张题材卡横排：一行排不下就横向滚动，卡宽不加固定值（最窄 220px，有空就均分）。 */
export declare function ThemeCards({ themes, selectedKey, onSelect, onOpen, onSelectMember, labels, className }: ThemeCardsProps): import("react").JSX.Element;
type MarketPulseCounts = {
  /** Number of rising stocks. */
  rising: CnValue;
  /** Number of falling stocks. */
  falling: CnValue;
  /** Number of limit-up stocks. */
  limitUp: CnValue;
  /** Number of limit-down stocks. */
  limitDown: CnValue;
  /** Number of flat stocks. */
  flat: CnValue;
};
/** 小字读数：涨停数、金额（元）、板数都是数；取不到写 undefined、null 或带原因的对象。 */
type MarketPulseReadings = {
  /** Limit-up stocks excluding ST, in the pool. */
  nonStLimitUp?: CnValue;
  /** Stocks that touched the limit and opened. */
  broken?: CnValue;
  /** The highest board count. */
  highestBoard?: CnValue;
  /** Turnover of the limit-up stocks, in yuan. */
  limitUpAmount?: CnValue;
  /** Estimated seal amount of the limit-up stocks, in yuan. */
  sealEstimate?: CnValue;
  /** Yesterday's limit-up count. */
  yesterdayLimitUp?: CnValue;
  /** Yesterday's limit-down count. */
  yesterdayLimitDown?: CnValue;
  /** Yesterday's broken-limit count. */
  yesterdayBroken?: CnValue;
  /** Turnover of both markets, in yuan. */
  turnover?: CnValue;
  /** Forecast turnover of both markets, in yuan. */
  turnoverForecast?: CnValue;
  /** Main-force net inflow, in yuan (signed). */
  mainNetInflow?: CnValue;
  /** Average change of all stocks, in percent (1.2 is +1.2%); changeStats can work it out. 平均涨跌（百分数）。 */
  avgChange?: CnValue;
  /** Median change of all stocks, in percent. 中位涨跌（百分数）。 */
  medianChange?: CnValue;
};
type MarketPulseProps = {
  /**
   * The five big counts: rising, falling, limit-up, limit-down and flat.
   * 五个大数：上涨、下跌、涨停、跌停、平盘家数。
   */
  counts: MarketPulseCounts;
  /**
   * The small readings under the counts; a missing one is written as a dash with its reason on hover.
   * 大数下面的小字读数；缺的写「—」，原因放悬停。
   */
  readings?: MarketPulseReadings;
  /**
   * Share of rising stocks (0 to 1) for the half-dial; worked out from the counts when omitted, null writes a dash.
   * 上涨占比（0 到 1），半圆表盘用；不给就由三个家数算，null 写「—」。
   */
  share?: number | null;
  /**
   * A caller-written note after the yesterday readings (the basis date, for example).
   * 昨日读数后面的一句说明（例如基准日），由调用方写。
   */
  basis?: ReactNode;
  /**
   * Yesterday's five counts at the same moment (the caller decides the basis, e.g. yesterday 10:30 for today 10:30); each big count gets a small line with yesterday's figure and the change.
   * 昨日同一时刻口径的五个家数（口径由调用方给，比如今天 10:30 对昨天 10:30）；每个大数下面多一行小字：昨日的数与变化量。变化量只写正负号、不上涨跌色（下跌家数多了不是「涨」）。
   */
  previous?: Partial<MarketPulseCounts>;
  /**
   * The change distribution on the right; leave it out to draw none.
   * 最右的涨跌分布柱；不给就不画。
   */
  distribution?: Pick<DistributionBarsProps, 'bins' | 'totals' | 'formatCount' | 'empty'>;
  /**
   * Height of the distribution's bar area in px (the same as DistributionBars' height); 52 by default. 'fill' lets the bars take the height
   * MarketPulse leaves them (give MarketPulse a definite height), never under 36px; shorter than that, the chart drops parts by its height tier.
   * 涨跌分布的柱区高（px，与 DistributionBars 的 height 同义）；默认 52。'fill' 让柱区填满 MarketPulse 留给它的高（MarketPulse 要有确定的高），
   * 最矮 36px；外框再矮按图表契约的高度档让位（< 160 不画汇总行，< 50 只画柱）。
   */
  distHeight?: number | 'fill';
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: PulseLabels;
  /** Extra class names. */
  className?: string;
};
/** 上涨占比：上涨 /（上涨 + 下跌 + 平盘）；任何一个取不到、总数不是正数就是 null。纯函数。 */
export declare function pulseShare(counts: MarketPulseCounts): number | null;
/** 半圆表盘的弧：从左端到占比对应的点，占比 0 到 1。纯函数。 */
export declare function dialArc(share: number): string;
export declare function MarketPulse({ counts, readings, share, basis, previous, distribution, distHeight, labels, className }: MarketPulseProps): import("react").JSX.Element;
type BreadthKey = 'rising' | 'flat' | 'falling';
/** 上涨、平盘、下跌家数；各自是数或 { value, reason }。 */
type BreadthCounts = Record<BreadthKey, CnValue>;
/** 一段：占整圈的比例区间 [from, to)，0 到 1。 */
type BreadthSegment = {
  key: BreadthKey;
  count: number;
  from: number;
  to: number;
};
type BreadthShape = 'half' | 'ring';
/** 段的次序：上涨从起点（半圆的左端、整环的正上方）开始，接平盘，再接下跌。 */
export declare const BREADTH_ORDER: readonly BreadthKey[];
/**
 * 三段的比例区间与上涨占比。任何一个家数取不到、是负数，或总数不是正数：segments 为空、share 为 null（不猜，不当 0）。
 * 段首尾相接：第一段从 0 起，最后一段止于 1；家数为 0 的段长度为 0（照样在列表里，画的时候跳过）。
 */
export declare function breadthSegments(counts: BreadthCounts): {
  share: number | null;
  total: number;
  segments: BreadthSegment[];
};
/** 占比写成百分数：一位小数；null 写「—」。 */
export declare const breadthPercent: (share: number | null) => string;
/** 比例 t（0 到 1）在弧上的点。半圆：从左端（t=0）经正上方到右端（t=1）；整环：从正上方顺时针一圈。 */
export declare function breadthPoint(t: number, shape: BreadthShape): {
  x: number;
  y: number;
};
/**
 * 一段弧的 path。gap 是段两头各扣掉的比例（缝的一半）；扣完不剩就返回空串（不画）。
 * 整环一段占满（≥ 0.9999）时拆成两个半弧，SVG 的 A 命令画不了起止重合的整圆。
 */
export declare function breadthArc(from: number, to: number, shape: BreadthShape, gap?: number): string;
type BreadthDialProps = {
  /**
   * Rising, flat and falling counts; each a number or { value, reason }.
   * 上涨、平盘、下跌家数；各自是数或 { value, reason }。
   */
  counts: BreadthCounts;
  /**
   * Overrides the share in the middle (0 to 1); the segments still come from the counts. Null writes a dash.
   * 盖掉中间的占比（0 到 1），三段照旧按家数画；null 写「—」。
   */
  share?: number | null;
  /**
   * half (default): a half dial 96px wide; ring: a full ring 96px square.
   * 半圆（默认，96px 宽）或整环（96px 见方）。
   */
  shape?: BreadthShape;
  /**
   * Write the three counts under the dial (rising, flat, falling with their color dots).
   * 在表盘下写三个家数（带色点）。
   */
  showCounts?: boolean;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: BreadthDialLabels;
  /** Extra class names. */
  className?: string;
};
export declare function BreadthDial({ counts, share: shareProp, shape, showCounts, labels, className }: BreadthDialProps): import("react").JSX.Element;
type LimitUpEventKind = 'seal' | 'break';
/** 一个事件：哪只票、几点、封板还是炸板（回封也写 seal）。 */
type LimitUpEvent = {
  code: string;
  time: string;
  kind: LimitUpEventKind;
};
type WaterfallBucket = {
  /** 「10:14」，也是桶的 key。 */
  key: string;
  /** 桶的分钟数（自 0 点起，整数）。 */
  minutes: number;
  /** 在 09:30–15:00 轴上的位置，0 到 1（午休压成缝，同 IntradaySeries）。 */
  x: number;
  /** 这一分钟新封板（含回封）几只。 */
  sealed: number;
  /** 这一分钟炸板几只。 */
  broken: number;
  /** 桶前在板几只。 */
  before: number;
  /** 桶后在板几只 = before + sealed − broken。 */
  after: number;
  /** 浮柱顶：before + sealed（先封后炸的画法）。 */
  top: number;
};
type Waterfall = {
  buckets: WaterfallBucket[];
  /** 收尾时在板几只。 */
  total: number;
  /** 一天里浮柱最高处（纵轴的上界）。 */
  peak: number;
  /** 计入的封板次数与炸板次数。 */
  sealed: number;
  broken: number;
  /** 丢掉的事件：时刻写不对或不在交易时间内。 */
  dropped: number;
  /** 不计的事件：重复封板、没封过的炸板。 */
  ignored: number;
};
/** 时刻（分钟数）归到哪一桶：09:15–09:30 → 09:30；午休 → 11:30；09:30–15:00 取整分钟；其余 null。纯函数。 */
export declare function waterfallBucketOf(minutes: number | null): number | null;
/**
 * 把事件排成瀑布。纯函数。
 *
 * 次序：先按时刻（精确到秒）排，同一时刻照传进来的次序；每只票按这个次序走状态机，重复封板与没封过的炸板不计。
 * 归桶（#465）：一根浮柱画成「先封后炸」（before → top → after），所以桶里每只票只按它在这一分钟的进出算一次，
 * 不逐条事件加减——逐条加减时，同一只票在分钟初已在板、这一分钟里炸了又回封，会在 before 里算一次、在封板里又算一次，浮柱顶超过票数。
 * - 封板：分钟初不在板、这一分钟里封上过（不管分钟末还在不在）。
 * - 炸板：分钟初在板或这一分钟封上过、分钟末不在板。
 * - 分钟初在板、分钟末也在板（中间炸了又回封）：这一分钟不升不落，那两条事件计进 ignored。
 * 同一分钟里炸板与封板谁先，只按时刻与传入次序走状态机，柱子只看分钟末：A 股里同一分钟炸板又回封，该分钟收出来是在板，
 * 跟分钟 K 线取分钟末收盘价一个意思；分钟以内的来回分时图看不出来，画两段会让一只票在同一根柱里占两格。
 * TSP（tick-stock-panel 4fef00a，MIT）没有按分钟走封板 / 炸板状态机的实现，口径按 #446（PR，#434 的瀑布图）的状态机。
 */
export declare function limitUpWaterfall(events: readonly LimitUpEvent[] | null | undefined): Waterfall;
/** 在板数的台阶线（viewBox 坐标）：每桶后的在板数一直保持到下一桶，最后一桶保持到 xEnd（现在或收盘）。纯函数。 */
export declare function waterfallLevelPath(buckets: readonly WaterfallBucket[], x: (ratio: number) => number, y: (count: number) => number, xEnd?: number): string;
/** 指针横坐标（0 到 1）最近的桶；没有桶 null。纯函数。 */
export declare function nearestBucket(buckets: readonly WaterfallBucket[], ratio: number): number | null;
type LimitUpWaterfallProps = ChartStatusProps & {
  /**
   * Seal and break events of the day (a reseal is a seal); order does not matter. The caller derives them from its limit-up pool.
   * 当天的封板 / 炸板事件（回封写 seal），次序随意；由调用方从涨停池里拿。
   */
  events: readonly LimitUpEvent[];
  /**
   * The highlighted minute (minutes since midnight), shared with LimitUpTimeline; null for none. Controlled when given.
   * 高亮的分钟（自 0 点起的分钟数），跟 LimitUpTimeline 共用；null 是没有。给了就受控。
   */
  activeMinute?: number | null;
  /**
   * Called with the bucket minute under the pointer or keyboard, or null when it leaves.
   * 指针或键盘走到的那一桶的分钟数；离开时 null。
   */
  onActiveMinuteChange?: (minute: number | null) => void;
  /**
   * The current time ("10:42"); the level line holds until it. Omit to stop at the last event.
   * 现在的时刻：在板线一直画到这里；不给停在最后一个事件。
   */
  now?: string;
  /**
   * Plot height in px; 140 by default.
   * 绘图区高（px）；默认 140。
   */
  height?: number;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: LimitUpWaterfallLabels;
  /** Extra class names. */
  className?: string;
};
export declare function LimitUpWaterfall({ events, activeMinute, onActiveMinuteChange, now, height, labels, loading, loadingText, emptyText, emptyDescription, error, className }: LimitUpWaterfallProps): import("react").JSX.Element;
type LimitUpSealRow = Omit<ThemeMember, 'spark'> & {
  /** Seal status at the cutoff time, or null if unknown. */
  status: 'sealed' | 'broken' | null;
  /** Theme shown in the stock details. */
  theme?: string;
};
type LimitUpSealChartProps = {
  /** One entry per stock in display order, with first and last seal times. */
  rows: readonly LimitUpSealRow[];
  /** Cutoff time in HH:mm format. Defaults to the closing bell. */
  now?: string;
  /** Text pack. Defaults to Simplified Chinese. */
  labels?: LimitUpSealChartLabels;
  /**
   * Loading: a loading marker covers the body after 200ms (chart contract); the root gets aria-busy.
   * Keep passing the previous data while refreshing so the frame keeps its height.
   * 加载中：状态层盖住主体，200ms 后出加载标记（图表契约「三种状态」）；没有数据时主体高 160px，刷新时照传旧数据，外框不跳。
   */
  loading?: boolean;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
  /** Extra class names. */
  className?: string;
};
export declare function LimitUpSealChart({ rows, now, labels, loading, loadingText, error, className }: LimitUpSealChartProps): import("react").JSX.Element;
type ForecastMethod = 'sameTime' | 'elapsed' | 'closed';
type TurnoverForecastInput = {
  /**
   * Turnover of both markets so far today, in yuan.
   * 今日到现在的成交额（元）。
   */
  today: number | null | undefined;
  /**
   * Turnover of both markets at the same time yesterday, in yuan.
   * 昨日同一时刻的成交额（元）。
   */
  yesterdaySameTime?: number | null;
  /**
   * Turnover of both markets for the whole of yesterday, in yuan.
   * 昨日全天成交额（元）。
   */
  yesterdayTotal?: number | null;
  /**
   * The current time ("10:42"); without it only the same-time ratio can be used.
   * 现在的时刻（「10:42」）；不给按 15:00 前的未知时刻算，只能用同时刻比法。
   */
  time?: string | null;
  /**
   * Trading minutes that must have passed before any projection (same-time or elapsed) is given; 5 by default.
   * 至少要走过几个交易分钟才出预测（两种算法都算）；默认 5，太早的外推没有意义。
   */
  minElapsed?: number;
};
type TurnoverForecastResult = {
  /** 预测全天成交额（元）；算不出是 null。 */
  forecast: number | null;
  /** 今日 ÷ 昨日同一时刻；算不出是 null。 */
  ratio: number | null;
  /** 今日 − 昨日同一时刻（元，带正负）；算不出是 null。 */
  diff: number | null;
  /** 用的哪种算法；算不出是 null。 */
  method: ForecastMethod | null;
  /** 已走过的交易时间占全天的比例（0 到 1）；时刻不给或不在交易时间内是 null。 */
  progress: number | null;
};
/** 某时刻已走过的交易时间占全天的比例：09:30 前 0，15:00 起 1，午休停在 0.5。时刻写不对是 null。纯函数。 */
export declare function sessionProgress(time: string | null | undefined): number | null;
/** 算预测。今日成交额取不到就全是 null。纯函数。 */
export declare function turnoverForecast(input: TurnoverForecastInput): TurnoverForecastResult;
type TurnoverForecastPoint = {
  /** Trading time from 09:30 to 15:00, excluding lunch. */
  time: string;
  /** Cumulative turnover in yuan at this time. */
  today: number | null;
  /** External full-day forecast in yuan. A null value breaks the curve. */
  forecast: number | null;
  /** Cumulative turnover at the same time yesterday, in yuan. */
  yesterdaySameTime?: number | null;
  /** Model description or reason for a missing forecast. */
  note?: string;
};
type TurnoverForecastProps = Omit<TurnoverForecastInput, 'today'> & {
  /** Cumulative turnover in yuan when no series is provided. */
  today?: TurnoverForecastInput['today'];
  /** External snapshots. Empty or missing values never trigger local extrapolation. */
  series?: readonly TurnoverForecastPoint[];
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TurnoverForecastLabels;
  /** Extra class names. */
  className?: string;
};
export declare function TurnoverForecast({ labels, className, series, today: total, yesterdayTotal, ...input }: TurnoverForecastProps): import("react").JSX.Element;
/** 一档：key、名字、下限（分数 ≥ min 落进这一档）。从高到低排；最后一档的下限可以写 -Infinity 兜底。 */
type AuctionTier = {
  key: string;
  label: string;
  min: number;
};
/**
 * 分数落在哪一档：从高到低找第一个 min ≤ score 的；分数取不到（null、NaN）或比最低一档还低，返回 null（不硬塞进最低档）。
 * tiers 不必排好序，这里按 min 从高到低看。纯函数。
 */
export declare function auctionTierOf(score: number | null | undefined, tiers: readonly AuctionTier[]): string | null;
/** 没落进任何一档的行（tierOf 返回 null）在筛选里用的档名，对应 AuctionTierFilter 的 none 药丸。 */
export declare const AUCTION_TIER_NONE = "none";
/** 每档几只（按 tiers 的次序），外加没落进任何一档的只数。调用方已给档位的行用 tierOf 取，不给就按分数分。纯函数。 */
export declare function auctionTierCounts<Row>(rows: readonly Row[], tiers: readonly AuctionTier[], tierOf: (row: Row) => string | null): {
  counts: Record<string, number>;
  none: number;
};
/** 按选中的档筛：一个都没选是全部；选了 none（AUCTION_TIER_NONE）就含没落档的行（tierOf 返回 null）。保持原次序。纯函数。 */
export declare function filterByTier<Row>(rows: readonly Row[], picked: readonly string[], tierOf: (row: Row) => string | null): Row[];
/** 第几档的强度（1 到 n，最高档是 n），给档位药丸前面的强度格用；找不到是 0。纯函数。 */
export declare function auctionTierLevel(key: string | null, tiers: readonly AuctionTier[]): number;
type AuctionTierFilterProps = {
  /**
   * The tiers from high to low (usually five), with their minimum scores.
   * 档位，从高到低（常见五档），各带下限分。
   */
  tiers: readonly AuctionTier[];
  /**
   * Rows in each tier (by tier key), as auctionTierCounts returns.
   * 每档几只（按档位 key），auctionTierCounts 的结果。
   */
  counts: Readonly<Record<string, number>>;
  /**
   * Rows that fall in no tier (no score); a chip keyed "none" is added when given.
   * 没落进任何一档的只数（未评分）；给了就多一个 key 为 none 的药丸。
   */
  none?: number;
  /**
   * Picked tier keys (controlled); empty means all.
   * 选中的档（受控）；空是全部。
   */
  value: readonly string[];
  /**
   * Called with the new picked tier keys.
   * 选中的档变了的回调。
   */
  onValueChange: (value: string[]) => void;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: AuctionTierLabels;
  /** Extra class names. */
  className?: string;
};
export declare function AuctionTierFilter({ tiers, counts, none, value, onValueChange, labels, className }: AuctionTierFilterProps): import("react").JSX.Element;
type TimelineItem = {
  /** Stock code, unique within the timeline. */
  code: string;
  /** Stock name. */
  name: string;
  /**
   * First-seal time ("09:31" or "09:31:05"); one that is missing or outside trading hours is left off the axis.
   * 首次封板时刻；取不到或不在交易时间内的不上轴。
   */
  time?: string | null;
  /** Boards in a row, shown as a StreakBadge. */
  streak?: number | StreakValue | null;
  /** Themes of the stock; the first is written on the card and the filter chips use all of them. */
  themes?: readonly string[];
  /** Turnover in yuan (written in wan or yi); a dash when unavailable. */
  amount?: number | null;
  /** Board kind; a mark is drawn for the 20cm and 30cm boards and ST. */
  board?: BoardKind | null;
};
type TimelineOrder = 'latest' | 'earliest';
type TimelineStation = {
  /** 「14:49」，也是站点的 key。 */
  key: string;
  /** 自 0 点起的整分钟数。 */
  minutes: number;
  phase: CnPhase;
  /** 这一分钟封板的票，按封板的先后（含秒）排。 */
  items: TimelineItem[];
};
/** 站点：同一分钟封板的票并成一站；按时刻排（latest 最新在前，earliest 最早在前）。没有封板时刻、不在交易时间内的票放 untimed，不上轴。纯函数。 */
export declare function groupStations(items: readonly TimelineItem[], order: TimelineOrder): {
  stations: TimelineStation[];
  untimed: TimelineItem[];
};
/** 各时段的站数与只数（只算上了轴的）。四个时段都在，没有的是 0。纯函数。 */
export declare function phaseSummary(stations: readonly TimelineStation[]): Record<CnPhase, {
  stations: number;
  stocks: number;
}>;
/** 题材 chip：按票数从多到少（同数按首次出现的先后）；一只票的每个题材各算一次。纯函数。 */
export declare function themeCounts(items: readonly TimelineItem[]): {
  name: string;
  count: number;
}[];
/** 按题材筛：null 是全部。纯函数。 */
export declare const filterByTheme: (items: readonly TimelineItem[], theme: string | null) => TimelineItem[];
type SnakeRow<T> = {
  /** 第几行，从 1 数。 */
  index: number;
  /** 这一行的流向：奇数行从左往右，偶数行从右往左（蛇形）。 */
  flow: 'ltr' | 'rtl';
  /** 按序列次序（流向的先后）排的站点。 */
  sequence: T[];
  /** 按屏幕从左到右的次序排的站点（rtl 行是序列反过来）。 */
  display: T[];
};
/** 蛇形分行：每行 perRow 个站点，奇数行左到右、偶数行右到左。perRow 小于 1 当 1。纯函数。 */
export declare function snakeRows<T>(stations: readonly T[], perRow: number): SnakeRow<T>[];
type LimitUpTimelineProps = {
  /**
   * The limit-up stocks with their first-seal time; the timeline groups them by minute.
   * 涨停的票与首次封板时刻；时间线按分钟聚合。
   */
  items: readonly TimelineItem[];
  /**
   * Sort order (controlled): latest first or earliest first.
   * 排序（受控）：最新在前 / 最早在前。
   */
  order?: TimelineOrder;
  /**
   * Initial sort order when uncontrolled; latest first by default.
   * 不受控时的初始排序；默认最新在前。
   */
  defaultOrder?: TimelineOrder;
  /**
   * Called with the new order.
   * 排序变化时的回调。
   */
  onOrderChange?: (order: TimelineOrder) => void;
  /**
   * The theme filter (controlled); null means all themes.
   * 题材筛选（受控）；null 是全部。
   */
  theme?: string | null;
  /**
   * Initial theme filter when uncontrolled; all themes by default.
   * 不受控时的初始题材筛选；默认全部。
   */
  defaultTheme?: string | null;
  /**
   * Called with the new theme filter.
   * 题材筛选变化时的回调。
   */
  onThemeChange?: (theme: string | null) => void;
  /**
   * Upper limit of stations in one row of the snake; the row count follows the container width (each station needs at least 136px) and never exceeds it. 12 by default.
   * 蛇形一行最多放几站；实际站数跟着容器宽度走（每站最少 136px），不超过它；默认 12。
   */
  perRow?: number;
  /**
   * Called when a stock card is picked; without it the cards are plain.
   * 点个股小卡的回调；不给小卡就是普通块。
   */
  onSelect?: (item: TimelineItem) => void;
  /**
   * The highlighted minute (minutes since midnight), shared with LimitUpWaterfall; stations in the same bucket are outlined. Null for none.
   * 高亮的分钟（自 0 点起的分钟数），跟 LimitUpWaterfall 共用：同一桶（waterfallBucketOf）的站点描边。null 是没有。
   */
  activeMinute?: number | null;
  /**
   * Called with a station's minute when the pointer enters it or focus moves into its cards, and null when it leaves.
   * 指针进站点、或焦点进到站点的小卡时回调那一站的分钟数；离开时 null。
   */
  onActiveMinuteChange?: (minute: number | null) => void;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TimelineLabels;
  /** Extra class names. */
  className?: string;
};
export declare function LimitUpTimeline({ items, order: orderProp, defaultOrder, onOrderChange, theme: themeProp, defaultTheme, onThemeChange, perRow, onSelect, activeMinute, onActiveMinuteChange, labels, className }: LimitUpTimelineProps): import("react").JSX.Element;
type SentimentLevel = 0 | 1 | 2 | 3 | 4;
/** 五档的边：第 k 档是 [EDGES[k], EDGES[k+1])，最高档含 100。也是情绪雷达的刻度环。 */
export declare const SENTIMENT_EDGES: readonly [0, 20, 40, 60, 80, 100];
/** 情绪雷达用的刻度环：跟色带的档边一致（20、40、60、80、100）。 */
export declare const SENTIMENT_RINGS: readonly number[];
/** 档位 0 到 4（冰点…高潮），每档 20 分，100 分落在最高档；越界按边算；不是有限数返回 null。 */
export declare function sentimentLevel(score: number | null | undefined): SentimentLevel | null;
/** 一档的分数区间 [from, to)；最高档的 to 是 100（含）。 */
export declare function sentimentLevelRange(level: SentimentLevel): {
  from: number;
  to: number;
};
/**
 * 逐日分数并成档位段（给 RegimeStrip / SeriesExplorer 的 regimes）：同档相邻的天并成一段，段的 state 是档位号的字符串（'0'…'4'）。
 * ats 是每天的时间（跟序列的 at 同单位），第 i 天占 [ats[i], ats[i+1])，最后一天占到 ats[last] + 1（不给 ats 就用下标）；
 * 分数取不到的那天不出段（留空，不拿相邻档补）。
 */
export declare function levelSegments(scores: readonly (number | null | undefined)[], ats?: readonly number[]): RegimeSegment[];
/**
 * 五档写成 RegimeStrip 的状态（id '0'…'4'，跟 levelSegments 的 state 对上），颜色取 SentimentGauge 色带；
 * 给了 shares 就把各档占比写进图例的 detail（「35%」）。
 */
export declare function sentimentLevelStates(names: readonly [string, string, string, string, string], shares?: LevelShares): RegimeState[];
/** 近 N 天各档的天数与占比：counts 五项相加是有分数的天数；percents 是整数，有天数时相加正好 100（最大余数法）。 */
type LevelShares = {
  counts: [number, number, number, number, number];
  total: number;
  percents: [number, number, number, number, number];
};
/** 取最后 lastN 天（不给取全部），分数取不到的天不计入。 */
export declare function levelShares(scores: readonly (number | null | undefined)[], lastN?: number): LevelShares;
/** 同 levelShares，但直接给逐日档位（0–4，取不到是 null）：日历按档位着色时用。 */
export declare function sharesOfLevels(levels: readonly (number | null | undefined)[], lastN?: number): LevelShares;
/** 一组非负计数写成整数百分比，相加正好 100（最大余数法，余数相同按下标先后）；全是 0 时全给 0。 */
export declare function wholePercents(counts: readonly number[]): number[];
/** 分位要的最少样本（TSP 同口径）。 */
export declare const PERCENTILE_MIN_SAMPLES = 20;
/**
 * 当前值在历史样本里的分位：≤ 它的样本占比 ×100 取整（0 到 100）；当前值不是有限数、有效样本少于 minSamples 给 null。
 * 样本里的非有限数不计入。
 */
export declare function historyPercentile(value: number | null | undefined, samples: readonly (number | null | undefined)[], minSamples?: number): number | null;
/** 今天减昨天；任一边不是有限数给 null。 */
export declare function signedChange(today: number | null | undefined, yesterday: number | null | undefined): number | null;
/** 变化量的涨跌语气：正 up、负 down、零或取不到不给（主文字色）。 */
export declare const deltaTone: (change: number | null) => 'up' | 'down' | undefined;
/** 变化量写成带号的字：+12、−3（减号用 U+2212）、0；取不到写「—」。digits 是小数位。 */
export declare function deltaText(change: number | null, digits?: number): string;
/** 一组涨跌幅的平均与中位（停牌、取不到的不计入）；一个都没有给 null。中位：偶数个取中间两个的平均。 */
export declare function changeStats(changes: readonly (number | null | undefined)[]): {
  mean: number;
  median: number;
  count: number;
} | null;
/** 今日或昨日的四项统计：涨停、跌停、开板是家数，封率是百分数（62.5 就是 62.5%）。 */
type SentimentStats = {
  /** Limit-up count. */
  limitUp?: CnValue;
  /** Limit-down count. */
  limitDown?: CnValue;
  /** Seal rate as a percentage (62.5 means 62.5%). */
  sealRate?: CnValue;
  /** Count of stocks that touched the limit and opened. */
  broken?: CnValue;
};
/** 往日的一天：刻度的悬停提示写 label（「12-04」），分数 0 到 100，null 是那天没算出来（不画）。 */
type SentimentPastDay = {
  /** Date text shown on hover. 悬停写的日期。 */
  label: string;
  /** Score from 0 to 100; null draws no tick. 分数，null 不画。 */
  score: number | null;
};
/** 色带下面的一个小读数：名字、写好的数、单位小字；tone 给涨跌色（跟 data-updown），不给是主文字色。 */
type SentimentReadout = {
  /** Stable id. */
  id: string;
  /** Name above the figure. 名字。 */
  label: string;
  /** The figure, already written. 写好的数。 */
  value: ReactNode;
  /** Small unit after the figure. 单位小字。 */
  unit?: string;
  /** Up or down colour (follows data-updown); primary text colour when omitted. 涨跌色。 */
  tone?: 'up' | 'down';
  /**
   * Yesterday's figure at the same moment, already written (the caller decides the basis); drawn small under the figure.
   * 昨日同一时刻口径的数（调用方写好，口径由调用方定），写在数下面一行小字。
   */
  previous?: ReactNode;
  /**
   * Change against yesterday: the signed number (colours it up or down) and its text, e.g. from signedChange and deltaText.
   * 比昨日的变化量：带号的数（定涨跌色）与写好的字，可用 signedChange、deltaText 算。
   */
  change?: {
    value: number | null;
    text: string;
  };
};
type SentimentGaugeProps = {
  /**
   * The score from 0 to 100; null or missing writes a dash.
   * 评分 0 到 100；空写「—」。
   */
  score: number | null | undefined;
  /**
   * Why the score is unavailable (shown on hover).
   * 评分取不到的原因（悬停）。
   */
  reason?: string;
  /**
   * A caller-written line about how the score is made, such as its basis and whether it is calibrated.
   * 评分口径的说明，由调用方写（评分怎么算、有没有历史校准）。
   */
  basis?: ReactNode;
  /**
   * Today's figures for the comparison; leave both sides out to draw no comparison.
   * 今日的数，用于今昨对比；两边都不给就不画对比。
   */
  today?: SentimentStats;
  /**
   * Yesterday's figures for the comparison.
   * 昨日的数。
   */
  yesterday?: SentimentStats;
  /**
   * Past days, oldest first (today excluded), drawn as thin ticks above the band; older ticks are fainter.
   * 往日的分数，从旧到新（不含今天），画成色带上方的细刻度，越早越淡。
   */
  history?: readonly SentimentPastDay[];
  /**
   * Accessible sentence of the past ticks, written by the caller; give it together with history.
   * 往日刻度的读屏句（调用方写，如「近 5 日 31、38、45、52、57」）；给了 history 要给。
   */
  historyLabel?: string;
  /**
   * A row of small readouts under the band (counts such as big losers, big winners, pressure height).
   * 色带下面一排小读数（大面、大肉、压力高度这类）。
   */
  readouts?: readonly SentimentReadout[];
  /**
   * Draw its own background and border (default true); false when it sits inside a panel.
   * 画自己的底色与描边（默认画）；放进面板时传 false，不套卡。
   */
  framed?: boolean;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: SentimentLabels;
  /** Extra class names. */
  className?: string;
};
export declare function SentimentGauge({ score, reason, basis, today, yesterday, history, historyLabel, readouts, framed, labels, className }: SentimentGaugeProps): import("react").JSX.Element;
/** 竞价开始 / 结束 / 起不可撤单（自 0 点起的分钟数）。 */
export declare const AUCTION_FROM: number;
export declare const AUCTION_TO: number;
export declare const AUCTION_CANCEL_CUTOFF: number;
type AuctionPoint = {
  /** Clock time such as "09:15" or "09:21:30". */
  time: string;
  /** Matched price; null drops the point. */
  price: number | null;
  /** Matched volume (the unit is the caller's); null draws no bar. */
  volume?: number | null;
};
type AuctionStepPoint = {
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
type VolumeBar = {
  x: number;
  width: number;
  ratio: number;
};
/** 量柱：每个有量的点一根，宽度是到下一个点（或 09:25）的间隔，高度按最大量归一（0 到 1）。 */
export declare function volumeBars(steps: readonly AuctionStepPoint[]): VolumeBar[];
type AuctionSummary = {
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
type AuctionStepProps = {
  /**
   * Auction points between 09:15 and 09:25 (matched price and optionally matched volume); order does not matter, points outside the window are dropped.
   * 竞价点（时刻、撮合价、匹配量）；次序随意，不在 09:15–09:25 的点丢掉。
   */
  points: readonly AuctionPoint[];
  /**
   * Previous close for the dashed reference line, the change readout and the up / down tone; omit to draw none of them.
   * 昨收：画参考线、算涨跌幅、定着色；不给就都没有。
   */
  prevClose?: number | null;
  /**
   * Digits of the price readout; 2 by default.
   * 价格读数的小数位；默认 2。
   */
  digits?: number;
  /**
   * Chart height in px; 96 by default.
   * 图高（px）；默认 96。
   */
  height?: number;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: AuctionStepLabels;
  /** Extra class names. */
  className?: string;
};
export declare function AuctionStep({ points, prevClose, digits, height, labels, className }: AuctionStepProps): import("react").JSX.Element;
type AuctionStepSparkProps = {
  /** Auction points; same as AuctionStep. 竞价点。 */
  points: readonly AuctionPoint[] | null | undefined;
  /** Previous close for the tone; omit for a neutral line. 昨收：定着色。 */
  prevClose?: number | null;
  /** Width in px; 64 by default. 宽（px）；默认 64。 */
  width?: number;
  /** Height in px; 16 by default. 高（px）；默认 16。 */
  height?: number;
  /** Extra class names. */
  className?: string;
};
/** 迷你台阶：只画线（没有量柱与读数），16px 高放得进表格行；点不够、画不出时写「—」。逐笔数据按像素采样（sampleSteps，#434），首末点与极值都留着。 */
export declare function AuctionStepSpark({ points, prevClose, width, height, className }: AuctionStepSparkProps): import("react").JSX.Element;
type SeatTableProps = {
  /**
   * Seats that bought, in any order; the table keeps the top `limit` by buy amount.
   * 买入侧的席位（次序随意）；表里按买入额取前 limit 个。
   */
  buy: readonly Seat[];
  /**
   * Seats that sold, in any order; the table keeps the top `limit` by sell amount.
   * 卖出侧的席位；按卖出额取前 limit 个。
   */
  sell: readonly Seat[];
  /**
   * How many seats each side shows; 5 by default.
   * 每侧最多几个席位；默认 5。
   */
  limit?: number;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: SeatTableLabels;
  /**
   * Seat tag table keyed by seat name (hot-money nicknames, institution, northbound…), maintained by the caller.
   * 席位标签表，键是席位名；由调用方维护，件不内置昵称。席位自带的 tag 字符串仍认，当游资标签。
   */
  tags?: SeatTagTable;
  /**
   * Highlighted seat kind (controlled); null shows all.
   * 筛中的席位类别（受控）；null 是不筛。不传就由件自己记。
   */
  tagFilter?: SeatTagKind | null;
  /** Called when the kind chips change the filter. 点类别芯片的回调。 */
  onTagFilterChange?: (kind: SeatTagKind | null) => void;
  /** Extra class names. */
  className?: string;
};
export declare function SeatTable({ buy, sell, limit, labels, tags, tagFilter, onTagFilterChange, className }: SeatTableProps): import("react").JSX.Element;
/** 交易日历：一组开市日期，或判定函数（传入 YYYY-MM-DD，开市返回 true）。 */
type TradingCalendar = ReadonlySet<string> | readonly string[] | ((date: string) => boolean);
/** 交易日历 → 判定函数；日期写不对一律不是交易日。 */
export declare function tradingDayTest(calendar: TradingCalendar): (date: string) => boolean;
type TradingRange = {
  min?: string;
  max?: string;
};
/**
 * 沿一个方向找下一个交易日（不含起点）：step 为 1 往后、-1 往前；超出 min / max 或扫了 maxScan 天（默认 40，比任何长假都长）没找到返回 null。
 * 起点已经在范围外、又是往范围那边走（晚于 max 往前、早于 min 往后）时，从范围的那一端开始找：跳到范围里离它最近的交易日（#499）。
 */
export declare function shiftTradingDay(date: string, calendar: TradingCalendar, step: 1 | -1, range?: TradingRange, maxScan?: number): string | null;
/** 离 date 最近的、不晚于它的交易日（date 自己是交易日就是它）；往前找不到返回 null。 */
export declare function latestTradingDayOnOrBefore(date: string, calendar: TradingCalendar, range?: TradingRange, maxScan?: number): string | null;
type TradingDatePickerProps = CalendarEventProps & {
  /**
   * The selected trading day as YYYY-MM-DD; null means nothing picked.
   * 选中的交易日（YYYY-MM-DD）；null 是还没选。
   */
  value: string | null;
  /**
   * Called with a trading day only; closed days are never reported.
   * 选了交易日才回调；休市的日子不会回调。
   */
  onValueChange: (date: string) => void;
  /**
   * The trading calendar: a set or array of open days (YYYY-MM-DD), or a function that says whether a day is open.
   * 交易日历：一组开市日期，或判定函数。
   */
  calendar: TradingCalendar;
  /**
   * Earliest selectable day (YYYY-MM-DD); earlier days are disabled and the previous button stops there.
   * 能选的最早日期。
   */
  min?: string;
  /**
   * Latest selectable day (YYYY-MM-DD); later days are disabled and the next button stops there.
   * 能选的最晚日期。
   */
  max?: string;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: TradingDatePickerLabels;
  /**
   * Locale for month names and week start: zh-CN by default.
   * 月份名、周起始的语言；默认 zh-CN。
   */
  locale?: string;
  /** Extra class names. */
  className?: string;
};
export declare function TradingDatePicker({ value, onValueChange, calendar, min, max, labels, locale, className, events, insight }: TradingDatePickerProps): import("react").JSX.Element;
/** 横轴从 09:30 开始（竞价阶段没有分钟累计），到 15:00 共 240 个交易分钟。 */
export declare const FLOW_START: number;
export declare const FLOW_MINUTES = 240;
type FlowPoint = {
  /** Clock time such as "09:31". */
  time: string;
  /** Cumulative net inflow in yuan; null breaks the line. */
  value: number | null;
};
type FlowSeries = {
  /** Stable key of the sector. */
  key: string;
  /** Sector name shown on the label. */
  name: string;
  /** Minute points of the cumulative net inflow. */
  points: readonly FlowPoint[];
};
/** 时刻在 09:30–15:00 时段轴上的位置，0 到 1；午休不占宽度；09:30 之前或写不对返回 null。 */
export declare function flowX(minutes: number | null): number | null;
type FlowLine = {
  key: string;
  name: string;
  /** 横坐标 0 到 1 与累计值；取不到的点是 value = null（线在这里断）。 */
  points: {
    x: number;
    value: number | null;
  }[];
  /** 最新一个有值的点的值；一个都没有是 null。 */
  last: number | null;
};
/** 整理序列：时刻写不对或早于 09:30 的点丢掉，按时刻排序（同一时刻后到的在后），取最新值。 */
export declare function flowLines(series: readonly FlowSeries[]): FlowLine[];
/** 按最新值从大到小排名；最新值取不到的排最后，同值保持传入次序。 */
export declare function rankLines(lines: readonly FlowLine[]): FlowLine[];
/** 纵轴区间：含 0（累计值以 0 为基准）、上下各留一成；一条数都没有返回 null。 */
export declare function flowDomain(lines: readonly FlowLine[]): [number, number] | null;
/** 折线路径：x 乘宽、值落到纵轴；取不到的点断开。 */
export declare function flowPath(line: FlowLine, domain: readonly [number, number], width: number, height: number): string;
/**
 * 右端标签错开：targets 是各标签想放的纵坐标（px，按从上到下的次序给），相邻两个至少隔 gap，整体夹在 [min, max] 内；
 * 次序不变，只往两边推开。放不下时（个数 × gap 超过可用高度）把 gap 压小。
 */
export declare function spreadFlowLabels(targets: readonly number[], gap: number, min: number, max: number): number[];
/** 值落到纵轴的 y（px，上小下大）。 */
export declare const flowY: (value: number, domain: readonly [number, number], height: number) => number;
type FlowRaceProps = {
  /**
   * One cumulative net-inflow series per sector: minute points with a clock time and a value in yuan.
   * 每个板块一条序列：分钟点（时刻与累计净流入，元）。
   */
  series: readonly FlowSeries[];
  /**
   * How many lines to draw, from the top of the ranking; 8 by default.
   * 画几条（按最新值取前几名）；默认 8。
   */
  limit?: number;
  /**
   * Chart height in px; 240 by default.
   * 图高（px）；默认 240。
   */
  height?: number;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: FlowRaceLabels;
  /** Extra class names. */
  className?: string;
};
export declare function FlowRace({ series, limit, height, labels, className }: FlowRaceProps): import("react").JSX.Element;
type Candle = {
  /** Opening price. */
  open: number;
  /** Highest price. */
  high: number;
  /** Lowest price. */
  low: number;
  /** Closing price. */
  close: number;
  /** Optional traded volume. */
  volume?: number | null;
  /** Date or time, matched exactly against hitTime. */
  time?: string;
};
/** 丢掉有取不到的数、或最高价低于最低价的蜡烛。 */
export declare function validCandles(candles: readonly Candle[] | null | undefined): Candle[];
/** 一根蜡烛的方向：收盘高于开盘涨、低于跌、相等 flat。 */
export declare const candleTone: (candle: Pick<Candle, 'open' | 'close'>) => 'up' | 'down' | 'flat';
/** 价格区间：全部蜡烛的最低到最高，上下各留 6%；一根不画返回 null；全平时给一个很窄的区间。 */
export declare function candleDomain(candles: readonly Candle[]): [number, number] | null;
type CandleShape = {
  tone: 'up' | 'down' | 'flat';
  /** 影线的横坐标与上下端（y 向下）。 */
  wickX: number;
  wickTop: number;
  wickBottom: number;
  /** 实体的左边、宽、上边、高（高至少 1，平盘也看得见）。 */
  bodyX: number;
  bodyWidth: number;
  bodyTop: number;
  bodyHeight: number;
};
/**
 * 蜡烛排进 width × height 的框：等宽等距，实体宽占一格的 (1 − gap)，价格落到纵轴。
 * 蜡烛太多时每格不到 1 个单位也照排（实体最窄 0.5）。
 * domain 给了就用它定纵轴（CandleChart 要把均线也包进来，#536），不给按蜡烛的最低到最高上下各留 6%。
 */
type CandleGeometry = {
  domain: [number, number];
  shapes: CandleShape[];
};
export declare function candleShapes(candles: readonly Candle[], width: number, height: number, gap?: number, fixedDomain?: [number, number]): CandleGeometry | null;
/** 最后一根相对前一根收盘的涨跌幅（百分数）；不够两根或前收为 0 返回 null。 */
export declare function lastChange(candles: readonly Candle[]): number | null;
/** 一行放几只：只认 2、3、4，别的取最近的合法值。 */
export declare function gridColumns(columns: number | undefined): 2 | 3 | 4;
/** 涨跌幅文字：+3.21% / -1.05% / 0.00%；取不到写「—」。 */
export declare function changeText(change: number | null | undefined): string;
type MiniKItem = {
  /** Stock code, unique within the grid. */
  code: string;
  /** Stock name. */
  name: string;
  /** Recent candles from oldest to newest; none writes a no-candles line. */
  candles: readonly Candle[];
  /** Highlight the candle whose time matches this screening date exactly. */
  hitTime?: string;
  /** Latest price; the last close when omitted. */
  price?: number | null;
  /** Change in percent; computed from the last two closes when omitted. */
  change?: number | null;
};
type MiniKCardGridProps = {
  /**
   * The picked stocks, in display order.
   * 选出来的票，按显示次序。
   */
  items: readonly MiniKItem[];
  /** Overlay 5, 10 and 20 period moving averages on each card. */
  movingAverages?: boolean;
  /** Show volume bars below prices when positive volume is available. */
  volume?: boolean;
  /**
   * Cards per row: 2, 3 or 4; 3 by default. The grid falls back to fewer columns when the container is too narrow.
   * 一行几只：2、3 或 4，默认 3；容器太窄时自动退成更少的列。
   */
  columns?: 2 | 3 | 4;
  /**
   * Called when a card is picked, with the click's modifier keys; without it the cards are plain.
   * 点卡片的回调，带点击时的 Shift / Ctrl / Cmd（DataGrid 卡片视图拿它选一段、加减）；不给卡片就是普通块。
   */
  onSelect?: (item: MiniKItem, modifiers: {
    shiftKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
  }) => void;
  /**
   * Codes of the selected cards (#435, shared with a DataGrid's table view).
   * 选中的卡（#435，跟 DataGrid 表格视图同一份选择）：卡片带 data-selected、aria-pressed。
   */
  selected?: ReadonlySet<string> | readonly string[];
  /**
   * Code of the opened card (its big chart is shown beside the grid); marked aria-current.
   * 打开的那张（旁边出大 K 线的）；aria-current。
   */
  activeCode?: string | null;
  /**
   * Price digits; 2 by default.
   * 价格小数位；默认 2。
   */
  digits?: number;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: MiniKCardLabels;
  /** Extra class names. */
  className?: string;
};
type MiniKlineProps = {
  /** Candles ordered from oldest to newest. */
  candles: readonly Candle[];
  /** Exact candle time to highlight as the screening date. */
  hitTime?: string;
  /** Overlay 5, 10 and 20 period moving averages. */
  movingAverages?: boolean;
  /** Show volume bars below prices. */
  volume?: boolean;
  /** Use a fixed height for inline table cells. */
  inline?: boolean;
  /** Chart and screening date labels, in Simplified Chinese by default. */
  labels?: MiniKCardLabels;
  /**
   * Standalone chart frame: custom viewBox size, highlight by position, a whole-sentence
   * accessible name, and a custom under-two-candles empty state. Omit to keep the original
   * 120×56 chart with the labels-pack name.
   * 独立小图的画框：自定宽高（viewBox，preserveAspectRatio 拉伸、线宽不变）、按位置标命中、
   * 整句读屏名、不足两根时的空态。四项都可选；不给 frame 与原来一模一样。
   */
  frame?: {
    /** viewBox 宽（像素）；外面用 CSS 定实际大小时按此比例拉伸。 */
    width?: number;
    /** viewBox 高（像素）。 */
    height?: number;
    /** 按位置标命中：candles 的下标（0 起），优先于 hitTime；越界不标。 */
    hitIndex?: number;
    /** 整句读屏名（调用方按界面语言写，含名前缀、根数与命中日）；给了盖过 labels 拼的名字。 */
    label?: string;
    /** 不足两根时的空态（节点）；给了且不足两根就画它（默认一根照画、空了画 labels.noCandles）。 */
    emptyText?: ReactNode;
  };
};
export declare function MiniKline(props: MiniKlineProps): import("react").JSX.Element;
export declare function MiniKCardGrid({ items, columns, movingAverages, volume, onSelect, digits, labels, selected, activeCode, className }: MiniKCardGridProps): import("react").JSX.Element;
type FormulaCondition = {
  /** Condition name. */
  name: string;
  /** Observed value, formatted text with units, or null when missing. */
  actual: number | string | null;
  /** Comparison operator as displayed. */
  operator: string;
  /** Target value or formatted text with units. */
  threshold: number | string | null;
  /** Caller-supplied result, distinguishing missing data from failure. */
  status: 'pass' | 'fail' | 'missing';
};
type FormulaItem = {
  /** Unique identifier across all groups. */
  id: string;
  /** Searchable display name. */
  name: string;
  /** Searchable group name. */
  group: string;
  /** Number of matching stocks, or null when unavailable. */
  count: number | null;
  /** Change in match count since the previous day. */
  delta: number | null;
  /** Historical counts from oldest to newest, with nulls for gaps. */
  trend: readonly (number | null)[];
  /** Description shown for the selected formula. */
  description?: string;
  /** Evaluated conditions in display order. */
  conditions: readonly FormulaCondition[];
};
type FormulaPanelProps = {
  /** Formulas grouped in order of first appearance. */
  items: readonly FormulaItem[];
  /** Selected formula ID, preserved when filtering the list. */
  value: string | null;
  /** Called with the newly selected formula ID. */
  onValueChange: (id: string) => void;
  /** Panel and condition labels, in Simplified Chinese by default. */
  labels?: FormulaPanelLabels;
  /**
   * Loading: a loading marker covers the body after 200ms (chart contract); the root gets aria-busy.
   * Keep passing the previous data while refreshing so the frame keeps its height.
   * 加载中：状态层盖住主体，200ms 后出加载标记（图表契约「三种状态」）；没有数据时主体高 160px，刷新时照传旧数据，外框不跳。
   */
  loading?: boolean;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
  /** Extra class names. */
  className?: string;
};
type FormulaConditionsProps = {
  /** Conditions to display, including actual and threshold values. */
  conditions: readonly FormulaCondition[];
  /** Condition labels, in Simplified Chinese by default. */
  labels?: FormulaPanelLabels;
};
export declare function FormulaConditions({ conditions, labels }: FormulaConditionsProps): import("react").JSX.Element;
export declare function FormulaPanel({ items, value, onValueChange, labels, loading, loadingText, error, className }: FormulaPanelProps): import("react").JSX.Element;
type MoveFeedProps = {
  /**
   * The moves, in any order; the feed sorts them newest first and flashes rows whose latest move was not there on the last render.
   * 异动条目（次序随意）；流里按时间从新到旧排，最近一次是新来的行底色闪一下。
   */
  items: readonly MoveItem[];
  /**
   * Own move types (key, label, tone) on top of the built-in ones; a type with the same key overrides the built-in one.
   * 自定义的异动类型（key、字、色调），盖掉随包的同名类型。
   */
  types?: readonly MoveTypeDef[];
  /**
   * Selected type keys (controlled); empty means all types.
   * 选中的类型（受控）；空是全部。
   */
  selectedTypes?: readonly string[];
  /**
   * Initial selected types when uncontrolled; none by default.
   * 不受控时的初始选中；默认一个都没选。
   */
  defaultSelectedTypes?: readonly string[];
  /**
   * Called with the new selected types.
   * 选中的类型变化时的回调。
   */
  onSelectedTypesChange?: (types: string[]) => void;
  /**
   * The symbol on screen (`BTC-USDT-SWAP`). Giving it adds the 「只看当前品种」 switch; rows are matched on `item.symbol` (then `code`, then `name`), ignoring case.
   * 当前看的品种；给了才有「只看当前品种」开关，按行的 symbol（再 code、再 name）比，不分大小写。
   */
  currentSymbol?: string | null;
  /**
   * Show only rows of `currentSymbol` (controlled). Without a `currentSymbol`, or without `labels.onlyCurrent`, the switch is absent and nothing is filtered.
   * 只看当前品种（受控）；没给 currentSymbol、或 labels.onlyCurrent 缺省，就没有开关、也不筛。
   */
  onlyCurrent?: boolean;
  /**
   * Initial state of the switch when uncontrolled; off by default.
   * 不受控时开关的初始状态；默认关。
   */
  defaultOnlyCurrent?: boolean;
  /**
   * Called with the new state of the switch.
   * 开关变化时的回调。
   */
  onOnlyCurrentChange?: (onlyCurrent: boolean) => void;
  /**
   * Called when a row is picked, with the row's latest move and the row (all merged ids, to mark them read); without it the rows are plain.
   * 点行的回调：行上最近一次的条目与整行（合并时 row.ids 是合进来的全部 id，标已读用）；不给行就是普通行。
   */
  onSelect?: (item: MoveItem, row: MoveRow) => void;
  /**
   * The id of the move currently linked elsewhere; the row holding it is highlighted (any of its merged ids matches).
   * 当前联动的那一条的 id；含它的那一行高亮（合并行里任何一条都算）。
   */
  selectedId?: string | null;
  /**
   * How the rows are drawn: `merge` merges moves of the same symbol and type into one row that shows the latest
   * one and ×N (off by default); `timeFormat` is how the time column is written — `clock` HH:MM:SS (default) or
   * `relative` just now / N min / N h ago from `item.at` (words from `labels.ago`), with the clock time on hover;
   * `now` is "now" (epoch ms) for relative time (omitted: the feed reads the clock every 15 s itself);
   * `framed` draws its own background and border (default true; false when it sits inside a panel).
   * 合并计次、时间写钟点还是相对时间、相对时间的「现在」、要不要自己画底色描边。
   */
  display?: {
    merge?: boolean;
    timeFormat?: 'clock' | 'relative';
    now?: number;
    framed?: boolean;
  };
  /**
   * The most rows drawn; 200 by default.
   * 最多画几行；默认 200。
   */
  limit?: number;
  /**
   * Height of the scrolling list in px (default 320), or 'fill' to take the height of the container (give it a definite height).
   * 列表高度（px，默认 320），超出滚动；'fill' 撑满定高的外框。
   */
  height?: number | 'fill';
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: MoveFeedLabels;
  /** Extra class names. */
  className?: string;
};
export declare function MoveFeed({ items, types, selectedTypes: selectedProp, defaultSelectedTypes, onSelectedTypesChange, currentSymbol, onlyCurrent: onlyCurrentProp, defaultOnlyCurrent, onOnlyCurrentChange, onSelect, selectedId, display, limit, height, labels, className }: MoveFeedProps): import("react").JSX.Element;
/** 上午收盘在轴上的位置（交易分钟）：11:30 与 13:00 是同一点。 */
export declare const SCRUB_LUNCH = 120;
/** 「09:45」→ 轴上第几个交易分钟（0 到 240）；午休里的时刻贴到 11:30，09:25–09:30 贴到 09:30；09:25 之前、15:00 之后或写不对返回 null。 */
export declare function scrubIndex(clock: string | null | undefined): number | null;
/**
 * 轴上第几个交易分钟 → 「HH:MM」。正好在午休那一点时，区间起点写 13:00（从下午开盘算起），终点写 11:30（算到上午收盘）。
 * 越界夹到 0 到 240。
 */
export declare function scrubClock(index: number, side?: 'low' | 'high'): string;
/** 「现在」在轴上的位置：给了就按它，早于 09:30（竞价、盘前）是 0（还没有能选的分钟），15:00 之后或写不对按全天；没给就是全天（240）。 */
export declare function scrubNow(now: string | null | undefined): number;
/** 整理区间：两端按先后排好，夹在 0 到 now 之间（还没到的时刻选不了）。 */
export declare function scrubRange(range: readonly [number, number], now: number): [number, number];
/** 时刻写的区间 → 轴上的区间；写不对的一端取轴的端点（起点取 0，终点取 now）。 */
export declare function scrubRangeOf(value: readonly [string, string], now: number): [number, number];
/** 整段平移 delta 个交易分钟，宽度不变，撞到 0 或 now 就停。 */
export declare function shiftRange(range: readonly [number, number], delta: number, now: number): [number, number];
/** 「近 N 分钟」：从 now 往回数 N 个交易分钟（午休不算），不早于 09:30。 */
export declare function presetRange(minutes: number, now: number): [number, number];
type ScrubPoint = {
  /** Clock time of the bucket start, such as "09:31". */
  time: string;
  /** The bar height (turnover, volume and the like); null leaves a gap. */
  value: number | null;
};
type ScrubBar = {
  /** 柱在轴上的起点与终点（0 到 1）。 */
  x0: number;
  x1: number;
  /** 柱高占最高那根的比例（0 到 1）。 */
  share: number;
  /** 柱的起点（交易分钟），判断在不在选区里用。 */
  index: number;
};
/**
 * 背景柱：每个点从它的时刻画到下一个点的时刻（最后一个画一个常规间隔），高度按最高那根归一。
 * 常规间隔是相邻两点间隔的中位数：停牌、断流整段没有点时，缺口前那根只画一个常规间隔，不一直拉到复牌（#499）。
 * 给了 until（「现在」）时，最后一根不画过它。时刻写不对或不在 09:30–15:00 的点丢掉，取不到的值不画，负数按绝对值。
 */
export declare function scrubBars(points: readonly ScrubPoint[], until?: number): ScrubBar[];
/** 轴下的刻度：每半小时一根，整点与 11:30/13:00 写字。位置是 0 到 1。 */
export declare const SCRUB_TICKS: readonly {
  at: number;
  major: boolean;
}[];
type RangeScrubberProps = {
  /**
   * The selected session span as clock times, such as ["09:30", "10:15"] (controlled).
   * 选中的时段（受控），写成时刻。
   */
  value?: readonly [string, string];
  /**
   * The initial span when uncontrolled; the whole elapsed session when omitted.
   * 不受控时的初始时段；不给就是开盘到现在。
   */
  defaultValue?: readonly [string, string];
  /**
   * Called with the new span as clock times; a start on the lunch point reads 13:00, an end reads 11:30.
   * 时段变了：起点正好在午休那一点写 13:00，终点写 11:30。
   */
  onValueChange?: (value: [string, string]) => void;
  /**
   * Clock time of the latest data, such as "10:42"; later minutes have not happened and cannot be selected. 15:00 when omitted.
   * 最新数据的时刻；之后的分钟还没发生，选不进去。不给按 15:00（全天）。
   */
  now?: string;
  /**
   * Background bars (turnover per minute and the like), each drawn to the next point's time; none when omitted.
   * 背景柱（每分钟成交额之类），每根画到下一个点的时刻；不给不画。
   */
  bars?: readonly ScrubPoint[];
  /**
   * Quick spans in trading minutes back from now, such as [5, 15, 30, 60]; no buttons when omitted.
   * 「近 N 分钟」快捷钮（交易分钟，从现在往回数）；不给没有。
   */
  presets?: readonly number[];
  /**
   * Keys of the ranking measures to switch between, such as ["change", "net", "strength"]; names come from labels.metrics. No switch when omitted.
   * 统计口径切换（键名，名字读 labels.metrics）；不给没有。
   */
  metrics?: readonly string[];
  /**
   * The selected measure (controlled).
   * 选中的口径（受控）。
   */
  metric?: string;
  /**
   * The initially selected measure when uncontrolled; the first of `metrics` when omitted.
   * 不受控时初始选中的口径；不给取第一个。
   */
  defaultMetric?: string;
  /** Called with the newly selected measure key. */
  onMetricChange?: (metric: string) => void;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: RangeScrubberLabels;
  /** Extra class names. */
  className?: string;
};
export declare function RangeScrubber({ value, defaultValue, onValueChange, now, bars, presets, metrics, metric, defaultMetric, onMetricChange, labels, className }: RangeScrubberProps): import("react").JSX.Element;
/** 竞价量比：今日竞价额 ÷ 昨日同期竞价额；任一方取不到、昨日不是正数返回 null。 */
export declare function auctionRatio(amount: number | null | undefined, previous: number | null | undefined): number | null;
/** 09:25 撮合之前（09:15–09:25 是虚拟匹配）结果还没出：时刻早于 09:25 返回 true；没给或写不对按已出结果。 */
export declare function auctionPending(time: string | null | undefined): boolean;
type AuctionBarShares = {
  /** 今日竞价额占满刻度的比例（0 到 1）；取不到是 null。 */
  amount: number | null;
  /** 昨日同期那根刻度的位置；取不到是 null。 */
  previous: number | null;
  /** 涨停委买额那条细线的长度；没有是 null。 */
  limitBid: number | null;
};
/**
 * 三段长度：满刻度是 max（一列共用一把，行与行可比）；不给 max 就取这一格里最大的那个（只看今日比昨日）。
 * 负数与取不到的不画；都取不到时三段都是 null。
 */
export declare function auctionBarShares(amount: number | null | undefined, previous: number | null | undefined, limitBid: number | null | undefined, max?: number): AuctionBarShares;
type AuctionBarCellProps = {
  /**
   * Today's opening-auction turnover in yuan; null when not available.
   * 今日竞价额（元）。
   */
  amount: number | null;
  /**
   * Yesterday's opening-auction turnover at the same time in yuan, the base of the ratio.
   * 昨日同期竞价额（元），量比的分母。
   */
  previous?: number | null;
  /**
   * Bids queued at the limit-up price in yuan; no line when omitted.
   * 涨停委买额（元）；不给不画。
   */
  limitBid?: number | null;
  /**
   * Full scale in yuan shared by the whole column so rows compare; the largest value in this cell when omitted.
   * 满刻度（元），一列共用一把；不给取这一格里最大的。
   */
  max?: number;
  /**
   * Clock time of the data, such as "09:22"; before 09:25 the cell reads as pending.
   * 数据的时刻；09:25 之前写「未出结果」。
   */
  time?: string;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: AuctionBarLabels;
  /** Extra class names. */
  className?: string;
};
export declare function AuctionBarCell({ amount, previous, limitBid, max, time, labels, className }: AuctionBarCellProps): import("react").JSX.Element;
type ThresholdGapProps = {
  /**
   * Name of the stock (a node, often name plus code).
   * 名字（常是名称加代码）。
   */
  label: ReactNode;
  /**
   * Cumulative price deviation over the rule's window in percentage points, signed; null when not available.
   * 累计偏离值（百分点，可正可负）；取不到是 null。
   */
  value: number | null;
  /**
   * The trigger threshold in percentage points (positive), compared with the absolute deviation.
   * 触发阈值（百分点，正数），跟偏离值的绝对值比。
   */
  threshold: number;
  /**
   * Warning line in percentage points; reaching it reads as near. None when omitted.
   * 预警线（百分点）；达到算「临近」。不给没有。
   */
  warnAt?: number;
  /**
   * The supervision period has ended (the caller knows the dates).
   * 监管期已结束（日期由调用方判断）。
   */
  ended?: boolean;
  /**
   * Which window the deviation covers, such as "3-day deviation"; written after the name.
   * 偏离值的口径（如「3 日累计偏离」），写在名字后面。
   */
  period?: ReactNode;
  /**
   * A short note at the end of the bottom line, such as the end of the supervision period.
   * 底行末尾的一句（如监管期到哪天）。
   */
  note?: ReactNode;
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: ThresholdGapLabels;
  /** Extra class names. */
  className?: string;
};
export declare function ThresholdGap({ label, value, threshold, warnAt, ended, period, note, labels, className }: ThresholdGapProps): import("react").JSX.Element;
/** One minute point: "09:31" style clock time and a value; null (or a missing minute) leaves a gap, never a line to zero. */
type IntradayPoint = {
  /** 时刻，「09:31」。 */
  time: string;
  /** 值；null 留空、线在这里断开，不当 0。 */
  value: number | null;
};
/** 缝的宽度，占整条轴宽度的比例（午休、竞价与开盘之间各一道）。待定：没有出处，取 1.2%（约 700px 宽的图上 8px，看得出是一道缝又不占宽）。 */
export declare const INTRADAY_SEAM = 0.012;
type IntradayAxisOptions = {
  /** 画不画集合竞价段（09:15–09:25）；默认不画，轴从 09:30 起。 */
  auction?: boolean;
};
/**
 * 时刻在轴上的位置，0 到 1。落在缝里的时刻（09:25–09:30 与午休）贴到前一段的末尾；早于轴头或晚于 15:00、写不对返回 null，不硬凑。
 * 不画竞价时 09:30 之前的时刻返回 null。
 */
export declare function intradayX(minutes: number | null, { auction }?: IntradayAxisOptions): number | null;
/** 时间刻度：整点（半点）与缝两侧；午休那道缝写成一个「11:30 / 13:00」。 */
type IntradayTick = {
  x: number;
  text: string;
};
/** 轴下面的刻度：不画竞价 09:30、10:30、11:30/13:00、14:00、15:00；画竞价在最前加 09:15。 */
export declare function intradayTicks({ auction }?: IntradayAxisOptions): IntradayTick[];
/** 一条序列整理后的点：位置、时刻与值（值取不到是 null）。 */
type IntradayPlotPoint = {
  x: number;
  minutes: number;
  value: number | null;
};
/** 整理一条序列：写不对的时刻、不在轴上的点丢掉，按时刻排序（同一时刻后到的在后），不是有限数的值当 null。 */
export declare function intradayPoints(points: readonly IntradayPoint[], options?: IntradayAxisOptions): IntradayPlotPoint[];
/**
 * 折线分段：值取不到、或与前一个点隔了超过 gapMinutes 个交易分钟（缺分钟）就断开，每段是连续的点。
 * 默认 gapMinutes 为 1：一分钟线缺一分钟就留空，不连过去；5 分钟线给 5。午休、09:25–09:30 不算缺分钟（算交易分钟，不是钟面分钟）。
 */
export declare function intradayRuns(points: readonly IntradayPlotPoint[], gapMinutes?: number): IntradayPlotPoint[][];
/** One series of the chart. */
type IntradaySeriesItem = {
  /** Stable key (also decides the color: series-1.. in the order given). */
  key: string;
  /** Name in the legend and the crosshair window. */
  name: string;
  /** Minute points of today. */
  points: readonly IntradayPoint[];
  /** The same period yesterday, drawn as a dashed line (lines only); omit for none. 昨日同时段，画成虚线（只有折线用）。 */
  previous?: readonly IntradayPoint[];
  /** Which value axis: left (default) or right. Give series of different units different sides. 画在哪条值轴：默认左；单位不同的放右。 */
  axis?: 'left' | 'right';
  /** line (default) or bar (volume, counts per minute; the axis then includes 0). */
  kind?: 'line' | 'bar';
  /** How a value of this series is written in the legend and the crosshair window; defaults to String(value). */
  format?: (value: number) => string;
};
/** Texts of IntradaySeries (the package ships no text; the defaults are English). */
type IntradaySeriesLabels = {
  /** Shown when there is nothing to draw. */
  empty: string;
  /** Name of the dashed line of a series ("Limit-ups · yesterday"). */
  previous: (name: string) => string;
  /** Written where a value is missing. */
  missing: string;
  /** Accessible name of the plot: the chart name plus the latest values. */
  plotAria: (label: string, latest: string) => string;
};
export declare const defaultIntradayLabels: IntradaySeriesLabels;
type IntradaySeriesProps = {
  /** Series to draw; they share the time axis. */
  series: readonly IntradaySeriesItem[];
  /** Accessible name of the whole chart (a full sentence). */
  label: string;
  /** Draw the call auction (09:15–09:25) before the open; default false, the axis starts at 09:30. */
  auction?: boolean;
  /**
   * Largest gap in trading minutes between two points that is still joined by a line: 1 (default) leaves a gap at any missing minute; give 5 for five-minute data.
   * 两点之间隔几个交易分钟还连线：默认 1，缺一分钟就留空；5 分钟线给 5。
   */
  gapMinutes?: number;
  /** Plot height in px; 200 by default. */
  height?: number;
  /** Tick text of the left value axis; defaults to the first left series' format. */
  formatLeft?: (value: number) => string;
  /** Tick text of the right value axis; defaults to the first right series' format. */
  formatRight?: (value: number) => string;
  /** Texts; English defaults. */
  labels?: Partial<IntradaySeriesLabels>;
  /** Extra class names. */
  className?: string;
};
export declare function IntradaySeries({ series, label, auction, gapMinutes, height, formatLeft, formatRight, labels: labelsProp, className }: IntradaySeriesProps): import("react").JSX.Element;
/** One minute of the day. 一分钟：时刻、收盘价、均价、量。 */
type IntradayMinute = {
  /** Clock time of the minute, "09:31" (seconds allowed: "09:31:05"); 09:15–09:25 are the call auction. 时刻，竞价段 09:15–09:25 有点才画。 */
  time: string;
  /** Last price of the minute; null (halt, missing) leaves a gap. 价；null 留空、线在这里断开。 */
  close: number | null;
  /** Average price so far (VWAP); null or omitted draws no average there. 均价；不给不画。 */
  avg?: number | null;
  /** Volume of the minute; null or omitted draws no bar. 量；不给不画柱。 */
  volume?: number | null;
};
/** Limit-up and limit-down prices of the day. 当天的涨停价与跌停价。 */
type IntradayLimits = {
  up: number;
  down: number;
};
type IntradayVariant = 'default' | 'compact';
/** How numbers are written; every function has a plain default. 数字怎么写；都有不带文字的默认。 */
type IntradayChartFormat = {
  /** Price text; defaults to formatPrice (up to 10 decimals). */
  price?: (value: number) => string;
  /** Change against the previous close, given as a percentage (1.5 is 1.5%); defaults to formatPercentChange. */
  percent?: (value: number) => string;
  /** Volume text; defaults to formatVolume (K / M / B). */
  volume?: (value: number) => string;
  /** Time text in the readout, given the minute's time string; defaults to the string itself. */
  time?: (time: string) => string;
};
/** Texts of IntradayChart; the package ships none. 文字都由调用方传，包里不带。 */
type IntradayChartLabels = {
  /** Accessible name of the chart, a full sentence. 读屏名（整句）。 */
  chart: string;
  /** Readout row name of the price. */
  price: string;
  /** Readout row name of the average price. */
  average: string;
  /** Readout row name of the volume. */
  volume: string;
  /** Written when there is nothing to draw; omit to leave the plot blank. */
  empty?: string;
  /** Native SVG tooltip text (<title>); omit to render none. 悬停提示（SVG title）。 */
  tooltip?: string;
};
type IntradayChartProps = {
  /** Minutes of the day in any order; times not on the A-share session axis are dropped. */
  minutes: readonly IntradayMinute[];
  /** Previous close: the baseline and the centre of the symmetric price axis; pass null when unavailable. 昨收；传 null 时只画价格线、不画基准线。 */
  base: number | null;
  /** Limit-up / limit-down prices (symmetric axis reaching them with limit lines), 'auto' to fit the axis to data and base, or omit/null for a symmetric axis around base. 涨跌停价（对称轴并画涨跌停线）；传 'auto' 时按数据与昨收自适应纵轴；不传或 null 时以昨收对称。 */
  limits?: IntradayLimits | 'auto' | null;
  /** default: readout, volume, edge prices and time ticks; compact: a 24–32px in-row chart without them. */
  variant?: IntradayVariant;
  /** Total height in px, time ticks included; 240 by default, 28 for compact. */
  height?: number;
  /** Number formats. */
  format?: IntradayChartFormat;
  /** Texts. */
  labels: IntradayChartLabels;
  /** Extra class names. */
  className?: string;
};
export declare function IntradayChart({ minutes, base, limits, variant, height, format, labels, className }: IntradayChartProps): import("react").JSX.Element;
/** One daily candle. 一根日 K。 */
type CandleBar = {
  /** Date or time of the candle, written by format.date in the readout. */
  time: string | number;
  /** Opening price. */
  open: number;
  /** Highest price. */
  high: number;
  /** Lowest price. */
  low: number;
  /** Closing price. */
  close: number;
  /** Volume; null or omitted draws no bar. */
  volume?: number | null;
};
type CandleVariant = 'default' | 'compact';
/** How numbers are written; every function has a plain default. */
type CandleChartFormat = {
  /** Price text; defaults to formatPrice (up to 10 decimals). */
  price?: (value: number) => string;
  /** Change against the previous close, given as a percentage; defaults to formatPercentChange. */
  percent?: (value: number) => string;
  /** Volume text; defaults to formatVolume (K / M / B). */
  volume?: (value: number) => string;
  /** Date text of a candle's time; defaults to String(time). */
  date?: (time: string | number) => string;
};
/** Texts of CandleChart; the package ships none. */
type CandleChartLabels = {
  /** Accessible name of the chart, a full sentence. */
  chart: string;
  /** Readout row name of the opening price. */
  open: string;
  /** Readout row name of the highest price. */
  high: string;
  /** Readout row name of the lowest price. */
  low: string;
  /** Readout row name of the closing price and its change. */
  close: string;
  /** Readout row name of the volume. */
  volume: string;
  /** Name of an n-period moving average in the legend ("MA5"). */
  average: (period: number) => string;
  /** Written when there is nothing to draw; omit to leave the plot blank. */
  empty?: string;
};
type CandleChartProps = {
  /** Candles from oldest to newest; ones with a missing or non-finite price are dropped. */
  candles: readonly CandleBar[];
  /** Moving-average periods; [5, 10, 20] by default, [] for none. */
  averages?: readonly number[];
  /** Draw at most this many of the newest candles; by default as many as fit (at least 3px each). */
  count?: number;
  /** default: averages, volume, high / low marks and the readout; compact: candles only, for a table row. */
  variant?: CandleVariant;
  /** Total height in px, legend included; 240 by default, 28 for compact. */
  height?: number;
  /** Number formats. */
  format?: CandleChartFormat;
  /** Texts. */
  labels: CandleChartLabels;
  /** Extra class names. */
  className?: string;
};
export declare function CandleChart({ candles, averages, count, variant, height, format, labels, className }: CandleChartProps): import("react").JSX.Element;
type BaseColumn<Row> = Omit<GridColumn<Row>, 'type' | 'value' | 'format' | 'cell'>;
/** Auction points array or object with optional previous close price. */
type AuctionStepInput = readonly AuctionPoint[] | {
  points: readonly AuctionPoint[];
  prevClose?: number | null;
} | null | undefined;
type StreakColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the board count or streak details for a row. */
  value: (row: Row) => number | StreakValue | null | undefined;
  /** Display form: board count or promotion notation. */
  form?: 'boards' | 'promotion';
  /** Text pack; defaults to Simplified Chinese. */
  labels?: StreakLabels;
};
type LimitStatusColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the limit-up or limit-down status for a row. */
  value: (row: Row) => LimitStatusValue | null | undefined;
  /** Text pack; defaults to Simplified Chinese. */
  labels?: LimitStatusLabels;
};
type BoardColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the board kind, 6-digit stock code, or code/name pair for a row. */
  value: (row: Row) => BoardInput;
  /** Writes the price-limit width, board name, or both. */
  display?: 'cm' | 'name' | 'both';
  /** Text pack; defaults to Simplified Chinese. */
  labels?: BoardMarkLabels;
};
type AuctionStepColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the call-auction points or points with previous close for a row. */
  value: (row: Row) => AuctionStepInput;
  /** Decimal digits for the copied/exported latest price; defaults to 2. */
  digits?: number;
};
/** Builds a DataGrid column rendered with StreakBadge and sorted by streak count. */
export declare function streakColumn<Row>({ value, form, labels, ...rest }: StreakColumnOptions<Row>): GridColumn<Row>;
/** Builds a DataGrid column rendered with LimitStatus and sorted by status order. */
export declare function limitStatusColumn<Row>({ value, labels, ...rest }: LimitStatusColumnOptions<Row>): GridColumn<Row>;
/** Builds a DataGrid column rendered with BoardMark and sorted by price-limit width. */
export declare function boardColumn<Row>({ value, display, labels, ...rest }: BoardColumnOptions<Row>): GridColumn<Row>;
/** Builds a DataGrid column rendered with AuctionStepSpark and sorted by auction change or latest price. */
export declare function auctionStepColumn<Row>({ value, digits, ...rest }: AuctionStepColumnOptions<Row>): GridColumn<Row>;
export { type AuctionBarCellProps, type AuctionBarLabels, type AuctionBarShares, type AuctionPoint, type AuctionStepColumnOptions, type AuctionStepInput, type AuctionStepLabels, type AuctionStepPoint, type AuctionStepProps, type AuctionStepSparkProps, type AuctionSummary, type AuctionTier, type AuctionTierFilterProps, type AuctionTierLabels, type BoardColumnOptions, type BoardInput, type BoardKind, type BoardMarkLabels, type BoardMarkProps, type BreadthCounts, type BreadthDialLabels, type BreadthDialProps, type BreadthKey, type BreadthSegment, type BreadthShape, type Candle, type CandleBar, type CandleChartFormat, type CandleChartLabels, type CandleChartProps, type CandleShape, type CandleVariant, type CnAmountSize, type CnAmountUnits, type CnLabels, type CnPhase, type CnSessionKey, type CnValue, type FlowLine, type FlowPoint, type FlowRaceLabels, type FlowRaceProps, type FlowSeries, type ForecastMethod, type FormulaCondition, type FormulaConditionsProps, type FormulaItem, type FormulaPanelLabels, type FormulaPanelProps, type IntradayChartFormat, type IntradayChartLabels, type IntradayChartProps, type IntradayLimits, type IntradayMinute, type IntradayPlotPoint, type IntradayPoint, type IntradaySeriesItem, type IntradaySeriesLabels, type IntradaySeriesProps, type IntradayVariant, type LevelShares, type LimitStatusColumnOptions, type LimitStatusKey, type LimitStatusLabels, type LimitStatusProps, type LimitStatusValue, type LimitUpEvent, type LimitUpEventKind, type LimitUpSealChartLabels, type LimitUpSealChartProps, type LimitUpSealRow, type LimitUpTimelineProps, type LimitUpWaterfallLabels, type LimitUpWaterfallProps, type MarketPulseCounts, type MarketPulseProps, type MarketPulseReadings, type MiniKCardGridProps, type MiniKCardLabels, type MiniKItem, type MiniKlineProps, type MoveAge, type MoveFeedLabels, type MoveFeedProps, type MoveItem, type MoveRow, type MoveTone, type MoveTypeDef, type PulseLabels, type RangeScrubberLabels, type RangeScrubberProps, type ScrubBar, type ScrubPoint, type Seat, type SeatSide, type SeatTableLabels, type SeatTableProps, type SeatTag, type SeatTagKind, type SeatTagTable, type SentimentGaugeProps, type SentimentLabels, type SentimentLevel, type SentimentPastDay, type SentimentReadout, type SentimentStats, type SessionLabels, type SnakeRow, type StreakBadgeProps, type StreakColumnOptions, type StreakLabels, type StreakValue, type ThemeCardData, type ThemeCardLabels, type ThemeCardProps, type ThemeCardsProps, type ThemeCatalyst, type ThemeMember, type ThresholdGapLabels, type ThresholdGapProps, type ThresholdGapState, type TimelineItem, type TimelineLabels, type TimelineOrder, type TimelineStation, type TradingCalendar, type TradingDatePickerLabels, type TradingDatePickerProps, type TradingRange, type TurnoverForecastInput, type TurnoverForecastLabels, type TurnoverForecastPoint, type TurnoverForecastProps, type TurnoverForecastResult, type VolumeBar, type Waterfall, type WaterfallBucket, formatCnAmount };
