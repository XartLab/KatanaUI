// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { SeverityExt } from "./severity.js";
import { RatingLevel } from "./rating-text.js";
import { PriceFallback, QuantityUnits, SizeFormat } from "./index.js";
import { Tone } from "./tone.js";
import { ChartStatusProps } from "./series-geometry.js";
import { AuctionPoint, BoardKind, BoardMarkLabels, CnAmountSize, CnAmountUnits, LimitStatusLabels, LimitStatusValue, StreakLabels, StreakValue } from "./format.js";
import { ChartValueText, ChartViewProps } from "./chart-table.js";
import { ReactNode } from "react";
/** One saved view: key identifies it (and is the value of the switcher), label is its name. */
export type ViewOption = {
  key: string;
  label: string;
};
/** Texts of ViewSwitcher (the package ships no text). */
export type ViewSwitcherLabels = {
  /** Accessible name of the dropdown trigger. 整个下拉的读屏名。 */
  trigger: string;
  /** Text of the "Save as…" item; shown only together with onSave. 「另存为」的字。 */
  save?: string;
};
export type ViewSwitcherProps = {
  views: readonly ViewOption[];
  /** Key of the current view. */
  value: string;
  /** Called with the chosen view's key. */
  onValueChange: (key: string) => void;
  /** 给了，列表底部多一项「另存为」（文字用 labels.save）。 */
  onSave?: () => void;
  labels: ViewSwitcherLabels;
  /** 触发器里放什么；不给就写当前视图的名。 */
  children?: ReactNode;
  className?: string;
};
/** Saved-view dropdown in a title position: lists the saved views, optionally "Save as…" at the bottom. */
export declare function ViewSwitcher({ views, value, onValueChange, onSave, labels, children, className }: ViewSwitcherProps): import("react").JSX.Element;
export type LedState = 'off' | 'on' | 'ok' | 'warn' | 'danger';
/** 联动组：同组的面板跟着同一个品种走。组的颜色在组件卡里（theme/led.css 的 link-a…d），所以组名定义在这里。 */
export type LinkGroup = 'A' | 'B' | 'C' | 'D';
export declare const LINK_GROUPS: readonly LinkGroup[];
export declare function Led({ tone, state, group, hollow, bare, small, label }: {
  /**
   * Tone of the light: neutral and off are unlit, accent glows in the accent color, ok, warn and danger in the status colors. Defaults to off.
   * 语气（Severity 加 off / accent）：neutral、off 熄灭，accent 亮强调色（进行中、在线），ok、warn、danger 是状态色。
   */
  tone?: SeverityExt;
  /**
   * Old name kept for one release.
   * @deprecated Use tone: off, on (accent), ok, warn, danger.
   */
  state?: LedState;
  /** Link group: panels in the same group follow the same symbol; the group color overrides state. */
  group?: LinkGroup | null;
  /** Hollow: transparent fill with a 1px border, no glow. */
  hollow?: boolean;
  /**
   * Set when no text next to the light names the state: the off state draws a 3:1 ring instead of a barely visible dark dot.
   * 旁边没有写出状态的文字：熄灭态画一圈 3:1 的环，不靠近乎看不见的暗点单独表示（WCAG 1.4.11，#477）。
   */
  bare?: boolean;
  /**
   * A 6px light for inline pieces such as pills.
   * 6px 的小灯：药丸这样的行内小件里用（来源角标，#1069）。
   */
  small?: boolean;
  /** Accessible name (required). */
  label: string;
}): import("react").JSX.Element;
/** 一组共用的状态；没设过的字段是 undefined。 */
export type LinkGroupState = {
  account?: string;
  strategy?: string;
  venue?: string;
  order?: string;
  fill?: string;
  executionMethod?: string;
  sector?: string;
  tradeDate?: string;
  symbol?: string;
  /** 周期（调用方的写法：1、5、60、1D……）。 */
  interval?: string;
  /** 十字线所在的时刻（毫秒）；null 是指针不在任何一张图上。 */
  crosshairTime?: number | null;
  /** 可见的时间区间（毫秒）。 */
  range?: {
    from: number;
    to: number;
  } | null;
  /** 数值框选含两端；同一组一次只选一个指标。 */
  brush?: {
    field: string;
    from: number;
    to: number;
  } | null;
};
export type LinkField = keyof LinkGroupState;
/** 全部字段（订阅的默认值）。 */
export declare const LINK_FIELDS: readonly LinkField[];
export type LinkHub = {
  /** 一组现在的状态（没人设过是空对象）。 */
  get: (group: string) => LinkGroupState;
  /** 改一组的几个字段；值没变的字段不算改，什么都没变不通知。 */
  set: (group: string, patch: Partial<LinkGroupState>) => void;
  /** 只取几个字段：这几个字段没变时返回同一个对象（给 useSyncExternalStore）。 */
  select: (group: string, fields: readonly LinkField[]) => LinkGroupState;
  /** 订阅一组；回调拿到这次改了哪些字段。 */
  subscribe: (group: string, listener: (changed: readonly LinkField[]) => void) => () => void;
};
/** 建一张联动表（测试、多窗口、要隔开两套联动时用）。 */
export declare function createLinkHub(initial?: Readonly<Record<string, LinkGroupState>>): LinkHub;
/** 给子树一张联动表；不包也行，用默认的（整个应用一张）。 */
export declare function LinkGroupProvider({ hub, children }: {
  hub: LinkHub;
  children?: ReactNode;
}): import("react").JSX.Element;
/** 当前的联动表（没有 Provider 时是默认的那张）。 */
export declare const useLinkHub: () => LinkHub;
/**
 * 读写一个联动组：返回 [状态, 改]。group 为 null 时不联动，状态只在这个件里（initial 起头）。
 * 联动时组里没设过的字段取 initial（件自己的默认品种、周期）；fields 只订阅这几个字段，别的字段变了不重画。
 */
