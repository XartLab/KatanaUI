// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ChartStatusProps, GapMode } from "./series-geometry.js";
import "./rating-text.js";
import { CompactFormat } from "./index2.js";
import { Tone } from "./tone.js";
import { FormatPrice, QuoteRow, QuoteTone, WatchlistRow, WatchlistSort } from "./watchlist.js";
import { MouseEvent, ReactNode } from "react";
import { AssetClass } from "@katana-ui/logos";
/**
 * Watchlist text import / export: comma-separated EXCHANGE:SYMBOL entries, sections written as ###name.
 * 自选表的文本导入导出（#22「自选与行情表」导入 / 导出 .txt）：逗号分隔、每项带交易所前缀（EXCHANGE:SYMBOL）。
 * 出处：TradingView 帮助中心「Mastering the TradingView watchlists」（2026-11-23 读）只写了「上传 .txt，带交易所前缀、逗号分隔」；
 * 分节写成「###节名」是 TradingView 导出文件的写法，页面没写，待核对。认不出的项不丢、原样交回，由调用方提示用户。
 */
/** 列表里的一项：一个品种，或一个分节标题。 */
export type SymbolListEntry = {
  kind: 'symbol';
  exchange: string;
  symbol: string;
} | {
  kind: 'section';
  name: string;
};
export type ParsedSymbolList = {
  /** 认出来的项，按文件里的先后（同一个品种第二次出现不再收）。 */
  entries: SymbolListEntry[];
  /** 认不出的项（原样、去掉首尾空白），给调用方列出来。 */
  unknown: string[];
};
/**
 * 读一段自选文本：逗号或换行分隔；「EXCHANGE:SYMBOL」是品种（交易所与代码都转大写），「###节名」是分节；空项跳过，别的进 unknown。
 * 没写交易所前缀的项也进 unknown（TradingView 要前缀才认得出是哪个市场的同名代码）。
 */
export declare function parseSymbolList(text: string): ParsedSymbolList;
/** 写成导出文本：逗号分隔，品种写「EXCHANGE:SYMBOL」，分节写「###节名」（节名里的逗号换成空格，免得读回来被拆开）。 */
export declare function formatSymbolList(entries: readonly SymbolListEntry[]): string;
/** One row of the quote table: a watchlist row plus an optional mini chart. */
export type QuoteTableRow = Omit<WatchlistRow, 'flagged'> & {
  /** Values of the mini chart, oldest to newest. */
  spark?: readonly number[];
  /** Accessible name of the mini chart. */
  sparkLabel?: string;
  /** Volume, abbreviated by locale (K/M/B, or CJK myriad units for zh-CN); the column shows when labels.columns.volume is given. */
  volume?: number;
};
/**
 * @deprecated The old string row; use QuoteTableRow (numbers plus formatPrice). Still accepted for one version.
 */
