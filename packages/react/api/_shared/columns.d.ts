// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ReactNode } from "react";
import { PriceFallback, QuantityUnits, SizeFormat, Tone } from "./index.js";
import { RatingLevel } from "./rating-text.js";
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
export type ColumnType = 'text' | 'number' | 'price' | 'quantity' | 'pnl' | 'change' | 'side' | 'time' | 'symbol' | 'bar' | 'pill' | 'progress' | 'percent' | 'compact' | 'rating' | 'spark' | 'range' | 'date' | 'cnAmount' | 'custom';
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
  /** cnAmount：同 `formatCnAmount` 的缩写、小数位与正数带 +（signed 为真时按正负着涨跌色），万、亿两个字可换（#148）。 */
  cnAmount?: CnAmountSize;
  cnUnits?: CnAmountUnits;
  /** pill：最多画几枚，多出的收成「+n」；没给就只按格子宽度收。 */
  maxPills?: number;
};
export type GridColumn<Row> = {
  /** Unique column identifier matching the layout entry. */
  id: string;
  /** Column type; defaults to 'text'. 列类型；省略是 text。 */
  type?: ColumnType;
  /**
   * Raw row value interpreted by the column type.
   * 原始值，由类型决定怎么读：price / quantity / pnl / change / number / bar 是数字或十进制字符串（空、不是数写 —）；
   * pill 是 PillValue 或 PillValue[]；progress 是 ProgressValue；cnAmount 是元（数或十进制字符串，写成万 / 亿）；
   * A 股连板 / 涨停状态 / 板块 / 集合竞价台阶列见 `@katana-ui/react/cn` 的 streakColumn / limitStatusColumn / boardColumn / auctionStepColumn；
   * time 是毫秒时间戳；side 是 'buy' | 'sell'；symbol 是 SymbolValue；text 是字符串；custom 不读（内容全由 `cell` 画，要排序、复制就给 `text` 与 `sort`）。
   */
  value?: (row: Row) => unknown;
  /** Formatting options, static or derived per row. 格式选项，可以随行变（价格精度是品种的）。 */
  format?: ColumnFormat | ((row: Row) => ColumnFormat);
  /** Display text override used for rendering, copy, and export. 屏幕上的字；给了它就盖掉类型的写法（复制与导出的也是它）。 */
  text?: (row: Row) => string;
  /** Sort key (number, decimal string, or timestamp ms); undefined sorts last. 排序用的值：数字、十进制字符串或毫秒数；没有值给 undefined，排在最后。省略时用类型的原始值，再没有就用屏幕上的字。 */
  sort?: (row: Row) => string | number | undefined;
  /** Text tone override ('up', 'down', or 'muted'). 字的颜色，盖掉类型的（pnl / change / side 默认按方向着色）。 */
  tone?: (row: Row) => GridTone | undefined;
  /** Full-cell background fill ('up' or 'down'). 整格的底色（ATAS 的盈亏是整格绿底 / 红底）。 */
  fill?: (row: Row) => 'up' | 'down' | undefined;
  /**
   * Numeric heat-map background intensity configuration.
   * 强度底色：格子底色按这一格的数深浅（读 `value`）。domain 是 [最小, 最大]：跨 0 时正数用涨色、负数用跌色，各自以 0 到端点的距离定深浅；
   * 不跨 0 时全按涨色、从最小到最大。rank 给了就在格子右上角写一个名次小字（不占行高行宽）。颜色只由 token 给，调用方不传色值。
   */
  heat?: GridHeat<Row>;
  /** Native tooltip title attribute for the cell. */
  title?: (row: Row) => string | undefined;
  /**
   * Custom cell renderer; supply text and sort for copy, export, and sorting.
   * custom 列的内容：这一格画什么都行（多行的字、使用度条、按钮）。按钮之类要点的东西放在里面，表不把它当整行的点击。
   * 复制、导出与排序用 `text` 与 `sort`，没给就是空字。
   */
  cell?: (row: Row) => ReactNode;
  /** Visual replacement for cell text while preserving text for copy and export. 代替文字的内容（状态灯、置灰的入口）；复制与导出仍用屏幕上的字。 */
  render?: (row: Row) => ReactNode;
  /** Raw CSV cell value override for export. 导出 CSV 用的格与表头（原始数值、带单位的表头）；省略时导出屏幕上的字与列名。复制仍是屏幕上的字。 */
  csv?: (row: Row) => string;
  /** Raw CSV column header override for export. */
  csvHeader?: () => string;
  /**
   * Keeps this column visible under compact emphasis.
   * compact 分量（#117）下留这一列：compact 一行只剩名字和一个主数。整张表里有任何一列标了就只画标了的那几列；
   * 一列都没标就留前两个可见列。别的分量不看它。
   */
  compact?: boolean;
  /**
   * Responsive visibility priority (1 is highest; higher numbers collapse first).
   * 列优先级（#122）：standard 与 hero 分量下容器放不下全部可见列时，数大的先收起，表头右端出「+N 列」胶囊，点了切成横向滚动、显示全部。
   * 1 最高；没写的按声明顺序递增（第一列 1、第二列 2……），所以名称与主数默认最先保留。收起只影响显示：复制与导出仍是全部可见列。
   */
  priority?: number;
  /** Keep this visible column when space runs out, without pinning it to the left. */
  keepVisible?: boolean;
  /** Keep the last visible column at the right edge when scrolling. Combine with keepVisible for row actions. */
  stickyEnd?: boolean;
  /** Marks cells in this column with role="rowheader" for assistive technologies. 这一列是行的标题（指标表的第一列）：这一格读作 rowheader，屏幕阅读器念「指标名：值」。 */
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
export {};