export declare function useLinkGroup(group: string | null, { fields, initial }?: {
  fields?: readonly LinkField[];
  initial?: LinkGroupState;
}): [LinkGroupState, (patch: Partial<LinkGroupState> | ((current: LinkGroupState) => Partial<LinkGroupState>)) => void];
export type ColumnType = 'text' | 'number' | 'price' | 'quantity' | 'pnl' | 'change' | 'side' | 'time' | 'symbol' | 'bar' | 'pill' | 'progress' | 'streak' | 'limitStatus' | 'percent' | 'compact' | 'rating' | 'spark' | 'range' | 'date' | 'board' | 'cnAmount' | 'auctionStep' | 'custom';
/** 字的颜色：涨 / 跌（跟 data-updown，红涨绿跌时互换）、次要灰。 */
export type GridTone = 'up' | 'down' | 'muted';
/** 语义色调：涨 / 跌 / 弱 / 强调（Graphite 里强调是中性亮，不是橙）。调用方只选名字，色值由包里的 token 给。 */
export type GridPillTone = 'up' | 'down' | 'muted' | 'accent';
/** pill 列的一枚标签：只写字，或字加色调（不写色调是 muted）。 */
export type PillValue = string | {
  label: string;
  tone?: GridPillTone;
};
/** progress 列的值：分子与分母。 */
export type ProgressValue = {
  done: number;
  total: number;
} | readonly [done: number, total: number];
/** 买卖方向。 */
export type GridSide = 'buy' | 'sell';
/** 品种：代码、场所，可选名称与徽标（icon 有就在代码前画 SymbolMark，icon.src 是图片地址，没有 src 画字母圆标）。 */
export type SymbolValue = string | {
  code: string;
  venue?: string;
  name?: string;
  icon?: {
    src?: string;
  };
};
/**
 * 品种格画哪几段（#90）：logo 是 SymbolMark 圆标（没给 icon 画字母圆标），code 是纯文字代码，chip 是代码芯片（12px w600、面底、圆角 6、高 24，照 TradingView 选股器），
 * name 是全称，venue 是场所小字。省略时是旧写法：有 icon 才画 logo，再 code 与 venue。
 */
