// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { SeverityExt } from "./severity.js";
import "./index.js";
import { Tone } from "./tone.js";
import { FormatPrice, QuoteRow, QuoteTone } from "./watchlist.js";
import { ChartStatusProps } from "./series-geometry.js";
import { SparkTileState } from "./spark-tile.js";
import { AriaAttributes, CSSProperties, ComponentProps, ReactNode } from "react";
/** 涨跌幅：value 已经是百分数（1.5 就是 1.5%），写成「+1.50%」，涨跌色跟 data-updown。位数由调用方传。 */
export declare function ChangeText({ value, digits, arrow, flash, ...rest }: {
  /** A percentage already (1.5 means 1.5%). */
  value: number;
  /** Number of decimal places. */
  digits?: number;
  /** Put an up or down triangle before the text (none for flat) so direction does not rely on color alone. */
  arrow?: boolean;
  /** Flash up or down color when value changes (for numbers that update live; off by default so static tables stay still). */
  flash?: boolean;
} & Omit<ComponentProps<'span'>, 'children'>): import("react").JSX.Element;
/**
 * 盈亏文字：children 是调用方格式化好的字（币种、位数、符号都由调用方定），value 只用来定方向。
 * 方向不是由 value 的符号推出来的时候（例：亏损额写成正数）传 tone 盖掉。
 */
