// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import "./index2.js";
import { Tone } from "./tone.js";
/** One symbol's quote as numbers: the shared row model of Watchlist, QuoteTable, PeerCards and QuoteCard. */
export type QuoteRow = {
  /** Stable row id (used for keys, reordering and enter marks). */
  id: string;
  /** Symbol code (BTCUSDT, 600519). */
  symbol: string;
  /** Display name; the symbol is shown when omitted. */
  name?: string;
  /** Last price. */
  last: number;
  /** Change amount, signed. */
  change: number;
  /** Change as a percentage (1.5 means 1.5%). */
  changePct: number;
};
/** Writes a price as text; the caller knows the symbol's precision. */
export type FormatPrice = (value: number) => string;
/** Default price text when no formatPrice is given: two decimals, no grouping; not finite is an em dash. */
export declare const plainPrice: FormatPrice;
/** Direction of a row: from change, falling back to changePct when change is not finite. */
export declare function rowTone(row: Pick<QuoteRow, 'change' | 'changePct'>): Tone;
/** @deprecated Use `Tone` from lib/tone.ts; same three values. */
export type QuoteTone = Tone;
/** 由一个涨跌数取三态；没有数或不是有限数当作持平。 */
export declare const quoteTone: (change: number | null | undefined) => QuoteTone;
/** 新旧两串价格文字从哪一位开始不同：返回不变的头与变了的尾（长度不同时，从长度分叉处起都算尾）。相同返回尾为空串。 */
export declare function changedTail(prev: string, next: string): {
  head: string;
  tail: string;
};
export type WatchlistSortKey = 'symbol' | 'last' | 'chg' | 'chgPct' | 'vol';
export type WatchlistSort = {
  key: WatchlistSortKey;
  dir: 'asc' | 'desc';
};
/** 点列头的循环：没排 → 升序 → 降序 → 回到原顺序（null）。换了列从升序起。 */
export declare function nextSort(current: WatchlistSort | null, key: WatchlistSortKey): WatchlistSort | null;
/** 排序要的字段：symbol（旧名 code 也认，一个版本后去掉）、last、change、changePct、volume（可选，#92；没有当不是有限数，排最后）。 */
type Sortable = {
  symbol?: string;
  /** Deprecated: use symbol. @deprecated Use symbol. */ code?: string;
  last: number;
  change: number;
  changePct: number;
  volume?: number;
};
/** 排序后的新数组（不改入参）；没有排序规则时原顺序。不是有限数的排最后。 */
export declare function sortRows<T extends Sortable>(rows: readonly T[], sort: WatchlistSort | null): T[];
/** One watchlist row: the shared QuoteRow plus a flag and an optional logo. */
export type WatchlistRow = QuoteRow & {
  /** Whether the row's flag is on. */
  flagged?: boolean;
  /** Logo image of the symbol mark; letters are drawn when omitted. */
  logoSrc?: string;
  /** Volume, abbreviated by locale (K/M/B or 万/亿); the column shows when labels.columns.vol is given. */
  volume?: number;
};
/**
 * @deprecated The old row shape (key / code); use WatchlistRow with id / symbol. Still accepted for one version.
 */
export type LegacyWatchlistRow = Omit<WatchlistRow, 'id' | 'symbol'> & {
  /** Deprecated: use id. @deprecated Use id. */
  key: string;
  /** Deprecated: use symbol. @deprecated Use symbol. */
  code: string;
};
export type WatchlistLabels = {
  /** Header text of the four columns, plus an optional volume column (vol). */
  columns: Record<Exclude<WatchlistSortKey, 'vol'>, string> & {
    vol?: string;
  };
  /** Accessible name of the whole table. */
  list: string;
  /** Text shown when there are no rows. */
  empty: string;
  /** Accessible name of a row's flag button. */
  flag: (row: WatchlistRow) => string;
};
export type WatchlistProps = {
  /** The rows, in their original order. */
  rows: readonly (WatchlistRow | LegacyWatchlistRow)[];
  /** Column names and accessible names. */
  labels: WatchlistLabels;
  /** Writes a price or change amount; two decimals when omitted. */
  formatPrice?: FormatPrice;
  /** Locale of the volume abbreviations (en-US K/M/B/T, zh-CN 万/亿); defaults to en-US. */
  locale?: string;
  /** Unit written small after the volume. */
  volumeUnit?: string;
  /** Sort (controlled); null is the original order. */
  sort?: WatchlistSort | null;
  /** Called with the next sort when a column header is clicked. */
  onSortChange?: (sort: WatchlistSort | null) => void;
  /** Called with the row when it is clicked; rows become links when given. */
  onSelect?: (row: WatchlistRow) => void;
  /** Deprecated: use onSelect. @deprecated Use onSelect. */
  onRow?: (row: WatchlistRow) => void;
  /** Called when a row's flag is toggled. */
  onFlag?: (row: WatchlistRow, flagged: boolean) => void;
  /** Extra class name on the table. */
  className?: string;
};
export declare function Watchlist({ rows, labels, formatPrice, locale, volumeUnit, sort, onSortChange, onSelect, onRow, onFlag, className }: WatchlistProps): import("react").JSX.Element;
export {};