export type SymbolPart = 'logo' | 'code' | 'chip' | 'name' | 'venue';
/** range 列的原始值：区间两端与现值（52 周区间、当日区间）。 */
export type RangeValue = {
  low: number;
  high: number;
  value: number;
};
/** 各类型的格式选项；用不到的字段被忽略。 */
export type ColumnFormat = {
  /** price：小数位 / tick / 没有精度时的写法（同 `formatPrice`）。 */
  precision?: number | null;
  tick?: number;
  fallback?: PriceFallback;
  /** quantity：单位与缩写写法（同 `formatQuantity`）。 */
  units?: QuantityUnits;
  size?: SizeFormat;
  /** number、pnl、change：小数位（number 不给就照原样写；pnl 默认 2，change 默认 2）。 */
  digits?: number;
  /** pnl、bar：写在数字后面的单位（USDT）；同 unit，留着向后兼容。 */
  suffix?: string;
  /**
   * 数字后面的单位（USD、USDT、倍）：单独渲染成小一号的次要色字（10px w500，照 TradingView 选股器），复制与导出时跟数字之间空一格。
   * number、price、quantity、pnl、compact、bar 读它。
   */
  unit?: string;
  /** compact、date：缩写与日期用哪种语言（en-US 是 K/M/B/T，zh-CN 是 万/亿）；省略时用 DataGrid 的 locale，再没有是 en-US。 */
  locale?: string;
  /** rating：五档的名字（文案由调用方传）；默认 Strong sell / Sell / Neutral / Buy / Strong buy。 */
  ratingLabels?: Readonly<Record<RatingLevel, string>>;
  /**
   * bar：给了就改画单边横条，满格对应这个值（相对成交量写 3 就是 3 倍满格），中性色、不分涨跌，给有大小没正负的量（#90）；
   * 不给是带正负的居中条，长度按本列绝对值最大者归一（#109）。
   */
  barMax?: number;
  /** spark、range：读屏名（「ALFA 30 日走势」）；省略时用格子的字。 */
  label?: string;
  /** symbol：画哪几段，见 SymbolPart。 */
  symbolParts?: readonly SymbolPart[];
  /** side：买卖两个字（文案由调用方传，包里不带语言）；默认 Buy / Sell。 */
  labels?: {
    buy: string;
    sell: string;
  };
  /** time：写到哪一级。默认 datetime（YYYY-MM-DD HH:MM:SS）。 */
  timeStyle?: 'datetime' | 'time' | 'date';
  /** streak：写法（首板 / 2板 / 5天3板，或晋级口径「一进二」）与文案（默认简体中文，可整份换，#110）。 */
  streakForm?: 'boards' | 'promotion';
  streakLabels?: StreakLabels;
  /** limitStatus：文案（默认简体中文，可整份换，#110）。 */
  limitStatusLabels?: LimitStatusLabels;
  /** board：BoardMark 的写法（cm 写 20cm / 30cm、主板空，name 写板块名，both 都写；默认 cm）与文案（默认简体中文，#148）。 */
  boardDisplay?: 'cm' | 'name' | 'both';
  boardLabels?: BoardMarkLabels;
  /** cnAmount：同 `formatCnAmount` 的缩写、小数位与正数带 +（signed 为真时按正负着涨跌色），万、亿两个字可换（#148）。 */
  cnAmount?: CnAmountSize;
  cnUnits?: CnAmountUnits;
  /** pill：最多画几枚，多出的收成「+n」；没给就只按格子宽度收。 */
  maxPills?: number;
};
export type GridColumn<Row> = {
  id: string;
  /** 列类型；省略是 text。 */
  type?: ColumnType;
  /**
   * 原始值，由类型决定怎么读：price / quantity / pnl / change / number / bar 是数字或十进制字符串（空、不是数写 —）；
   * pill 是 PillValue 或 PillValue[]；progress 是 ProgressValue；streak 是板数或 StreakValue（A 股连板，#110）；auctionStep 是竞价点数组或 { points, prevClose }（A 股集合竞价台阶，#110）；limitStatus 是状态名或 { status, sealAmount, reason }；
   * board 是板块名、六位代码或 { code, name }（由代码判断板块，名称带 ST 的算 ST）；cnAmount 是元（数或十进制字符串，写成万 / 亿）；
   * time 是毫秒时间戳；side 是 'buy' | 'sell'；symbol 是 SymbolValue；text 是字符串；custom 不读（内容全由 `cell` 画，要排序、复制就给 `text` 与 `sort`）。
   */
  value?: (row: Row) => unknown;
  /** 格式选项，可以随行变（价格精度是品种的）。 */
  format?: ColumnFormat | ((row: Row) => ColumnFormat);
  /** 屏幕上的字；给了它就盖掉类型的写法（复制与导出的也是它）。 */
  text?: (row: Row) => string;
  /** 排序用的值：数字、十进制字符串或毫秒数；没有值给 undefined，排在最后。省略时用类型的原始值，再没有就用屏幕上的字。 */
  sort?: (row: Row) => string | number | undefined;
  /** 字的颜色，盖掉类型的（pnl / change / side 默认按方向着色）。 */
  tone?: (row: Row) => GridTone | undefined;
  /** 整格的底色（ATAS 的盈亏是整格绿底 / 红底）。 */
  fill?: (row: Row) => 'up' | 'down' | undefined;
  /**
   * 强度底色：格子底色按这一格的数深浅（读 `value`）。domain 是 [最小, 最大]：跨 0 时正数用涨色、负数用跌色，各自以 0 到端点的距离定深浅；
   * 不跨 0 时全按涨色、从最小到最大。rank 给了就在格子右上角写一个名次小字（不占行高行宽）。颜色只由 token 给，调用方不传色值。
   */
  heat?: GridHeat<Row>;
  title?: (row: Row) => string | undefined;
  /**
   * custom 列的内容：这一格画什么都行（多行的字、使用度条、按钮）。按钮之类要点的东西放在里面，表不把它当整行的点击。
   * 复制、导出与排序用 `text` 与 `sort`，没给就是空字。
   */
  cell?: (row: Row) => ReactNode;
  /** 代替文字的内容（状态灯、置灰的入口）；复制与导出仍用屏幕上的字。 */
  render?: (row: Row) => ReactNode;
  /** 导出 CSV 用的格与表头（原始数值、带单位的表头）；省略时导出屏幕上的字与列名。复制仍是屏幕上的字。 */
  csv?: (row: Row) => string;
  csvHeader?: () => string;
  /**
   * compact 分量（#117）下留这一列：compact 一行只剩名字和一个主数。整张表里有任何一列标了就只画标了的那几列；
   * 一列都没标就留前两个可见列。别的分量不看它。
   */
  compact?: boolean;
  /**
   * 列优先级（#122）：standard 与 hero 分量下容器放不下全部可见列时，数大的先收起，表头右端出「+N 列」胶囊，点了切成横向滚动、显示全部。
   * 1 最高；没写的按声明顺序递增（第一列 1、第二列 2……），所以名称与主数默认最先保留。收起只影响显示：复制与导出仍是全部可见列。
   */
  priority?: number;
  /** Keep this visible column when space runs out, without pinning it to the left. */
  keepVisible?: boolean;
  /** Keep the last visible column at the right edge when scrolling. Combine with keepVisible for row actions. */
  stickyEnd?: boolean;
  /** 这一列是行的标题（指标表的第一列）：这一格读作 rowheader，屏幕阅读器念「指标名：值」。 */
  rowHeader?: boolean;
};
export type GridHeat<Row> = {
  domain: readonly [number, number];
  rank?: (row: Row) => string | number | undefined;
};
export type CellEnv = {
  /** time 列用的时区：'local'（默认，跟电脑一致）、'utc'，或 IANA 时区名。 */
  timeZone?: string;
  /** compact、date 列的默认语言（列的 format.locale 优先）。 */
  locale?: string;
};
/** 格子里除了字以外要画的件（#90 的新列类型），由 CellBody 画。 */
type CellVisual = {
  kind: 'rating';
  level: RatingLevel;
} | {
  kind: 'spark';
  values: readonly number[];
  label: string;
} | {
  kind: 'range';
  low: number;
  high: number;
  value: number;
  label: string;
  digits: number;
};
export type ResolvedCell = {
  /** 屏幕上的字。 */
  text: string;
  tone: GridTone | undefined;
  /** 排序用的值。 */
  sort: string | number | undefined;
  /** 类型决定的方向（pnl / change / side / rating），渲染时用 ToneText；没有方向是 undefined。 */
  direction: Tone | undefined;
  /** bar 列的带符号数值（条的长度按列的最大绝对值归一，由 DataGrid 在 barRatio 里算）；别的类型是 undefined。 */
  bar: number | undefined;
  /** bar 列给了 format.barMax 时：值占满格的比例（0 到 1），画单边中性横条；没给是 undefined，走上面的居中条。 */
  barShare: number | undefined;
  /** pill 列拆好的标签，没有标签是 undefined。 */
  pills: {
    label: string;
    tone: GridPillTone;
  }[] | undefined;
  /** progress 列的分子、分母与比例（分母不是正数时比例是 undefined）。 */
  progress: {
    done: number;
    total: number;
    ratio: number | undefined;
  } | undefined;
  /** streak 列：拆好的连板（取不到是 boards 为 null）、写法与文案，DataGrid 用 StreakBadge 画；别的类型是 undefined。 */
  streak: {
    value: StreakValue;
    form: 'boards' | 'promotion' | undefined;
    labels: StreakLabels;
  } | undefined;
  /** limitStatus 列：原样的值与文案，DataGrid 用 LimitStatus 画；别的类型是 undefined。 */
  limitStatus: {
    value: LimitStatusValue | undefined;
    labels: LimitStatusLabels;
  } | undefined;
  /** board 列：判断好的板块（取不到是 null）、写法与文案，DataGrid 用 BoardMark 画；别的类型是 undefined。 */
  board: {
    kind: BoardKind | null;
    display: 'cm' | 'name' | 'both';
    labels: BoardMarkLabels;
  } | undefined;
  /** auctionStep 列：整理过的竞价点与昨收，DataGrid 用 AuctionStepSpark 画迷你台阶；别的类型是 undefined。 */
  auctionStep: {
    points: readonly AuctionPoint[];
    prevClose: number | null;
  } | undefined;
  /** symbol 列拆好的几段，parts 是要画哪几段。 */
  symbol: {
    code: string;
    venue: string | undefined;
    name: string | undefined;
    icon: {
      src?: string;
    } | undefined;
    parts: readonly SymbolPart[];
  } | undefined;
  /** 屏幕上数字那一段（单位另写）；没有单位时等于 text。 */
  main: string;
  /** 数字后面的小字单位；没有是 undefined。 */
  unit: string | undefined;
  /** 字以外要画的件。 */
  visual: CellVisual | undefined;
};
/** 一个品种在运行表里的状态：运行 / 暂停 / 停新开 / 断流。 */
export type RunStatus = 'running' | 'paused' | 'noNewEntries' | 'disconnected';
/** 运行表的一行：一个品种。数值都是原始数，怎么写成文字由调用方的 format 定。 */
export type PortfolioRunRow = {
  /** 稳定 id（常是品种代码加策略实例）。 */
  id: string;
  /** 品种代码，演示与读屏用；按钮的回调把整行交回来，调用方据此找品种。 */
  symbol: string;
  /** 持仓数量，带符号：正多负空，0 空仓。 */
  position: number;
  /** 浮动盈亏。 */
  unrealizedPnl: number;
  /** 已实现盈亏。 */
  realizedPnl: number;
  /** 占用风险资金。 */
  riskAmount: number;
  /** 对组合权益的贡献（浮动加已实现，口径由调用方定）。 */
  equityContribution: number;
  status: RunStatus;
};
/** 组合汇总：每项给 null 表示还没有数据，写「—」。 */
export type PortfolioRunSummary = {
  equity: number | null;
  availableFunds: number | null;
  buyingPower: number | null;
  /** 当前回撤，小数，≤ 0（-0.034 是回撤 3.4%）。 */
  drawdown: number | null;
};
/** 数字怎么写成文字：件里没有语言与币种，调用方给。 */
export type PortfolioRunFormat = {
  /** 金额（权益、盈亏、风险资金）；盈亏带不带正号由它定。 */
  amount: (value: number) => string;
  /** 持仓数量，带符号的原始数，正多负空。 */
  quantity: (value: number) => string;
  /** 比例，小数（-0.034）。 */
  percent: (value: number) => string;
};
export type PortfolioRunLabels = {
  /** 整张表的读屏名。 */
  grid: string;
  /** 汇总一行的读屏名。 */
  summary: string;
  equity: string;
  availableFunds: string;
  buyingPower: string;
  drawdown: string;
  columns: {
    symbol: string;
    position: string;
    unrealizedPnl: string;
    realizedPnl: string;
    riskAmount: string;
    equityContribution: string;
    status: string;
    actions: string;
  };
  /** 四个状态各一个词。 */
  status: Readonly<Record<RunStatus, string>>;
  pause: string;
  resume: string;
  closePosition: string;
  /** 行内按钮的读屏名（要带上品种，读屏才分得清是哪一行）；省略时是「按钮文字 品种」。 */
  actionLabel?: (action: 'pause' | 'resume' | 'close', symbol: string) => string;
  /** 没有任何行时写什么。 */
  empty?: string;
};
export type PortfolioRunGridProps = {
  /**
   * One row per symbol.
   * 每个品种一行。
   */
  rows: readonly PortfolioRunRow[];
  /**
   * Portfolio totals shown above the table; a null item shows a dash.
   * 顶上的组合汇总。
   */
  summary: PortfolioRunSummary;
  /**
   * How numbers are written as text (amount, quantity, percent).
   * 数字写成文字的方式，由调用方给。
   */
  format: PortfolioRunFormat;
  /**
   * All text; the package has no language of its own.
   * 全部文字；包里没有语言。
   */
  labels: PortfolioRunLabels;
  /**
   * Called with the clicked row when its Pause button is clicked; without it the button is disabled.
   * 点「暂停」：收到被点的那一行。没给就没有可点的暂停。
   */
  onPause?: (row: PortfolioRunRow) => void;
  /**
   * Called with the clicked row when its Resume button is clicked.
   * 点「恢复」：收到被点的那一行。
   */
  onResume?: (row: PortfolioRunRow) => void;
  /**
   * Called with the clicked row when its Close button is clicked; confirming the close is the caller's job.
   * 点「平掉」：收到被点的那一行；平仓的确认由调用方做。
   */
  onClose?: (row: PortfolioRunRow) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PortfolioRunGrid({ rows, summary, format, labels, onPause, onResume, onClose, className }: PortfolioRunGridProps): import("react").JSX.Element;
export type ReplayTransportLabels = {
  /** 整条的读屏名。 */
  group: string;
  play: string;
  pause: string;
  /** 逐根：前进一根 K 线。 */
  step: string;
  /** 倍速组的读屏名。 */
  speed: string;
  /** 进度条的名字（写在条里，也是读屏名）。 */
  progress: string;
  /** 时刻读数的小标。 */
  time: string;
  /** 「跳到时刻」输入框的读屏名。 */
  jumpTo: string;
  /** 「跳到时刻」按钮。 */
  jump: string;
  /** 时刻读不出时的提示（也进读屏）。 */
  invalidTime: string;
  /** 「跳过 tick」输入框的读屏名。 */
  skipTicks: string;
  /** 「跳过 tick」按钮。 */
  skip: string;
  /** 多图共用一个时钟时的整句，如「同步中 · 3 个面板」。 */
  synced: (panels: number) => string;
};
export type ReplayTransportProps = {
  /**
   * Current replay time as a millisecond timestamp, supplied by the caller's clock.
   * 当前回放时刻（毫秒时间戳）；由调用方的时钟给。
   */
  time: number;
  /**
   * Start of the replay range as a millisecond timestamp (left end of the progress bar).
   * 回放区间的起点（毫秒时间戳），进度条左端。
   */
  start: number;
  /**
   * End of the replay range as a millisecond timestamp (right end of the progress bar).
   * 回放区间的终点（毫秒时间戳），进度条右端。
   */
  end: number;
  /**
   * Whether the replay clock is running; the main button shows Pause while it is.
   * 回放是否在走；在走时主按钮写「暂停」。
   */
  playing: boolean;
  /**
   * Current speed multiplier.
   * 当前倍速。
   */
  speed: number;
  /**
   * Speed multipliers to offer, in the order shown; the caller decides them, nothing is hard-coded.
   * 可选的倍速，由调用方传，件不写死（引擎支持几档是引擎的事）。
   */
  speeds: readonly number[];
  /**
   * Called when Play is clicked.
   * 点播放。
   */
  onPlay: () => void;
  /**
   * Called when Pause is clicked.
   * 点暂停。
   */
  onPause: () => void;
  /**
   * Called when Step is clicked: advance by one bar.
   * 逐根前进。
   */
  onStep: () => void;
  /**
   * Called with the chosen multiplier when a speed is picked.
   * 选了一档倍速。
   */
  onSpeedChange: (speed: number) => void;
  /**
   * Called with the target time in ms when the bar is dragged, moved by keyboard, or a time is jumped to; fires continuously while dragging, so throttle if needed.
   * 拖进度条、键盘移进度条、或「跳到时刻」：给出目标时刻（毫秒）。拖动时会连续触发，调用方按需节流。
   */
  onSeek: (time: number) => void;
  /**
   * Called with N when Skip is clicked: jump forward by N ticks.
   * 点「跳过」：往前跳 N 个 tick。
   */
  onSkipTicks: (ticks: number) => void;
  /**
   * Initial value of the skip-ticks input; defaults to 100.
   * 「跳过」输入框的初始值。
   */
  defaultSkipTicks?: number;
  /**
   * Number of chart panels sharing this clock; the synced hint shows only when it is greater than 1.
   * 共用这个时钟的图表面板数；大于 1 才显示「同步中」。
   */
  syncedPanels?: number;
  /**
   * Writes a time as text; defaults to UTC `YYYY-MM-DD HH:MM:SS`.
   * 时刻写成文字；省略是 UTC 的 `YYYY-MM-DD HH:MM:SS`。
   */
  formatTime?: (time: number) => string | null;
  /**
   * Reads the jump-to-time input into milliseconds, null when unreadable; defaults to `YYYY-MM-DD[ HH:MM[:SS]]` in UTC.
   * 「跳到时刻」输入读成毫秒；读不出返回 null；省略时认 `YYYY-MM-DD[ HH:MM[:SS]]`，按 UTC。
   */
  parseTime?: (text: string) => number | null;
  /**
   * Writes a speed multiplier as text; defaults to `2×`.
   * 倍速写成文字，省略是「2×」。
   */
  formatSpeed?: (speed: number) => string;
  /**
   * All text; the package has no language of its own.
   * 全部文字；包里没有语言。
   */
  labels: ReplayTransportLabels;
  /**
   * Disable every control and the key shortcuts.
   * 整条禁用，键位也不响应。
   */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ReplayTransport({ time, start, end, playing, speed, speeds, onPlay, onPause, onStep, onSpeedChange, onSeek, onSkipTicks, defaultSkipTicks, syncedPanels, formatTime, parseTime, formatSpeed, labels, disabled, className }: ReplayTransportProps): import("react").JSX.Element;
export type RunMode = 'paper' | 'replay' | 'forward' | 'live';
export type RunModeBadgeProps = {
  /**
   * Which mode to show: paper, replay, forward or live.
   * 现在是哪种模式。
   */
  mode: RunMode;
  /**
   * One word per mode, written by the caller (for example Paper, Replay, Forward, Live).
   * 四种模式各一个词，如「模拟」「回放」「前向测试」「实盘」。
   */
  labels: Readonly<Record<RunMode, string>>;
  /**
   * A short extra text after the word, such as the replay date.
   * 牌上词后面的一小段补充（如回放日期），可省。
   */
  detail?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RunModeBadge({ mode, labels, detail, className }: RunModeBadgeProps): import("react").JSX.Element;
export type UptimeStatus = 'up' | 'degraded' | 'down' | 'none';
export type UptimeCell = {
  id: string;
  status: UptimeStatus;
  /** 整句，读屏与悬停读数都用它（日期 / 小时、状态、断流次数由调用方按界面语言写）。 */
  label: string;
};
/** 可用格（up）占有数据的格的比例（0 到 1）；degraded 与 down 都不算可用，不另给权重；没有数据的格（none）不进分母；全是 none 返回 null。 */
export declare function uptimeShare(cells: readonly UptimeCell[]): number | null;
export type UptimeBarsProps = ChartViewProps & ChartStatusProps & {
  /** 从旧到新，一格一项。 */
  cells: readonly UptimeCell[];
  /** 这一条的读屏名（整句），如「行情源 A 近 30 天」。 */
  label: string;
  /** 没有悬停也没有聚焦时读数行写什么（常是可用率）。 */
  idle?: ReactNode;
  /** 四种状态各一个词（灯加词，状态永不单靠颜色，precision-instrument §2.2、§2.5）；给了就在条上面画一行「灯 词 格数」。 */
  statusLabels?: Readonly<Record<UptimeStatus, string>>;
  /** 条上面一行右边的可用率读数（LCD 数字，口径由调用方写好，如「99.1 %」）。 */
  availability?: ChartValueText;
  /** 条两端的时间（ISO 次序，precision-instrument §2.2），如 ['2026-10-16', '2026-11-14']。 */
  range?: readonly [string, string];
  /** 点一格（给了才可点，格子上 cursor 变手形）。 */
  onSelect?: (cell: UptimeCell) => void;
  className?: string;
};
export declare function UptimeBars({ cells, label, statusLabels, availability, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source, range, idle, onSelect, loading, loadingText, emptyText, emptyDescription, error, className }: UptimeBarsProps): import("react").JSX.Element;
declare const dimensions: readonly ["account", "strategy", "venue", "symbol", "order", "fill", "executionMethod", "sector", "tradeDate"];
declare const fields: readonly ["account", "strategy", "venue", "symbol", "order", "fill", "executionMethod", "sector", "tradeDate", "range", "brush"];
type Dimension = (typeof dimensions)[number];
export type DataSelection = Pick<LinkGroupState, (typeof fields)[number]>;
export type DataPoint = Pick<DataSelection, Dimension> & {
  time?: number | null;
};
/** 声明一次数据列与语义字段的对应关系，可随数据集以 JSON 传递。 */
export type DataFields = Partial<Record<keyof DataPoint, string>>;
export declare function dataField(rows: readonly object[], dimension: keyof DataPoint): string | undefined;
/** 一张表只解析一次列名。冲突列不按行猜；数据源可声明异名列，传空字符串关闭该维度。 */
export declare function bindData<T extends object>(rows: readonly T[], schema?: DataFields): {
  columns: Partial<Record<"account" | "executionMethod" | "fill" | "order" | "sector" | "strategy" | "symbol" | "time" | "tradeDate" | "venue", string>>;
  point: (row: T) => DataPoint;
  rows: (selection: DataSelection, except?: readonly (keyof DataSelection)[]) => T[];
};
export declare function dataPoint(row: object, schema?: DataFields): DataPoint;
/** 时间窗左闭右开，数值框选含两端。派生值由投影给出，与普通数据列共用筛选。 */
type Projection<T> = (row: T) => DataPoint & {
  metrics?: object;
};
export declare function linkedRows<T extends object>(rows: readonly T[], selection: DataSelection, source?: DataFields | Projection<T>, except?: readonly (keyof DataSelection)[]): T[];
export declare function nextDataSelection(current: DataSelection, patch: DataSelection): DataSelection;
/** 任意数量的视图只要给同一组名即共享筛选。没有组名时保留本地状态。 */
export declare function useDataLink(group: string | null): {
  state: LinkGroupState;
  select: (patch: DataSelection) => void;
  bind<T extends object>(rows: readonly T[], schema?: DataFields): {
    columns: Partial<Record<"account" | "executionMethod" | "fill" | "order" | "sector" | "strategy" | "symbol" | "time" | "tradeDate" | "venue", string>>;
    point: (row: T) => DataPoint;
    rows: (selection: DataSelection, except?: readonly (keyof DataSelection)[]) => T[];
    visible: (except?: readonly (keyof DataSelection)[]) => T[];
    onSelect: (row: T) => void;
  };
  pick(row: object, schema?: DataFields): void;
  rows<T extends object>(rows: readonly T[], source?: DataFields | Projection<T>, except?: readonly (keyof DataSelection)[]): T[];
  clear(): void;
};
export type InsightMetric = {
  /** Include the account, period, filters and data revision. A change invalidates a pending answer. */
  id: string;
  label: string;
  period?: string;
  value: string;
  comparison?: {
    label: string;
    value: string;
    tone?: 'good' | 'bad' | 'neutral';
  };
  series: string;
  reference?: string;
  points: readonly {
    label: string;
    value: number | null;
    reference?: number | null;
  }[];
  format?: (value: number) => string;
};
export type InsightDriver = {
  id: string;
  label: string;
  value: string;
  amount: number;
  point?: number;
};
export type MetricInsight = {
  summary: string;
  drivers: readonly InsightDriver[];
  source?: string;
};
export type AiInsightCardProps = {
  /** Current metric with a stable data revision and optional comparison series. */
  metric: InsightMetric;
  /** Localized action, progress, error and empty labels. */
  labels: {
    explain: string;
    stop: string;
    retry: string;
    error: string;
    loading: string;
    empty: string;
  };
  /** Initial summary and ranked contributions for this revision. */
  insight?: MetricInsight;
  /** Generate an explanation for the selected metric. Observe the abort signal on stop or data change. */
  explain?: (request: {
    metric: InsightMetric;
    followUp?: string;
    signal: AbortSignal;
  }) => Promise<MetricInsight> | MetricInsight | AsyncIterable<MetricInsight>;
  /** Additional questions passed to the explanation provider by id. */
  followUps?: readonly {
    id: string;
    label: string;
  }[];
  /** Open the record behind a ranked contribution. */
  onSelect?: (driver: InsightDriver) => void;
  /** Select a non-empty point by its position in the series. */
  onPoint?: (index: number) => void;
  /** Additional class for the root element. */
  className?: string;
};
export declare function AiInsightCard(props: AiInsightCardProps): import("react").JSX.Element;
export {};
