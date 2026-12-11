// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ComponentProps, ReactNode, RefObject } from "react";
/**
 * Status severity shared by alerts, progress bars, LEDs and meters.
 * 状态语气的唯一定义（G0，体检 §1：Led、StatusIcon、Alert、Progress、Meter 与 system-monitor / decision-queue / hypothesis-ledger 的手写映射各有一套）。
 * 现有件的 props 先不改（G1 / G3 / G6 改成 tone: Severity）；颜色走 characteristics 的 --k-status-*。
 */
/** Tone of a status: neutral (no judgement), ok, warn or danger. */
export type Severity = 'neutral' | 'ok' | 'warn' | 'danger';
/** Severity plus the two LED / meter-only states: off (unlit) and accent (lit in the accent color, e.g. pending). */
export type SeverityExt = Severity | 'off' | 'accent';
export type RowAction = {
  key: string;
  label: string;
  /** 悬停按钮用它；没有图标的项只出现在菜单里。 */
  icon?: ReactNode;
  /** 快捷键的字（已经写好的，例：Alt+W）：菜单里画在行尾，按钮的悬停提示里跟在名字后面。 */
  shortcut?: string;
  disabled?: boolean;
  onSelect: () => void;
};
type SymbolSlot = Omit<RowAction, 'key'>;
export type SymbolMenuInput = {
  /** 打开图表。 */
  openChart?: SymbolSlot;
  /** 加入自选。 */
  addToWatchlist?: SymbolSlot;
  /** 新建告警。 */
  newAlert?: SymbolSlot;
  /** 复制代码。 */
  copyCode?: SymbolSlot;
  /** 调用方自己的项，排在标准四项后面。 */
  extra?: readonly RowAction[];
};
/**
 * 标准品种菜单段：开图、加自选、新建告警、复制代码，固定这个次序，没传的跳过；调用方的项接在后面。
 * 没传 icon 的标准项用包里的默认图标；返回值直接给 RowActions、DataGrid 的 rowActions、LimitLadder 与 MarketHeatmap。
 */
export declare function symbolMenu(input: SymbolMenuInput): RowAction[];
export type RowActionsProps = {
  items: readonly RowAction[];
  /** 屏幕阅读器念的组名。 */
  label: string;
  max?: number;
  /** 按钮能不能用 Tab 走到；行自己管键盘的表与列表（行内用上下键）传 false，菜单键开完整的菜单。默认 true。 */
  focusable?: boolean;
  /** 宿主行是表里的一格时给 gridcell 这类角色；默认 group。 */
  role?: string;
  /**
   * 只给指针用：按钮画成不可聚焦、对读屏隐藏的 span，不是 button。宿主行本身是 option 这类「里面不许有可聚焦子项」的角色时用
   * （连板天梯：axe 的 nested-interactive）；键盘与读屏用户走菜单键开的整份菜单。
   */
  pointerOnly?: boolean;
  className?: string;
};
/**
 * 行右端浮出的图标按钮条：绝对定位浮在宿主行上、不占列宽；宿主行要 position: relative。
 * 什么时候出现由宿主行的悬停、焦点样式定（theme/row-actions.css 列了 DataGrid 与连板天梯的）；单独用时靠 :focus-within 与父级悬停。
 */
export declare function RowActions({ items, label, max, focusable, role, pointerOnly, className }: RowActionsProps): import("react").JSX.Element | null;
/** 当前菜单（右键或下拉）里的整份项：一项一行，图标在名字前，快捷键在行尾。 */
export declare function RowActionMenuItems({ items }: {
  items: readonly RowAction[];
}): import("react").JSX.Element;
export type RowContextMenuProps = {
  /** 按行的键（data-code 的值）给这一行的项；空数组不出菜单；不传就什么都不包（调用方没打开这个功能时原样画孩子）。 */
  actionsFor?: (key: string) => readonly RowAction[];
  /** 屏幕阅读器念的菜单名。 */
  label: string;
  /** 行（或格子）元素上带键的属性名，默认 data-code。 */
  keyAttribute?: string;
  children: ReactNode;
};
/**
 * 给一组行（连板天梯的行、热力图的格子）包上同一份右键菜单：右键、菜单键、Shift+F10 都开它。
 * 自己不画任何盒子（display: contents），只在事件冒泡路径上认「最近的带键元素」；没落在行上就不开菜单。
 */
export declare function RowContextMenu({ actionsFor, label, keyAttribute, children }: RowContextMenuProps): import("react").JSX.Element;
export type Domain = readonly [number, number];
/**
 * 缺数据的画法（#283，图表契约「缺数据」）：序列里的值可以是 `null`。
 * `'break'` 断开（默认，不画假数据）；`'connect'` 连过去；`{ maxGap: n }` 连续缺的点数不超过 n 才连，更长的缺口断开。
 * 开头与结尾的缺口不画。柱不受影响（柱缺一根就是少一根）。
 */
export type GapMode = 'break' | 'connect' | {
  readonly maxGap: number;
};
/** 一个序列值：`null` 是缺数据。 */
export type SeriesValue = number | null;
export type RatingLevel = 'strong-sell' | 'sell' | 'neutral' | 'buy' | 'strong-buy';
export type RatingTextProps = Omit<ComponentProps<'span'>, 'children'> & {
  level: RatingLevel;
  /** 档名，由调用方传（强力买入、买入…）。 */
  children: string;
};
export declare function RatingText({ level, children, className, ...rest }: RatingTextProps): import("react").JSX.Element;
export {};
