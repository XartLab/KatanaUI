// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ChangeText, CompanyProfile, CompanyProfileFact, CompanyProfileLabels, CompanyProfileProps, CrossRateQuote, CrossRates, CrossRatesLabels, CrossRatesProps, KeyStatItem, KeyStats, KeyStatsProps, LegacyPeerItem, MetricCard, MetricCardGrid, MetricCardGridProps, MetricCardProps, MetricChange, MetricRange, MetricStage, MetricTrendTone, PeerCards, PeerCardsLabels, PeerCardsProps, PeerItem, PerformanceItem, PerformanceStrip, PerformanceStripProps, PivotRow, PivotTable, PnlText, RatingGroup, RatingRow, RatingVerdict, SymbolInfo, SymbolInfoProps, SymbolInfoRange, SymbolInfoStatus, SymbolOverview, SymbolOverviewItem, SymbolOverviewLabels, SymbolOverviewProps, SymbolOverviewRange, TechnicalRating, TechnicalRatingLabels, TechnicalRatingProps, TechnicalRatingTimeframe, UpFlatDownBar, UpFlatDownBarLabels, UpFlatDownBarProps, UpFlatDownCounts, defaultUpFlatDownBarLabels, formatPerformance, metricStageIndex, metricTrendTone, upFlatDownShares } from "./_shared/up-flat-down-bar.js";
import { CSSProperties, ComponentProps, ReactNode } from "react";
import { Tone } from "./_shared/tone.js";
import { RatingLevel, RatingText, RatingTextProps, RowAction } from "./_shared/rating-text.js";
import { ChartErrorInfo, ChartStatusProps, Domain, GapMode } from "./_shared/series-geometry.js";
import { AUTO_SIZE, CompactFormat, CompactNumber, PriceFallback, PriceFormat, QuantityUnits, SizeFormat, compactNumber, compactParts, decimalsOfTick, formatCompact, formatCompactNumber, formatCount, formatPercentChange, formatPrice, formatQuantity, formatVolume, stepDecimal, toneOf } from "./_shared/index.js";
import { BrushChart, BrushChartProps, BrushLabels, BrushStrip, BrushStripProps, BrushWindow, ChartLegendLabels, ChartLegendPosition, ChartThresholdSpec, ConsensusBlock, ConsensusBlockProps, ConsensusParty, ConsensusState, ConsensusVerdict, EquityCurve, EquityCurveInputPoint, EquityCurveLabels, EquityCurvePoint, EquityCurveProps, FlowCellState, FlowDivergenceGauge, FlowDomGauge, FlowGaugeData, FlowGauges, FlowGaugesProps, FlowSignedGauge, Meter, MeterDisplay, MeterProps, MeterTone, RegimeBand, RegimeBandProps, RegimeStrip, RegimeStripProps, TooltipMode, countConsensus } from "./_shared/consensus-block.js";
import { ChartActionsLabels, ChartValueText, ChartViewProps, SeriesTableViewProps } from "./_shared/chart-table.js";
import { SparkTile, SparkTileProps, SparkTileState } from "./_shared/spark-tile.js";
import { DistributionBars, DistributionBarsProps, DistributionBin, DistributionTone, DistributionTotals, distributionBarHeight, distributionTotals } from "./_shared/distribution-bars.js";
import { Severity } from "./_shared/severity.js";
import { RegimeColor, RegimeSegment, RegimeState } from "./_shared/regime-strip-model.js";
import { LegacyWatchlistRow, Watchlist, WatchlistLabels, WatchlistProps, WatchlistRow, WatchlistSort, WatchlistSortKey, changedTail, nextSort, sortRows } from "./_shared/watchlist.js";
/** Texts of DecimalField (the package ships no text). */
type DecimalFieldLabels = {
  /** Accessible name and hover tip of the − button. −钮的读屏名与悬停提示。 */
  decrease: string;
  /** Accessible name and hover tip of the + button. +钮的读屏名与悬停提示。 */
  increase: string;
};
type DecimalFieldProps = {
  /** The value as a decimal string (never goes through a JS number). */
  value: string;
  /** Called with the new string on typing, arrow keys and the buttons. */
  onValueChange?: (value: string) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onValue?: (value: string) => void;
  /** 一格有多大（最小变动价位或最小下单量）；'0' 按 1 走。 */
  step: string;
  /** 空框时走格子从哪起（例：最新价）；没有就空框不动。 */
  base?: string | null;
  /** 读屏名（必填：包里没有文字）。 */
  label: string;
  /** 框里右侧的单位后缀，只读不可点。 */
  unit?: string;
  placeholder?: string;
  disabled?: boolean;
  /** 只读：能选能复制，方向键与按钮都不改值。 */
  readOnly?: boolean;
  /** error 设 aria-invalid 并换危险色边；warning 只换琥珀色边，不设 aria-invalid。 */
  status?: 'error' | 'warning';
  /** Given: − / + buttons appear; the texts are their accessible names and hover tips. 给了才显示 − / + 按钮。 */
  labels?: DecimalFieldLabels;
  /** Old name of labels, kept for one release. @deprecated Use labels. */
  buttons?: DecimalFieldLabels;
  className?: string;
} & Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'size' | 'step' | 'children' | 'className' | 'aria-label' | 'aria-invalid' | 'disabled' | 'readOnly' | 'placeholder'>;
/** Decimal-string field for prices and quantities: arrow keys and optional − / + buttons step by the instrument's tick or lot. */
export declare function DecimalField({ value, onValueChange, onValue: legacyOnValue, step, base, label, unit, placeholder, disabled, readOnly, status, labels, buttons: legacyButtons, className, onKeyDown, style, ...rest }: DecimalFieldProps): import("react").JSX.Element;
type EconomicImportance = 1 | 2 | 3;
/** 经济事件的类别（TradingView「All categories」下拉的 12 项，主会话 2026-11-15 实测）。 */
type EconomicCategory = 'bonds' | 'business' | 'consumer' | 'gdp' | 'government' | 'health' | 'housing' | 'labor' | 'money' | 'prices' | 'trade' | 'taxes';
type CalendarCategory = 'economic' | 'earnings' | 'dividends' | 'ipo';
type EarningsSession = 'before' | 'during' | 'after';
type EconomicEvent = {
  id: string;
  /** 发生时刻（毫秒时间戳）。 */
  at: number;
  /** 国家 / 地区代码（US、CN）。 */
  region: string;
  /** 国家 / 地区名：国家多选里写它。 */
  regionName: string;
  /** 旗帜图片地址；不给就画字母圆标。 */
  flag?: string;
  name: string;
  importance: EconomicImportance;
  /** 实际 / 预期 / 前值：调用方格式化好的文字（带单位后缀）；没有就不给（画「—」）。实际值只加粗，不上涨跌色（TradingView 经济页如此）。 */
  actual?: string;
  forecast?: string;
  previous?: string;
  category?: EconomicCategory;
  /** 国家选择框里的地区分组（NORTH AMERICA、EUROPE…），由调用方写好。 */
  regionGroup?: string;
  /** 详情：事件说明、数据来源（调用方写好的文字）。 */
  description?: string;
  source?: string;
  /** 历史值（从旧到新，数字）：详情里画成小图；少于两个不画。 */
  history?: readonly number[];
  /** 下次发布时刻（毫秒）。 */
  nextAt?: number;
};
type Located = {
  id: string;
  at: number;
  region: string;
  regionName: string;
  flag?: string;
  /** 国家选择框里的地区分组（NORTH AMERICA、EUROPE…），由调用方写好；不给归到末尾一组。 */
  regionGroup?: string;
};
/** 财报：at 是披露时刻（只知道盘前 / 盘后时给当天开盘前或收盘后的约数，由调用方定）；数字都是原值，件按 formatVolume 写。 */
type EarningsEvent = Located & {
  code: string;
  name: string;
  logo?: string;
  session?: EarningsSession;
  epsActual?: number;
  epsForecast?: number;
  revenueActual?: number;
  revenueForecast?: number;
  marketCap?: number;
  /** 币种小字（USD），写在营收与市值后面。 */
  currency?: string;
  /** 意外百分比：不给就按 (实际 − 预期) / |预期| × 100 算。 */
  epsSurprise?: number;
  revenueSurprise?: number;
};
/** 分红：at 是除权除息日（取当天，件按日显示、不写钟点）；payAt 是派息日。amount 与 yield（百分数）是原值。 */
type DividendEvent = Located & {
  code: string;
  name: string;
  logo?: string;
  amount: number;
  /** 币种符号或代码，写在每股金额前，例「$」。 */
  currency?: string;
  yield?: number;
  payAt?: number;
};
/** 新股：at 是上市或定价日（取当天）；状态文字由调用方写（「已定价」「待定」）。 */
type IpoEvent = Located & {
  code?: string;
  name: string;
  logo?: string;
  exchange?: string;
  priceLow?: number;
  priceHigh?: number;
  shares?: number;
  dealSize?: number;
  status?: string;
};
type CalendarItem = EconomicEvent | EarningsEvent | DividendEvent | IpoEvent;
type EventCalendarLabels = {
  list: string;
  empty: string;
  nav: {
    today: string;
    prevWeek: string;
    nextWeek: string;
    /** 选日期的原生日期框读屏名。 */
    pickDate: string;
    /** 周条的读屏名。 */
    week: string;
  };
  categoryGroup: string;
  category: Record<CalendarCategory, string>;
  /** 重要性单开关（按下 = 只看高重要）的读屏名与提示。 */
  highOnly: string;
  /** 经济类别下拉：触发器读屏名、「全部类别」、各类的名字。 */
  economicCategory: {
    label: string;
    all: string;
    items: Record<EconomicCategory, string>;
  };
  countries: {
    /** 触发按钮上没选时的字。 */
    all: string;
    /** 选了几个时的字，例「2 个国家」。 */
    count: (n: number) => string;
    title: string;
    search: string;
    entireWorld: string;
    top: string;
    /** 找不到时。 */
    empty: string;
    /** 没写地区分组的国家归到这一组。 */
    otherGroup: string;
    cancel: string;
    apply: string;
  };
  /** 「今天」小标。 */
  today: string;
  /** 「现在」线上的字。 */
  now: string;
  /** 重要程度格条的读屏名，例「重要程度 2」。 */
  importance: (level: EconomicImportance) => string;
  columns: {
    actual: string;
    forecast: string;
    previous: string;
  };
  earningsColumns: {
    epsEstimate: string;
    epsActual: string;
    epsSurprise: string;
    revenueEstimate: string;
    revenueActual: string;
    revenueSurprise: string;
    marketCap: string;
  };
  dividendColumns: {
    amount: string;
    yield: string;
    payDate: string;
  };
  ipoColumns: {
    exchange: string;
    priceRange: string;
    shares: string;
    dealSize: string;
    status: string;
  };
  /** 财报的披露时段。 */
  session: Record<EarningsSession, string>;
  /** 倒计时文字，例「45 分后」；参数是剩余分钟。 */
  countdown: (minutes: number) => string;
  /** 一天的标题（「11月17日 周二」），由调用方按语言格式化。 */
  dayTitle: (day: string) => string;
  count: (n: number) => string;
  /** 行详情：小标题与历史值读屏名。 */
  detail: {
    description: string;
    source: string;
    history: string;
    historyLabel: (n: number) => string;
    nextRelease: string;
  };
  rowActions: string;
  rowMenu: string;
};
type EarningsLink = {
  key: string;
  label: string;
  href?: string;
  onSelect?: () => void;
};
type EventCalendarProps = {
  /** 经济事件。 */
  events: readonly EconomicEvent[];
  /** 给了哪一类，就多出哪一个药丸；只给 events 时不画药丸。 */
  earnings?: readonly EarningsEvent[];
  dividends?: readonly DividendEvent[];
  ipos?: readonly IpoEvent[];
  labels: EventCalendarLabels;
  /** 现在（毫秒时间戳）：今天与倒计时、「现在」线从它算；要走动，调用方定时更新它。 */
  now: number;
  /** 显示时区（IANA）。 */
  timeZone: string;
  /** 给时间与日期格式的语言（zh-CN）。 */
  locale: string;
  /** 起始选中的那天（YYYY-MM-DD），默认今天。 */
  defaultDay?: string;
  defaultCategory?: CalendarCategory;
  /** 国家框里「前 20 大经济体」预设：给国家代码列表；不给就没有这个预设。 */
  topRegions?: readonly string[];
  /** 悬停（或键盘聚焦）一行时在行尾浮出的图标按钮（RowActions），项与动作由调用方给；第二个参数是这行所在的类别。 */
  rowActions?: (event: CalendarItem, category: CalendarCategory) => readonly RowAction[];
  /** 财报行下的一行小按钮（财报材料、电话会）：返回空数组就没有这一行。 */
  earningsLinks?: (event: EarningsEvent) => readonly EarningsLink[];
  className?: string;
};
export declare function EventCalendar({ events, earnings, dividends, ipos, labels, now, timeZone, locale, defaultDay, defaultCategory, topRegions, rowActions, earningsLinks, className }: EventCalendarProps): import("react").JSX.Element;
type LadderBreadth = {
  /** 首板（1 板）封住的只数。 */
  firstBoard: number;
  /** 2 板及以上封住的只数。 */
  twoPlus: number;
  /** 有封住的票的最高板；一只都没有是 null。 */
  height: number | null;
  /** 梯队完整度 0 到 1；高度小于 3 是 null。 */
  completeness: number | null;
};
export declare function ladderBreadth(levels: readonly LadderLevel[]): LadderBreadth;
type LadderDownSummary = {
  down: number;
  highest: number | null;
  opened: number;
  priedOpen: number;
  stopped: number;
};
/** 跌停池只计仍在跌停的票。撬开过按只数计，翘板、止跌由调用方另标。 */
export declare function ladderDownSummary(levels: readonly LadderLevel[]): LadderDownSummary;
type LadderDirection = 'up' | 'down';
type BoardStatus = 'sealed' | 'broken' | 'down' | 'none';
type LadderStatus = BoardStatus | 'priedOpen' | 'stopped';
/** 不含今天，各项独立取有效样本。晋级率为百分数，完整度直接传 ladderBreadth 的比例。 */
type LadderHistory = {
  highest?: readonly number[];
  twoPlus?: readonly number[];
  promoteRate?: readonly number[];
  firstBoard?: readonly (number | null)[];
  completeness?: readonly (number | null)[];
};
type LadderItem = {
  code: string;
  name: string;
  /** 涨跌幅，已经是百分数（10 就是 +10%）；没有就传 NaN，画横线。 */
  change: number;
  /** 首次封板的时刻，调用方写好（「09:31」）；没封过不给。 */
  firstSeal?: string;
  /** 封单额（元）。 */
  sealAmount?: number;
  /** 开板次数。 */
  opens?: number;
  industry?: string;
  /** 品种徽标的图片地址；不给就画字母圆标。 */
  logo?: string;
  /** 名称后面的短注（「4 天 3 板」「竞价」），次要色；调用方写好。 */
  note?: string;
  status: LadderStatus;
};
type LadderLevel = {
  /** 涨停方向为板位，跌停方向为调用方给的连续跌停天数。 */
  board: number;
  /** 晋级 [已晋级只数, 候选只数]：昨天低一档的票里今天封到这一档的。不给就不画晋级率。 */
  promoted?: [number, number];
  items: readonly LadderItem[];
};
type LimitLadderLabels = {
  /** 层号旁的单位（「板」）。 */
  board: string;
  /** 层头的晋级率文字，例「晋级 1/3」。 */
  promoted: (done: number, total: number) => string;
  /** 层头的只数文字，例「3 只」。 */
  count: (n: number) => string;
  status: Record<BoardStatus, string> & Partial<Record<'priedOpen' | 'stopped', string>>;
  columns: {
    name: string;
    change: string;
    firstSeal: string;
    sealAmount: string;
    opens: string;
    industry: string;
  };
  /** 封单额后的单位小字（「CNY」）；locale 是中文（万 / 亿）时不写，中文缩写自带量级。省略不写单位。 */
  sealUnit?: string;
  /**
   * 顶部汇总读数的名字：涨停只数、最高板、整体晋级率；#433 加的三项给了名字才画：首板宽度（firstBoard）、2 板以上（twoPlus）、梯队完整度（completeness）。
   */
  summary: {
    sealed: string;
    highest: string;
    promoteRate: string;
    firstBoard?: string;
    twoPlus?: string;
    completeness?: string;
  };
  /** 历史分位标记的字，例 p => `P${p}`（#433）；省略用「P87」这种写法。 */
  percentile?: (p: number) => string;
  /** 分位标记的悬停说明，例 (p, n) => `近 ${n} 日分位 P${p}`；省略写「P87 / 60」。 */
  percentileTitle?: (p: number, samples: number) => string;
  /** 整张天梯的读屏名。 */
  list: string;
  empty: string;
  /** 行快捷操作按钮条与右键菜单的读屏名；省略时用英文。 */
  rowActions?: string;
  rowMenu?: string;
};
type DownLadderLabels = Omit<LimitLadderLabels, 'summary' | 'promoted' | 'status'> & {
  status: Record<LadderStatus, string>;
  summary: Record<keyof LadderDownSummary, string>;
  /** 首跌的层头文字。不给就按数字与 board 单位显示。 */
  firstDown?: string;
};
type LimitLadderProps = ({
  direction?: 'up';
  labels: LimitLadderLabels;
} | {
  direction: 'down';
  labels: DownLadderLabels;
}) & {
  levels: readonly LadderLevel[];
  /** 选中的个股代码。 */
  selected?: string | null;
  onSelect?: (item: LadderItem) => void;
  /** 封单额缩写用哪种语言（zh-CN 是 万 / 亿，en-US 是 K / M / B）；省略是 en-US。 */
  locale?: string;
  /** 行快捷操作（#23，一般传 symbolMenu(...)）：悬停或键盘落到这一行时右端浮出前几颗带图标的按钮，右键（菜单键、Shift+F10）出整份菜单；不传就没有。 */
  rowActions?: (item: LadderItem) => readonly RowAction[];
  /**
   * Loading: the list area shows a small loading marker after 200ms instead of rows (chart contract); the root gets aria-busy.
   * 加载中：列表的位置换成 160px 高的框，200ms 后出加载标记（图表契约「三种状态」）。
   */
  loading?: boolean;
  /**
   * 涨停五项各满 20 个往日有效值才显示分位，含并列（≤ 今天）。完整度用 0–1，晋级率用 0–100。
   */
  history?: LadderHistory;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
  className?: string;
};
export declare function LimitLadder({ direction, levels, labels, selected, onSelect, rowActions, locale, className, loading, loadingText, error, history }: LimitLadderProps): import("react").JSX.Element;
type TwoWayRankItem = {
  id: string;
  name: string;
  /** Size of the bar; the sign is ignored because the side already says the direction. 条的长短；方向由在哪一边说，正负号不看。 */
  value: number;
  /** Short second reading, such as the price change, with its own tone. 第二个短读数（如涨跌幅），窄时先收起。 */
  note?: {
    text: string;
    tone?: 'up' | 'down';
  };
  /** A remainder row ("12 others"): shown, not clickable, and left out of the scale. 合并行（「其他 12 个」）：照写，不能点，也不进刻度。 */
  rest?: boolean;
};
type TwoWayRankSide = {
  title: string;
  tone: 'up' | 'down';
  items: readonly TwoWayRankItem[];
  empty: string;
};
type TwoWayRankProps = {
  /** Accessible name of the whole figure. 整块的读屏名。 */
  label: string;
  /** The left side: title, tone and items in display order. 左边：标题、色调、按显示次序排好的行。 */
  left: TwoWayRankSide;
  /** The right side. 右边。 */
  right: TwoWayRankSide;
  /** Turns a value into its text. 数字的写法。 */
  formatValue: (value: number) => string;
  /** The selected row id. 选中的那一行。 */
  selected?: string | null;
  /** Called with the row and its side; rows are plain text without it. 点一行；不给就是普通文字。 */
  onSelect?: (item: TwoWayRankItem, side: 'left' | 'right') => void;
  /** Extra class name on the root. */
  className?: string;
};
/** 两边共用的满格：不算合并行，免得一条「其他」把别的都压短。都是合并行时才用它们自己。 */
export declare function twoWayMax(sides: readonly (readonly TwoWayRankItem[])[]): number;
/** 条占这一边的几成（0–1）；有数但很小的留一丝看得见。 */
export declare function twoWayShare(value: number, max: number): number;
export declare function TwoWayRank({ label, left, right, formatValue, selected, onSelect, className }: TwoWayRankProps): import("react").JSX.Element;
/**
 * Data types and pure helpers of ThemeHeatMatrix.
 * 题材热度矩阵（#11）的数据形状与纯函数：分档与日历热力图的换手视图同一条（五档，档位 = ⌊只数 / 最大只数 × 5⌋，封顶 4），键盘走格。
 */