export declare function PnlText({ value, tone, arrow, flash, as, children, ...rest }: {
  /** Only decides the direction; 0, empty and unparseable values count as flat. */
  value: number | string | null | undefined;
  /**
   * Overrides the direction when it is not given by the sign of value (a loss written as a positive number, say).
   */
  tone?: Tone;
  /** Put an up or down triangle before the text. */
  arrow?: boolean;
  /** Flash up or down color when value changes (for numbers that update live; off by default so static tables stay still). */
  flash?: boolean;
  /** Which element to render. */
  as?: 'span' | 'strong';
  /** The text to show. */
  children: ReactNode;
} & Omit<ComponentProps<'span'>, 'children'>): import("react").JSX.Element;
export type RatingVerdict = 'sell' | 'neutral' | 'buy';
export type RatingGroup = {
  key: string;
  label: string;
  /** −1（强卖）到 1（强买）。 */
  value: number;
  counts: Record<RatingVerdict, number>;
};
export type RatingRow = {
  key: string;
  name: string;
  /** 属于哪一组（RatingGroup.key）；明细按组分节。不给的归到最后一节、不写节名。 */
  group?: string;
  /** 读数，调用方写好的文字（「54.20」）；没有写「—」。 */
  reading?: string;
  verdict: RatingVerdict;
};
export type PivotRow = {
  key: string;
  /** 行名（R3、R2、R1、P、S1、S2、S3）。 */
  label: string;
  /** 与 PivotTable.columns 一一对应；没有值写 null / undefined，画「—」。 */
  values: readonly (string | null | undefined)[];
};
export type PivotTable = {
  title: string;
  /** 列名（Classic、Fibonacci、Camarilla、Woodie、DM）。 */
  columns: readonly string[];
  rows: readonly PivotRow[];
};
export type TechnicalRatingTimeframe = {
  value: string;
  label: string;
};
export type TechnicalRatingLabels = {
  /** 五档的名字，从卖到买（强卖、卖、中性、买、强买）：刻度文字与仪表下的大字都用它。 */
  zones: readonly [string, string, string, string, string];
  /** 卖 / 中性 / 买：个数行与明细里的单项结论。 */
  verdict: Record<RatingVerdict, string>;
  /** 仪表下的指标总数，例「共 26 项指标」。 */
  total: (n: number) => string;
  columns: {
    name: string;
    reading: string;
    verdict: string;
  };
  /** 时间周期分段控件的读屏名。 */
  timeframe: string;
  /** 整件的读屏名。 */
  list: string;
  empty: string;
};
export type TechnicalRatingProps = {
  groups: readonly RatingGroup[];
  /** 指标明细，不给就只画仪表。 */
  rows?: readonly RatingRow[];
  labels: TechnicalRatingLabels;
  /** 放大居中的那一组（总评）的 key；不给取中间那一组。 */
  primary?: string;
  /** 枢轴点表（整宽，放在明细表下面）；不给就不画。读数由调用方算。 */
  pivots?: PivotTable;
  /** Timeframe choices of the switch above the gauges; no switch when omitted. */
  timeframes?: readonly TechnicalRatingTimeframe[];
  /** Selected timeframe value (controlled); the first one when omitted. */
  value?: string;
  /** Called with the timeframe value when the switch changes. */
  onValueChange?: (value: string) => void;
  /** Deprecated: use value. @deprecated Use value. */
  timeframe?: string;
  /** Deprecated: use onValueChange. @deprecated Use onValueChange. */
  onTimeframeChange?: (value: string) => void;
  /** 免责一句，由调用方写；件只留位置。 */
  disclaimer?: ReactNode;
  className?: string;
};
export declare function TechnicalRating({ groups, rows, labels, primary, pivots, timeframes, value, onValueChange, timeframe: legacyTimeframe, onTimeframeChange, disclaimer, className }: TechnicalRatingProps): import("react").JSX.Element;
export type MetricChange = {
  /** Stable id of the change row. */
  id?: string;
  /** Deprecated: use id. @deprecated Use id. */
  key?: string;
  /** Label such as "vs yesterday", written by the caller. */
  label: string;
  /** Change as a percentage (1.5 means 1.5%); null writes an em dash. */
  value: number | null;
};
export type MetricRange = {
  /** Stable id of the range (the value of the range switch). */
  id?: string;
  /** Deprecated: use id. @deprecated Use id. */
  key?: string;
  /** Text on the range button (1M). */
  label: string;
  /** Values of this range, oldest to newest; null is a gap; fewer than two values draws a dash. */
  values: readonly (number | null)[];
};
/** 走势线着色：direction 头尾涨跌（涨绿跌红）；neutral 中性灰白线（恐惧贪婪这类没有好坏方向的）；inverse 涨是坏（如 VIX），涨取跌色、跌取涨色；signed 线同 direction，另当前数值按自身正负上色（卡片专用）。 */
export type MetricTrendTone = 'direction' | 'neutral' | 'inverse' | 'signed';
/** 走势线的三态色：按 trendTone 与这一段的头尾。纯函数。 */
export declare function metricTrendTone(trend: MetricTrendTone, values: readonly (number | null)[]): QuoteTone;
export type MetricStage = {
  label: string;
  /** 这一档的下界与上界（跟 current 同一个单位）；最后一档的上界算在内。 */
  from: number;
  to: number;
};
/** 当前值落在哪一档：从低到高第一个 from ≤ value < to，最后一档含上界；落在所有档外返回 -1。纯函数。 */
export declare function metricStageIndex(stages: readonly MetricStage[], value: number | undefined | null): number;
type MetricCardLabels = {
  /** Accessible name of the range switch (card). */
  range?: string;
  /** Accessible name of the trend line, a whole sentence. */
  spark: string;
  /** Card: 标题悬停全名与口径，写在标题的 title 上。 */
  labelTitle?: string;
  /** Card: 缺值时写在破折号后（「— 原因」），同时作数值格的 title；不给仍只画破折号。 */
  missingReason?: string;
};
export type MetricCardProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & {
  /** card is the full metric card; tile is the compact KPI tile (formerly SparkTile). */
  variant?: 'card' | 'tile';
  /** Title of the readout (the card heading or the tile's dot-matrix tag). */
  label?: string;
  /** Deprecated: use label. @deprecated Use label. */
  title?: string;
  /** Formatted current value; null when there is no data. */
  value: string | null;
  /** Small text after the value. */
  unit?: string;
  /** Tile: when given the changed digits roll like an odometer. */
  rollValue?: number;
  /** One change as a percentage (1.5 means 1.5%); the tile shows it beside note. */
  changePct?: number;
  /** Card: several changes (vs day / week / month / year). */
  changes?: readonly MetricChange[];
  /** Trend values, oldest to newest: the tile's line, or the card's line when there are no ranges. */
  series?: readonly (number | null)[];
  /** Card: trend ranges (1M / 3M / 6M / 1Y); one range draws no switch. */
  ranges?: readonly MetricRange[];
  /** Card: the current range id (controlled). */
  range?: string;
  /** Card: the initial range id. */
  defaultRange?: string;
  /** Card: called with the range id when it changes. */
  onRangeChange?: (id: string) => void;
  /** How the line is colored: card direction / neutral / inverse, tile series / neutral. */
  trendTone?: MetricTrendTone | 'series';
  /** Accessible texts. */
  labels?: MetricCardLabels;
  /** Deprecated: use labels.range. @deprecated Use labels.range. */
  rangeLabel?: string;
  /** Deprecated: use labels.spark. @deprecated Use labels.spark. */
  sparkLabel?: string;
  /** Card: stage band from low to high; current is the raw value in the same unit. */
  stages?: readonly MetricStage[];
  /** Card: raw current value placed on the stage band. */
  current?: number;
  /** Card: source line. */
  source?: ReactNode;
  /** Card: update time line. */
  updatedAt?: ReactNode;
  /** Tile: threshold in the series unit, drawn as an amber dashed line. */
  threshold?: number;
  /** Tile: normal, near or over the threshold; also write it in note. */
  status?: SparkTileState;
  /** Tile: small text beside the change; near and over must say it here, not only by color. */
  note?: ReactNode;
  /** Tile: when given the whole tile is a button. */
  onSelect?: () => void;
  /** Tile: loading; the line's place shows a small spinner after 200ms (chart contract). */
  loading?: ChartStatusProps['loading'];
  /** Tile: text for screen readers while loading. */
  loadingText?: ChartStatusProps['loadingText'];
  /** Tile: one line in the line's place when there is no data; without it a dash, as before. */
  emptyText?: ChartStatusProps['emptyText'];
  /** Tile: second line of the empty state (shown on hover). */
  emptyDescription?: ChartStatusProps['emptyDescription'];
  /** Tile: error in the line's place (an icon, a short line, an icon-only retry). */
  error?: ChartStatusProps['error'];
  /** Extra class name on the root. */
  className?: string;
};
export declare function MetricCard({ variant, label, title, value, unit, rollValue, changePct, changes, series, ranges: givenRanges, range, defaultRange, onRangeChange, trendTone, labels, rangeLabel, sparkLabel, stages, current, source, updatedAt, threshold, status, note, onSelect, loading, loadingText, emptyText, emptyDescription, error, className, ...rest }: MetricCardProps): import("react").JSX.Element;
export type MetricCardGridProps = {
  children: ReactNode;
  /** 每张卡的最小宽（px），一行放几张由容器宽决定。 */
  minWidth?: number;
  /** 整墙的读屏名。 */
  label: string;
  /** 共用的区间分段（放在墙顶上一次）：传了它，卡片不再各画各的分段控件，所有卡按它的 key 取自己 ranges 里同 key 的一段。 */
  ranges?: readonly {
    id?: string; /** Deprecated: use id. @deprecated Use id. */
    key?: string;
    label: string;
  }[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (key: string) => void;
  /** 共用分段控件的读屏名。 */
  rangeLabel?: string;
  className?: string;
};
export declare function MetricCardGrid({ children, minWidth, label, ranges, range, defaultRange, onRangeChange, rangeLabel, className }: MetricCardGridProps): import("react").JSX.Element;
export type PerformanceItem = {
  /** Stable cell id (the value passed to onValueChange). */
  id?: string;
  /** Deprecated: use id. @deprecated Use id. */
  key?: string;
  /** 周期名，调用方写好（「1 天」「Year to date」）。 */
  label: string;
  /** 涨跌幅，百分数（12.5 就是 12.5%）；没有写 null / undefined，画「—」。 */
  change: number | null | undefined;
};
export type PerformanceStripProps = {
  items: readonly PerformanceItem[];
  /** 选中的格子 key（受控）。 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (key: string) => void;
  /** 读屏名，如「区间业绩」。 */
  label: string;
  digits?: number;
  className?: string;
};
/** 涨跌幅文字：一千个百分点以上写成「1.23K%」「4.5M%」，其余同 formatPercentChange；不是有限数写「—」。纯函数。 */
export declare function formatPerformance(value: number | null | undefined, digits?: number): string;
export declare function PerformanceStrip({ items, value, defaultValue, onValueChange, label, digits, className }: PerformanceStripProps): import("react").JSX.Element;
/** One peer card: the shared QuoteRow fields it shows, plus a unit and a logo. */
export type PeerItem = Pick<QuoteRow, 'id' | 'symbol' | 'last' | 'changePct'> & {
  /** Company or instrument name (truncated when long). */
  name: string;
  /** Small text after the price (USD). */
  unit?: string;
  /** Logo image of the symbol mark; letters are drawn when omitted. */
  logoSrc?: string;
};
/** @deprecated The old card shape (key / code / price text / change as a percentage); use PeerItem. */
export type LegacyPeerItem = Omit<PeerItem, 'id' | 'symbol' | 'last' | 'changePct'> & {
  /** Deprecated: use id. @deprecated Use id. */
  key: string;
  /** Deprecated: use symbol. @deprecated Use symbol. */
  code: string;
  /** Deprecated: use last with formatPrice. @deprecated Use last with formatPrice. */
  price: string;
  /** Deprecated: use changePct (this was the percentage). @deprecated Use changePct (this was the percentage). */
  change: number;
};
export type PeerCardsLabels = {
  /** 整条的读屏名。 */
  list: string;
  prev: string;
  next: string;
  /** 右上角整组按钮的字（Select to compare）。 */
  compare: string;
  /** 每张卡「+」的读屏名。 */
  add: (item: PeerItem) => string;
};
export type PeerCardsProps = {
  /** The cards, in order. */
  items: readonly (PeerItem | LegacyPeerItem)[];
  /** Accessible names and the compare button text. */
  labels: PeerCardsLabels;
  /** Writes the price; two decimals when omitted. */
  formatPrice?: FormatPrice;
  onSelect?: (item: PeerItem) => void;
  onAdd?: (item: PeerItem) => void;
  onCompare?: () => void;
  className?: string;
};
export declare function PeerCards({ items, labels, formatPrice, onSelect, onAdd, onCompare, className }: PeerCardsProps): import("react").JSX.Element;
export type KeyStatItem = {
  /** Stable item id. */
  id?: string;
  /** Deprecated: use id. @deprecated Use id. */
  key?: string;
  /** Small grey label above the value. */
  label: string;
  /** 已经格式化好的数值；没有写「—」或不给（画「—」）。 */
  value?: ReactNode;
  /** 数值后面的小字单位（USD、%）。 */
  unit?: string;
  /** 数值下面的徽标（如 MEGA CAP）。 */
  badge?: string;
  /** 数值后的副行节点（可放已上色的盈亏文字等）；网格排法画在数值下一行，行内排法跟在数值后同一行。 */
  sub?: ReactNode;
  /** 给了就是可切换项：标签画成带 aria-pressed 的钮（按下描边在整项上）；不给照旧（只跟随顶层 onSelect 或纯文字）。 */
  pressed?: boolean;
  /** 可切换项禁用的样子：钮不可点。 */
  disabled?: boolean;
  /** 可切换项的点击回调；与顶层 onSelect 并存时本项优先走 onPress。 */
  onPress?: () => void;
};
export type KeyStatsProps = {
  /** Section title (also the accessible name). */
  title: string;
  /** The stats, in reading order. */
  items: readonly KeyStatItem[];
  /** When given the title gets a chevron and is clickable. */
  onTitle?: () => void;
  /** When given each label gets a chevron and is clickable. */
  onSelect?: (item: KeyStatItem) => void;
  /** Deprecated: use onSelect. @deprecated Use onSelect. */
  onItem?: (item: KeyStatItem) => void;
  /** Number of grid columns, 3 by default. */
  columns?: number;
  /** grid 是原来的标题加网格；inline 是一行紧凑排法（标签在数值左、副行在数值后），标题只给读屏（section 的 aria-label 照旧）。 */
  layout?: 'grid' | 'inline';
  /** Extra class name on the root. */
  className?: string;
};
export declare function KeyStats({ title, items, onTitle, onSelect, onItem: legacyOnItem, columns, layout, className }: KeyStatsProps): import("react").JSX.Element;
export type SymbolInfoRange = {
  /** Stable id of the range (day, 52w). */
  id: string;
  /** Visible title above the track, such as "Day's range"; also the accessible name of the meter. */
  title: string;
  /** Lowest value of the range. */
  low: number;
  /** Highest value of the range. */
  high: number;
};
export type SymbolInfoStatus = {
  /**
   * Light of the market status: ok for open, warn for pre or post market, off for closed.
   * 市场状态的灯：开市 ok、盘前盘后 warn、休市 off。
   */
  tone: SeverityExt;
  /** Text beside the light ("Market open"), written by the caller. */
  label: string;
};
export type SymbolInfoProps = {
  /** Symbol code (AAPL, BTCUSDT, 600519). */
  symbol: string;
  /** Full name of the instrument; the code is shown alone when omitted. */
  name?: string;
  /** Venue or exchange text after the name (NASDAQ, SSE), written by the caller. */
  exchange?: string;
  /** Image address of the logo; letters are drawn when omitted or when it fails to load. */
  logoSrc?: string;
  /** Latest price. */
  last: number;
  /** Change amount since the previous close, signed; decides the up, down or flat color. */
  change: number;
  /** Change as a percentage (1.5 means +1.5%). */
  changePct: number;
  /** Currency or unit after the price (USD, CNY), written by the caller. */
  unit?: string;
  /** Writes a price as text; the caller knows the precision. Two decimals by default. */
  formatPrice?: FormatPrice;
  /** Market status light and text; nothing is drawn when omitted. */
  status?: SymbolInfoStatus;
  /**
   * Ranges drawn below the quote, in order (usually the day range and the 52-week range); the marker points at last.
   * 报价下面的一排区间（通常是当日与 52 周），标记指着最新价。
   */
  ranges?: readonly SymbolInfoRange[];
  /** Small line under the ranges (data time, delay note), written by the caller. */
  footer?: ReactNode;
  /** Live data: the price rolls when it changes and the change flashes the up or down color. */
  live?: boolean;
  /** Accessible name of the whole header, written by the caller. */
  label: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function SymbolInfo({ symbol, name, exchange, logoSrc, last, change, changePct, unit, formatPrice, status, ranges, footer, live, label, className }: SymbolInfoProps): import("react").JSX.Element;
export type SymbolOverviewItem = {
  /** Stable id of the symbol; the tab value. */
  id: string;
  /** Symbol code shown on the tab. */
  symbol: string;
  /** Display name, shown under the code on the tab. */
  name?: string;
  /** Latest price. */
  last: number;
  /** Change as a percentage (1.5 means +1.5%). */
  changePct: number;
  /** Price values from oldest to newest, one per entry of times. */
  values: readonly number[];
  /** Millisecond timestamp of each value, ascending; the line is laid out by time. */
  times: readonly number[];
};
export type SymbolOverviewRange = {
  /** Stable id of the range (1d, 1m, 12m, all). */
  id: string;
  /** Button text ("1D", "1M"), written by the caller. */
  label: string;
};
export type SymbolOverviewLabels = {
  /** Accessible name of the row of symbol tabs. */
  tabs: string;
  /** Accessible name of the row of range buttons. */
  ranges: string;
  /** Accessible name of the chart (it is a slider over the points when focused). */
  chart: string;
  /** Text in place of the chart when the selected symbol has fewer than two values. */
  empty: string;
};
export type SymbolOverviewProps = {
  /** The symbols, in tab order. */
  items: readonly SymbolOverviewItem[];
  /** Selected symbol id (controlled). */
  value?: string;
  /** Selected symbol id at first render when uncontrolled; the first item by default. */
  defaultValue?: string;
  /** Called with the id of the newly selected symbol. */
  onValueChange?: (id: string) => void;
  /** Range buttons under the chart; none are drawn when omitted. */
  ranges?: readonly SymbolOverviewRange[];
  /** Selected range id (controlled). */
  range?: string;
  /** Selected range id at first render when uncontrolled; the first range by default. */
  defaultRange?: string;
  /**
   * Called with the newly selected range id; the caller loads that period's values.
   * 换了区间：调用方去换这一段的数据，件不切数据。
   */
  onRangeChange?: (id: string) => void;
  /**
   * Price draws only the selected symbol; percent overlays every symbol as the change from its own first value.
   * price 只画选中的那只；percent 把所有品种按相对各自起点的涨跌幅叠在一起比。
   */
  scale?: 'price' | 'percent';
  /** Area (line with a faint fill below) or plain line; area by default. */
  chartType?: 'area' | 'line';
  /** Writes a price as text (tabs, axis and readout in price scale). Two decimals by default. */
  formatPrice?: FormatPrice;
  /** Writes a timestamp for the readout title and the time axis. */
  formatTime: (time: number) => string;
  /** Height of the plot in pixels, 200 by default. */
  chartHeight?: number;
  /** Texts for screen readers and the empty state, written by the caller (required). */
  labels: SymbolOverviewLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function SymbolOverview({ items, value, defaultValue, onValueChange, ranges, range, defaultRange, onRangeChange, scale, chartType, formatPrice, formatTime, chartHeight, labels, className }: SymbolOverviewProps): import("react").JSX.Element;
export type CrossRateQuote = {
  /** Base currency code, the row (EUR in EUR/USD). */
  base: string;
  /** Quote currency code, the column (USD in EUR/USD). */
  quote: string;
  /** How many units of quote one unit of base buys. */
  rate: number;
  /** Change of the rate as a percentage (0.2 means +0.2%). */
  changePct: number;
};
export type CrossRatesLabels = {
  /** Accessible name of the grid. */
  table: string;
  /** Text in the empty state when no currencies are given. */
  empty: string;
  /** Accessible name of one cell, for example "EUR/USD"; base/quote by default. */
  pair?: (base: string, quote: string) => string;
};
export type CrossRatesProps = {
  /** Currency codes in row and column order (USD, EUR, JPY …). */
  currencies: readonly string[];
  /** One quote per pair; pairs without a quote draw an em dash. */
  quotes: readonly CrossRateQuote[];
  /**
   * Rates writes the rate with the change under it; heatmap colors each cell by the change and writes the change.
   * rates：写汇率、下面小字涨跌幅；heatmap：按涨跌幅七档上色、只写涨跌幅。
   */
  mode?: 'rates' | 'heatmap';
  /** Writes a rate as text; two decimals from 100 up, else four. */
  formatRate?: (rate: number, base: string, quote: string) => string;
  /**
   * Change in percent where the heatmap color scale ends; changes are cut at plus or minus this into seven steps. 1 (that is ±1%) by default.
   * 热力色阶的端点（百分数）：涨跌幅按 ±limit 切成七档；默认 1（即 ±1%），外汇日内涨跌通常在这个量级，按品种调。
   */
  limit?: number;
  /** Full names of the currencies, shown as the header tooltip. */
  names?: Readonly<Record<string, string>>;
  /** Called when a cell is clicked or Enter is pressed on it; never for the diagonal. */
  onSelect?: (quote: CrossRateQuote) => void;
  /** Texts for screen readers and the empty state, written by the caller (required). */
  labels: CrossRatesLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function CrossRates({ currencies, quotes, mode, formatRate, limit, names, onSelect, labels, className }: CrossRatesProps): import("react").JSX.Element;
export type CompanyProfileFact = {
  /** Stable id of the fact (sector, industry, employees). */
  id: string;
  /** Small grey label ("Sector"), written by the caller. */
  label: string;
  /** The value, already written by the caller; an em dash is drawn when omitted. */
  value?: ReactNode;
};
export type CompanyProfileLabels = {
  /** Text of the button that expands a clamped description ("Show more"). */
  more: string;
  /** Text of the button that collapses it again ("Show less"). */
  less: string;
  /** Text of the empty state when there are no facts and no description. */
  empty: string;
};
export type CompanyProfileProps = {
  /** Company name; the heading and the accessible name of the card. */
  name: string;
  /** Facts under the name, in reading order (sector and industry first, as in TradingView). */
  facts?: readonly CompanyProfileFact[];
  /** Plain-text company description. */
  description?: string;
  /**
   * Lines of the description shown before it is expanded; 4 by default.
   * 正文折叠时显示几行，默认 4（卡片在侧栏里约占一屏的三分之一，视觉取值，待定）。
   */
  collapsedLines?: number;
  /** Expanded at first render (uncontrolled). */
  defaultExpanded?: boolean;
  /** Small line at the bottom (source, as-of date), written by the caller. */
  source?: ReactNode;
  /** Button and empty-state texts, written by the caller (required). */
  labels: CompanyProfileLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function CompanyProfile({ name, facts, description, collapsedLines, defaultExpanded, source, labels, className }: CompanyProfileProps): import("react").JSX.Element;
export type UpFlatDownCounts = {
  up: number;
  flat: number;
  down: number;
};
/** Words for the accessible name (defaults are English). Shares are whole percents that add up to 100 (0 each when the total is 0). */
export type UpFlatDownBarLabels = {
  summary: (counts: UpFlatDownCounts, shares: UpFlatDownCounts) => string;
  /** Puts `label` in front of the summary. */
  named: (label: string, summary: string) => string;
};
export declare const defaultUpFlatDownBarLabels: UpFlatDownBarLabels;
export type UpFlatDownBarProps = {
  /** Number of rising members. */
  up: number;
  /** Number of unchanged members. */
  flat: number;
  /** Number of falling members. */
  down: number;
  /** Prefix of the accessible name (e.g. the board's name); the counts and shares follow. */
  label?: string;
  /** Words for the accessible name. */
  labels?: Partial<UpFlatDownBarLabels>;
  /** `data` (default) is read by screen readers as an image named by `label` and the counts; `decorative` hides it from screen readers when the numbers are already written next to the bar. */
  variant?: 'data' | 'decorative';
  /** Extra class on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: CSSProperties;
};
/** Whole-percent shares that add up to exactly 100 (largest remainder); all 0 when the total is 0. */
export declare function upFlatDownShares(counts: UpFlatDownCounts): UpFlatDownCounts;
export declare function UpFlatDownBar({ up, flat, down, label, labels, variant, className, style }: UpFlatDownBarProps): import("react").JSX.Element;
export {};