export type LegacyQuoteRow = {
  id: string;
  name: string;
  symbol?: string;
  /** Deprecated: use last with formatPrice. @deprecated Use last with formatPrice. */
  price: string;
  /** Deprecated: use last. @deprecated Use last. */
  value?: number;
  /** Deprecated: use changePct. @deprecated Use changePct. */
  percent?: string;
  /** Deprecated: derived from change. @deprecated Derived from change. */
  tone?: QuoteTone;
  spark?: readonly number[];
  sparkLabel?: string;
};
export type QuoteGroup = {
  /** Group id (the tab value). */
  id: string;
  /** Tab text. */
  label: string;
  /** The rows of this group. */
  rows: readonly (QuoteTableRow | LegacyQuoteRow)[];
};
export type QuoteTableLabels = {
  /** Text of the header columns (name, trend, price, change, and an optional volume column). */
  columns: {
    name: string;
    trend: string;
    price: string;
    change: string;
    volume?: string;
  };
  /** Text written when a group has no rows. */
  empty: string;
  /** Accessible name of the tab strip. */
  list: string;
};
export type QuoteTableProps = {
  /** The groups, one tab each. */
  groups: readonly QuoteGroup[];
  /** Header, empty and accessible texts. */
  labels?: QuoteTableLabels;
  /** Deprecated: use labels.columns. @deprecated Use labels.columns. */
  columns?: QuoteTableLabels['columns'];
  /** Deprecated: use labels.empty. @deprecated Use labels.empty. */
  empty?: string;
  /** Deprecated: use labels.list. @deprecated Use labels.list. */
  label?: string;
  /** Writes the last price; two decimals when omitted. */
  formatPrice?: FormatPrice;
  /** Locale of the volume abbreviations (en-US K/M/B/T, zh-CN CJK myriad units); defaults to en-US. */
  locale?: string;
  /** Unit written small after the volume (shares, USD). */
  volumeUnit?: string;
  /** The selected group id when controlled. */
  value?: string;
  /** The initially selected group id when uncontrolled. */
  defaultValue?: string;
  /** Called with the group id when the tab changes. */
  onValueChange?: (id: string) => void;
  /** When given, rows are clickable and focusable and trigger on Enter. */
  onSelect?: (row: QuoteTableRow | LegacyQuoteRow) => void;
  /** Deprecated: use onSelect. @deprecated Use onSelect. */
  onRow?: (row: QuoteTableRow | LegacyQuoteRow) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function QuoteTable({ groups, labels: given, columns, empty, label, formatPrice, locale, volumeUnit, value, defaultValue, onValueChange, onSelect, onRow, className }: QuoteTableProps): import("react").JSX.Element;
/** One symbol in the market list: the shared QuoteRow plus the star and the logo. */
export type MarketRow = QuoteRow & {
  /** Whether the star is on. */
  favorite?: boolean;
  /** Logo image of the symbol mark; the surrounding LogoProvider is asked, then letters are drawn, when omitted. */
  logoSrc?: string;
  /** Venue (BINANCE, XNAS), passed to the symbol mark. */
  venue?: string;
  /** Asset class, passed to the symbol mark. */
  assetClass?: AssetClass;
  /** Extra words the search matches (aliases, the other language's name). */
  keywords?: readonly string[];
};
/** One category tab and the rows under it. */
export type MarketCategory = {
  /** Category id (the tab value). */
  id: string;
  /** Tab text. */
  label: string;
  /** The rows of this category. */
  rows: readonly MarketRow[];
};
/** The columns the list can be sorted by. */
export type MarketSort = WatchlistSort & {
  key: 'last' | 'chgPct';
};
export type MarketBrowserLabels = {
  /** Placeholder and accessible name of the search box. */
  search: string;
  /** Accessible name of the category tab strip. */
  categories: string;
  /** Accessible name of the list. */
  list: string;
  /** Header text of the price and the 24-hour change columns (the symbol column has no sort and uses `symbol`). */
  columns: {
    symbol: string;
    last: string;
    change: string;
  };
  /** Written when a category has no rows (the favorites tab before anything is starred, say). */
  empty: string;
  /** Written when the search word matches nothing in the category. */
  noResults: string;
  /** Accessible name of a row's star button. */
  favorite: (row: MarketRow) => string;
};
export type MarketBrowserProps = {
  /** The category tabs, each with its rows. Put the favorites first when there is one. */
  categories: readonly MarketCategory[];
  /** Visible text and accessible names. */
  labels: MarketBrowserLabels;
  /** Writes the last price; two decimals when omitted. */
  formatPrice?: FormatPrice;
  /** The selected category id when controlled. */
  value?: string;
  /** The initially selected category id when uncontrolled; the first category when omitted. */
  defaultValue?: string;
  /** Called with the category id when the tab changes. */
  onValueChange?: (id: string) => void;
  /** Called with the search word on every keystroke. */
  onQueryChange?: (query: string) => void;
  /** Sort (controlled); null is the caller's order. */
  sort?: MarketSort | null;
  /** Called with the next sort when the price or change header is clicked. */
  onSortChange?: (sort: MarketSort | null) => void;
  /** Called with the row when it is clicked or Enter is pressed on it; rows become links when given. */
  onSelect?: (row: MarketRow) => void;
  /** Called when a row's star is toggled, with the state it should become. */
  onToggleFavorite?: (row: MarketRow, favorite: boolean) => void;
  /** Extra class name on the root. */
  className?: string;
};
/** Market browser: search box and category tabs over a sortable list of symbols with stars, logos, last price and 24h change. */
export declare function MarketBrowser({ categories, labels, formatPrice, value, defaultValue, onValueChange, onQueryChange, sort, onSortChange, onSelect, onToggleFavorite, className }: MarketBrowserProps): import("react").JSX.Element;
type Searchable = {
  symbol: string;
  name?: string;
  keywords?: readonly string[];
};
/**
 * 按搜索词筛：代码、名称、别名里任何一处含有词（不分大小写，空格两头去掉）就留下；词是空的原样返回。
 * 代码里的场所与计价币不特别处理：搜「btc」能找到 BTC-USDT-SWAP，搜「usdt」也能。
 */
export declare function filterMarketRows<T extends Searchable>(rows: readonly T[], query: string): T[];
/** Symbol code drawn as a chip (12px w600 on a subtle fill, radius 6, 24px high). */
export declare function CodeChip({ children, className }: {
  children: ReactNode;
  className?: string;
}): import("react").JSX.Element;
/** Full name after a code chip: body colour, truncated with an ellipsis. */
export declare function CodeName({ children, className }: {
  children: ReactNode;
  className?: string;
}): import("react").JSX.Element;
/**
 * A number followed by its unit in small secondary text (10px w500); a no-break space (U+00A0) sits between them so the unit never wraps onto its own line and copied text reads "4.53 T USD" (#250, kubai 007).
 * Without a unit the number is returned as is.
 */
export declare function UnitValue({ children, unit, className }: {
  children: ReactNode;
  unit?: string;
  className?: string;
}): string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | Iterable<ReactNode> | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | import("react").ReactPortal | null | undefined> | null | undefined;
/** A number abbreviated by locale (en-US K/M/B/T; zh-CN 万/亿 written like `formatCnAmount`), with an optional small unit; not finite is an em dash. */
export declare function CompactValue({ value, locale, digits, unit, className }: CompactFormat & {
  value: number | null | undefined;
  unit?: string;
  className?: string;
}): "—" | import("react").JSX.Element;
export type SymbolMarkProps = {
  /** Symbol code (BTCUSDT, 600519). */
  symbol?: string;
  /** Deprecated: use symbol. @deprecated Use symbol. */
  code?: string;
  /** Name: the accessible name, and the first character when the code has no letters. */
  name?: string;
  /** Image URL; letters are drawn when it fails to load. When omitted, a surrounding LogoProvider is asked, then letters. */
  src?: string;
  /** Venue (XSHG, XNAS, BINANCE), passed to the LogoProvider when the symbol does not carry one. */
  venue?: string;
  /** Asset class, passed to the LogoProvider (crypto logos only match crypto). */
  assetClass?: AssetClass;
  /** sm is 18px (a 28px row), md is 28px (cards); a number is a custom diameter in pixels. */
  size?: 'sm' | 'md' | number;
  /** Extra class name on the root. */
  className?: string;
};
/** 字母圆标上写什么（纯函数，单测用）。 */
export declare function symbolMarkLetters(code: string, name?: string): string;
export declare function SymbolMark({ symbol, code: legacyCode, name, src, venue, assetClass, size, className }: SymbolMarkProps): import("react").JSX.Element;
/** 一项：行情行加可选的徽标图、币种与走势。 */
export type TickerItem = QuoteRow & {
  /** Logo image URL; letters are drawn when omitted. */
  logo?: string;
  /** Currency written small after the price (USD). */
  currency?: string;
  /** Recent values for the mini trend on the right (stacked layout only). */
  series?: readonly number[];
};
export type TickerTapeLabels = {
  /** 整条的读屏名（「行情跑马灯」）。 */
  region: string;
  /** 暂停钮的两种字。 */
  pause: string;
  resume: string;
  /** 走势图的读屏名：拿到这一项，返回一句话。不给就不画走势。 */
  trend?: (item: TickerItem) => string;
};
export type TickerTapeProps = {
  /** The symbols, in order. */
  items: readonly TickerItem[];
  /** All text: region name, pause and resume, trend names. 文字全由调用方给。 */
  labels: TickerTapeLabels;
  /** Price text; the caller knows each symbol's precision. Default two decimals. */
  formatPrice?: FormatPrice | ((value: number, item: TickerItem) => string);
  /** stacked: two lines per item with an optional trend (TradingView's current tape); inline: one compact line. Default stacked. */
  layout?: 'stacked' | 'inline';
  /** scroll (default) loops; static stands still and scrolls by hand. Reduced motion always behaves as static. */
  mode?: 'scroll' | 'static';
  /** Scroll speed in pixels per second; default 40. */
  speed?: number;
  /** Paused from outside (controlled); the pause button then calls onPausedChange. */
  paused?: boolean;
  /** Called when the pause button is pressed. */
  onPausedChange?: (paused: boolean) => void;
  /** Clicking an item (link to a chart, a watchlist); items become buttons when given. */
  onSelect?: (item: TickerItem) => void;
  /** Extra class name on the root. */
  className?: string;
};
/** 行情跑马灯：一排品种横向无缝循环，悬停与聚焦时停，暂停钮必有，减少动态时静止可横向滚动。 */
export declare function TickerTape({ items, labels, formatPrice, layout, mode, speed, paused: pausedProp, onPausedChange, onSelect, className }: TickerTapeProps): import("react").JSX.Element;
type SparkValue = number | null | undefined;
type SparkCurve = 'linear' | 'monotone';
/**
 * 折线的点（SVG polyline 的 points）：x 铺满整宽，y 按这列的最低到最高，上下各留 2。少于两个数返回空串。纯函数。
 * extent：给了就按它的 [最低, 最高] 排，不按这列自己的（图里还要画阈值线、要它也落在图里时用，#1929）。
 */
export declare function sparkPoints(values: readonly number[], width?: number, height?: number, extent?: readonly [number, number]): string;
/** 头尾比：涨、跌、持平；少于两个数算持平。 */
export declare const sparkTone: (values: readonly number[]) => QuoteTone;
/** default is the market-panel look; instrument is the research-sheet look; ascii draws the trend with terminal glyphs. */
type SparklineLook = 'default' | 'instrument' | 'ascii';
export type SparklineVariant = 'area' | 'line' | 'baseline' | 'bars' | 'winloss';
export type SparkAxis = {
  /** Price ticks on the right: true for 4, or the number of ticks; spread evenly from the lowest to the highest. */
  price?: boolean | number;
  /** Time ticks at the bottom: true picks an interval that fits, or the interval in minutes. */
  time?: boolean | number;
  /** Turns a price into tick text (also the text of the last-price tag); defaults to format, then the plain number. */
  formatPrice?: (value: number) => string;
  /** Turns a timestamp into time tick text; defaults to the time line of formatTime. */
  formatTick?: (time: number) => string;
};
export type SparklineProps = ChartStatusProps & {
  /**
   * How gaps (null) in values are drawn: break (default, the line stops), connect (bridged straight across), or { maxGap: n } (bridged only when at most n points are missing). The hover readout still shows no value at a gap.
   * 缺数据的画法（图表契约）：break 断开（默认）、connect 连过去、{ maxGap: n } 缺不超过 n 个点才连；悬停读数在缺的点上仍没有值。
   */
  gaps?: GapMode;
  /**
   * The values from oldest to newest; null or NaN breaks the line, and fewer than two valid values draws a dash.
   * 从旧到新；null、NaN 是断点（线与面积在那里断开），有效值少于两个画「—」。
   */
  values: readonly SparkValue[];
  /**
   * Accessible name as a whole sentence, including how "no data" is said; written by the caller in the UI language (required).
   * 读屏名（整句，含「没有数据」的说法）：由调用方按界面语言写。
   */
  label: string;
  /**
   * Color tone; follows the last value against the baseline, or the first-to-last change without one, when omitted.
   * 不给：有基准按最后值对基准，没基准按头尾涨跌。
   */
  tone?: QuoteTone;
  /**
   * Drawing style: area (line with a gradient below, the default), line, baseline (up color above the baseline and down color below), bars, or winloss (Tufte win/loss cells).
   * 画法：area 线加线下渐变（默认）、line 只一根线、baseline 基准上涨色下跌色、bars 细柱、winloss 胜负格。
   */
  variant?: SparklineVariant;
  /**
   * Reference value such as the previous close; draws a dashed line, and splits colors in baseline and bars (winloss defaults to 0, bars to the first value).
   * 基准（如昨收、开盘）：画一条虚线；baseline 与 bars 以它分涨跌色，winloss 不给按 0、bars 不给按第一个值。
   */
  baseline?: number;
  /**
   * Whether to draw a dot with a hollow ring at the latest value (default true for area, line and baseline); the ring pulses once when the value changes.
   * 最新值处画实心点加常驻空心环，值变化时光晕脉动一次（area、line、baseline 默认 true；矮于 28px 不画环）。
   */
  showLast?: boolean;
  /**
   * Latest value text shown at the right end, already formatted by the caller; the line leaves room for it.
   * 右端的最新值文字（调用方格式化好）；线会给它让出位置。
   */
  lastLabel?: string;
  /**
   * Mark the highest and lowest values with a small dot each.
   * 最高与最低各画一个小点。
   */
  showExtremes?: boolean;
  /**
   * Texts for the highest and the lowest dots, in that order, already formatted by the caller; placed left or right of the dot to stay inside.
   * 最高、最低两个点旁的字（顺序是 [最高, 最低]，调用方格式化好）；自动放左或放右，不出界。
   */
  extremeLabels?: readonly [string, string];
  /**
   * Show a vertical line, a snapped dot and a readout box beside the cursor on hover, and walk the points with the arrow keys; keep it off for one chart per table row.
   * 悬停出一根竖线、吸附圆点与紧挨光标的读数框，键盘左右键走点；表格里一行一个时不要开。
   */
  interactive?: boolean;
  /**
   * Turns a value into its readout text; defaults to the plain number. Written by the caller so the unit and locale are its own.
   * 把值写成读数文字（默认是原数）；单位与区域格式由调用方定。
   */
  format?: (value: number, index: number) => string;
  /**
   * Time of each value, one to one with values: millisecond timestamps place points by time (see domain and sessions), or texts shown under the value in the readout.
   * 每个值对应的时间：毫秒时间戳时按时间定横坐标（见 domain、sessions）；文字时只在读数里写在值下面，不影响位置。
   */
  times?: readonly string[] | readonly number[];
  /**
   * The whole time span of the x axis in milliseconds (such as a trading day); the line stops at the last point and the rest stays empty. Needs numeric times; without it the span is the first to the last time.
   * 横轴覆盖的整个时段（毫秒，如一个交易日）：线只画到最后一个点，右边留空；要数字 times 才生效，不给就取第一个到最后一个时间。
   */
  domain?: readonly [start: number, end: number];
  /**
   * Trading sessions in milliseconds (such as morning and afternoon); the gaps between them are squeezed out of the x axis and the line breaks there. Defaults to one session covering the domain.
   * 交易时段（毫秒，如上午、下午）：时段之间的休市在横轴上压缩掉，线在那里断开；不给整个 domain 是一段。
   */
  sessions?: readonly (readonly [start: number, end: number])[];
  /**
   * Turns a timestamp into the date and time lines of the readout (and the time ticks); written by the caller so language and time zone are its own. Without it a timestamped readout shows only the value.
   * 把时间戳写成读数里的日期与时间两行（时间刻度也用它的 time）；语言与时区由调用方定。不给时只显示数值。
   */
  formatTime?: (time: number) => {
    date: string;
    time: string;
  };
  /**
   * Price ticks on the right and time ticks at the bottom, for large charts only (ignored below 60px high). price is on/off or the number of ticks (default 4); time is on/off or the interval in minutes, and needs numeric times plus formatTick or formatTime.
   * 右侧价格刻度与底部时间刻度，大图用（高度低于 60px 忽略）：price 是开关或档数（默认 4）；time 是开关或间隔分钟数，要数字 times 加 formatTick 或 formatTime。
   */
  axis?: SparkAxis;
  /**
   * Draw the latest value as a filled tag on the right axis, in the up or down color with the matching text color.
   * 最新价价签：右轴上一个涨跌色实底小框，写最新价（用 axis.formatPrice 或 format 写成文字）。
   */
  lastTag?: boolean;
  /**
   * Called with the hovered or keyboard-selected index, or null when it leaves.
   * 悬停或键盘选中的下标，离开时是 null。
   */
  onHover?: (index: number | null) => void;
  /**
   * Volume for each value, drawn as thin bars in the bottom quarter without covering the line.
   * 每个值的成交量：底部四分之一高度画细柱，不压线。
   */
  volumes?: readonly SparkValue[];
  /**
   * Volume bar color: neutral (default) or follow the price change with the up and down colors.
   * 量柱着色：neutral（默认）或跟价格涨跌用涨跌色。
   */
  volumeTone?: 'neutral' | 'updown';
  /**
   * Curve between points: linear (default) or monotone (smooth, never overshooting the data).
   * 点间曲线：linear（默认）或 monotone（单调三次插值，不过冲）。
   */
  curve?: SparkCurve;
  /**
   * Width in pixels used before the container has been measured (server render, first frame); default 200.
   * 还没量到容器宽度时用的宽（服务端渲染、首帧），默认 200。
   */
  width?: number;
  /**
   * Height in pixels used before the container has been measured; default 36.
   * 还没量到容器高度时用的高，默认 36。
   */
  height?: number;
  /**
   * Extra class name on the svg, written before is-<tone>.
   * 加在 svg 上，写在 is-<tone> 之前。
   */
  className?: string;
  /**
   * Extra class name on the dash shown when there is no data.
   * 没数据时那个「—」的额外类名。
   */
  emptyClassName?: string;
  /**
   * Overall look: default (market panel, unchanged), instrument (research sheet: hairline neutral ink, one signal color, graticule, corner marks, projection) or ascii (terminal glyphs). instrument and ascii draw one line and ignore variant, volumes and lastTag colors.
   * 画风：default 行情面板（不变）、instrument 精密仪器档案页、ascii 终端字形；后两种只画一条线，忽略 variant 与 volumes。
   */
  look?: SparklineLook;
  /**
   * The one signal color of the instrument look, as a CSS color; default var(--accent). Used only for the end dot and the annotation.
   * instrument 的唯一信号色（CSS 颜色），默认 var(--accent)，只用在末端点与批注。
   */
  signal?: string;
  /**
   * instrument only (height 80 and up): draw the distribution of the values on the right, sharing the vertical axis, with a line at the current value.
   * instrument：在右侧画这列值的分布（共享纵轴），当前值处有一道横线；高度 80 以上才画。
   */
  projection?: boolean;
  /**
   * How the projection is estimated: kde (default, Gaussian kernel with Silverman bandwidth) or histogram.
   * 投影谱怎么估：kde（默认，高斯核、Silverman 带宽）或 histogram（直方图）。
   */
  projectionMode?: 'kde' | 'histogram';
  /**
   * instrument only: one analyst note on a point, a hand-drawn circle around values[index] plus a sentence in the signal color; text is written by the caller.
   * instrument：一条研究员批注，在第 index 个点画手绘圈并写一句话（信号色），文字由调用方写。
   */
  annotation?: {
    index: number;
    text: string;
  };
  /**
   * instrument only: a sheet header (top left) and a SOURCES footer (bottom left), both already written by the caller; left out when the chart is lower than 80px.
   * instrument：左上的档案编号与左下的来源行，调用方写好；高度低于 80 时省略。
   */
  meta?: {
    id?: string;
    source?: string;
  };
  /**
   * instrument only: draw a small registration cross at the center of the plot.
   * instrument：在图中心画一个小十字准星（套准标记）。
   */
  reticle?: boolean;
  /**
   * ascii only: block glyphs (one of ▁▂▃▄▅▆▇█ per column, more rows when tall) or braille dots (2 x 4 per character, continuous line). Default blocks.
   * ascii：blocks 块字符（每列一个 ▁▂▃▄▅▆▇█，高了多行）或 braille 盲文点阵（每字符 2×4 点，连续折线），默认 blocks。
   */
  glyphs?: 'blocks' | 'braille';
  /**
   * ascii only: mono (default, --font-mono) or dot (the --font-dot pixel font).
   * ascii：字体 mono（默认，--font-mono）或 dot（--font-dot 点阵字体）。
   */
  font?: 'mono' | 'dot';
  /**
   * ascii only: number of text rows; defaults to as many 12px rows as fit the height.
   * ascii：字符行数，默认按高度放得下几行 12px 的行。
   */
  rows?: number;
};
export declare function Sparkline(props: SparklineProps): import("react").JSX.Element;
export type MiniChartProps = ChartStatusProps & {
  /**
   * How gaps (null) in values are drawn, passed to Sparkline: break (default), connect, or { maxGap: n }.
   * 缺数据的画法，原样交给 Sparkline。
   */
  gaps?: SparklineProps['gaps'];
  /** Symbol code, shown beside the icon (and the letters of the icon when it has no image). */
  symbol: string;
  /**
   * Name of the symbol; the icon's accessible name, and its letters when the code has none (600519).
   * 品种名称：图标的读屏名；代码里没有字母（600519）时图标取它的首字。
   */
  name?: string;
  /**
   * Image address of the icon; letters are drawn when omitted or when it fails to load.
   * 图标的图片地址；不给或加载失败就画字母。
   */
  logoSrc?: string;
  /**
   * Small tag after the code, such as the period (D); written by the caller.
   * 代码后面的小角标（如周期 D），由调用方写。
   */
  badge?: string;
  /** The latest price. */
  price: number;
  /**
   * Unit after the price (USD, CNY), written by the caller.
   * 价格后面的单位（USD、CNY），由调用方写。
   */
  unit?: string;
  /**
   * Number of decimal places of the price when formatPrice is not given.
   * 价格的小数位数（没给 formatPrice 时用），默认 2。
   */
  digits?: number;
  /**
   * Turns the price into text (thousands separators, locale); defaults to a plain fixed-point number.
   * 把价格写成文字（千分位、区域格式）；默认是定点小数。
   */
  formatPrice?: (price: number) => string;
  /**
   * Change in percent (1.5 means +1.5%); decides the up, down or flat color of the card.
   * 涨跌幅，百分数（1.5 就是 +1.5%）；卡片的涨跌色按它走。
   */
  change: number;
  /**
   * Price values for the chart from oldest to newest.
   * 走势的价格，从旧到新。
   */
  values: readonly (number | null | undefined)[];
  /** Millisecond timestamp of each value; with domain the line stops at the last point. */
  times?: SparklineProps['times'];
  /** The whole time span of the chart in milliseconds. */
  domain?: SparklineProps['domain'];
  /** Trading sessions in milliseconds; the gaps between them are squeezed out. */
  sessions?: SparklineProps['sessions'];
  /** Turns a timestamp into the date and time lines of the hover readout. */
  formatTime?: SparklineProps['formatTime'];
  /**
   * Reference value such as the previous close; draws a dashed line (off by default, as in TradingView).
   * 基准（如昨收）：给了才画虚线，默认没有（TradingView 的 Mini Chart 也没有）。
   */
  baseline?: number;
  /** Hover readout and keyboard walking on the chart (off by default). */
  interactive?: boolean;
  /**
   * Look of the chart, passed to Sparkline: default (unchanged), instrument or ascii.
   * 走势的画风，原样交给 Sparkline：default（不变）、instrument、ascii。
   */
  look?: SparklineProps['look'];
  /** Height of the chart in pixels; 80 and above draws the line at 2px. Default 80. */
  chartHeight?: number;
  /**
   * Live data: the price rolls when it changes and the change flashes the up or down color.
   * 实时数据：价格变了用滚轮滚动，涨跌幅闪涨跌色。
   */
  live?: boolean;
  /**
   * When given the whole card is a button; keep interactive off then.
   * 给了整张卡是一个按钮（这时不要开 interactive）。
   */
  onSelect?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Texts for screen readers, written by the caller in the UI language (required).
   * 读屏用的文字，由调用方按界面语言写（必填）：card 是整张卡的名字，chart 是走势的名字（整句，含没有数据怎么说）。
   */
  labels: {
    card: string;
    chart: string;
  };
  /** Extra class name on the root. */
  className?: string;
};
export declare function MiniChart({ symbol, name, logoSrc, badge, price, unit, digits, formatPrice, change, values, times, domain, sessions, formatTime, baseline, interactive, look, chartHeight, live, onSelect, labels, className, gaps, loading, loadingText, emptyText, emptyDescription, error }: MiniChartProps): import("react").JSX.Element;
/** One period of the day. */
export type PeriodStripCell = {
  /** Stable id; it is what value and onValueChange carry. */
  id: string;
  /** Period name, e.g. "Open". 段名（「开盘」）。 */
  label: string;
  /** Time range, e.g. "09:30–10:00"; hidden when the strip is narrower than 480px (still in description). 时间范围；条宽不到 480px 时收起。 */
  range?: string;
  /** Mini trend from old to new; null is a missing point and breaks the line. Fewer than two numbers draw no line. 迷你走势，从旧到新，null 是缺。 */
  values?: readonly (number | null)[];
  /** Baseline of the mini trend (the period's first price): above it is the up color, below it the down color. 基准（段首）。 */
  baseline?: number | null;
  /** The main reading, already formatted by the caller, e.g. "+0.25%". 主读数（调用方格式化好）。 */
  value: string;
  /** Direction of the reading; only the reading is colored. Defaults to flat. 读数的涨跌，只上在读数上。 */
  tone?: Tone;
  /** One word: the shape of the period, or "Not yet" / "No data". 一个词（形态，或「未到」「无数据」）。 */
  word?: string;
  /** Footnote, e.g. "Volume 30%"; omitted when empty. 脚注，空串不画。 */
  foot?: string;
  /** No reading (not reached yet, no data): the cell is dimmed, dashed and cannot be opened. 没有读数：调暗、虚线边、不能展开。 */
  muted?: boolean;
  /** Accessible name of the cell, a whole sentence. 读屏名（整句）。 */
  description: string;
};
/** full draws every part; compact only the reading and the word (for strips stacked to compare, with period names in a header). */
export type PeriodStripVariant = 'full' | 'compact';
export type PeriodStripProps = {
  /**
   * The periods, left to right; they share the width equally.
   * 几段，从左到右，等宽。
   */
  cells: readonly PeriodStripCell[];
  /**
   * The open cell's id (controlled); null when none is open.
   * 展开着的那一格（受控）；null 是都没展开。
   */
  value?: string | null;
  /**
   * The open cell's id at first (uncontrolled). Defaults to null.
   * 不受控时一开始展开哪一格，默认 null。
   */
  defaultValue?: string | null;
  /**
   * Called with the cell id when a cell is opened, or null when the open cell is clicked again.
   * 点一格交出它的 id；再点开着的那一格交出 null。
   */
  onValueChange?: (value: string | null) => void;
  /**
   * Accessible name of the whole strip (role=group).
   * 整条的读屏名（role=group）。
   */
  label: string;
  /**
   * full (default) draws the name, range, mini trend, reading, word and footnote; compact only the reading and the word.
   * full（默认）画全；compact 只画读数与词（几条并排比时用，段名由调用方在表头写一次）。
   */
  variant?: PeriodStripVariant;
  /** Extra class names on the root. */
  className?: string;
};
/** A day cut into periods: each cell shows a name, a mini trend and a reading; click one to open its details below. */
export declare function PeriodStrip({ cells, value, defaultValue, onValueChange, label, variant, className }: PeriodStripProps): import("react").JSX.Element;
/** One fact: a label, a formatted reading and an optional note such as the time it happened. */
export type FactItem = {
  /** Stable id; defaults to the label. */
  id?: string;
  /** Label before the reading, e.g. "High". 标签（「最高」）。 */
  label: string;
  /** The reading, already formatted, e.g. "+1.25%". 读数（调用方格式化好）。 */
  value: string;
  /** Direction of the reading; only the reading is colored. Defaults to flat. 读数的涨跌。 */
  tone?: Tone;
  /** Small note after the reading, usually the time, e.g. "10:42". 读数后的小字，一般是时刻。 */
  note?: string;
};
export type FactListProps = {
  /**
   * The facts in reading order.
   * 几项，按阅读次序。
   */
  items: readonly FactItem[];
  /**
   * Accessible name of the list; omit when a heading next to it already names it.
   * 读屏名；旁边已有标题时不用给。
   */
  label?: string;
  /** Extra class names on the root. */
  className?: string;
};
/** A compact definition list: label, monospace reading and an optional time, one fact per item. */
export declare function FactList({ items, label, className }: FactListProps): import("react").JSX.Element;
export declare const TREEMAP_W = 1000;
export declare const TREEMAP_H = 600;
/** 排布的尺寸与组头高；不给就是 1000 × 600 的排布单位与 28（旧调用方不变）。传实际像素就能按真实尺寸排、按像素判断格子够不够大。 */
export type TreemapLayoutOptions = {
  /** Width of the layout box. */
  width?: number;
  /** Height of the layout box. */
  height?: number;
  /** Height reserved for each group header. */
  head?: number;
};
export type TreemapItem<T> = {
  data: T;
  size: number;
  group: string;
};
export type TreemapCell<T> = {
  data: T;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};
export type TreemapBlock<T> = {
  name: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cells: TreemapCell<T>[];
};
/** grouped 为 false 时整张一块、不留组头。size 不是正数的项不画。块按面积从大到小。 */
export declare function layoutTreemap<T>(items: readonly TreemapItem<T>[], grouped: boolean, { width, height, head }?: TreemapLayoutOptions): TreemapBlock<T>[];
/** 颜色档：涨跌幅（小数）按 ±limit 分成 −3 到 +3 七档（照 TradingView 热图底部的色例），没有数是 null。 */
export declare function colorStep(value: unknown, limit?: number): number | null;
export type TreemapClasses = Partial<Record<'root' | 'bar' | 'plot' | 'group' | 'head' | 'cell' | 'name' | 'value' | 'legend', string>>;
export type TreemapProps<T> = ChartStatusProps & {
  /** The result of layoutTreemap. */
  blocks: readonly TreemapBlock<T>[];
  /**
   * Draw group headers (clickable to drill down); pass false after drilling down.
   * 画组头（可点下钻）；下钻之后不画。
   */
  heads?: boolean;
  /**
   * What to write on a cell: the name, the text of the number, and the change used for color (null means none).
   * 一格上写什么：名字、数的文字、颜色用的涨跌数（null 是没有数）。
   */
  describe: (data: T) => {
    name: string;
    text: string;
    change: number | null;
  };
  /**
   * Where the color scale ends (as a decimal); changes are cut at plus or minus limit into seven steps from -3 to +3.
   * 色例两端是多少（小数）。
   */
  limit?: number;
  /**
   * Text for each step of the color scale (-3 to +3).
   * 色例上每一档写的字（−3 到 +3）。
   */
  legendText: (step: number) => string;
  /** A row above the cells. */
  toolbar?: ReactNode;
  /**
   * A stable key per cell (a symbol code, say), so a cell that moves or resizes keeps its identity and glides to the new place; the index is used when omitted.
   * 每格的稳定标识（品种代码之类）：格子换位、改大小时认得是同一格、平滑过去；不给就按序号。
   */
  cellKey?: (data: T) => string;
  /** Called when a group header is clicked. */
  onGroup?: (name: string) => void;
  /** Called when a cell is clicked; when given, cells are focusable buttons that trigger on Enter. */
  onSelect?: (data: T) => void;
  /** Deprecated: use onSelect. @deprecated Use onSelect. */
  onItem?: (data: T) => void;
  /** Extra class names per part. */
  classes?: TreemapClasses;
};
export declare function Treemap<T>({ blocks, heads, describe, limit, legendText, toolbar, onGroup, onSelect, onItem: legacyOnItem, cellKey, classes, loading, loadingText, emptyText, emptyDescription, error }: TreemapProps<T>): import("react").JSX.Element;
export type PriceTagProps = {
  /**
   * Symbol name or code; only price and change are shown when omitted.
   * 品种名或代码；不给就只有价格与涨跌。
   */
  name?: string;
  /** Last price. */
  last?: number;
  /** Change as a percentage (1.5 means 1.5%); not shown when omitted. */
  changePct?: number;
  /** Writes the last price; two decimals when omitted. */
  formatPrice?: FormatPrice;
  /** Deprecated: use last with formatPrice. @deprecated Use last with formatPrice. */
  price?: string;
  /** Deprecated: use changePct. @deprecated Use changePct. */
  change?: string;
  /** Up, down or flat: sets the color and the triangle (none for flat); derived from changePct when omitted. */
  tone?: QuoteTone;
  /**
   * The whole sentence read by screen readers, including the direction; the visible text is read when omitted.
   * 读屏读的整句（含涨跌方向）；不给就读可见的字。
   */
  label?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PriceTag({ name, last, changePct, formatPrice, price: legacyPrice, change: legacyChange, tone: givenTone, label, className }: PriceTagProps): import("react").JSX.Element;
export type QuoteCardLabels = {
  /** Accessible name of the mini chart. */
  spark: string;
};
export type QuoteCardProps = {
  /** Name of the symbol; the symbol code takes its place when omitted. */
  name?: string;
  /**
   * Code, small and muted beside the name.
   * 代码，小号弱色写在名字旁。
   */
  symbol?: string;
  /** Last price. */
  last?: number;
  /** Change amount, signed (a preformatted string is deprecated). */
  change?: number | string;
  /** Change as a percentage (1.5 means 1.5%). */
  changePct?: number;
  /** Writes the last price and the change amount; two decimals when omitted. */
  formatPrice?: FormatPrice;
  /** Up, down or flat; derived from change (then changePct) when omitted. */
  tone?: QuoteTone;
  /** Deprecated: use last with formatPrice. @deprecated Use last with formatPrice. */
  price?: string;
  /** Deprecated: use changePct. @deprecated Use changePct. */
  percent?: string;
  /**
   * Values of the mini chart, oldest to newest; no chart is drawn when omitted.
   * 迷你图的数（旧到新）与读屏名；不给 values 就不画。
   */
  spark?: readonly number[];
  /** Accessible texts. */
  labels?: QuoteCardLabels;
  /** Deprecated: use labels.spark. @deprecated Use labels.spark. */
  sparkLabel?: string;
  /**
   * A line under the card, often a RangeBar.
   * 卡下面一行：区间条之类。
   */
  footer?: ReactNode;
  /**
   * sm is a narrow horizontal card used inside QuoteStrip.
   * 小号：窄、横排，给 QuoteStrip 用。
   */
  size?: 'md' | 'sm';
  /**
   * When given the whole card renders as a button.
   * 给了就整张卡是一个按钮。
   */
  onSelect?: () => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function QuoteCard({ name, symbol, last, change: changeValue, changePct, formatPrice, tone: givenTone, price: legacyPrice, percent: legacyPercent, spark, labels, sparkLabel, footer, size, onSelect, className }: QuoteCardProps): import("react").JSX.Element;
export type QuoteStripProps = {
  /**
   * Accessible name (required).
   * 读屏名。
   */
  label: string;
  /** The cards: the props of each QuoteCard plus an id. */
  items: readonly (QuoteCardProps & {
    id: string;
  })[];
  /** Extra class name on the root. */
  className?: string;
};
/** 一排报价卡：横向排开、放不下横向滚动；每张卡用小号。 */
export declare function QuoteStrip({ label, items, className }: QuoteStripProps): import("react").JSX.Element;
export type RangeBarProps = {
  /** Lowest value; no marker is drawn when high is not greater than low. */
  low: number | null;
  /** Highest value; null when missing. */
  high: number | null;
  /** Current value; it sticks to the edge when outside the range; null (or NaN) when missing draws no marker. */
  value: number | null;
  /**
   * How to write a number; at most two decimals when omitted.
   * 数怎么写；不给就最多两位小数。
   */
  format?: (value: number) => string;
  /**
   * Accessible name (role=meter), required, for example "Day range".
   * 读屏名（如「当日区间」）。
   */
  label: string;
  /**
   * Small caption above the low end, such as "Low"; nothing when omitted.
   * 两端上方的小标题（如「低」「高」），不给就不写。
   */
  lowLabel?: string;
  /** Small caption above the high end, such as "High". */
  highLabel?: string;
  /**
   * Marker style: a bar (default) or a triangle below the track (the TradingView right-rail look).
   * 标记的样子：竖条（默认）或轨道下方的三角（TradingView 右栏的画法）。
   */
  marker?: 'bar' | 'triangle';
  /**
   * Visible title above the track ("Day's range"); nothing when omitted, the accessible name stays label.
   * 轨道上方可见的标题（「Day's range」）；不给就不写，读屏名仍是 label。
   */
  title?: string;
  /**
   * Loading: no marker, both ends write a dash, and the meter is aria-busy (chart contract).
   * 加载中：不画标记、两端写「—」，并设 aria-busy（图表契约「三种状态」）。
   */
  loading?: boolean;
  /**
   * What to write for a number that is missing (null, NaN); default a dash.
   * 缺的数（null、NaN）写什么，默认「—」。
   */
  missing?: string;
  /** Extra class name on the root. */
  className?: string;
};
/** 现价在区间里的位置 0 到 1（越界贴边）；区间没有宽度或数不是有限数时是 null。 */
export declare function rangeShare(low: number | null, high: number | null, value: number | null): number | null;
export declare function RangeBar({ low, high, value, format, label, lowLabel, highLabel, marker, title, loading, missing, className }: RangeBarProps): import("react").JSX.Element;
export type CompareBarSide = {
  /** 这一条的名字（Volume、Avg. volume (30D)）。 */
  label: string;
  value: number;
  /** 写好的读数（59.2M）。 */
  text: string;
};
export type CompareBarProps = {
  /**
   * The first bar (drawn light grey): its name, value (sets the width) and the reading text.
   * 第一条（亮灰）：名字、数值（定宽度）与写好的读数。
   */
  a: CompareBarSide;
  /**
   * The second bar (drawn dark grey); the widths follow the larger of the two values.
   * 第二条（暗灰）；宽度按两者里大的那个算。
   */
  b: CompareBarSide;
  /**
   * Accessible name (role=group), required.
   * 读屏名（role=group）。
   */
  label: string;
  /** Extra class name on the root. */
  className?: string;
};
/** 两条同比例尺的细条：a 取亮灰、b 取暗灰，宽度按两者里大的那个算；用来比成交量与它的 30 日均量。不上涨跌色（它们没有方向）。 */
export declare function CompareBar({ a, b, label, className }: CompareBarProps): import("react").JSX.Element;
export type HeatStripProps = {
  /** One value per period, oldest first; null is a missing period (drawn hollow, not as zero). 一期一个值，从旧到新；null 是缺的一期。 */
  values: readonly (number | null)[];
  /** Accessible sentence for the whole strip (role=img), written by the caller. 整条的读屏名（调用方写，如「近 20 日热度，今天 7」）。 */
  label: string;
  /**
   * 'sequential' (default): magnitude, five neutral steps --k-heat-1..5. 'diverging': sign, --div-neg / --div-pos around zero (follows data-updown).
   * 顺序（默认，大小）或发散（正负，跟 data-updown）。
   */
  mode?: 'sequential' | 'diverging';
  /** Top of the scale; the largest |value| when omitted. 刻度上限；不给取 |值| 的最大。 */
  max?: number;
  /** Log scale for counts and volumes (sequential only). 对数刻度（只对顺序色）。 */
  log?: boolean;
  /** Native tooltip of a cell. 每格的悬停提示。 */
  cellTitle?: (value: number | null, index: number) => string;
  /** Mark the last cell as today (default true). 最后一格标成今天（默认开）。 */
  markLast?: boolean;
  /** Cell width in px (default 6). 格宽（默认 6）。 */
  cellWidth?: number;
  /** Strip height in px (default 14). 高度（默认 14）。 */
  height?: number;
  /** Extra class name on the root. */
  className?: string;
};
/** 档位数：五档（加上 0 档「没有」）。依据：tokens 的 --k-heat-1..5 正好五级，与 CalendarHeatmap、ThemeHeatMatrix 的分档同数。 */
export declare const HEAT_LEVELS = 5;
/**
 * 一个值落在第几档。顺序：0 是「没有」（≤ 0），1..5 在 (0, max] 里等分（log 时按 log1p 等分）。
 * 发散：符号带方向，-3..3（三档一边：div-*-100、div-*-200、div-*），0 是零。不是有限数返回 null（缺）。纯函数。
 */
export declare function heatLevel(value: number | null, max: number, mode?: 'sequential' | 'diverging', log?: boolean): number | null;
/** 刻度上限：给了用给的，没给取 |值| 的最大（全缺或全零是 0）。纯函数。 */
export declare function heatMax(values: readonly (number | null)[], max?: number): number;
export declare function HeatStrip({ values, label, mode, max, log, cellTitle, markLast, cellWidth, height, className }: HeatStripProps): import("react").JSX.Element;
export type RatingGaugeProps = {
  /**
   * From -1 (strong sell) to +1 (strong buy), split into five equal zones; out of range is clamped and a non-finite number counts as 0.
   * −1（强烈卖出）到 +1（强烈买入）。
   */
  score: number | null;
  /**
   * Names of the five zones from sell to buy; the level word is taken from here too.
   * 五段的名字，从卖到买；也是档位词的来源。
   */
  zones: readonly [string, string, string, string, string];
  /**
   * Accessible name, required, for example "Technical rating".
   * 读屏名（如「技术面评级」）。
   */
  label: string;
  /**
   * Extra content under the level word (the counts of sell, neutral and buy).
   * 圆心下面再写点什么（卖出 / 中性 / 买入各几个）。
   */
  children?: ReactNode;
  /**
   * Text where the level word goes when there is no score (null) or while loading; default a dash. No zone is lit and the needle is not drawn.
   * 没有分数（null）或加载中时档位词的位置写什么，默认「—」；这时五段都淡显、不画指针（不把没有数画成「中性」）。
   */
  emptyText?: string;
  /**
   * Loading: drawn like no score, and aria-busy is set.
   * 加载中：画法同没有分数，并设 aria-busy。
   */
  loading?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RatingGauge({ score, zones, label, children, emptyText, loading, className }: RatingGaugeProps): import("react").JSX.Element;
/** 分数（−1 到 +1）落在第几段（0 到 4，从左到右）；不是有限数落在中间那段。 */
export declare function ratingZone(score: number): number;
/** 指针转角（度，0 指正上方，−90 指最左，+90 指最右）。 */
export declare const ratingAngle: (score: number) => number;
export type RatingPanelVerdict = 'sell' | 'neutral' | 'buy';
export type RatingPanelGauge = {
  /** Stable key of the gauge (DOM data-gauge), for example "oscillators", "summary" or "ma". */
  key: string;
  /** Name above the gauge, for example "Oscillators"; also the accessible name. */
  label: string;
  /** From -1 (strong sell) to +1 (strong buy); clamped, a non-finite number counts as 0 and reads as a dash. */
  score: number;
  /** How many indicators say sell, neutral and buy. */
  counts: Readonly<Record<RatingPanelVerdict, number>>;
};
export type RatingPanelTimeframe = {
  /** Value passed to onValueChange. */
  value: string;
  /** Text on the switch, for example "1D". */
  label: string;
};
export type RatingPanelLabels = {
  /** Names of the five zones from sell to buy (strong sell, sell, neutral, buy, strong buy). */
  zones: readonly [string, string, string, string, string];
  /** Words for the three counts under each gauge. */
  verdict: Readonly<Record<RatingPanelVerdict, string>>;
  /** Accessible name of the whole panel, for example "Technical rating". */
  panel: string;
  /** Accessible name of the timeframe switch, for example "Timeframe". */
  timeframe: string;
};
export type RatingPanelProps = {
  /** The gauges from left to right, usually three: oscillators, summary and moving averages. */
  gauges: readonly RatingPanelGauge[];
  /** Zone names, count words and accessible names; the package has no built-in language. */
  labels: RatingPanelLabels;
  /** Key of the gauge drawn larger; the middle one when omitted. */
  primary?: string;
  /** Timeframe choices of the switch above the gauges; no switch when omitted or empty. */
  timeframes?: readonly RatingPanelTimeframe[];
  /** Selected timeframe value (controlled); the first one when omitted. */
  value?: string;
  /** Called with the timeframe value when the switch changes. */
  onValueChange?: (value: string) => void;
  /** How the hover readout writes a score; defaults to a signed number with two decimals ("+0.32"). */
  formatScore?: (score: number) => string;
  /** Extra content under the gauges, for example a one-line disclaimer written by the caller. */
  footer?: ReactNode;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RatingPanel({ gauges, labels, primary, timeframes, value, onValueChange, formatScore, footer, className }: RatingPanelProps): import("react").JSX.Element;
export type SymbolNoteLabels = {
  /** Accessible name of the icon and the popup when there is a note, for example "Note". */
  note: string;
  /** Accessible name of the plus icon when there is no note yet; falls back to note. */
  add?: string;
  /** Text of the edit button. */
  edit: string;
  /** Text of the save button. */
  save: string;
  /** Text of the cancel button. */
  cancel: string;
  /** Placeholder of the edit box. */
  placeholder?: string;
};
export type SymbolNoteProps = {
  /** The note text (controlled); an empty or blank string means there is no note. */
  value: string;
  /** Called with the trimmed text when the user saves; an empty string deletes the note. Omit for a read-only note. */
  onValueChange?: (value: string) => void;
  /** Accessible names and button texts; the package has no built-in language. */
  labels: SymbolNoteLabels;
  /** Heading at the top of the popup, usually the symbol ("AAPL"). */
  title?: ReactNode;
  /** Longest note the edit box accepts, in characters. */
  maxLength?: number;
  /** Extra class name on the root. */
  className?: string;
};
export declare function SymbolNote({ value, onValueChange, labels, title, maxLength, className }: SymbolNoteProps): import("react").JSX.Element | null;
export {};