/** One cell: the caller's count for this theme on this day, and its rank that day. 一格：当天这个题材的涨停只数与名次。 */
type ThemeHeatCell = {
  /** Limit-up count (or whatever heat count the caller uses). 涨停只数（或调用方定的热度计数）。 */
  count: number;
  /** Rank among themes that day, 1 is hottest. 当天名次，1 最热。 */
  rank?: number;
};
/** One theme row; cells follow the dates order, null where the theme had no data. 一行题材，格子跟 dates 次序对应，没有数据给 null。 */
type ThemeHeatRow = {
  id: string;
  name: string;
  cells: readonly (ThemeHeatCell | null)[];
};
/** Position of a cell: row index and day index. 格子的位置。 */
type ThemeHeatPos = {
  row: number;
  col: number;
};
/** Texts of ThemeHeatMatrix (the package ships no text). */
type ThemeHeatMatrixLabels = {
  /** Accessible name of the grid. 整张表的读屏名。 */
  grid: string;
  /** Header of the theme column (「题材」). 题材列的列头。 */
  theme: string;
  /** Rank text in a cell corner (「#3」). 格子右上角的名次写法。 */
  rank: (rank: number) => string;
  /** Accessible text of one cell (「机器人 11-18：涨停 6 只，第 1」). 一格的读屏句子。 */
  cell: (row: ThemeHeatRow, date: string, count: number | null, rank: number | null) => string;
  /** Legend ends (「少」「多」). 图例两端的字。 */
  legend: {
    low: string;
    high: string;
  };
  /** Text when there are no rows. 没有题材时的字。 */
  empty: string;
};
type ThemeHeatMatrixProps = Omit<ChartStatusProps, 'emptyText'> & {
  /** Column headers, oldest first, already formatted (「11-12」). 列头日期，从旧到新，调用方写好。 */
  dates: readonly string[];
  /** Theme rows in the caller's order. 题材行，按调用方的次序。 */
  rows: readonly ThemeHeatRow[];
  /** Texts. */
  labels: ThemeHeatMatrixLabels;
  /** Selected cell (controlled); null for none. 选中的格子（受控）。 */
  selected?: ThemeHeatPos | null;
  /** Pick a cell with click, Enter or Space: gets the row and the day index (link the board list to it). 点格子或按 Enter / Space。 */
  onSelect?: (row: ThemeHeatRow, col: number) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ThemeHeatMatrix({ dates, rows, labels, selected, onSelect, loading, loadingText, error, emptyDescription, className }: ThemeHeatMatrixProps): import("react").JSX.Element;
/**
 * Pure model of MatrixHeat: shading level of a value, sorting rows by a column and columns by a row (empty cells always last), and the sort cycle.
 * 矩阵热力（#260）的纯函数：一个值落在哪一档（五档，档位 = ⌊t × 5⌋，封顶 4，规则同 ThemeHeatMatrix 与 CalendarHeatmap 的换手视图）、
 * 行按某一列排序、列按某一行排序（空格永远排最后，不管升降）、点列头 / 行头的循环。
 */
/** One cell. null (or value null) is an empty cell: written as a dash, never shaded. */
type MatrixHeatCell = {
  /** The value that decides the shading; null is empty. 决定底色的值；null 是空格。 */
  value: number | null;
  /** Text in the cell; defaults to the formatted value. 格内写的字；默认是格式化后的值。 */
  text?: string;
  /** Why: shown in the hover window (also for an empty cell, say why it is empty). 悬停窗里的原因（空格写为什么空）。 */
  reason?: string;
};
type MatrixHeatRow = {
  id: string;
  /** Row header text. */
  label: string;
  /** One cell per column, in the order of `columns`; null (or missing) is an empty cell. */
  cells: readonly (MatrixHeatCell | null)[];
};
type MatrixHeatColumn = {
  id: string;
  label: string;
};
/** sequential: one neutral ramp from low to high (counts, turnover). diverging: the up and down tones around 0 (changes, net flows). */
type MatrixHeatScale = 'sequential' | 'diverging';
type MatrixHeatSort = {
  /** rows: the rows are ordered by the column `key`. cols: the columns are ordered by the row `key`. */
  axis: 'rows' | 'cols';
  key: string;
  desc: boolean;
};
/** Shading of one cell: level 0–4 and, for diverging, the tone of the side it is on. */
type MatrixHeatShade = {
  level: number;
  tone: 'seq' | 'up' | 'down';
};
/**
 * 一个值的底色档：
 * sequential：t = (值 − 下界) / (上界 − 下界)，下界默认 0（计数、换手这类非负量）；值 ≤ 下界不着色（零与空一样），上界与下界相等时算最深一档。
 * diverging：t = |值| / max(|下界|, |上界|)，正数走涨色、负数走跌色，0 不着色。
 * 空格返回 null。domain 省略时取全部格的范围。
 */
export declare function matrixShade(value: number | null, scale: MatrixHeatScale, domain: readonly [number, number] | null): MatrixHeatShade | null;
/** 行按第 col 列的值排序（稳定；空格排最后，不管升降）。 */
export declare function sortRowsByColumn(rows: readonly MatrixHeatRow[], col: number, desc: boolean): MatrixHeatRow[];
/** 列按某一行的值排序：返回新的列次序（原列序号，稳定；空格排最后）。 */
export declare function sortColumnsByRow(row: MatrixHeatRow, count: number, desc: boolean): number[];
/** 点同一个表头的循环：没排 → 降序（大的在前）→ 升序 → 不排。点别的表头从降序起。 */
export declare function nextMatrixSort(current: MatrixHeatSort | null, axis: MatrixHeatSort['axis'], key: string): MatrixHeatSort | null;
/** Texts of MatrixHeat (the package ships no text; the defaults are English). */
type MatrixHeatLabels = {
  /** Accessible name of the grid. */
  grid: string;
  /** Text written in an empty cell. */
  empty: string;
  /** Header of the row-name column (the corner). */
  corner: string;
  /** Names of the lines in the hover window. */
  value: string;
  reason: string;
  /** Accessible name of a column header button ("Sort rows by 11-26"). */
  sortRows: (column: string) => string;
  /** Accessible name of a row header button ("Sort columns by Board 3"). */
  sortColumns: (row: string) => string;
  /** Accessible text of one cell. */
  cell: (row: string, column: string, text: string, reason: string | undefined) => string;
  /** Ends of the legend. */
  legend: {
    low: string;
    high: string;
  };
  /** Shown instead of the grid when there is no row or no column. */
  none: string;
};
export declare const defaultMatrixLabels: MatrixHeatLabels;
type MatrixHeatProps = {
  /** Column headers (the second dimension, e.g. trading days), in display order. */
  columns: readonly MatrixHeatColumn[];
  /** Rows (e.g. board levels, themes); each has one cell per column. */
  rows: readonly MatrixHeatRow[];
  /** sequential (default): a neutral ramp from low to high. diverging: up and down tones around 0. */
  scale?: MatrixHeatScale;
  /**
   * Value range of the shading. Sequential: [lower, upper], default [0, largest value]; diverging: reaches max(|lower|, |upper|) either way, default the data range.
   * 着色的值域；顺序色阶默认 [0, 最大值]，发散色阶按两端绝对值较大的一边对称取，默认取数据范围。
   */
  domain?: readonly [number, number];
  /** How a value is written in the cell (default String); cell.text wins. */
  formatValue?: (value: number) => string;
  /** Current sort (controlled); null for the given order. */
  sort?: MatrixHeatSort | null;
  /** Initial sort when uncontrolled. */
  defaultSort?: MatrixHeatSort | null;
  /** Called when a header is clicked: gets the next sort (null cancels). Without sort and this, headers still sort on their own. */
  onSortChange?: (next: MatrixHeatSort | null) => void;
  /** Turn the header sorting off (headers become plain text). Default true. */
  sortable?: boolean;
  /** Selected cell (controlled); null for none. */
  selected?: ThemeHeatPos | null;
  /** A cell was picked with a click, Enter or Space: the row id, the column id and the cell's value (null if empty). */
  onSelect?: (rowId: string, columnId: string, value: number | null) => void;
  /** Texts; English defaults. */
  labels?: Partial<MatrixHeatLabels>;
  /** Extra class name on the root. */
  className?: string;
};
export declare function MatrixHeat({ columns, rows, scale, domain: domainProp, formatValue, sort: sortProp, defaultSort, onSortChange, sortable, selected, onSelect, labels: labelsProp, className }: MatrixHeatProps): import("react").JSX.Element;
type TerrainView = 'plane' | 'terrain';
/** Texts of HeatTerrain (the package ships no text; the defaults are English). */
type HeatTerrainLabels = {
  /** Accessible name of the chart. */
  chart: string;
  /** How to operate it, read after the name. */
  hint: string;
  /** Button that puts the camera back. */
  reset: string;
  /** Name of the value in the hover window. */
  value: string;
  /** Name of the reason in the hover window. */
  reason: string;
  /** Text of an empty cell. */
  empty: string;
  /** Ends of the legend. */
  legend: {
    low: string;
    high: string;
  };
  /** Shown when there is no row or no column. */
  none: string;
};
export declare const defaultTerrainLabels: HeatTerrainLabels;
type HeatTerrainSelection = {
  row: string;
  column: string;
};
type HeatTerrainProps = {
  /** Column headers (e.g. trading days), in display order. */
  columns: readonly MatrixHeatColumn[];
  /** Rows (e.g. themes); each has one cell per column. Values are counts, zero or more. */
  rows: readonly MatrixHeatRow[];
  /** plane (default): the flat heatmap. terrain: the raised bars. */
  view?: TerrainView;
  /** Selected cell (controlled); null for none. Leave it out to let the chart keep its own. */
  selected?: HeatTerrainSelection | null;
  /** A cell was picked or let go (null) with a click, Enter or Escape. */
  onSelect?: (cell: HeatTerrainSelection | null) => void;
  /** How a value is written (default String); cell.text wins. */
  formatValue?: (value: number) => string;
  /** Texts; English defaults. */
  labels?: Partial<HeatTerrainLabels>;
  /** Extra class name on the root; set the height here (default 320px). */
  className?: string;
};
export declare function HeatTerrain({ columns, rows, view, selected, onSelect, formatValue, labels: labelsProp, className }: HeatTerrainProps): import("react").JSX.Element;
/** A history point: a label of the time (date text or timestamp) and the value (a valuation multiple, a spread, a ratio…); null is a missing value. */
type PercentilePoint = {
  time: string | number;
  /** 值（比如估值倍数）；null（或不是有限数）是缺值：线在这里断开，不进分位。亏损的市盈率没有意义，调用方给 null。 */
  value: number | null;
};
/** 各分位线的值：{ p: 20, value }，次序同归一后的 percentiles；历史里没有有限值返回空。 */
export declare function percentileLevels(points: readonly PercentilePoint[], percentiles?: readonly number[]): {
  p: number;
  value: number;
}[];
/**
 * 一个值在历史里的分位名次，0 到 100：历史里不大于它的点占的百分比（含它自己，所以最小值是 1/n × 100，不是 0；最大值是 100）。
 * 历史里没有有限值返回 null。纯函数。
 */
export declare function percentileRank(points: readonly PercentilePoint[], value: number | null): number | null;
/** Texts of PercentileBand (the package ships no text; the defaults are English). */
type PercentileBandLabels = {
  /** Shown when the history has no value. */
  empty: string;
  /** A percentile level, e.g. "P20". */
  percentile: (p: number) => string;
  /** Current point label: the value and its percentile, e.g. "18.4 · P37". */
  current: (value: string, rank: number) => string;
  /** Names of the lines in the hover window. */
  valueName: string;
  rankName: string;
  /** Accessible name of the plot: the chart name plus the current reading. */
  plotAria: (label: string, summary: string) => string;
  /** The sentence read for the current reading, e.g. "Now 18.4, at the 37th percentile of the history". */
  summary: (value: string, rank: number) => string;
  /** Written where a value is missing. */
  missing: string;
};
export declare const defaultPercentileBandLabels: PercentileBandLabels;
type PercentileBandProps = {
  /** The history, oldest first. A missing value (null) breaks the line and is left out of the percentiles. */
  points: readonly PercentilePoint[];
  /** Accessible name of the whole chart (a full sentence, e.g. "CSI 300 PE history"). */
  label: string;
  /** Percentile levels to draw, between 0 and 100 exclusive; 20 / 50 / 80 by default. */
  percentiles?: readonly number[];
  /** How a value is written (axis, labels, hover window); defaults to two decimals. */
  formatValue?: (value: number) => string;
  /** How a time is written on the axis and in the hover window; defaults to the text or number as given. */
  formatTime?: (time: string | number) => string;
  /** Plot height in px; 180 by default. */
  height?: number;
  /** Texts; English defaults. */
  labels?: Partial<PercentileBandLabels>;
  /** Extra class names. */
  className?: string;
};
export declare function PercentileBand({ points, label, percentiles, formatValue, formatTime, height, labels: labelsProp, className }: PercentileBandProps): import("react").JSX.Element;
type HeatmapItemFields = {
  name: string;
  /** 分组（行业）；不给的归到 labels.other。 */
  group?: string;
  /** 品种徽标的图片地址；不给就画字母圆标。 */
  logo?: string;
  price?: number;
  /** 各个大小指标的值，键是 HeatmapSizeBy.key。不是正数的格子不画。 */
  size: Record<string, number>;
  /** 各个着色指标的值，键是 HeatmapColorBy.key。null 是没有数（画中性灰）。 */
  value: Record<string, number | null>;
};
/** 一格的数据。品种字段叫 symbol（G5 统一）；旧名 code 留一个版本（@deprecated，运行时映射到 symbol）。 */
type HeatmapItem = HeatmapItemFields & ({
  /** 品种代码，列表里唯一。 */
  symbol: string;
  /** @deprecated 用 `symbol`（G5 统一品种字段名）；下一个版本删。 */
  code?: string;
} | {
  symbol?: undefined;
  /** @deprecated 用 `symbol`（G5 统一品种字段名）；下一个版本删。 */
  code: string;
});
/** 件内部用的一格：symbol 已从旧名 code 补上。 */
type HeatmapEntry = HeatmapItem & {
  symbol: string;
};
type HeatmapSizeBy = {
  key: string;
  label: string;
  /** 等大：每格一样大，不读 size。 */
  equal?: boolean;
  /** 大小写成什么样；不给用 formatVolume（835.49 K、2.95 M、7.29 B）。 */
  format?: (value: number) => string;
};
type HeatmapColorBy = {
  key: string;
  label: string;
  /** 单位，接在数后面（「%」）。 */
  unit?: string;
  /** 小数位，默认 2。 */
  digits?: number;
  /** 整个写法自己定（覆盖 unit 与 digits）。 */
  format?: (value: number) => string;
  /** 一档的宽（指标的单位）。不给就按这批值的最大绝对值自动取好数（载入或切指标时重算）；固定写成 1 就是 TradingView 的 ±3%。 */
  step?: number;
};
type HeatmapScheme = 'classic' | 'mono';
type MarketHeatmapLabels = {
  sizeBy: string;
  colorBy: string;
  view: string;
  grouped: string;
  flat: string;
  /** 面包屑的根（放大前是「全部」）。 */
  all: string;
  /** 没有分组的品种归到这个名字下。 */
  other: string;
  price: string;
  group: string;
  /** 顶上汇总读数的名字：只数、上涨、下跌。 */
  summary: {
    count: string;
    up: string;
    down: string;
  };
  /** 图例一档的读屏名，range 是写好的值边界，例「隐藏 -2.5% ~ -1.5% 的格子」。 */
  segment: (range: string) => string;
  /** 整张图的读屏名。 */
  list: string;
  empty: string;
  /** 格子右键菜单的读屏名（传了 cellActions 才用）；省略时用英文。 */
  cellMenu?: string;
  /**
   * 显示开关的文字（照 TradingView 热图的 logo、标题、格内数值三个开关，帮助中心「TradingView heatmaps」2026-11-15 读）；
   * 不传就没有这一组开关，格子照旧（徽标 + 代码 + 着色指标的读数）。
   */
  display?: HeatmapDisplayLabels;
  /** 全屏按钮的读屏名与提示（容器 requestFullscreen，TradingView 热图有全屏）；不传就没有这个按钮。 */
  fullscreen?: string;
  /** 复制图按钮的读屏名与提示（相机钮，#87；照 TradingView 热图的相机按钮「复制图」）；连同 onCopyImage 都给了才有这个按钮。 */
  copyImage?: string;
  /** 数据集下拉的读屏名（传了 datasets 才用）。 */
  dataset?: string;
  /** 「在选股器打开」按钮的字（传了 onOpenInScreener 才用）。 */
  openInScreener?: string;
};
type HeatmapDisplayLabels = {
  logo: string;
  /** 标题：无 / 代码 / 全名。 */
  title: {
    label: string;
    none: string;
    code: string;
    name: string;
  };
  /** 格内数值：无 / 价格 / 当前大小指标的值（成交量、成交额…，等大时没有这项）/ 着色指标的读数（涨跌幅）。 */
  value: {
    label: string;
    none: string;
    price: string;
    size: string;
    change: string;
  };
};
type HeatmapTitleMode = 'none' | 'code' | 'name';
type HeatmapValueMode = 'none' | 'price' | 'size' | 'change';
type MarketHeatmapProps = Omit<ChartStatusProps, 'emptyText'> & {
  items: readonly HeatmapItem[];
  sizeBy: readonly HeatmapSizeBy[];
  colorBy: readonly HeatmapColorBy[];
  labels: MarketHeatmapLabels;
  defaultSizeBy?: string;
  defaultColorBy?: string;
  /** 一开始分不分组（有分组数据时）；默认分组。 */
  defaultGrouped?: boolean;
  /** 配色：classic 涨跌色（跟 data-updown）、mono 单色灰阶。色盲友好第二步做。 */
  scheme?: HeatmapScheme;
  /** 价格怎么写；不给按 2 位小数。 */
  formatPrice?: (value: number) => string;
  selected?: string | null;
  onSelect?: (code: string) => void;
  /** 格子的右键菜单（#23，一般传 symbolMenu(...)）：右键、菜单键、Shift+F10 出同一份品种菜单；不传就没有。格子小，不画悬停按钮。 */
  cellActions?: (item: HeatmapEntry) => readonly RowAction[];
  /**
   * 工具条：dropdowns（默认）= 数据集、大小、颜色、分组四个下拉（照 TradingView 热图，用户 2026-11-15 实测），
   * segments = 每个指标一排分段按钮（指标少、想一眼看全时用）。
   */
  toolbar?: 'dropdowns' | 'segments';
  /** 数据集（标普 500、纳斯达克 100…）：传了就在工具条最左出一个下拉，换了调 onDatasetChange（数据由调用方换）。 */
  datasets?: readonly {
    key: string;
    label: string;
  }[];
  dataset?: string;
  onDatasetChange?: (key: string) => void;
  /** 工具条最右的「在选股器打开」按钮；调用方决定怎么打开。 */
  onOpenInScreener?: () => void;
  /**
   * Copy-image handler (camera button in the toolbar; also give labels.copyImage); receives the heatmap's figure for copyImage.
   * 复制图（#87）：参数是热力图的 figure，交给 copyImage；工具条的相机与全屏两颗钮不进截图。
   */
  onCopyImage?: (chart: HTMLElement) => void;
  className?: string;
};
export declare function MarketHeatmap({ items: rawItems, sizeBy, colorBy, labels, defaultSizeBy, defaultColorBy, defaultGrouped, scheme, formatPrice: priceText, selected, onSelect, cellActions, toolbar, datasets, dataset, onDatasetChange, onOpenInScreener, onCopyImage, loading, loadingText, error, emptyDescription, className }: MarketHeatmapProps): import("react").JSX.Element;
type CalendarEvent = {
  label: string;
  /** normal 灰点；holding（持仓相关）与 high（高影响）琥珀点。 */
  tone?: 'normal' | 'holding' | 'high';
  /** 事件类别（events 视图按它分组写字）；由调用方给文字。 */
  kind?: string;
};
type CalendarDay = {
  date: string;
  /** 收益或换手；没有数据传 null（与 0 持平分开）。 */
  value: number | null;
  /** 休市日（来自 Profile.calendar）；不给当开市。 */
  open?: boolean;
  events?: readonly CalendarEvent[];
  /** 这天的情绪档位 0–4（view="level" 用，sentimentLevel 算）；null 或不给是那天没算出来，格不着色。 */
  level?: 0 | 1 | 2 | 3 | 4 | null;
};
type CalendarHeatmapProps = ChartStatusProps & {
  days: readonly CalendarDay[];
  /** month：月历（默认）；year：整年的格子。 */
  mode?: 'month' | 'year';
  /** 月历显示哪个月（YYYY-MM）；不给取 days 里最晚那天所在的月。 */
  month?: string;
  /** 年视图的起止日（含）；不给取 days 里最早与最晚的一天。 */
  from?: string;
  to?: string;
  /** pnl：收益发散色；turnover：换手顺序灰；events：只列事件；level：按 day.level 着情绪档位色（SentimentGauge 同一套五档，#433）。 */
  view?: 'pnl' | 'turnover' | 'events' | 'level';
  /** 五档的名字，从低到高（view="level" 的图例、悬停与占比条用）；不给就不画档位图例与占比条。 */
  levelNames?: readonly [string, string, string, string, string];
  /**
   * Share of each level over the last N trading days with a level (up to today when given), drawn as one stacked bar under the calendar (view="level").
   * 近 N 个有档位的交易日里各档占比（到 today 为止），在日历下画一根分段条，每段写档名与百分比（整数，相加 100）；label 写在条前（「近 20 日」）。
   */
  levelShare?: {
    days: number;
    label: string;
  };
  /** 今天（YYYY-MM-DD）：强调色描边；晚于今天的日子不着色、只有事件点。 */
  today?: string;
  weekStart?: 0 | 1;
  /** 长 7，按 JS 的星期下标（0 是周日）写；调用方按界面语言写。 */
  weekdayLabels: readonly string[];
  /** 长 12，一月到十二月（年视图的月份标）。 */
  monthLabels: readonly string[];
  /** 周标：第几周写成什么（例 W40）。 */
  weekLabel: (week: number) => string;
  /** 休市日格里写什么（例「休」）。 */
  closedLabel: string;
  /** 格里的数值写成什么字（月历）。 */
  formatValue: (value: number) => string;
  /** 选中的一天读成一句（读数行）：没数据的日子 value 是 null。 */
  describe: (date: string, value: number | null) => string;
  /** 整张图的读屏名。 */
  label: string;
  /** 色例两端的字（跌的一端、涨的一端）；不给就不画色例。 */
  legend?: {
    down: string;
    up: string;
  };
  /** 顶行右侧的合计（例：月合计），数字按正负用涨跌色。 */
  total?: {
    text: string;
    value: number;
  };
  /** 顶行左边的位置：视图切换、月份与账户集合等，由调用方放。 */
  toolbar?: ReactNode;
  actionLabels: ChartActionsLabels;
  tableHeads: {
    date: string;
    value: string;
  };
  onExport?: () => void;
  onFullscreen?: () => void;
  /** 点击一天（写联动 range）。 */
  onSelect?: (date: string) => void;
  /** Fades the cells in one after another when the chart first appears (and when the month or range changes). Off by default. */
  reveal?: boolean;
  /** Title of the empty state (no day in the shown month or range has a value); without it no empty state is drawn, as before. 空状态的标题。 */
  emptyText?: string;
  className?: string;
};
export declare function CalendarHeatmap({ days, mode, month, from, to, view, today, weekStart, weekdayLabels, monthLabels, weekLabel, closedLabel, formatValue, describe, label, legend, total, toolbar, actionLabels, tableHeads, onExport, onFullscreen, onSelect, levelNames, levelShare, reveal, loading, loadingText, error, emptyText, emptyDescription, className }: CalendarHeatmapProps): import("react").JSX.Element;
/** 一行：values 里的 null 是缺数据（那一段带断开）。 */
type HorizonRow = {
  key: string;
  label: string;
  values: readonly (number | null)[];
  /** 选中的行：行底提亮、名字用主文字色；别的行不变。 */
  selected?: boolean;
  /** 给了，行名就是按钮，点带也算。 */
  onSelect?: () => void;
};
/** 横轴的细项（formatX 也可以只给一个函数，等于只给 format）。 */
type HorizonAxis = {
  /** 第几个点写成什么（读数行、LCD 窗的标题）。 */
  format: (index: number) => string;
  /** 刻度：哪几个点上写字。 */
  ticks?: readonly {
    index: number;
    label: string;
  }[];
  /** 时段断点：在这几个点上画一根竖线（A 股午休）。 */
  breaks?: readonly number[];
  /** 最新的一格：没扫读时右边一列写它。盘中后面的格子还没到时给；不给就是最后一格。 */
  now?: number;
  /** 受控的扫读格与回调：调用方要在图外写读数、或让游标自己走（重放）时用。 */
  index?: number | null;
  onIndexChange?: (index: number | null) => void;
  /** 读数行：below（默认）写在图下；hidden 只给读屏，调用方自己在图外写。 */
  readout?: 'below' | 'hidden';
};
type HorizonChartProps = SeriesTableViewProps & ChartStatusProps & {
  rows: readonly HorizonRow[];
  /** 整张图的读屏名。 */
  label: string;
  /** 一个值写成什么字（右边一列）；正负号由调用方定。 */
  formatValue: (value: number) => string;
  /** 第几个点写成什么（读数行）；不给就没有读数行。要刻度、断点、受控扫读时给 HorizonAxis。 */
  formatX?: ((index: number) => string) | HorizonAxis;
  /** 几条带。 */
  bands?: number;
  /** shared：所有行同一把满刻度（行与行可比）；row：每行各用自己的最大值（看形状）。 */
  scale?: 'shared' | 'row';
  /** 固定满刻度（给了就不按数据算）。 */
  max?: number;
  /** 一行的高（px）。 */
  rowHeight?: number;
  /** 提示窗：nearest（默认）只给指针所在的那一行；shared 给这一格的全部行；none 不出窗（右边一列已经是全部行的读数）。 */
  tooltipMode?: TooltipMode | 'none';
  /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
  gaps?: GapMode;
  /** 联动组：同组的图共用十字线时刻。要 times。 */
  linkGroup?: string | null;
  /** 每一格的时刻（毫秒，升序，长度等于最长的一行）；联动要它。 */
  times?: readonly number[];
  className?: string;
};
export declare function HorizonChart({ rows, label, formatValue, formatX, bands, scale, max, rowHeight, tooltipMode, gaps, linkGroup, times, loading, loadingText, emptyText, emptyDescription, error, actionLabels, tableLabel, tableXHead, source, onExport, onFullscreen, className }: HorizonChartProps): import("react").JSX.Element;
type HorizonLegendProps = {
  /** 满刻度（同图的 max）。 */
  max: number;
  bands?: number;
  /** 两端的数写成什么字。 */
  formatValue: (value: number) => string;
  labels: {
    negative: string;
    positive: string;
  };
  className?: string;
};
/** 地平线图的图例：左负右正，越往外越深；两端写满刻度。换带数时外框不变。 */
export declare function HorizonLegend({ max, bands, formatValue, labels, className }: HorizonLegendProps): import("react").JSX.Element;
type RidgeGroup = {
  id: string;
  label: string;
  values: readonly number[];
};
type RidgeStats = {
  n: number;
  mean: number;
  median: number;
  min: number;
  max: number;
};
/** 一组数的个数、均值、中位数、范围（不是有限数的先丢掉）；空组的数都是 NaN。 */
export declare function ridgeStats(values: readonly number[]): RidgeStats;
/**
 * Silverman 经验带宽：h = 0.9 · min(σ, IQR / 1.34) · n^(−1/5)（Silverman 1986，《Density Estimation for Statistics and Data Analysis》式 3.31）。
 * σ 用样本标准差（n − 1），IQR 用 type 7 分位数。少于两个数或散布为 0（全相等）取不出来，返回 null，由调用方给兜底。
 */
export declare function silvermanBandwidth(values: readonly number[]): number | null;
/** 高斯核密度估计：在 xs 各点上的密度（积分为 1）。 */
export declare function gaussianKde(values: readonly number[], xs: readonly number[], bandwidth: number): number[];
type Ridge = {
  id: string;
  stats: RidgeStats;
  bandwidth: number;
  /** 曲线上的点，x 是数据值，density 是密度。 */
  xs: number[];
  density: number[];
};
/**
 * 各组的山脊。domain 不给时取全体数据的范围、两头各放宽 3 个带宽（高斯核在 3 个带宽外的尾巴小到可以不画）；
 * 取不出带宽的组（少于两个数或全相等）用 fallbackBandwidth（调用方给；默认 domain 宽的 1/50，只管画出一个窄峰，取值待定）。
 * 取样点数只影响曲线平滑度，不影响估计，默认 96 点（待定）。
 */
export declare function ridgelines(groups: readonly RidgeGroup[], options?: {
  domain?: readonly [number, number];
  bandwidth?: number;
  points?: number;
}): {
  domain: [number, number];
  ridges: Ridge[];
  peak: number;
};
type RidgelineProps = ChartViewProps & ChartStatusProps & {
  groups: readonly RidgeGroup[];
  /** 整张图的读屏名。 */
  label: string;
  /** 一条的整句（读屏名与读数行）：由调用方按界面语言写。 */
  describe: (group: RidgeGroup, stats: RidgeStats) => string;
  /** 数值怎么写（横轴刻度）。 */
  formatValue?: (value: number) => string;
  /** 参照线的位置（如 0）；给了就画一条贯穿的虚线。 */
  baseline?: number;
  /** 横轴范围；不给取全体数据加两头各 3 个带宽。 */
  domain?: readonly [number, number];
  /** 核密度的带宽；不给每组用 Silverman 规则。 */
  bandwidth?: number;
  /** 一行的高（viewBox 单位）。 */
  rowHeight?: number;
  /** 最高的山峰是一行高的几倍：大于 1 山脊会叠进上一行（经典的 joyplot 形）。视觉取值，待定。 */
  overlap?: number;
  /** 没有悬停也没有聚焦时读数行写什么。 */
  idle?: ReactNode;
  className?: string;
};
export declare function Ridgeline({ groups, label, describe, formatValue, baseline, domain, bandwidth, rowHeight, overlap, idle, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source, loading, loadingText, emptyText, emptyDescription, error }: RidgelineProps): import("react").JSX.Element;
type SlopeItem = {
  id: string;
  label: string;
  before: number;
  after: number;
};
type SlopeMode = 'value' | 'rank';
type SlopeRow = {
  id: string;
  /** 两端点的纵坐标（0 在最上）。 */
  y0: number;
  y1: number;
  /** 两侧标签的纵坐标：从端点纵坐标挪开，互相之间至少隔 minGap。 */
  label0: number;
  label1: number;
  /** 涨跌三态：value 模式看 after − before；rank 模式看名次是否上升（名次数字变小）。 */
  tone: 'up' | 'down' | 'flat';
  /** value 模式是 after − before；rank 模式是名次升了几位（正数是升）。 */
  change: number;
};
/** 名次：值大的排前，1 起；值相同按输入顺序（稳定）。 */
export declare function ranks(values: readonly number[]): number[];
/**
 * 标签防重叠：ys 是各标签想去的纵坐标（任意顺序），返回同顺序的结果；
 * 保持上下次序，相邻至少隔 gap，整体落在 [lo, hi] 里。先自上而下推开，超出 hi 再自下而上拉回。装不下（gap 乘个数大于范围）时均匀铺满。
 */
export declare function spreadLabels(ys: readonly number[], gap: number, lo: number, hi: number): number[];
/** 排版：纵轴在 [top, bottom]（SVG 坐标，top < bottom）。value 模式按全体值的最小到最大线性铺开，值大的在上；rank 模式名次按等距铺开，第 1 名在上。 */
export declare function slopeLayout(items: readonly SlopeItem[], options: {
  mode: SlopeMode;
  top: number;
  bottom: number;
  labelGap: number;
}): SlopeRow[];
type SlopeChartProps = ChartViewProps & ChartStatusProps & {
  items: readonly SlopeItem[];
  /** 整张图的读屏名。 */
  label: string;
  /** 两列的列头，如「调整前」「调整后」。 */
  columns: {
    before: string;
    after: string;
  };
  /** 一条的整句（读屏名与读数行）。 */
  describe: (item: SlopeItem, change: number) => string;
  /** value：纵轴是数值；rank：纵轴是名次（第 1 名在上），线的涨跌看名次升降。 */
  mode?: SlopeMode;
  /** 数值怎么写（两侧标签）；rank 模式写名次，传「第 n 名」这类。 */
  formatValue?: (value: number) => string;
  /** 图高（viewBox 单位）；默认按条数每条 GAP 高、至少 160。 */
  height?: number;
  onSelect?: (item: SlopeItem) => void;
  idle?: ReactNode;
  className?: string;
};
export declare function SlopeChart({ items, label, columns, describe, mode, formatValue, height, onSelect, idle, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source, loading, loadingText, emptyText, emptyDescription, error }: SlopeChartProps): import("react").JSX.Element;
/** 一根轴：读数 value 落在 [0, max]；null 是缺数。 */
type RadarAxis = {
  key: string;
  label: string;
  value: number | null;
};
type RadarPoint = {
  x: number;
  y: number;
};
/** 第 i 根轴（共 n 根）的角度：正上方是 −π/2，顺时针。 */
export declare const radarAngle: (index: number, count: number) => number;
/** 有限数才算有值。 */
export declare const radarHasValue: (value: number | null | undefined) => value is number;
/** 值 → [0, 1] 的半径比例；越界按边算。 */
export declare const radarRatio: (value: number, max: number) => number;
/** 第 i 根轴上、半径比例 ratio 处的点。 */
export declare function radarPoint(index: number, count: number, ratio: number, cx: number, cy: number, r: number): RadarPoint;
/**
 * 一组读数连成的线：全部有值时是一个闭合多边形（closed）；有缺数时按环形顺序切成几段连续有值的轴，各自是一条折线，
 * 只有一根轴的段是一个孤点（画点不画线）。每段的 indexes 是轴号，points 与之一一对应。
 */
type RadarShape = {
  closed: boolean;
  runs: {
    indexes: number[];
    points: RadarPoint[];
  }[];
};
export declare function radarShape(values: readonly (number | null | undefined)[], max: number, cx: number, cy: number, r: number): RadarShape;
/** 轴名的对齐：在右半边从左往右写，左半边从右往左写，上下两头居中。界线 0.3 是 cos 72°：五轴、六轴的上下顶点都落在居中那档。 */
export declare function radarLabelAnchor(index: number, count: number): 'start' | 'middle' | 'end';
type RadarTone = 'accent' | 'up' | 'down' | 'flat' | 'warn';
type RadarChartProps = ChartStatusProps & Partial<ChartViewProps> & {
  /** 轴，按顺序从正上方顺时针排；value 是 null 表示缺数。 */
  axes: readonly RadarAxis[];
  /** 整张图的读屏名。 */
  label: string;
  /** 刻度的上限，默认 100。 */
  max?: number;
  /** 画几圈刻度环（值），默认 max 的 25%、50%、75%、100%。 */
  rings?: readonly number[];
  /** 主多边形叫什么（图例与读数行，如「今日」）；给了 compare 才显示图例。 */
  seriesLabel?: string;
  /** 对照多边形：按轴的 key 取值，缺的轴不画点。 */
  compare?: {
    label: string;
    values: Readonly<Record<string, number | null | undefined>>;
  };
  /** 读数怎么写，默认取整。 */
  formatValue?: (value: number) => string;
  /** 缺数的轴写什么，默认「—」。 */
  missingText?: string;
  /** 一根轴的整句（读屏名与读数行）；默认「轴名 读数」。 */
  describe?: (axis: RadarAxis, compare: number | null) => string;
  /** 中心插槽（如总分与档位）；窄格时放在条形读数上面。 */
  center?: ReactNode;
  /** 多边形的颜色，默认 accent（图的强调色）。 */
  tone?: RadarTone;
  /**
   * Sentiment level 0–4 (as sentimentLevel gives): colours the polygon with the SentimentGauge band colour of that level and wins over tone (#433).
   * 情绪档位 0–4（sentimentLevel 的结果）：多边形取 SentimentGauge 色带同一档的颜色，盖掉 tone；配 rings={SENTIMENT_RINGS} 让刻度环跟档边对齐。
   */
  level?: 0 | 1 | 2 | 3 | 4 | null;
  /** 没有悬停也没有聚焦时读数行写什么；不给不留读数行。 */
  idle?: ReactNode;
  /** 图下的一句说明（如为什么没有叠对照）。 */
  note?: ReactNode;
  className?: string;
};
export declare function RadarChart({ axes, label, max, rings, seriesLabel, compare, formatValue, missingText, describe, center, tone, level, idle, note, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source, loading, loadingText, emptyText, emptyDescription, error }: RadarChartProps): import("react").JSX.Element;
type ScatterPoint = {
  x: number;
  y: number;
  /** 这个点的整句（读屏名与读数行）：如「2026-03：波动 12%，收益 8%」。 */
  label: string;
};
type ScatterSeries = {
  id: string;
  label: string;
  points: readonly ScatterPoint[];
};
type ScatterFrame = {
  width: number;
  height: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
};
type ScatterLayout = {
  xTicks: {
    value: number;
    at: number;
  }[];
  yTicks: {
    value: number;
    at: number;
  }[];
  series: {
    id: string;
    /** 像素坐标，与输入的点一一对应。 */
    points: {
      x: number;
      y: number;
    }[];
    /** 终点处沿最后一段方向的小三角（三个顶点）；少于两个点或最后一段长为 0 时为 null。 */
    arrow: [number, number][] | null;
  }[];
};
export declare function scatterLayout(series: readonly ScatterSeries[], frame: ScatterFrame, options?: {
  xDomain?: readonly [number, number];
  yDomain?: readonly [number, number];
  arrowSize?: number;
  /** 刻度大约几个（niceTicks 的目标数）；默认横 6 纵 5。图变矮、变窄时由调用方减少（use-chart-tier 的 chartTickCount）。 */
  ticks?: {
    x?: number;
    y?: number;
  };
}): ScatterLayout;
type ConnectedScatterProps = ChartViewProps & ChartStatusProps & {
  series: readonly ScatterSeries[];
  /** 整张图的读屏名。 */
  label: string;
  /** 两根轴的名字（画在轴旁）。 */
  axes: {
    x: string;
    y: string;
  };
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  /** 轴范围；不给取全体数据放宽 5%。 */
  xDomain?: readonly [number, number];
  yDomain?: readonly [number, number];
  /** 没有悬停也没有聚焦时读数行写什么。 */
  idle?: ReactNode;
  /** Title of the empty state (no series with a point). Without it an empty chart shows only the grid. 空状态的标题。 */
  emptyText?: string;
  /**
   * Opt in to the shared interactive legend (click hides a path, Alt plus click or a long press shows only one, more than seven fold into an expandable "Other").
   * Without it the path names are listed statically as before. 给了就用共用图例；不给照旧是一排静态的名字。
   */
  legend?: ChartLegendLabels;
  /** Where the shared legend goes: auto (default) right when wide, below when narrow. 图例位置。 */
  legendPosition?: ChartLegendPosition;
  /** Paths hidden at first (uncontrolled). 一开始隐去的轨迹。 */
  defaultHidden?: readonly string[];
  /** 'fill' takes the height of the container (give it a definite height) and drops parts as it gets short; default keeps the 16:9 frame. 填满外框。 */
  height?: 'fill';
  className?: string;
};
export declare function ConnectedScatter({ series, label, axes, formatX, formatY, xDomain, yDomain, idle, emptyText, emptyDescription, loading, loadingText, error, legend: legendLabels, legendPosition, defaultHidden, height, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source }: ConnectedScatterProps): import("react").JSX.Element;
type QuantileLayer = {
  /** 层号（1 起，越大因子值越高）。 */
  rank: number;
  label: string;
  /** 累计收益序列，与横轴一一对应；null 与非有限数是缺口（按 gaps 画）。 */
  points: readonly (number | null)[];
};
/** 一条序列最后一个有限的值；没有返回 NaN。 */
export declare function lastFinite(values: readonly (number | null)[]): number;
/** 分层按层号排好（不改入参）。 */
export declare const sortLayers: (layers: readonly QuantileLayer[]) => QuantileLayer[];
/** 单调：按层号排好后，期末累计收益严格递增（不是「基本递增」，卡写的是「一眼看出是否单调」）。少于两层、有缺值的不算单调。 */
export declare function isMonotonic(layers: readonly QuantileLayer[]): boolean;
/** 第 index 层（按层号排好后的序号）在 heat 档 0..4（--k-heat-1..5）上的档：最低层 0、最高层 4，中间等分取整；只有一层取最亮。 */
export declare function layerLevel(index: number, count: number): number;
/** 纵轴要盖住的范围：所有层与多空差的最低最高，并包进 0（0 线要在图里）。 */
export declare function quantileRange(layers: readonly QuantileLayer[], longShort: readonly (number | null)[]): [number, number];
type QuantileStat = {
  key: string;
  label: string;
  value: string;
};
type QuantileLayersLabels = {
  /** 整张图的读屏名。 */
  chart: string;
  actions: ChartActionsLabels;
  /** 表格第一列（横轴）的表头。 */
  x: string;
  /** 层按钮那一排的读屏名。 */
  layers: string;
  /** 表格视图的读屏名。 */
  table: string;
  /** 单调性结论：通过与不通过各一个词（状态永不单靠颜色）。 */
  monotonicPass: string;
  monotonicFail: string;
  /** 「单调性」这个项目的名字。 */
  monotonic: string;
  /** 分层太多不画线时写什么。 */
  tooMany: string;
};
type QuantileLayersProps = ChartStatusProps & {
  layers: readonly QuantileLayer[];
  /** 多空差序列（最高层减最低层的累计收益）；null 是缺数据。 */
  longShort: readonly (number | null)[];
  longShortLabel: string;
  labels: QuantileLayersLabels;
  /** 数值怎么写（纵轴、提示、表格）。 */
  /** 返回字符串原样写；返回 { value, unit } 时单位用次一级墨色渲染（§2.2）。 */
  formatValue: (value: number) => ChartValueText;
  /** 第几格写成什么（提示标题、表格行头）。 */
  formatX: (index: number) => string;
  /** 不给就按期末累计收益是否随层号严格递增算。 */
  monotonic?: boolean;
  /** 结论行的统计：多空年化、换手、样本……文字与数字都由调用方按口径写好。 */
  stats: readonly QuantileStat[];
  /** 来源一行（precision-instrument §2.2：每个数字能回答从哪来、什么时候）。 */
  source?: ReactNode;
  /** 图标题（卡：因子名 · 分层数 · 口径）。 */
  title?: ReactNode;
  /** 绘图区高度（px），默认 240；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
  height?: number | 'fill';
  /** 提示窗：shared（默认）列各层与多空差；nearest 只给离指针最近的一条。 */
  tooltipMode?: TooltipMode;
  /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
  gaps?: GapMode;
  /** 联动组：同组的图共用十字线时刻。要 times。 */
  linkGroup?: string | null;
  /** 每一格的时刻（毫秒，升序，长度等于横轴格数）；联动要它。 */
  times?: readonly number[];
  onExport?: () => void;
  onFullscreen?: () => void;
  /** Copy-image handler (camera button; also give labels.actions.copyImage); receives this chart's figure for copyImage. */
  onCopyImage?: (chart: HTMLElement) => void;
  className?: string;
};
export declare function QuantileLayers({ layers, longShort, longShortLabel, labels, formatValue, formatX, monotonic, stats, source, title, height, tooltipMode, gaps, linkGroup, times, loading, loadingText, emptyText, emptyDescription, error, onExport, onFullscreen, onCopyImage, className }: QuantileLayersProps): import("react").JSX.Element;
type ParamPoint = {
  id: string;
  x: number;
  y: number;
  /** 目标值（夏普、净利润……）；没跑出结果是 null，画成空心灰点。 */
  value: number | null;
};
type ParamRamp = 'auto' | 'sequential' | 'diverging';
export declare function valueRange(points: readonly ParamPoint[]): {
  min: number;
  max: number;
} | null;
/** auto：目标值跨过 0 用发散色阶（负与正两色），否则用单色阶。 */
export declare function resolveRamp(ramp: ParamRamp, range: {
  min: number;
  max: number;
} | null): 'sequential' | 'diverging';
/** 值在色阶上的位置：单色阶 0..1；发散色阶 -1..1，两侧各自按到端点的距离取（0 恒在中间）。 */
export declare function rampPosition(value: number, range: {
  min: number;
  max: number;
}, ramp: 'sequential' | 'diverging'): number;
/** 色阶的颜色（CSS color-mix，端点是主题 token）：单色阶从暗灰到亮灰；发散色阶以中灰为中点，负侧跌色、正侧涨色，不用橙与蓝。 */
export declare function rampColor(position: number, ramp: 'sequential' | 'diverging'): string;
/** 最优点的下标：goal 是 max 取最大、min 取最小；同值取靠前的；没有有效值是 -1。 */
export declare function bestIndex(points: readonly ParamPoint[], goal: 'max' | 'min'): number;
/**
 * 方向键：在屏幕坐标里找该方向最近的点（方向半平面内，距离里横纵偏离那一维加倍计，所以先走正前方）；该方向没有点时留在原地。
 * Home / End：到屏幕上最左 / 最右的点。其余键返回 null。
 */
export declare function moveParam(xy: readonly {
  x: number;
  y: number;
}[], from: number, key: string): number | null;
type ParamScatterProps = ChartViewProps & ChartStatusProps & {
  points: readonly ParamPoint[];
  /** 整张图的读屏名。 */
  label: string;
  /** 两根参数轴的名字。 */
  axes: {
    x: string;
    y: string;
  };
  /** 目标值叫什么（色条标题、读数）。 */
  valueName: string;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  formatValue?: (value: number) => string;
  /** 目标值越大越好还是越小越好，默认 max。 */
  goal?: 'max' | 'min';
  ramp?: ParamRamp;
  /** 「最优」的字，读屏名与读数里用。 */
  bestLabel: string;
  /** 「跳到最优」按钮的字。 */
  jumpLabel: string;
  /** 没有结果的点（value 为 null）在读数里写什么。 */
  noValue: string;
  /** 没选点时读数区写什么。 */
  idle: ReactNode;
  /** 受控的选中点 id；不给用内部状态。 */
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  /** 选中点的读数多加什么（该组参数的其他指标）。 */
  extra?: (point: ParamPoint) => ReactNode;
  /** Title of the empty state (no points). 空状态的标题；不给时空图只有网格。 */
  emptyText?: string;
  /** 'fill' takes the height of the container and drops parts as it gets short; default keeps the 16:9 frame. 填满外框。 */
  height?: 'fill';
  className?: string;
};
export declare function ParamScatter({ points, label, axes, valueName, formatX, formatY, formatValue, goal, ramp, bestLabel, jumpLabel, noValue, idle, selected, onSelect, extra, emptyText, emptyDescription, loading, loadingText, error, height, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source }: ParamScatterProps): import("react").JSX.Element;
type ExcursionTrade = {
  id: string;
  /** 最终盈亏：金额与百分比（小数，0.03 即 3%）。 */
  pnl: number;
  pnlPct: number;
  /** 持仓期间的最大浮亏（≤ 0）：金额与百分比。画图取绝对值，横轴向右是「亏得更深」。 */
  mae: number;
  maePct: number;
  /** 持仓期间的最大浮盈（≥ 0）：金额与百分比。 */
  mfe: number;
  mfePct: number;
};
type ExcursionAxis = 'mae' | 'mfe';
type ExcursionUnit = 'amount' | 'percent';
type ExcursionKind = 'win' | 'loss' | 'flat';
type ExcursionPoint = {
  id: string;
  index: number;
  /** 横轴：偏移的大小（绝对值）。 */
  x: number;
  /** 纵轴：最终盈亏（带符号）。 */
  y: number;
  kind: ExcursionKind;
};
/** 取出一个轴与一种单位下的点；任何一个值不是有限数的那笔跳过。 */
export declare function excursionPoints(trades: readonly ExcursionTrade[], axis: ExcursionAxis, unit: ExcursionUnit): ExcursionPoint[];
type ExcursionSummary = {
  count: number;
  wins: number;
  losses: number;
  flats: number;
  /** 赢单、亏单的平均偏移（横轴值）；那一侧没有单是 null。看 MAE 时亏单的均值远大于赢单，说明止损放得比赢单能承受的更宽。 */
  meanWinX: number | null;
  meanLossX: number | null;
};
export declare function summarizeExcursions(points: readonly ExcursionPoint[]): ExcursionSummary;
/**
 * 纵轴定义域：把全部点包进去并留一点边，再按刻度步长向外取整（niceTicks 只取区间内的刻度，
 * 最高 / 最低的点会落在绘图区外，压到轴标题上）。返回的刻度全在定义域内，首尾刻度就是定义域两端。
 */
export declare function outwardDomain(lo: number, hi: number, count?: number, pad?: number): {
  domain: [number, number];
  ticks: number[];
};
type MaeMfeScatterLabels = {
  axisGroup: string;
  mae: string;
  mfe: string;
  unitGroup: string;
  amount: string;
  percent: string;
  /** 纵轴名：最终盈亏。 */
  pnl: string;
  win: string;
  loss: string;
  /** 汇总行：赢单 / 亏单的平均偏移，如「赢单平均」「亏单平均」。 */
  meanWin: string;
  meanLoss: string;
  /** 没选点时读数区写什么。 */
  idle: string;
  /** Title of the empty state (no trades). 没有交易时的标题；不给时空图只有网格。 */
  empty?: string;
};
type MaeMfeScatterProps = ChartViewProps & Omit<ChartStatusProps, 'emptyText'> & {
  trades: readonly ExcursionTrade[];
  /** 整张图的读屏名。 */
  label: string;
  /** 横轴看 MAE 还是 MFE；不给用内部状态（默认 mae）。 */
  axis?: ExcursionAxis;
  onAxisChange?: (axis: ExcursionAxis) => void;
  /** 金额还是百分比；不给用内部状态（默认 percent）。 */
  unit?: ExcursionUnit;
  onUnitChange?: (unit: ExcursionUnit) => void;
  /** 金额与百分比的写法（带币种、带正负号由调用方定）。参数是带符号的值；横轴传的是绝对值。 */
  formatAmount: (value: number) => string;
  formatPercent: (value: number) => string;
  labels: MaeMfeScatterLabels;
  /** Opt in to the shared legend for wins and losses (click hides one kind, Alt plus click or a long press shows only it). 给了就用共用图例。 */
  legend?: ChartLegendLabels;
  /** Where the shared legend goes. 图例位置。 */
  legendPosition?: ChartLegendPosition;
  /** 'fill' takes the height of the container and drops parts as it gets short. 填满外框。 */
  height?: 'fill';
  className?: string;
};
export declare function MaeMfeScatter({ trades, label, axis: axisProp, onAxisChange, unit: unitProp, onUnitChange, formatAmount, formatPercent, labels, actionLabels, tableLabel, tableHead, source, onExport, onFullscreen, onCopyImage, loading, loadingText, error, emptyDescription, legend: legendLabels, legendPosition, height, className }: MaeMfeScatterProps): import("react").JSX.Element;
type UnderwaterChartLabels = {
  /** 回撤的名字（图例、提示窗）。 */
  drawdown: string;
  /** 「最大回撤」。 */
  maxDrawdown: string;
  /** 「前高到谷底」。 */
  fall: string;
  /** 「恢复」（谷底回到前高用了多久）。 */
  recovery: string;
  /** 到末点还没回到前高时恢复一栏写什么，如「尚未恢复」。 */
  notRecovered: string;
  /** 整段都没有回撤时写什么，如「没有回撤」。 */
  noDrawdown: string;
};
/** 传给 `points` 的点：drawdown 为 null 是这一刻没数（按 gaps 画，默认断开）。UnderwaterPoint 仍可直接传。 */
type UnderwaterInputPoint = {
  time: number;
  drawdown: number | null;
};
type UnderwaterChartProps = ChartViewProps & ChartStatusProps & {
  points: readonly UnderwaterInputPoint[];
  /** 标题：一行只写名字。 */
  title: string;
  /** 整张图的读屏名。 */
  label: string;
  /** 横轴定义域 [起, 止]（毫秒）；与 EquityCurve 画同一段时间时两边用同一对值（或同一组点的首末时刻）。不给就取 points 的首末点。 */
  xDomain?: readonly [number, number];
  /** 横轴刻度：写法同 EquityCurve；不给就在定义域里均分 5 个，用 formatTime 写。 */
  xTicks?: (start: number, end: number) => readonly {
    time: number;
    label: string;
  }[];
  formatTime: (time: number) => string;
  /** 回撤的写法：参数是小数（-0.12），如「-12.0%」。纵轴刻度、读数、提示窗都用它。 */
  formatPercent: (value: number) => string;
  /** 时长的写法：参数是毫秒，如「12 天」。 */
  formatDuration: (ms: number) => string;
  labels: UnderwaterChartLabels;
  /** 联动组（lib/link-group）：同组的图（如同一张时间轴上的 EquityCurve）共用十字线时刻，指针在一张上走，另一张同一时刻画线；null 或不给是不联动。 */
  linkGroup?: string | null;
  /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
  gaps?: GapMode;
  /** 绘图区高度（px），默认 120；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
  height?: number | 'fill';
  className?: string;
};
export declare function UnderwaterChart({ points, title, label, xDomain, xTicks, formatTime, formatPercent, formatDuration, labels, linkGroup, gaps, height, loading, loadingText, emptyText, emptyDescription, error, actionLabels, tableLabel, tableHead, source, onExport, onFullscreen, onCopyImage, className }: UnderwaterChartProps): import("react").JSX.Element | null;
type UnderwaterPoint = {
  time: number;
  /** 离此前高点的回撤，≤ 0，用小数（-0.12 即 -12%）；创新高时是 0。 */
  drawdown: number;
};
type DrawdownSegment = {
  /** 回撤开始前的高点（最后一个回撤为 0 的点；序列一上来就在水下则是第 0 点）。 */
  peakIndex: number;
  troughIndex: number;
  /** 回到前高的第一个点；到序列结束还没回来是 null。 */
  recoveryIndex: number | null;
  /** 谷底的回撤（负数）。 */
  depth: number;
  /** 前高到谷底的毫秒数。 */
  fallMs: number;
  /** 谷底到恢复的毫秒数；没恢复是 null。 */
  recoveryMs: number | null;
  /** 画图用：这一段在横轴上覆盖到哪一点（恢复点，没恢复就到末点）。 */
  endIndex: number;
};
/** 最大回撤段；整段都没有回撤（全是 0）返回 null。最深的有几处并列取最早的那处。 */
export declare function maxDrawdownSegment(points: readonly UnderwaterPoint[]): DrawdownSegment | null;
/** 在水下的点占全部点的比例（0..1）；没有点是 0。 */
export declare const underwaterShare: (points: readonly UnderwaterPoint[]) => number;
/** 一个收益样本：time 是这笔收益归属的时刻（毫秒），value 是小数（0.012 即 1.2%）。 */
type ReturnSample = {
  time: number;
  value: number;
};
type PeriodUnit = 'month' | 'quarter' | 'week';
type PeriodCell = {
  /** 复利后的收益；这个周期没有样本时整格是 null（不是 0）。 */
  value: number;
  /** 落在这格里的样本数。 */
  count: number;
};
type PeriodRow = {
  /** 月、季按日历年；周按 ISO 周所属的年（1 月初可能属于上一年的第 52、53 周）。 */
  year: number;
  /** 下标是列：月 0..11、季 0..3、周 0..(列数-1)；没有样本是 null。 */
  cells: (PeriodCell | null)[];
  /** 这一年所有样本复利后的合计；整年没有样本不会有这一行。 */
  total: number;
};
/** 一串收益复利成一个：(1+r₁)(1+r₂)… − 1。空串是 0。 */
export declare const compound: (values: readonly number[]) => number;
/** ISO 8601 周：周一为一周之首，含该年第一个周四的那周是第 1 周。返回 ISO 年与周序（1 起）。 */
export declare function isoWeek(time: number, utcOffsetMinutes?: number): {
  year: number;
  week: number;
};
/** 把样本聚合成「年 × 周期」的行：年份升序，每格复利，行尾合计是该年全部样本复利。非有限数的样本跳过。周视图每行至少 52 列。 */
export declare function aggregateReturns(samples: readonly ReturnSample[], unit: PeriodUnit, utcOffsetMinutes?: number): PeriodRow[];
type PeriodReturnsLabels = {
  unitGroup: string;
  month: string;
  quarter: string;
  week: string;
  /** 行头那一列的表头，如「年」。 */
  year: string;
  /** 行尾那一列的表头，如「全年」。 */
  total: string;
  /** 月、季的列头（12 个、4 个），周的列头是第几周（从 1 起）。 */
  monthNames: readonly string[];
  quarterNames: readonly string[];
  weekName: (week: number) => string;
  /** 没选格时读数区写什么。 */
  idle: string;
  /** 没有样本时写什么。 */
  empty: string;
};
type PeriodReturnsTableProps = Omit<ChartStatusProps, 'emptyText'> & {
  samples: readonly ReturnSample[];
  /** 表的读屏名。 */
  label: string;
  /** 周期；不给用内部状态（默认 month）。 */
  unit?: PeriodUnit;
  onUnitChange?: (unit: PeriodUnit) => void;
  /** 样本时刻所在时区相对 UTC 的分钟数（东八区 480）；默认 0。 */
  utcOffsetMinutes?: number;
  /** 小数收益的写法（0.0123 → 「+1.23%」）；调用方定位数与符号。 */
  formatPercent: (value: number) => string;
  /** 读数里一格的名字，如「2026 · 3 月」。 */
  formatPeriod: (year: number, unit: PeriodUnit, column: number) => string;
  /** 着色的上限（绝对值，小数）；不给取表里最大的格。固定它可以让几张表用同一把尺。 */
  scaleLimit?: number;
  labels: PeriodReturnsLabels;
  source?: string;
  className?: string;
};
export declare function PeriodReturnsTable({ samples, label, unit: unitProp, onUnitChange, utcOffsetMinutes, formatPercent, formatPeriod, scaleLimit, labels, source, loading, loadingText, error, emptyDescription, className }: PeriodReturnsTableProps): import("react").JSX.Element;
type SurfacePoint = {
  id: string;
  /** 各参数的取值，键是参数 key。 */
  params: Readonly<Record<string, number>>;
  /** 各项指标；没跑出结果或不适用是 null。键是指标 key。 */
  metrics: Readonly<Record<string, number | null>>;
};
type SurfaceGoal = 'max' | 'min';
/** 切片：其余参数固定在 fixed 给的值上；fixed 里没给的参数取它第一个取值。 */
export declare function resolveSlice(points: readonly SurfacePoint[], paramKeys: readonly string[], axes: readonly [string, string], fixed: Readonly<Record<string, number>>): Record<string, number>;
type SurfaceGrid = {
  xs: number[];
  ys: number[];
  /** cells[yi][xi]：这个坐标上的点；没有这组参数是 null。同一坐标有几个点（切片没固定死）取第一个。 */
  cells: (SurfacePoint | null)[][];
};
/** 把点摆成 y 行 x 列的网格，只保留落在切片上的点。 */
export declare function sliceGrid(points: readonly SurfacePoint[], axes: readonly [string, string], slice: Readonly<Record<string, number>>): SurfaceGrid;
type Cell = {
  xi: number;
  yi: number;
};
/** 最优格：goal 为 max 取最大、min 取最小；同值取靠前的（先行后列）；没有有效值是 null。 */
export declare function bestCell(grid: SurfaceGrid, metric: string, goal: SurfaceGoal): Cell | null;
type SurfaceNeighborhood = {
  /** 有有效值的邻格数（不含中心格）。 */
  count: number;
  /** 邻格的均值与（总体）方差；没有邻格是 null。 */
  mean: number | null;
  variance: number | null;
  /** 中心格自己的值。 */
  center: number | null;
  /**
   * 保留率：邻格均值相对中心格的比例，1 是「周围和我一样好」，越小越是孤峰。
   * goal 为 max 是 mean / center，min 是 center / mean；中心或邻均值落在会让比值失去意义的符号上（max 时中心 ≤ 0，min 时有 ≤ 0）是 null。
   */
  retention: number | null;
};
/** 一格的邻域（半径 radius 的方形，默认 1 即八邻）；网格边上的格邻居少。 */
export declare function surfaceNeighborhood(grid: SurfaceGrid, cell: Cell, metric: string, goal: SurfaceGoal, radius?: number): SurfaceNeighborhood;
/** 孤峰：保留率低于调用方给的阈值（阈值是策略判断，件里不写死）；算不出保留率不判。 */
export declare const isSpike: (stable: SurfaceNeighborhood, threshold: number) => boolean;
type SurfaceParam = {
  key: string;
  name: string;
  format?: (value: number) => string;
};
type SurfaceMetric = {
  key: string;
  name: string;
  format: (value: number) => string;
  /** 越大越好还是越小越好：决定最优格与色阶方向。 */
  goal: SurfaceGoal;
  /** 方差的写法（量纲是指标的平方）；不给取三位有效数字。 */
  formatSpread?: (value: number) => string;
};
type ParamSurfaceLabels = {
  xAxis: string;
  yAxis: string;
  /** 目标值（色）那一组开关的读屏名。 */
  metric: string;
  /** 切片下拉的读屏名前缀，后面接参数名。 */
  slice: string;
  /** 「最优」。 */
  best: string;
  /** 「孤峰」。 */
  spike: string;
  /** 读数区两块的标题：当前格、最优格的邻域。 */
  cell: string;
  neighborhood: string;
  neighbors: string;
  mean: string;
  variance: string;
  /** 保留率：邻均值相对最优值。 */
  retention: string;
  noValue: string;
  /** 没有这组参数（网格里的空洞）。 */
  missing: string;
  /** 没有格子可看时读数区写什么。 */
  idle: string;
  /** 没有数据时写什么。 */
  empty: string;
};
type ParamSurfaceHeatmapProps = Omit<ChartStatusProps, 'emptyText'> & {
  points: readonly SurfacePoint[];
  params: readonly SurfaceParam[];
  metrics: readonly SurfaceMetric[];
  /** 整张图的读屏名。 */
  label: string;
  /** 横纵轴的参数 key；不给用内部状态（默认前两个）。 */
  axes?: readonly [string, string];
  onAxesChange?: (axes: [string, string]) => void;
  /** 目标值的指标 key；不给用内部状态（默认第一个）。 */
  metric?: string;
  onMetricChange?: (metric: string) => void;
  /** 其余参数固定在哪；不给用内部状态（默认各取第一个值）。 */
  slice?: Readonly<Record<string, number>>;
  onSliceChange?: (slice: Record<string, number>) => void;
  /** 邻域半径（格），默认 1（八邻）。 */
  radius?: number;
  /** 保留率低于它就标「孤峰」；不给就不判，只显示数。 */
  spikeBelow?: number;
  /** 保留率的写法（0.25 → 「25%」）。 */
  formatRatio: (value: number) => string;
  labels: ParamSurfaceLabels;
  source?: ReactNode;
  className?: string;
};
export declare function ParamSurfaceHeatmap({ points, params, metrics, label, axes: axesProp, onAxesChange, metric: metricProp, onMetricChange, slice: sliceProp, onSliceChange, radius, spikeBelow, formatRatio, labels, source, loading, loadingText, error, emptyDescription, className }: ParamSurfaceHeatmapProps): import("react").JSX.Element;
type WalkForwardMode = 'rolling' | 'anchored';
type WalkForwardWindow = {
  id: string;
  /** 样本内区间 [start, end]（毫秒）。锚定模式里每个窗口的 start 相同，滚动模式里 start 随窗口后移。 */
  inStart: number;
  inEnd: number;
  /** 样本外区间 [start, end]（毫秒）。 */
  outStart: number;
  outEnd: number;
  /** 这个窗口样本内选出的参数（已格式化的文字，键是参数名）。 */
  params: Readonly<Record<string, string>>;
  /** 区间总收益（小数，0.08 即 8%）。 */
  inReturn: number;
  outReturn: number;
  /** 这个窗口算不算通过：判据（如样本外盈利、回撤不超限）是调用方的策略，件不判。 */
  passed: boolean;
};
/** 区间总收益年化：(1+r)^(一年/区间长度) − 1。区间长度非正、收益 ≤ -100% 返回 null。 */
export declare function annualize(totalReturn: number, spanMs: number): number | null;
type WalkForwardSummary = {
  windows: number;
  passed: number;
  /** 样本外收益为正的窗口占比（0..1）；没有窗口是 null。 */
  profitableShare: number | null;
  /** 各窗口样本内、样本外年化收益的平均。 */
  inAnnualized: number | null;
  outAnnualized: number | null;
  /** 步进效率 = 样本外年化 / 样本内年化。样本内年化 ≤ 0 时没有意义，是 null。 */
  efficiency: number | null;
};
/**
 * 汇总。取各窗口年化的平均而不是把区间首尾相接再复利：锚定模式的样本内区间互相重叠，复利会把同一段行情算很多遍。
 */
export declare function summarizeWindows(windows: readonly WalkForwardWindow[]): WalkForwardSummary;
type WalkForwardMatrixLabels = {
  modeGroup: string;
  rolling: string;
  anchored: string;
  /** 表头。 */
  window: string;
  timeline: string;
  inSample: string;
  outSample: string;
  params: string;
  /** 样本外绩效那一列的表头，如「样本外收益」。 */
  outPerformance: string;
  result: string;
  pass: string;
  fail: string;
  /** 汇总各项的名字。 */
  windows: string;
  passed: string;
  profitable: string;
  inAnnualized: string;
  outAnnualized: string;
  efficiency: string;
  /** 汇总里算不出的项（如样本内年化不为正时的效率）写什么。 */
  noValue: string;
  /** 图例里「样本内 / 样本外」条的说明由 inSample / outSample 复用；没有窗口时写什么。 */
  empty: string;
};
type WalkForwardMatrixProps = {
  /** 两种模式的窗口集；只给一种就不显示切换。 */
  modes: Partial<Record<WalkForwardMode, readonly WalkForwardWindow[]>>;
  /** 当前模式；不给用内部状态（默认有的第一个，锚定优先）。 */
  mode?: WalkForwardMode;
  onModeChange?: (mode: WalkForwardMode) => void;
  /** 表的读屏名。 */
  label: string;
  formatDate: (time: number) => string;
  /** 小数收益的写法（0.0123 → 「+1.23%」）：样本外绩效与汇总里的年化。 */
  formatPercent: (value: number) => string;
  /** 占比与效率的写法（0.62 → 「62%」）。 */
  formatRatio: (value: number) => string;
  labels: WalkForwardMatrixLabels;
  source?: string;
  /**
   * Loading: the table area shows a small loading marker after 200ms instead of rows (chart contract); the root gets aria-busy.
   * 加载中：表格的位置换成 160px 高的框，200ms 后出加载标记（图表契约「三种状态」）。
   */
  loading?: boolean;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
  className?: string;
};
export declare function WalkForwardMatrix({ modes, mode: modeProp, onModeChange, label, formatDate, formatPercent, formatRatio, labels, source, className, loading, loadingText, error }: WalkForwardMatrixProps): import("react").JSX.Element;
type GateOp = 'gte' | 'gt' | 'lte' | 'lt';
type GateCheck = {
  id: string;
  name: string;
  /** 实测值；还没有（没跑到、没数据）是 null，判为「未知」，不算通过也不算失败。 */
  value: number | null;
  threshold: number;
  /** 怎样算过：gte 实测 ≥ 阈值，lte 实测 ≤ 阈值，gt / lt 不含等号。 */
  op: GateOp;
};
type GateState = 'pass' | 'fail' | 'unknown';
export declare function evaluateCheck(check: Pick<GateCheck, 'value' | 'threshold' | 'op'>): GateState;
type GateSummary = {
  total: number;
  passed: number;
  failed: number;
  unknown: number;
  /** 全部通过才算过；只要有一条失败或未知就不过（未知不能当通过放行）。没有判定条时不过。 */
  open: boolean;
};
export declare function summarizeGate(checks: readonly GateCheck[]): GateSummary;
type RobustnessCheck = GateCheck & {
  /** 实测值与阈值的写法；不给用 String。 */
  format?: (value: number) => string;
  /** 一句口径说明（悬停提示与读屏），如「样本外年化 ÷ 样本内年化」。 */
  hint?: string;
};
type RobustnessGateLabels = {
  /** 每行三列的小标题。 */
  measured: string;
  threshold: string;
  result: string;
  pass: string;
  fail: string;
  /** 没测出来。 */
  unknown: string;
  /** 整体结论：全过 / 没过。 */
  open: string;
  closed: string;
  /** 汇总的写法，如「3 / 4 通过」：由调用方按计数拼，件不拼句子。 */
  summary: (passed: number, total: number) => string;
  /** 一条判定都没有时写什么。 */
  empty: string;
};
type RobustnessGateProps = Omit<ChartStatusProps, 'emptyText'> & {
  checks: readonly RobustnessCheck[];
  /** 整组的读屏名。 */
  label: string;
  labels: RobustnessGateLabels;
  /** 标题；不给不画。 */
  title?: ReactNode;
  source?: string;
  className?: string;
};
export declare function RobustnessGate({ checks, label, labels, title, source, loading, loadingText, error, emptyDescription, className }: RobustnessGateProps): import("react").JSX.Element;
/** One measured metric of an experiment. */
type ExperimentMetric = {
  /** Stable key, also the key into each variant's values. */
  id: string;
  /** Metric name shown in the switch. */
  label: string;
  /** How a value is written; defaults to String. */
  format?: (value: number) => string;
  /** Smaller values win (drawdown, slippage). */
  lowerIsBetter?: boolean;
};
/** One variant (parameter set or strategy) of an experiment. */
type ExperimentVariant = {
  /** Stable key. */
  id: string;
  /** Short badge such as A, B, C. */
  badge: string;
  /** Variant name. */
  name: string;
  /** One value per metric id; null when the metric was not measured. */
  values: Readonly<Record<string, number | null>>;
  /** This variant is the baseline the others are compared with. */
  control?: boolean;
  /** Sample size behind the values (trades, days); omit when unknown. */
  samples?: number;
  /** Confidence that the difference to the baseline is real, 0..1; omit when not computed. */
  confidence?: number;
};
/** 基准：标了 control 的第一个；都没标就取第一个。没有变体时 null。 */
export declare function baselineOf(variants: readonly ExperimentVariant[]): ExperimentVariant | null;
/** 在这个指标上领先的变体（按方向取最大或最小，跳过没测出的）；并列取靠前的；都没测出是 null。 */
export declare function leaderOf(variants: readonly ExperimentVariant[], metric: Pick<ExperimentMetric, 'id' | 'lowerIsBetter'>): ExperimentVariant | null;
/**
 * 相对基准的变化（小数，0.12 是 +12%）：(值 − 基准) ÷ |基准|。基准是 0、任一边没测出、或就是基准自己时 null（不写变化）。
 * 用绝对值做分母：基准是负数（亏损）时，往正方向走仍是正的变化。
 */
export declare function relativeChange(value: number | null | undefined, base: number | null | undefined): number | null;
/** Whether a change is an improvement for this metric. */
type ChangeVerdict = 'better' | 'worse' | 'same';
/** 变化是好是坏：越小越好的指标，变小才是好。null 或 0 是 same。 */
export declare function changeVerdict(change: number | null, lowerIsBetter?: boolean): ChangeVerdict;
/** Texts of ExperimentCard (the package ships no text). */
type ExperimentCardLabels = {
  /** Accessible name of the metric switch. */
  metric: string;
  /** Accessible name of the variant list. */
  variants: string;
  /** Small tag on the baseline row (「基准」). */
  baseline: string;
  /** Small tag on the row ahead on the current metric (「领先」). */
  leader: string;
  /** Tray text before anything is picked (「选一个胜者」). */
  hint: string;
  /** Tray text while a row is hovered (「预览 B：夏普 1.42」). */
  preview: (variant: ExperimentVariant, value: string) => string;
  /** Tray text once a winner is picked (「已选 B」). */
  picked: (variant: ExperimentVariant) => string;
  /** Label of the action button (「采用参数 B」). */
  action: (variant: ExperimentVariant) => string;
  /** Sample size text (「312 笔」). */
  samples: (count: number) => string;
  /** Confidence text (「置信 95%」). */
  confidence: (confidence: number) => string;
  /** Value text when a metric was not measured. */
  missing: string;
  /** Text when there are no variants. */
  empty: string;
};
type ExperimentCardProps = {
  /** Card title. */
  title: ReactNode;
  /** Accessible name of the card. */
  label: string;
  /** Variants in display order; the one marked control (or the first) is the baseline. */
  variants: readonly ExperimentVariant[];
  /** Metrics the variants were measured on. */
  metrics: readonly ExperimentMetric[];
  /** Controlled metric id. */
  metric?: string;
  /** Metric id shown first when uncontrolled; defaults to the first metric. */
  defaultMetric?: string;
  /** Called when the metric switch changes. */
  onMetricChange?: (metricId: string) => void;
  /** Controlled winner id; null when nothing is picked. */
  winner?: string | null;
  /** Winner id picked first when uncontrolled. */
  defaultWinner?: string | null;
  /** Called with the new winner id, or null when the pick is withdrawn. */
  onWinnerChange?: (winnerId: string | null) => void;
  /** Called when the action button of the picked winner is pressed; omit to show no button. */
  onAction?: (variant: ExperimentVariant) => void;
  /** Status tag next to the title, such as running or finished. */
  status?: {
    label: string;
    tone: Severity;
  };
  /** Short note next to the status, such as the sample period. */
  note?: ReactNode;
  /** How the change against the baseline is written; defaults to a signed percent with one decimal. */
  formatChange?: (change: number) => string;
  /** Texts. */
  labels: ExperimentCardLabels;
  /** Source line under the card. */
  source?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ExperimentCard({ title, label, variants, metrics, metric: metricProp, defaultMetric, onMetricChange, winner: winnerProp, defaultWinner, onWinnerChange, onAction, status, note, formatChange, labels, source, className }: ExperimentCardProps): import("react").JSX.Element;
/** State of one attempt. */
type AttemptStatus = 'queued' | 'running' | 'done' | 'failed';
/** One attempt (parameter set) of the same task. */
type Attempt = {
  /** Stable key. */
  id: string;
  /** Attempt name, such as the parameter set. */
  name: string;
  /** One line on how this attempt differs (the parameters). */
  approach?: string;
  /** Queued, running, done or failed; defaults to queued. */
  status?: AttemptStatus;
  /** Progress 0..1 while running (or where a failed attempt stopped). */
  progress?: number;
  /** Current step while running (「第 3 / 8 年」). */
  step?: string;
  /** Score of a finished attempt. */
  score?: number | null;
  /** Outcome or error note. */
  note?: string;
  /** Wall time in milliseconds. */
  took?: number;
};
/** 跑完、有有限分数的才算得上最优；并列取靠前的。没有就是 null。 */
export declare function bestAttempt(attempts: readonly Attempt[], lowerIsBetter?: boolean): Attempt | null;
/** 进度条长度（0..1）：跑完是 1；排队是 0；运行中与失败按 progress，越界夹住，没给是 0。 */
export declare function attemptFill(attempt: Pick<Attempt, 'status' | 'progress'>): number;
/** 各状态的个数（头里的「3 跑完 · 1 运行 · 1 失败」）。 */
export declare function countAttempts(attempts: readonly Attempt[]): Record<AttemptStatus, number>;
/** Texts of ParallelAttempts (the package ships no text). */
type ParallelAttemptsLabels = {
  /** Status words. */
  status: Record<AttemptStatus, string>;
  /** Tag on the best finished attempt (「最优」). */
  best: string;
  /** Label of the pick button (「用这组」); the accessible name also gets the attempt name and score. */
  use: string;
  /** Tag on the picked attempt (「已选」). */
  picked: string;
  /** Header counts (「3 跑完 · 1 运行」), built by the caller. */
  counts: (counts: Record<AttemptStatus, number>) => string;
  /** Text when there are no attempts. */
  empty: string;
};
type ParallelAttemptsProps = Omit<ChartStatusProps, 'emptyText'> & {
  /** Attempts in display order. */
  attempts: readonly Attempt[];
  /** Heading. */
  title: ReactNode;
  /** The shared task, such as the strategy and sample period. */
  task?: ReactNode;
  /** Accessible name of the attempt group. */
  label: string;
  /** Controlled pick; omit to pick the best finished attempt until the user picks another one. */
  picked?: string | null;
  /** Called with the attempt the user picks. */
  onPick?: (attempt: Attempt) => void;
  /** Smaller scores win. */
  lowerIsBetter?: boolean;
  /** How a score is written; defaults to String. */
  formatScore?: (score: number) => string;
  /** How a wall time in milliseconds is written; omit to hide times. */
  formatTook?: (ms: number) => string;
  /** Texts. */
  labels: ParallelAttemptsLabels;
  /** Source line under the list. */
  source?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ParallelAttempts({ attempts, title, task, label, picked: pickedProp, onPick, lowerIsBetter, formatScore, formatTook, labels, source, loading, loadingText, error, emptyDescription, className }: ParallelAttemptsProps): import("react").JSX.Element;
/** One row of ChangeSummary. */
type ChangeItem = {
  /** Stable key. */
  id: string;
  /** Metric name. */
  label: string;
  /** The change as text, written by the caller (「1.12 → 1.38」). */
  change: string;
  /** Whether the change is good, bad or neither; this picks the color, not the arrow. */
  tone: 'good' | 'bad' | 'neutral';
  /** Arrow direction of the value; omit for a flat arrow. */
  direction?: 'up' | 'down';
};
type ChangeSummaryProps = {
  /** Rows, at most about six. */
  changes: readonly ChangeItem[];
  /** Heading. */
  title: ReactNode;
  /** Small period text on the right of the heading (「11-16 → 11-22」). */
  period?: ReactNode;
  /** Icon in front of the heading; omit for none. */
  icon?: ReactNode;
  /** Text when there are no changes. */
  empty?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ChangeSummary({ changes, title, period, icon, empty, className }: ChangeSummaryProps): import("react").JSX.Element;
/** One line of KpiChart. */
type KpiSeries = {
  /** Stable key. */
  key: string;
  /** Line name in the legend and tooltip. */
  label: string;
  /** One value per point; null where the value is missing (the line breaks there). */
  values: readonly (number | null)[];
  /** CSS color; defaults to the series palette in order. */
  color?: string;
  /** How this line's values are written in the tooltip; defaults to the chart's format. */
  format?: (value: number) => string;
  /**
   * Unit of the values (with scale 'shared'): the first unit goes on the left axis, the second on the right axis, lines of a third unit are not drawn
   * and warned about in development. Lines without a unit share one. 纵轴单位：第一种左轴、第二种右轴、第三种起不画。
   */
  unit?: string;
};
/** shared: one y axis for all lines; normalized: each line scaled to its own min..max (units differ). */
type KpiScale = 'shared' | 'normalized';
/** 一条线压到 0..1：最低是 0、最高是 1；整条线一样高时放在 0.5；缺的点是 NaN（画线时断开）。 */
export declare function normalizeValues(values: readonly (number | null)[]): number[];
/** 纵轴区间：shared 取所有线的最低到最高；normalized 固定 [0, 1]。 */
export declare function kpiRange(series: readonly KpiSeries[], scale: KpiScale): Domain;
/** 横轴写字的点：第一个、中间、最后一个（照 affectUI KPI Chart：只标首、中、末三处，2026-11-23 读），去重。 */
export declare function axisIndexes(count: number): number[];
type KpiChartProps = {
  /** Card title. */
  title: string;
  /** Accessible name of the chart. */
  label: string;
  /** Headline value, already formatted. */
  value?: string;
  /** Change against the previous period as a fraction (0.12 is +12%); omit to hide. */
  delta?: number | null;
  /** How the change is written; defaults to a signed percent with one decimal. */
  formatDelta?: (delta: number) => string;
  /** One label per point (dates); the axis writes the first, middle and last. */
  labels: readonly string[];
  /** Longer per-point headers for the tooltip; falls back to labels. */
  tooltipLabels?: readonly string[];
  /** Lines, about six at most. */
  series: readonly KpiSeries[];
  /** shared (default): one y axis; normalized: each line scaled to its own range, no y ticks. */
  scale?: KpiScale;
  /** How values are written on the axis and in the tooltip; a line's own format wins in the tooltip. */
  format?: (value: number) => string;
  /** Controlled point index; null when nothing is marked. */
  index?: number | null;
  /** Called when the marked point changes (pointer, arrows, Esc). */
  onIndexChange?: (index: number | null) => void;
  /** Point marked while nobody scrubs; defaults to the last point. */
  defaultIndex?: number;
  /** Title of the empty state, shown over the plot when there is nothing to draw. */
  emptyText: string;
  /** Second line of the empty state. */
  emptyDescription?: string;
  /**
   * Loading: the grid stays, no line is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it.
   * Set aria-busy on the figure at once.
   */
  loading?: boolean;
  /** Text next to the loading marker; the marker alone when omitted. */
  loadingText?: string;
  /** Error: title, description, optional raw error and a retry button (shown when both retryLabel and onRetry are given). It wins over loading and empty. */
  error?: {
    title: string;
    description?: string;
    detail?: string;
    retryLabel?: string;
    onRetry?: () => void;
  };
  /**
   * Opt in to the shared interactive legend (click hides a line, Alt plus click shows only one, more than seven fold into "Other", long names are cut in the middle).
   * Without it the line names are listed statically as before. The texts are written by the caller.
   */
  legend?: ChartLegendLabels;
  /** Where the shared legend goes: auto (default) puts it on the right when the chart is wide enough and below when narrow. */
  legendPosition?: ChartLegendPosition;
  /** Tooltip rows: shared (default) lists every line at that point; nearest lists only the line closest to the pointer. */
  tooltipMode?: TooltipMode;
  /** How missing values (null) are drawn: 'break' (default) leaves a gap, 'connect' joins across it, { maxGap: n } joins gaps of at most n points. */
  gaps?: GapMode;
  /**
   * Link group (lib/link-group): charts in the same group share the crosshair time; the other charts draw the line and write the values at that time
   * in their top-left readout, without a tooltip. Needs times. null or omitted: not linked.
   */
  linkGroup?: string | null;
  /** One time (ms) per point, ascending; needed for linkGroup. */
  times?: readonly number[];
  /** Footer line, such as the source. */
  footer?: string;
  /** Plot height in pixels, or 'fill' to take the height of the container (give the container a definite height). */
  height?: number | 'fill';
  /** Extra class name on the root. */
  className?: string;
};
export declare function KpiChart({ title, label, value, delta, formatDelta, labels, tooltipLabels, series, scale, format, index, onIndexChange, defaultIndex, emptyText, emptyDescription, loading, loadingText, error, legend: legendLabels, legendPosition, tooltipMode, gaps, linkGroup, times, footer, height, className }: KpiChartProps): import("react").JSX.Element;
type FlowKind = 'flow' | 'revaluation';
type FlowNode = {
  id: string;
  label: string;
  /** 第几列（从 0 起）：全部节点都给才按它排；不全给就由 d3-sankey 按链路深度排。 */
  column?: number;
  /** 节点色（CSS 颜色）；不给用中性灰。 */
  color?: string;
};
type FlowLink = {
  /** 链路 id；不给用 `源>去>类型`。 */
  id?: string;
  source: string;
  target: string;
  value: number;
  /** 默认 flow。 */
  kind?: FlowKind;
  /** 悬停框里多写一行说明。 */
  note?: string;
};
type LaidNode = FlowNode & {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  layer: number;
  /** 只算交易流量。 */
  flowIn: number;
  flowOut: number;
  revalIn: number;
  revalOut: number;
  /** 占总量的比例（交易流量，取流入流出较大者）；总量为 0 是 null。 */
  share: number | null;
};
type LaidLink = {
  id: string;
  source: string;
  target: string;
  kind: FlowKind;
  value: number;
  note?: string;
  /** 带宽（排布单位）。 */
  width: number;
  /** 路径（中心线，笔宽 = width）。 */
  d: string;
  /** 占来源节点交易流出的比例；重估链路是 null。 */
  shareOfSource: number | null;
  /** 占总量的比例；重估链路是 null。 */
  shareOfTotal: number | null;
};
type FlowLayout = {
  ok: true;
  nodes: LaidNode[];
  links: LaidLink[];
  /** 总量：没有交易流入的节点的交易流出之和（资金的起点）。 */
  total: number;
  /** 被丢掉的链路数（值不是正数、端点不存在）。 */
  dropped: number;
  columns: number;
};
type FlowLayoutFailure = {
  ok: false;
  reason: 'empty' | 'cycle';
};
type FlowLayoutOptions = {
  width: number;
  height: number;
  top?: number;
  bottom?: number;
  nodeWidth?: number;
  nodePadding?: number;
  /** false 时重估链路整条不进排布（图上只剩交易流量）。 */
  showRevaluation?: boolean;
};
export declare function layoutFlow(nodes: readonly FlowNode[], links: readonly FlowLink[], { width, height, top, bottom, nodeWidth, nodePadding, showRevaluation }: FlowLayoutOptions): FlowLayout | FlowLayoutFailure;
/** 一个节点的上游（沿链路倒着走）与下游（顺着走）：节点与链路的 id 集合，含它自己。 */
export declare function neighborhood(links: readonly Pick<LaidLink, 'id' | 'source' | 'target'>[], nodeId: string): {
  nodes: Set<string>;
  links: Set<string>;
};
/** 一条链路两端的节点（悬停链路时只亮它与两端，不连带整条上下游）。 */
export declare function linkEnds(link: Pick<LaidLink, 'id' | 'source' | 'target'>): {
  nodes: Set<string>;
  links: Set<string>;
};
/**
 * 键盘在节点间走：↑↓ 同一列里上一个 / 下一个（按纵向位置），←→ 去上一列 / 下一列里被链路连着的、纵向最近的节点；
 * Home / End 去第一个 / 最后一个节点。走不动或不是这些键返回 null。
 */
export declare function moveNode(nodes: readonly Pick<LaidNode, 'id' | 'layer' | 'y0' | 'y1'>[], links: readonly Pick<LaidLink, 'source' | 'target'>[], from: string, key: string): string | null;
type FlowSankeyLabels = {
  /** 整张图的读屏名。 */
  chart: string;
  /** 「交易流量」「价格重估」两种链路的名字（图例、读数、表格）。 */
  flow: string;
  revaluation: string;
  /** 「显示价格重估」开关的字。 */
  showRevaluation: string;
  /** 读数里的行名。 */
  amount: string;
  shareOfSource: string;
  shareOfTotal: string;
  inflow: string;
  outflow: string;
  revalIn: string;
  revalOut: string;
  /** 没有可画的链路时写的字；有环时写的字。 */
  empty: string;
  cycle: string;
};
type FlowSankeyProps = ChartViewProps & ChartStatusProps & {
  nodes: readonly FlowNode[];
  links: readonly FlowLink[];
  labels: FlowSankeyLabels;
  /** 每一列顶上的标题（来源、通道、用途、受益方……）；不给不画。 */
  columnLabels?: readonly string[];
  /** 金额写成什么（含单位）。 */
  formatValue?: (value: number) => string;
  /** 占比（0.25）写成什么。 */
  formatShare?: (ratio: number) => string;
  /** 图高（viewBox 单位，宽固定 960，整体随容器缩放）。 */
  height?: number;
  className?: string;
  /** 页脚小字，例「演示数据」。 */
  badge?: ReactNode;
};
export declare function FlowSankey({ nodes, links, labels, columnLabels, formatValue, formatShare, height, className, badge, actionLabels, tableLabel, tableHead, source, onExport, onFullscreen, onCopyImage, loading, loadingText, emptyText, emptyDescription, error }: FlowSankeyProps): import("react").JSX.Element;
type VintageRelease = {
  /** 发布时刻（毫秒时间戳，UTC）。 */
  at: number;
  value: number;
  /** 这次发布的说明（例「第二次修订」「基准年修订」）。 */
  note?: string;
};
type VintageObservation = {
  /** 统计期（毫秒时间戳，UTC）。 */
  period: number;
  releases: readonly VintageRelease[];
};
type VintageStep = VintageRelease & {
  /** 相对上一次发布的变化；首次发布是 null。 */
  delta: number | null;
};
type VintageRow = {
  period: number;
  /** 发布值，按发布时刻从早到晚（同一时刻保留给的先后）。 */
  steps: VintageStep[];
  first: VintageRelease;
  latest: VintageRelease;
  /** 最新 − 首次；只有一次发布是 null（没修订过，不写成 0）。 */
  revision: number | null;
};
/** 整理：丢掉非有限数，发布值按时刻排，没有发布值的统计期不要，统计期从旧到新。同一统计期给了两次会合并。 */
export declare function normalizeVintages(observations: readonly VintageObservation[]): VintageRow[];
/** 截至 asOf 时已知的值：发布时刻不晚于 asOf 的最后一次发布；那时还没发布过就是 null（那一期当时还不存在）。 */
export declare function knownAt(row: VintageRow, asOf: number): VintageStep | null;
/**
 * 「当时已知值」按什么口径取：给了 asOf 就是截至那一刻已知的最后一次发布；不给就是每一期的首次发布值
 * （发布当天市场看到的数，修订值都不算）。
 */
export declare function knownValue(row: VintageRow, asOf?: number): VintageStep | null;
type RevisionStats = {
  /** 修订过的期数（至少两次发布）。 */
  revised: number;
  /** 平均绝对修订；没有修订过是 null。 */
  meanAbs: number | null;
  /** 平均有符号修订（正 = 后来普遍上修）；没有修订过是 null。 */
  bias: number | null;
  /** 绝对值最大的那次修订。 */
  largest: {
    period: number;
    revision: number;
  } | null;
};
export declare function revisionStats(rows: readonly VintageRow[]): RevisionStats;
/** 图的纵向范围：所有发布值（首次、中间、最新，不只是两条线）都要画得下。 */
export declare function vintageExtent(rows: readonly VintageRow[]): readonly [number, number];
type VintageMode = 'known' | 'latest' | 'both';
type VintageSeriesLabels = {
  /** 图的读屏名。 */
  chart: string;
  /** 切换三个选项那一组的读屏名与各选项的字。 */
  mode: string;
  known: string;
  latest: string;
  both: string;
  /** 修订幅度小图的名字（也是读屏名）。 */
  revisions: string;
  /** 读数里「累计修订」那一行的名字。 */
  revision: string;
  /** 给了 asOf、这一期当时还没发布时，读数里写什么。 */
  notYet: string;
  /** 顶上四个读数的名字。 */
  stats: {
    revised: string;
    meanAbs: string;
    bias: string;
    largest: string;
  };
  /** 没有数据时写的字。 */
  empty: string;
};
type VintageSeriesProps = ChartViewProps & Omit<ChartStatusProps, 'emptyText'> & {
  observations: readonly VintageObservation[];
  labels: VintageSeriesLabels;
  /** 统计期写成什么（横轴、读数标题、表格第一列）。 */
  formatPeriod: (period: number) => string;
  /** 发布时刻写成什么。 */
  formatAt: (at: number) => string;
  formatValue: (value: number) => string;
  /** 变化与修订写成什么（带正负号）。 */
  formatDelta: (delta: number) => string;
  /** 「当时已知」取截至这一刻的最后一次发布；不给取每期首次发布值。 */
  asOf?: number;
  defaultMode?: VintageMode;
  /** 主图高（px）；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
  chartHeight?: number | 'fill';
  /** 联动组：同组的图共用十字线时刻（按 period 对齐）。 */
  linkGroup?: string | null;
  /** 右上小标，例「演示数据」。 */
  badge?: string;
  className?: string;
};
export declare function VintageSeries({ observations, labels, formatPeriod, formatAt, formatValue, formatDelta, asOf, defaultMode, chartHeight, badge, linkGroup, loading, loadingText, emptyDescription, error, className, actionLabels, tableLabel, tableHead, source, onExport, onFullscreen, onCopyImage }: VintageSeriesProps): import("react").JSX.Element;
type SeasonalPoint = {
  /** Slot on the 366-day calendar: 0 is 1 January, 59 is 29 February, 60 is 1 March, 365 is 31 December. */
  day: number;
  /** Change from the year's base, in percent (1.5 means +1.5%). */
  pct: number;
};
type SeasonalYear = {
  /** Calendar year. */
  year: number;
  /** Points of the year by day, ascending. */
  points: readonly SeasonalPoint[];
};
/** 传给 SeasonalChart 的一年：比 SeasonalYear 多允许缺数据，pct 为 null 是这一天没数（按 gaps 画，默认断开）。SeasonalYear 仍可直接传。 */
type SeasonalInputYear = {
  year: number;
  points: readonly {
    day: number;
    pct: number | null;
  }[];
};
/**
 * 按年切开并换成相对年初基准的涨跌幅：points 是从旧到新的 { time, value }；不是有限数的点跳过；同一天有几个点取最后一个（收盘）。
 * 基准是上一年最后一天的收盘价；数据里没有上一年（或那个价是 0）时用这一年第一个价；基准是 0 时整年没法比，不要这一年。
 * day 是 366 格日历的格（calendarDay）。按年份从早到晚。
 */
export declare function seasonalSeries(points: readonly {
  time: number;
  value: number;
}[], offsetMs?: number): SeasonalYear[];
type SeasonalChartLabels = {
  /** Accessible name of the chart (it is a slider over the days when focused). */
  chart: string;
  /** Accessible name of the row of year toggles. */
  legend: string;
  /** Twelve month names for the axis and the readout title, written by the caller. */
  months: readonly string[];
  /** Text in place of the chart when there is no year with at least two points. */
  empty: string;
  /** Name of the folded legend entry for the years past the seventh, given how many there are (for example "Other (3)"); without it the legend does not fold. */
  other?: (count: number) => string;
  /** One line telling that Alt plus click shows only one year; read by screen readers on every year toggle. */
  hint?: string;
  /** Head of the month column in the table view; empty when omitted. */
  month?: string;
};
type SeasonalChartProps = Omit<ChartStatusProps, 'emptyText'> & {
  /** Years to overlay, each with its points by slot of the 366-day calendar (build them with seasonalSeries); a point's pct may be null where data is missing. */
  years: readonly SeasonalInputYear[];
  /** Year drawn bold; the latest year by default. */
  highlight?: number;
  /** Years hidden at first render (uncontrolled); the legend toggles them. */
  defaultHidden?: readonly number[];
  /** Years hidden (controlled): with it the caller owns the legend state and defaultHidden is ignored. */
  hidden?: readonly number[];
  /** Called with the new list of hidden years when the legend changes; the last visible year cannot be hidden. */
  onHiddenChange?: (hidden: number[]) => void;
  /** Height of the plot in pixels, 220 by default; 'fill' takes the height of the container (give it a definite height). */
  height?: number | 'fill';
  /** Where the legend goes: auto (default) puts it on the right when the chart is wide enough and below when narrow. */
  legendPosition?: ChartLegendPosition;
  /** Number of decimals of the percentages in the readout and table, 2 by default. */
  digits?: number;
  /** Texts for screen readers, month names and the empty state, written by the caller (required). */
  labels: SeasonalChartLabels;
  /** Names of the chart actions at the top right (table view, export, fullscreen); no actions when omitted. */
  actionLabels?: ChartActionsLabels;
  /** Accessible name of the table view (one row per month, one column per shown year); labels.chart when omitted. */
  tableLabel?: string;
  /** Export button of the chart actions; no button when omitted. */
  onExport?: () => void;
  /** Fullscreen button of the chart actions; no button when omitted. */
  onFullscreen?: () => void;
  /** Small line under the chart (source, how the change is measured), written by the caller. */
  source?: string;
  /** Readout rows: shared (default) lists every year on that day; nearest lists only the year closest to the pointer. */
  tooltipMode?: TooltipMode;
  /** How missing values (pct null) are drawn: 'break' (default), 'connect', or { maxGap: n } points. */
  gaps?: GapMode;
  /** Extra class name on the root. */
  className?: string;
};
export declare function SeasonalChart({ years, highlight, defaultHidden, hidden: hiddenProp, onHiddenChange, height, legendPosition, digits, labels, source, actionLabels, tableLabel, onExport, onFullscreen, tooltipMode, gaps, loading, loadingText, emptyDescription, error, className }: SeasonalChartProps): import("react").JSX.Element;
type ValuationBandLabels = {
  chart: string;
  actions: ChartActionsLabels;
  table: string;
  /** 表格第一列（横轴）的表头。 */
  x: string;
  price: string;
  /** 倍数的名字（PE、PB）。 */
  multiple: string;
  /** 一条带的名字（「P25 · 18.2x」）。 */
  band: (q: number, level: number | null) => string;
  /** 当前分位的读数（「当前分位 P63」）。 */
  percentile: (p: number) => string;
  /** 没有可用倍数时写什么。 */
  empty: string;
};
type ValuationBandProps = {
  prices: readonly (number | null)[];
  /** 与 prices 同长的估值倍数序列（PE 或 PB）。 */
  multiples: readonly (number | null)[];
  /** 分位档（0..1，从低到高）；默认 10 / 25 / 50 / 75 / 90。 */
  quantiles?: readonly number[];
  labels: ValuationBandLabels;
  formatPrice: (value: number) => ChartValueText;
  formatMultiple: (value: number) => string;
  formatX: (index: number) => string;
  title?: ReactNode;
  source?: ReactNode;
  height?: number;
  onExport?: () => void;
  onFullscreen?: () => void;
  onCopyImage?: (chart: HTMLElement) => void;
  className?: string;
};
export declare function ValuationBand({ prices, multiples, quantiles, labels, formatPrice, formatMultiple, formatX, title, source, height, onExport, onFullscreen, onCopyImage, className }: ValuationBandProps): import("react").JSX.Element;
type StreamgraphProps = {
  /** Accessible chart title. */
  label: string;
  /** Shared time labels, at least two. */
  ticks: readonly string[];
  /** Uniquely named layers with one nonnegative amount per tick. */
  series: readonly {
    name: string;
    values: readonly number[];
    color?: string;
  }[];
  /** Center the stream or stack from zero. */
  offset?: 'center' | 'zero';
  /** Format a single layer value. */
  format?: (value: number) => string;
  /** Message for missing series or an incomplete time axis. */
  empty: string;
};
/** 参考 https://uiarc.dev/components/streamgraph 。同一时间轴上各层的非负贡献。 */
export declare function Streamgraph({ label, ticks, series, offset, format, empty }: StreamgraphProps): import("react").JSX.Element;
type BeeswarmDatum = {
  /** Stable across metric, group and data changes. */
  id: string;
  label: string;
  category: string;
  values: Readonly<Record<string, number>>;
  groups?: Readonly<Record<string, string>>;
};
type BeeswarmMetric = {
  key: string;
  label: string;
  scale?: 'linear' | 'log';
  format?: (value: number) => string;
  formatTick?: (value: number) => string;
};
type BeeswarmCategory = {
  key: string;
  label: string;
  color?: string;
};
type SwarmGrouping = {
  by?: string | null;
  order?: Readonly<Record<string, readonly string[]>>;
};
type SwarmRange = readonly [number, number];
type SwarmInteraction = {
  brush?: SwarmRange | null;
  defaultBrush?: SwarmRange | null;
  onBrushChange?: (range: [number, number] | null, selected: BeeswarmDatum[]) => void;
  hiddenCategories?: readonly string[];
  defaultHiddenCategories?: readonly string[];
  onHiddenCategoriesChange?: (keys: string[]) => void;
  selectedId?: string | null;
  onSelect?: (item: BeeswarmDatum) => void;
};
type BeeswarmProps = {
  /** Accessible name for the plot and data table. */
  label: string;
  /** Each observation needs a stable, unique id. */
  data: readonly BeeswarmDatum[];
  /** Choose a numeric measure and its value and tick formatters. */
  metrics: readonly BeeswarmMetric[];
  /** Active metric key. Changing this clears the brush. */
  metric: string;
  /** Colors are assigned from the full category order. */
  categories: readonly BeeswarmCategory[];
  /** Split into rows with a common value axis. */
  grouping?: SwarmGrouping;
  /** Configure the plot height, legend, empty label and summary. */
  presentation?: {
    /** Height of the plot in pixels, excluding the optional legend and summary. */
    height?: number;
    variant?: 'compact' | 'full';
    legend?: 'hidden' | 'visible';
    emptyLabel?: string;
    summarize?: (items: BeeswarmDatum[], brushed: boolean) => string;
    className?: string;
  };
  /** Pass brush: null to clear a controlled selection. Range endpoints are inclusive. */
  interaction?: SwarmInteraction;
};
/** Packed distribution with one stable dot per observation, a shared value axis and an inclusive range brush. */
export declare function Beeswarm({ label, data, metrics, metric, categories, grouping, presentation, interaction }: BeeswarmProps): import("react").JSX.Element;
type BranchGraphNode = {
  /** Stable across inserts, merges and moves. */
  id: string;
  /** Direct parents, not the preceding rows. Missing parents stay outside this view. */
  parentIds: readonly string[];
  /** Zero-based lane. Several events may share a lane. */
  lane: number;
  label: string;
  tag?: string;
  color?: string;
  detail?: string;
  value?: string;
  time?: string;
  description?: string;
};
type BranchGraphProps = {
  /** Accessible name for the event list. */
  label: string;
  /** In display order, normally newest first. Each node has a unique id. */
  nodes: readonly BranchGraphNode[];
  /** Omit for local selection. Null explicitly clears controlled selection. */
  selectedId?: string | null;
  /** Open a node by its stable id. */
  onSelect?: (id: string) => void;
  /** Message shown when there are no nodes. */
  empty?: string;
  /** Row height in CSS pixels. Defaults to 44. */
  rowHeight?: number;
  /** Turn off graph transitions locally. MotionPreference still applies. */
  enableAnimation?: boolean;
  /** Additional class for the root element. */
  className?: string;
};
/** A compact graph of related events. Edges follow parent ids, even when rows move. */
export declare function BranchGraph({ label, nodes, selectedId, onSelect, empty, rowHeight, enableAnimation, className }: BranchGraphProps): import("react").JSX.Element;
type HandoffAgent = {
  id: string;
  name: string;
  /** A caller-owned mark takes precedence over the animated dot glyph. */
  mark?: ReactNode;
  glyph?: 'merge' | 'orbit' | 'grid' | 'pulse';
};
type Handoff = {
  /** Stable identity for retaining the step across updates to a live trace. */
  id?: string;
  from: string;
  to: string;
  note: string;
  /** Original duration, in seconds. Zero-duration events remain selectable. */
  seconds: number;
  /** Amount carried by this step. Controls the width of its dot band. */
  value: number;
  unit?: string;
};
type AgentHandoffsProps = {
  /** Visible heading and accessible name. */
  title: string;
  /** Nodes in reading order. Forward paths run above the nodes, return paths below. */
  agents: readonly HandoffAgent[];
  /** Ordered transfers between distinct nodes. */
  handoffs: readonly Handoff[];
  /** Accessible control names and optional empty-state text. */
  labels: {
    play: string;
    pause: string;
    replay: string;
    seek: string;
    empty?: string;
  };
  /** Time values use original seconds. Set duration to fit the trace to a presentation in wall-clock seconds, or speed for original seconds per second (default 14). */
  playback?: {
    time?: number;
    defaultTime?: number;
    onTimeChange?: (seconds: number) => void;
    duration?: number;
    speed?: number;
    formatTime?: (seconds: number) => string;
    formatValue?: (value: number) => string;
  };
  /** User committed a step with the rail or keyboard. Playback does not change the app selection. */
  onSelect?: (index: number, handoff: Handoff) => void;
  /** Additional class for the root element. */
  className?: string;
  /** Additional styles for the root element. */
  style?: CSSProperties;
};
/** Scrubbable, user-initiated playback of a sequence of handoffs. */
export declare function AgentHandoffs({ agents, handoffs, labels, title, playback, onSelect, className, style }: AgentHandoffsProps): import("react").JSX.Element;
/** One line of LineChart. */
type LineSeries = KpiSeries & {
  /** solid (default), dashed (a target or a previous period) or area (dot texture down to zero, or to the bottom when zero is off the axis). */
  variant?: 'solid' | 'dashed' | 'area';
};
/** One set of bars in BarChart; several sets stand side by side in each category. */
type BarSeries = Omit<KpiSeries, 'unit'> & {
  /** Diverging colours: 'sign' colours each bar by its own sign; a list gives the tone of each bar. Without it bars take the series colour. */
  tones?: 'sign' | readonly Tone[];
};
/** The x axis and the point being read. */
type XyAxis = {
  /** One short label per point; as many as fit are written, counted back from the latest. An empty string stays blank. */
  labels: readonly string[];
  /** Longer names for the tooltip and screen readers; falls back to labels. */
  titles?: readonly string[];
  /** One time (ms) per point, ascending; needed for linkGroup. */
  times?: readonly number[];
  /** Charts in the same link group share the crosshair time. */
  linkGroup?: string | null;
  /** Controlled point index; null when nothing is marked. */
  index?: number | null;
  /** Called when the marked point changes (pointer, keys, Esc). */
  onIndexChange?: (index: number | null) => void;
};
/** Plot area options shared by LineChart and BarChart. */
type XyPlotOptions = {
  /** Plot height in pixels (default 160), or 'fill' to take the height of the container and drop parts as it gets short. */
  height?: number | 'fill';
  /** How values are written; a series' own format wins in the tooltip. */
  format?: (value: number) => string;
  /** shared (default) lists every series at the point; nearest only the one closest to the pointer. */
  tooltip?: TooltipMode;
  /** Point and range thresholds from the chart contract, such as a target; values are in the unit of the left axis. */
  thresholds?: readonly ChartThresholdSpec[];
  /** Name of a mean line across the first visible series, on that series' own axis, such as "Mean"; omit for no line. */
  average?: string;
};
type LinePlotOptions = XyPlotOptions & {
  /** How missing values (null) are drawn: 'break' (default), 'connect' or { maxGap: n }. */
  gaps?: GapMode;
};
/** The shared interactive legend. */
type XyLegend = {
  /** Texts, written by the caller. */
  labels: ChartLegendLabels;
  /** auto (default) puts it on the right when wide enough and below when narrow. */
  position?: ChartLegendPosition;
  /** Controlled hidden series keys. */
  hidden?: readonly string[];
  /** Series hidden at first (uncontrolled). */
  defaultHidden?: readonly string[];
  /** Called with the new hidden keys; at least one series always stays. */
  onHiddenChange?: (hidden: string[]) => void;
};
type XyChartProps<S, P> = {
  /** Accessible name of the chart. */
  label: string;
  /** X axis: labels, times, link group and the controlled point. */
  x: XyAxis;
  /** Series in drawing order; null values are missing, not zero. */
  series: readonly S[];
  /** Plot height, value format, tooltip mode, thresholds and mean line. */
  plot?: P;
  /** Interactive legend; without it several series are listed statically. */
  legend?: XyLegend;
  /** Loading, empty and error states. */
  status?: ChartStatusProps;
  /** Table view (always present), export, full screen and source line. */
  view: SeriesTableViewProps;
  /** Extra class name on the root. */
  className?: string;
};
type LineChartProps = XyChartProps<LineSeries, LinePlotOptions>;
/** PageUp / PageDown 走六分之一（取自 Arc）。 */
export declare function LineChart({ series, ...rest }: LineChartProps): import("react").JSX.Element;
type BarChartProps = XyChartProps<BarSeries, XyPlotOptions>;
/** PageUp / PageDown 走七格（一周，取自 Arc）。 */
export declare function BarChart({ series, ...rest }: BarChartProps): import("react").JSX.Element;
/** One part of the whole. */
type DonutItem = {
  /** Stable key. */
  key: string;
  /** Name in the legend, centre and table. */
  label: string;
  /** Size of the part; only positive finite values are drawn. */
  value: number;
  /** CSS color; defaults to the series palette in order. */
  color?: string;
};
/** Every text and number format, written by the caller. */
type DonutLabels = {
  /** Centre label at rest, above the total. */
  total: string;
  /** Name of the folded small parts; without it nothing is folded. */
  other?: string;
  /** Texts of the shared legend. */
  legend: ChartLegendLabels;
  /** How a value is written. */
  value?: (value: number) => string;
  /** How a share (0..1) is written; defaults to one decimal, such as 12.3%. */
  share?: (share: number) => string;
};
type DonutLayout = {
  /** Diameter in pixels (default 208, shrinks in a narrow container), or 'fill' to follow the container's height. */
  size?: number | 'fill';
  /** Ring thickness in pixels (default 24). */
  thickness?: number;
  /** Parts below this share fold into "other" (default 0.04). */
  groupBelow?: number;
  /** Most segments drawn, counting "other" (default 6). */
  maxSegments?: number;
};
/** Selected and hidden parts; each is controlled when its value is given. */
type DonutSelection = {
  /** Selected part, or null. */
  active?: string | null;
  defaultActive?: string | null;
  onActiveChange?: (key: string | null) => void;
  /** Hidden parts; the rest of the ring redistributes. */
  hidden?: readonly string[];
  defaultHidden?: readonly string[];
  onHiddenChange?: (hidden: string[]) => void;
};
type DonutChartProps = {
  /** Accessible name of the chart. */
  label: string;
  /** Parts of the whole, in ring order from the top clockwise. */
  items: readonly DonutItem[];
  /** Texts and number formats. */
  labels: DonutLabels;
  /** Size, thickness and folding of small parts. */
  layout?: DonutLayout;
  /** Selected and hidden parts, controlled or not. */
  selection?: DonutSelection;
  /** Loading, empty and error states. */
  status?: ChartStatusProps;
  /** Table view (always present; tableHead is name, value, share), export, full screen and source line. */
  view: ChartViewProps;
  /** Extra class name on the root. */
  className?: string;
};
export declare function DonutChart({ label, items, labels, layout, selection, status: statusProps, view, className }: DonutChartProps): import("react").JSX.Element;
/** One item of the bar. */
type ContributionPart = {
  /** Stable key; also what `active` and `onActive` speak. */
  key: string;
  /** Name read by screen readers and shown by callers next to the bar. */
  label: string;
  /** Points this item contributes; `null` (or a non-finite number) means missing: not drawn, takes no length. */
  value: number | null;
  /** Segment color, a CSS value (use tokens: `var(--series-2)`, or `TONE_SAFE_SERIES`). */
  color: string;
};
/** A drawn segment, in fractions of the full bar (0–1). */
type ContributionSegment = {
  key: string;
  label: string;
  color: string;
  value: number;
  /** Where the segment starts, 0–1 of the bar. */
  start: number;
  /** Drawn length, 0–1 of the bar (cut at the end of the bar when the total is over the full score). */
  width: number;
  /** The segment was cut short by the end of the bar. */
  clipped: boolean;
};
type ContributionLayout = {
  segments: ContributionSegment[];
  /** Sum of the positive, finite values (what the colored segments add up to before clipping). */
  positive: number;
  /** Sum of the negative values, as a positive number (0 when none). */
  deduction: number;
  /** Net score: positive − deduction. */
  net: number;
  /** The positive sum is over the full score: the bar is full and the rest is cut off. */
  overflow: boolean;
  /** The hatched part that the negatives take back, 0–1 of the bar; `null` when there are no negatives. */
  deducted: {
    start: number;
    width: number;
  } | null;
  /** Keys of missing parts (null or not finite). */
  missing: string[];
  /** Keys of parts that are on the bar's data but have no drawn length (zero, negative, or past the end). */
  hidden: string[];
};
/** Lays the parts out end to end on a bar whose full length is `max` points. A `max` that is not a positive finite number draws nothing. */
export declare function layoutContribution(parts: readonly ContributionPart[], max: number): ContributionLayout;
/** Words for the bar's accessible name; every string comes from the caller (the defaults are English). */
type ContributionBarLabels = {
  /** One item that has a value: name and formatted points. */
  part: (label: string, value: string) => string;
  /** One missing item. */
  missing: (label: string) => string;
  /** Joins the whole bar's name and the items. */
  join: (label: string, items: readonly string[]) => string;
};
export declare const defaultContributionBarLabels: ContributionBarLabels;
/** Default number format for the accessible name: one decimal, no trailing `.0`. */
export declare const formatContribution: (value: number) => string;
/** The accessible name: the bar's own name, then every item in order with its points (missing ones say so). */
export declare function describeContribution(label: string, parts: readonly ContributionPart[], labels?: ContributionBarLabels, format?: (value: number) => string): string;
type ContributionBarProps = {
  /** Items in drawing order; each segment's length is its value divided by `max`. */
  parts: readonly ContributionPart[];
  /** Full score: the whole bar's length in points. */
  max: number;
  /** The bar's words: `label` is the accessible name (e.g. "Leader score 72, from 5 of 6 items"; the items and their points are appended), `labels` the words for the accessible name and the live readout (defaults are English), `formatValue` formats points in the accessible name (one decimal by default). */
  text: {
    label: string;
    labels?: Partial<ContributionBarLabels>;
    formatValue?: (value: number) => string;
  };
  /** Key of the segment being looked at: it stays solid and the others dim. `null` or unknown keys dim nothing. */
  active?: string | null;
  /** Called when the pointer moves onto a segment or off the bar, and on keyboard focus and arrow keys; the target is the segment or the bar (null when leaving). Giving it makes the bar focusable. */
  onActive?: (key: string | null, target: HTMLElement | null) => void;
  /** Extra class on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: CSSProperties;
};
export declare function ContributionBar({ parts, max, text: { label, labels, formatValue }, active, onActive, className, style }: ContributionBarProps): import("react").JSX.Element;
/** 固定栏占去的高度：顶上多少、底下多少（px）。 */
type OverlayInsets = {
  readonly top: number;
  readonly bottom: number;
};
type Side = 'top' | 'bottom' | 'left' | 'right';
type Box = {
  readonly top: number;
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
};
/** The four number columns, as text the caller has already formatted. */
type BreakdownValues = {
  raw: string;
  score: string;
  weight: string;
  contribution: string;
};
/** One row of the card. */
type BreakdownRow = {
  /** Same key as the bar's part: the row whose key equals `active` is highlighted. */
  key: string;
  /** Item name. */
  label: string;
  /** Swatch color, the same as the bar's segment. */
  color: string;
  /** The numbers; ignored when `missing` is given. */
  value?: BreakdownValues;
  /** The whole text of a missing row (e.g. "Missing, not scored: no data"); when given the row spans the number columns. */
  missing?: string;
};
type BreakdownCardProps = {
  /** Heading on the left, e.g. the stock's name. */
  title: string;
  /** Heading on the right, e.g. "Score 72 · from 5/6 items". */
  summary: string;
  /** The table: rows in the bar's order, and column headings for the four number columns. */
  table: {
    rows: readonly BreakdownRow[];
    heads: BreakdownValues;
  };
  /** Key of the row to highlight (the segment under the pointer or keyboard). */
  active?: string | null;
  /** Footnote under the table. */
  note?: string;
  /**
   * Where to sit: `anchor` is the element to sit next to (the card measures it and itself and places itself with
   * `placeBreakdownCard`, fixed, 16 px inside the viewport), `side` the preferred side of the anchor, `id` for
   * `aria-describedby` on the bar. Without `anchor`, give `left` / `top` through `style`.
   */
  placement?: {
    anchor?: Element | null;
    side?: Side;
    id?: string;
  };
  /** Extra class on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: CSSProperties;
};
export declare function BreakdownCard({ title, summary, table: { rows, heads }, active, note, placement, className, style }: BreakdownCardProps): import("react").JSX.Element;
type BreakdownCardPlacement = {
  /** Viewport x of the card's left edge (for `position: fixed`). */
  left: number;
  /** Viewport y of the card's top edge. */
  top: number;
  /** Which side of the anchor the card ended up on. */
  side: Side;
};
/**
 * Where to put a fixed card of `size` next to `anchor` (a viewport rect, e.g. `segment.getBoundingClientRect()`) so it stays
 * 16 px inside the viewport (and clear of sticky bars given as `insets`): tries `side` first (default below), flips when there is
 * no room, then slides back inside.
 */
export declare function placeBreakdownCard(anchor: Box, size: {
  width: number;
  height: number;
}, viewport: {
  width: number;
  height: number;
}, side?: Side, insets?: OverlayInsets): BreakdownCardPlacement;
/**
 * 跟涨跌色放在一起时的分类色顺序（KatanaUI #484，KATANAview #2857 审阅）：红涨绿跌、绿涨红跌两种设置下都不会被读成涨跌。
 * 量法：OKLab 距离，跟三套主题（Graphite、Console、Paper）里的涨跌色（signal-red / signal-green）比，取最近的那个。
 * series-1 橙红（离红 0.07–0.10）、series-7 玫红（0.06–0.09）、series-3 绿（离绿 0.04–0.13）不用；
 * 留下的按「离涨跌色最近距离」与「前后两色彼此分得开」排：蓝 series-2（≥ 0.19）、黄 series-5（≥ 0.147）、紫 series-4（≥ 0.21）、
 * 浅灰 --k-content-body-foreground（≥ 0.18）；青 series-6 排第 5：Console、Paper 里离绿 ≥ 0.18，但 Graphite 离铬绿 #5fae8c 只有 0.092
 * （色相差 50°，跟 series-3 的 0.083 差不多），不到五类别用它。第 6 个起一律 series-other（深灰，≥ 0.18），当「其他」。
 * 平盘灰 --k-tone-flat-foreground 不在里面：那是「平」的意思。数值与理由也写在文档站「基础 → 颜色」页。
 */
export declare const TONE_SAFE_SERIES: readonly ['var(--series-2)', 'var(--series-5)', 'var(--series-4)', 'var(--k-content-body-foreground)', 'var(--series-6)'];
/** 跟 assignSeries 一样按完整列表的次序分色，但只用 TONE_SAFE_SERIES：第 6 个起折进 series-other。 */
export declare function assignToneSafeSeries(keys: readonly string[]): Record<string, string>;
export { AUTO_SIZE, type AgentHandoffsProps, type Attempt, type AttemptStatus, type BarChartProps, type BarSeries, type BeeswarmCategory, type BeeswarmDatum, type BeeswarmMetric, type BeeswarmProps, type BranchGraphNode, type BranchGraphProps, type BreakdownCardPlacement, type BreakdownCardProps, type BreakdownRow, type BreakdownValues, BrushChart, type BrushChartProps, type BrushLabels, BrushStrip, type BrushStripProps, type BrushWindow, type CalendarCategory, type CalendarDay, type CalendarEvent, type CalendarHeatmapProps, type CalendarItem, type ChangeItem, type ChangeSummaryProps, ChangeText, type ChangeVerdict, type CompactFormat, type CompactNumber, CompanyProfile, type CompanyProfileFact, type CompanyProfileLabels, type CompanyProfileProps, type ConnectedScatterProps, ConsensusBlock, type ConsensusBlockProps, type ConsensusParty, type ConsensusState, type ConsensusVerdict, type ContributionBarLabels, type ContributionBarProps, type ContributionLayout, type ContributionPart, type ContributionSegment, type CrossRateQuote, CrossRates, type CrossRatesLabels, type CrossRatesProps, type DecimalFieldLabels, type DecimalFieldProps, DistributionBars, type DistributionBarsProps, type DistributionBin, type DistributionTone, type DistributionTotals, type DividendEvent, type DonutChartProps, type DonutItem, type DonutLabels, type DonutLayout, type DonutSelection, type DownLadderLabels, type DrawdownSegment, type EarningsEvent, type EarningsLink, type EarningsSession, type EconomicCategory, type EconomicEvent, type EconomicImportance, EquityCurve, type EquityCurveInputPoint, type EquityCurveLabels, type EquityCurvePoint, type EquityCurveProps, type EventCalendarLabels, type EventCalendarProps, type ExcursionAxis, type ExcursionKind, type ExcursionPoint, type ExcursionSummary, type ExcursionTrade, type ExcursionUnit, type ExperimentCardLabels, type ExperimentCardProps, type ExperimentMetric, type ExperimentVariant, type FlowCellState, type FlowDivergenceGauge, type FlowDomGauge, type FlowGaugeData, FlowGauges, type FlowGaugesProps, type FlowKind, type FlowLayout, type FlowLayoutFailure, type FlowLayoutOptions, type FlowLink, type FlowNode, type FlowSankeyLabels, type FlowSankeyProps, type FlowSignedGauge, type GateCheck, type GateOp, type GateState, type GateSummary, type Handoff, type HandoffAgent, type HeatTerrainLabels, type HeatTerrainProps, type HeatTerrainSelection, type HeatmapColorBy, type HeatmapDisplayLabels, type HeatmapItem, type HeatmapScheme, type HeatmapSizeBy, type HeatmapTitleMode, type HeatmapValueMode, type HorizonAxis, type HorizonChartProps, type HorizonLegendProps, type HorizonRow, type IpoEvent, type KeyStatItem, KeyStats, type KeyStatsProps, type KpiChartProps, type KpiScale, type KpiSeries, type LadderBreadth, type LadderDirection, type LadderDownSummary, type LadderHistory, type LadderItem, type LadderLevel, type LadderStatus, type LaidLink, type LaidNode, type LegacyPeerItem, type LegacyWatchlistRow, type LimitLadderLabels, type LimitLadderProps, type LineChartProps, type LinePlotOptions, type LineSeries, type MaeMfeScatterLabels, type MaeMfeScatterProps, type MarketHeatmapLabels, type MarketHeatmapProps, type MatrixHeatCell, type MatrixHeatColumn, type MatrixHeatLabels, type MatrixHeatProps, type MatrixHeatRow, type MatrixHeatScale, type MatrixHeatSort, Meter, type MeterDisplay, type MeterProps, type MeterTone, MetricCard, MetricCardGrid, type MetricCardGridProps, type MetricCardProps, type MetricChange, type MetricRange, type MetricStage, type MetricTrendTone, type ParallelAttemptsLabels, type ParallelAttemptsProps, type ParamPoint, type ParamRamp, type ParamScatterProps, type ParamSurfaceHeatmapProps, type ParamSurfaceLabels, PeerCards, type PeerCardsLabels, type PeerCardsProps, type PeerItem, type PercentileBandLabels, type PercentileBandProps, type PercentilePoint, type PerformanceItem, PerformanceStrip, type PerformanceStripProps, type PeriodCell, type PeriodReturnsLabels, type PeriodReturnsTableProps, type PeriodRow, type PeriodUnit, type PivotRow, type PivotTable, PnlText, type PriceFallback, type PriceFormat, type QuantileLayer, type QuantileLayersLabels, type QuantileLayersProps, type QuantileStat, type QuantityUnits, type RadarAxis, type RadarChartProps, type RadarPoint, type RadarShape, type RadarTone, type RatingGroup, type RatingLevel, type RatingRow, RatingText, type RatingTextProps, type RatingVerdict, RegimeBand, type RegimeBandProps, type RegimeColor, type RegimeSegment, type RegimeState, RegimeStrip, type RegimeStripProps, type ReturnSample, type RevisionStats, type RidgeGroup, type RidgeStats, type RidgelineProps, type RobustnessCheck, type RobustnessGateLabels, type RobustnessGateProps, type ScatterPoint, type ScatterSeries, type SeasonalChartLabels, type SeasonalChartProps, type SeasonalPoint, type SeasonalYear, type SizeFormat, type SlopeChartProps, type SlopeItem, type SlopeMode, type SlopeRow, SparkTile, type SparkTileProps, type SparkTileState, type StreamgraphProps, type SurfaceGoal, type SurfaceGrid, type SurfaceMetric, type SurfaceNeighborhood, type SurfaceParam, type SurfacePoint, SymbolInfo, type SymbolInfoProps, type SymbolInfoRange, type SymbolInfoStatus, SymbolOverview, type SymbolOverviewItem, type SymbolOverviewLabels, type SymbolOverviewProps, type SymbolOverviewRange, TechnicalRating, type TechnicalRatingLabels, type TechnicalRatingProps, type TechnicalRatingTimeframe, type TerrainView, type ThemeHeatCell, type ThemeHeatMatrixLabels, type ThemeHeatMatrixProps, type ThemeHeatPos, type ThemeHeatRow, type Tone, type TwoWayRankItem, type TwoWayRankProps, type TwoWayRankSide, type UnderwaterChartLabels, type UnderwaterChartProps, type UnderwaterPoint, UpFlatDownBar, type UpFlatDownBarLabels, type UpFlatDownBarProps, type UpFlatDownCounts, type ValuationBandLabels, type ValuationBandProps, type VintageMode, type VintageObservation, type VintageRelease, type VintageRow, type VintageSeriesLabels, type VintageSeriesProps, type VintageStep, type WalkForwardMatrixLabels, type WalkForwardMatrixProps, type WalkForwardMode, type WalkForwardSummary, type WalkForwardWindow, Watchlist, type WatchlistLabels, type WatchlistProps, type WatchlistRow, type WatchlistSort, type WatchlistSortKey, type XyAxis, type XyChartProps, type XyLegend, type XyPlotOptions, changedTail, compactNumber, compactParts, countConsensus, decimalsOfTick, defaultUpFlatDownBarLabels, distributionBarHeight, distributionTotals, formatCompact, formatCompactNumber, formatCount, formatPercentChange, formatPerformance, formatPrice, formatQuantity, formatVolume, metricStageIndex, metricTrendTone, nextSort, sortRows, stepDecimal, toneOf, upFlatDownShares };
