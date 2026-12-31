// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { CSSProperties, ComponentProps, HTMLAttributes, KeyboardEvent, ReactElement, ReactNode, Ref, RefObject } from "react";
import { RowAction } from "./_shared/rating-text.js";
import { AiInsightCard, AiInsightCardProps, CellEnv, ColumnFormat, ColumnType, GridColumn, GridHeat, GridPillTone, GridSide, GridTone, InsightDriver, InsightMetric, LedState, LinkGroup, MetricInsight, PillValue, PortfolioRunFormat, PortfolioRunGrid, PortfolioRunGridProps, PortfolioRunLabels, PortfolioRunRow, PortfolioRunSummary, ProgressValue, RangeValue, ReplayTransport, ReplayTransportLabels, ReplayTransportProps, ResolvedCell, RunMode, RunModeBadge, RunModeBadgeProps, RunStatus, SymbolPart, SymbolValue, UptimeBars, UptimeBarsProps, UptimeCell, UptimeStatus, ViewOption, uptimeShare } from "./_shared/ai-insight-card.js";
import { ChartActionsLabels, ChartViewProps, DataFields, DataLinkConfig, DataPoint, DataSelection, LinkGroupProvider, SeriesTableViewProps, bindData, createLinkHub, dataField, dataPoint, linkedRows, nextDataSelection, useDataLink } from "./_shared/data-link.js";
import { ChartErrorInfo, ChartStatusProps, Domain, GapMode, Severity, SeverityExt } from "./_shared/series-geometry.js";
import { SparkTileProps } from "./_shared/spark-tile.js";
import { AnnotationTrackProps, BrushLabels, BrushWindow, ChartLegendLabels, ChartThresholdSpec, ConsensusBlock, ConsensusBlockProps, ConsensusParty, ConsensusState, ConsensusVerdict, EquityCurveLabels, FlowCellState, FlowDivergenceGauge, FlowDomGauge, FlowGaugeData, FlowGauges, FlowGaugesLabels, FlowGaugesProps, FlowSignedGauge, LcdTooltipRow, Meter, MeterDisplay, MeterProps, MeterTone, RegimeBand, RegimeBandProps, RegimeStrip, RegimeStripLabels, RegimeStripProps, countConsensus } from "./_shared/consensus-block.js";
import { Tone } from "./_shared/tone.js";
import { StorageLike } from "./_shared/use-persisted-state.js";
import { RegimeColor, RegimeSegment, RegimeState } from "./_shared/regime-strip-model.js";
import "./_shared/index2.js";
/** 聚合：内置五种加计数；也可以给函数（拿到这一列的有效数值与全部行，返回数或 null）。 */
type SummaryAggregate<Row> = 'sum' | 'avg' | 'min' | 'max' | 'median' | 'count' | ((values: readonly number[], rows: readonly Row[]) => number | null);
/** 一列怎么汇总：聚合函数，可选自己写字（盖掉列类型的写法）。 */
type SummaryColumn<Row> = SummaryAggregate<Row> | {
  aggregate: SummaryAggregate<Row>;
  text?: (value: number) => string;
};
/** 一行汇总：id、行首的字（「合计」「均值」，调用方按界面语言给）、各列的聚合（没写的列空着）。 */
type GridSummary<Row> = {
  /** Stable id of this summary row. */
  id: string;
  /** Row name (Total, Average), in the UI language. 行名，调用方按界面语言给。 */
  label: string;
  /** Aggregate per column id; columns left out stay empty. */
  columns: Readonly<Partial<Record<string, SummaryColumn<Row>>>>;
};
/** 一组数的聚合；没有数时 count 是 0，别的是 null。 */
export declare function aggregateValues<Row>(aggregate: SummaryAggregate<Row>, values: readonly number[], rows?: readonly Row[]): number | null;
/** 一行汇总里各列的格子（纯函数，单测直接调）：没配聚合的列是 null。 */
export declare function summaryCells<Row>(columns: readonly GridColumn<Row>[], rows: readonly Row[], summary: GridSummary<Row>, env?: CellEnv): Map<string, {
  value: number | null;
  cell: ResolvedCell;
}>;
type GridSummaryRowProps<Row> = {
  /** The summary row to draw. */
  summary: GridSummary<Row>;
  /** The grid's visible columns, in display order. */
  columns: readonly GridColumn<Row>[];
  /** All rows (not only the rendered ones). */
  rows: readonly Row[];
  /** Cell environment (time zone). */
  env: CellEnv;
  /** The grid's column template (same as the body rows). */
  template: string;
  /** Row height in pixels. */
  height: number;
  /** gridcell in an interactive grid, cell otherwise. */
  cellRole: string;
  /** aria-rowindex of this row. */
  ariaRowIndex: number;
  /** Alignment of a column. */
  alignOf: (columnId: string) => 'start' | 'end';
  /** Class names of a pinned column cell. */
  stickClass: (columnId: string) => string;
  /** Inline style (left offset) of a pinned column cell. */
  stickStyle: (columnId: string) => CSSProperties | undefined;
  /** Extra class name on the row. */
  className?: string;
};
/** 一行汇总：第一个没配聚合的列写 label（都配了就挂在行的读屏名上）；格子跟表体同一份模板与固定列。 */
export declare function GridSummaryRow<Row>({ summary, columns, rows, env, template, height, cellRole, ariaRowIndex, alignOf, stickClass, stickStyle, className }: GridSummaryRowProps<Row>): import("react").JSX.Element;
/** 排序：哪一列、是不是倒序；null 是不排。 */
type SortSpec = {
  id: string;
  desc: boolean;
};
/** 导出的 CSV：表头加每行显示出来的字（跟屏幕上看到的一样，隐私模式下是遮住的）。 */
export declare function tableCsv(header: readonly string[], rows: readonly (readonly string[])[]): string;
type GridView = 'table' | 'cards';
/** What renderCards gets: the same selection, cursor and click handling as the table rows. */
type GridCardsContext = {
  /** 选中的行 id（跟表格视图同一份）。 */
  selected: ReadonlySet<string>;
  /** 键盘所在的行（打开的那一行）。 */
  cursor: string | null;
  /**
   * Pick a card like clicking a row: plain click selects it and opens it (onOpen), Shift picks a range, Ctrl / Cmd toggles.
   * 点卡片等于点行：普通点选中并打开（onOpen，调用方在右边出大 K 线），Shift 选一段，Ctrl / Cmd 加减。
   */
  pick: (id: string, modifiers?: {
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
  }) => void;
};
/** Texts of the view bar; English defaults. */
type GridViewLabels = {
  /** 视图切换组的读屏名。 */
  view?: string;
  table?: string;
  cards?: string;
  /** 卡片视图里排序下拉的读屏名。 */
  sortBy?: string;
  /** 不排时下拉里的字。 */
  unsorted?: string;
  ascending?: string;
  descending?: string;
};
/** 表自己有的几个动作；快捷键是宿主的键位表定。 */
type GridAction = 'copy' | 'save' | 'resetColumns' | 'contextMenu' | 'askAgent';
/** 右键菜单的一项；形状是宿主菜单项的子集（宿主的菜单项类型多出来的字段直接忽略）。 */
type GridMenuEntry = {
  type: 'item';
  label: string;
  /** 快捷键的字（已经写好的，例：Ctrl+C）。 */
  keys?: string;
  hint?: string;
  /** 名字前的图标（行快捷操作的项带它）。 */
  icon?: ReactNode;
  checked?: boolean;
  disabled?: boolean;
  onSelect: () => void;
} | {
  type: 'submenu';
  label: string;
  entries: readonly GridMenuEntry[];
  keys?: string;
  checked?: boolean;
  onSelect?: () => void;
} | {
  type: 'separator';
};
/** Menu item texts and accessible names of DataGrid. */
type DataGridLabels = {
  /** 菜单项。三项都给了，菜单里才有标准项。 */
  copy: string;
  save: string;
  resetColumns: string;
  /** 「问 Agent」菜单项；没给就没有这一项。 */
  askAgent?: string;
  /** 屏幕阅读器念的表名：label 是调用方给的表名；宿主可以在后面接上操作提示（上下键挑一行、快捷键）。 */
  gridLabel: (label: string) => string;
  menuLabel: (label: string) => string;
  /** compact 分量只留前几行时，表下面写没显示的行数：「另有 7 行」（不静默截断）。 */
  moreRows: (hidden: number) => string;
  /** 列放不下被收起时，表头右端胶囊上的字：「+4 列」（不静默截断，#122）；点开显示全部列后胶囊写 collapseColumns。 */
  moreColumns: (hidden: number) => string;
  /** 全部列展开（横向滚动）后，胶囊上的字：点了回到收起。 */
  collapseColumns: string;
  /** 行快捷操作按钮条的名字（屏幕阅读器念）。 */
  rowActions: string;
  /** 作废行（isVoided）在行首读出的字，如「已作废」；可省，默认 Voided。 */
  voided?: string;
  sortTitle: (column: {
    id: string;
    label: string;
  }) => string;
  resizeLabel: (column: {
    id: string;
    label: string;
  }) => string;
  /** 选了几行（多于一行时读出来）；给对象而不是数，宿主的复数写法好跟原来的文案对上。 */
  selectedRows: (selected: {
    size: number;
  }) => string;
  /**
   * Visible count on the selection bar (#355, shown when the grid has selectionActions): "3 selected". Optional: falls back to selectedRows, then English.
   * 选中栏（#355，给了 selectionActions 才有）上看得见的「N 已选」；可省：省略时用 selectedRows，再没有就用英文默认。
   */
  selectedCount?: (count: number) => string;
  /** 选中栏上「清除」按钮的字（清空选择、收起选中栏）；可省，默认 Clear。 */
  clearSelection?: string;
  /** 挪行（#77 G7）：右键菜单的四项与读屏播报；可省，省略用英文默认。 */
  rowOrder?: {
    moveUp?: string;
    moveDown?: string;
    moveTop?: string;
    moveBottom?: string;
    /** 按列排序时为什么不能挪（Alt+↑/↓ 读出、菜单项的提示）。 */
    sorted?: string;
    /** 挪完读出新位置。 */
    moved?: (info: {
      count: number;
      position: number;
      total: number;
    }) => string;
    /** 拖到一半按 Esc。 */
    cancelled?: string;
  };
  /** 分节标题行上收起 / 展开钮的读屏名（#87）；可省，省略用英文默认。 */
  sections?: {
    collapse?: string;
    expand?: string;
  };
  /** 列头右键菜单的项（#27）。 */
  columnMenu: {
    sortAsc: string;
    sortDesc: string;
    clearSort: string;
    pin: string;
    unpin: string;
    hide: string;
    moveLeft: string;
    moveRight: string;
    /** 「适应内容」：这一列宽度设成列头与数据里最宽的字（可省，省略用英文默认）。 */
    fitContent?: string;
    /** 「全部列适应内容」（可省，省略用英文默认）。 */
    fitAll?: string;
    /** 菜单的读屏名。 */
    label: (column: {
      id: string;
      label: string;
    }) => string;
  };
};
type DataGridHost = {
  /**
   * Which table action a key press stands for; null if none. The key map lives in the host.
   * 这次按键对应表的哪个动作；null 不是。键位表在宿主，用户改过键就是改过的。
   */
  matchKey?: (event: KeyboardEvent<HTMLElement>) => GridAction | null;
  /**
   * How an action's shortcut is written (shown at the right of menu items and in the table name).
   * 动作的快捷键写法（菜单项右边的字、表名里的提示）。
   */
  keysOf?: (action: GridAction) => string | undefined;
  /**
   * Texts of the menu items and accessible names; the standard menu items appear only when copy, save and resetColumns are all given.
   */
  labels?: Partial<DataGridLabels>;
  /**
   * Old name of labels.
   * @deprecated Use `labels`; kept for one version.
   */
  texts?: Partial<DataGridLabels>;
  /**
   * What to draw in the menu: use it when the host's items go beyond GridMenuEntry; by default the package draws item, submenu and separator.
   * 菜单里画什么：宿主的菜单项比 GridMenuEntry 多（收藏星、自带内容的二级……）时自己画；省略时包里画 item / submenu / separator。
   */
  renderMenu?: (entries: readonly GridMenuEntry[]) => ReactNode;
  /**
   * Ask the agent: when given together with askText, rows get a context menu item and the key works while the table is focused. null text only opens the panel.
   * 「问 Agent」：给了它，调用方又给了 askText，行的右键菜单多一项，表获得焦点时按键也一样。text 为 null 只打开对话面板。
   */
  askAgent?: (text: string | null) => void;
};
/** @deprecated Renamed to `DataGridLabels`; kept for one version. */
type DataGridTexts = DataGridLabels;
export declare const DataGridHostProvider: import("react").Provider<DataGridHost | undefined>;
/** 一列在这张表里的摆法：次序就是显示次序；不在里面的列不画。 */
type GridColumnLayout = {
  id: string;
  /** 表头上的字（宿主按界面语言翻好的）。 */
  label: string;
  width: number;
  visible: boolean;
  /** 省略时按列类型：数字类靠右，别的靠左。 */
  align?: 'start' | 'end';
  /** 横向滚动时粘在左边（#248）。 */
  fixed?: boolean;
  /** 表头第二行的小字（口径：TTM、TTM YoY；或总数）；有任何一列给了，表头加高到放得下两行（照 TradingView 选股器，主会话 2026-11-15 实测）。 */
  sub?: string;
};
/**
 * 行高档：compact 20、default 24、relaxed 32、comfortable 40（像素）。
 * comfortable（#90，照 TradingView 选股器）给整页的表（选股器、持仓、报告）：格内左右 12、首列左 20、正文 14px、表头 13px、行间横线；
 * compact / default 留给面板里的密表（自选栏、盘口），三档原值不变（KATANAview 在用）。
 */
type GridDensity = 'compact' | 'default' | 'relaxed' | 'comfortable';
/** 外层各部分额外挂的类名（宿主给自己的样式与测试留钩子）。 */
type GridSlot = 'root' | 'grid' | 'scroll' | 'inner' | 'head' | 'col' | 'rows' | 'row' | 'cell' | 'subrow' | 'foot';
/** `rowProps` 能给一行加的属性：类名、悬停提示、data-*（测试与样式的钩子）、aria-*。 */
type GridRowProps = {
  className?: string;
  title?: string;
  [attribute: `data-${string}`]: string | number | boolean | undefined;
  [attribute: `aria-${string}`]: string | number | boolean | undefined;
};
type DataGridProps<Row extends object> = {
  /**
   * Column definitions, a module-level constant (column objects must be stable).
   * 列的定义，模块级常量（表里的列对象要稳定）。
   */
  columns: readonly GridColumn<Row>[];
  /**
   * How the columns are laid out: order, visibility, width and header text; stored by the caller.
   * 列怎么摆：次序、显隐、宽度、表头的字。调用方存。
   */
  layout: readonly GridColumnLayout[];
  /** The rows. */
  rows: readonly Row[];
  /** Returns the stable id of a row. */
  rowId: (row: Row) => string;
  /**
   * Table name read by screen readers.
   * 屏幕阅读器念的表名。
   */
  label: string;
  /**
   * Current sort; omit for unsorted.
   * 现在的排序；省略是不排。
   */
  sort?: SortSpec | null;
  /**
   * Without it sorting is off and headers are plain text, not buttons.
   * 没给就不能排序：表头是普通的字，不是按钮。
   */
  onSortChange?: (next: SortSpec | null) => void;
  /**
   * When false the third click goes back to ascending (a table with a default sort cannot be unsorted).
   * 点到第三下回到不排；false 时回到正序（有默认排序的表不允许「不排」）。
   */
  sortRemovable?: boolean;
  /**
   * Layout changed (column menu pin / hide / move, header drag reorder): gets the whole new layout; the caller stores it.
   * Without it those menu items are absent and headers cannot be dragged.
   * 列摆法变了（列头菜单的固定 / 隐藏 / 左右移、拖动列头重排）：给出新的整份 layout，调用方存。
   * 没给就没有这些菜单项，列头也不能拖。
   */
  onLayoutChange?: (next: GridColumnLayout[]) => void;
  /**
   * Called after a column width drag; without it there are no drag handles and no reset-columns item.
   * 拖完列宽。
   */
  onResize?: (id: string, width: number) => void;
  /**
   * Reset columns (menu item and shortcut): the caller puts order, visibility, width and sort back to defaults.
   * 重置列（菜单项与快捷键）：调用方把次序、显隐、宽度、排序放回默认。
   */
  onResetColumns?: () => void;
  /**
   * What a plain click on a row does.
   * 点一行（不带修饰键）做的事。
   */
  onOpen?: (row: Row) => void;
  /**
   * Row to put keyboard focus back on when returning from a detail view (WCAG 2.4.3); only works at mount.
   * 从详情返回时把键盘所在的行放回它（WCAG 2.4.3）；只在挂上来那一刻管用。
   */
  restoreRow?: string | null;
  /**
   * Row state predicates: `isOpened` marks the row currently open (an accent stripe on its left);
   * `isVoided` marks a voided row (suspended, delisted, cancelled): the whole row is struck through and
   * grayed, carries data-voided, and screen readers read labels.voided before it. Appearance only —
   * voided rows still select, open and sort.
   * 行状态：isOpened 是正开着的那一行（左边一道强调色）；isVoided 是作废的行（停牌、退市、已撤销：整行划掉降灰、打 data-voided、读屏在行首读 labels.voided，只改样子，照样能选、能点、能排序）。
   */
  rowState?: {
    isOpened?: (row: Row) => boolean;
    isVoided?: (row: Row) => boolean;
    /** Bring a linked row into view without moving keyboard focus, selection or cursor. */
    revealRow?: string | null;
  };
  /** Extra class name for a row. */
  rowClass?: (row: Row) => string | undefined;
  /**
   * Row quick actions (usually the result of symbolMenu(...)): hovering or keyboard-focusing a row floats the first few icon buttons at its right end; the whole list also leads the context menu when it opens on a single row.
   * 行快捷操作（#23，一般传 symbolMenu(...) 的结果）：悬停这一行或键盘落到这一行时，行右端浮出前几颗带图标的按钮；右键整份进菜单最前面，只在右键落在单独一行时出现。
   */
  rowActions?: (row: Row) => readonly RowAction[];
  /**
   * Extra attributes for a row (class name, tooltip, data-*, aria-*), so state and test hooks need no wrapper.
   * 给一行加属性（类名、悬停提示、data-*、aria-*）：状态、测试钩子这类行上的东西从这里来，不用包一层。
   */
  rowProps?: (row: Row) => GridRowProps | undefined;
  /**
   * Expandable detail row spanning the full width; return null, undefined or false for a row without one. The grid reads as an ARIA treegrid: rows with a detail row carry aria-expanded, and the focused row expands with ArrowRight and collapses with ArrowLeft.
   * 可展开的子行（跨满整行宽，高度跟着内容走）：返回要画的内容；返回 null / undefined / false 是这一行没有子行。
   * 表按 ARIA treegrid 读：有子行的行带 aria-expanded，键盘所在的行按 → 展开、← 收起（WAI-ARIA APG 的 Treegrid 键位）。
   */
  renderSubRow?: (row: Row) => ReactNode;
  /**
   * Expanded row ids (controlled); when given, expanding and collapsing only notify through onExpandedChange.
   * 展开的行 id（受控）；给了它，展开收起只经 onExpandedChange 通知调用方，表自己不记。
   */
  expanded?: ReadonlySet<string>;
  /** Called when a row is expanded or collapsed. */
  onExpandedChange?: (id: string, expanded: boolean) => void;
  /**
   * Uncontrolled: whether a row the user has not toggled starts expanded; omit for collapsed.
   * 不受控时，一行没被用户展开或收起过的话是不是展开（待生效的提示默认摊开）。省略是收起。
   */
  defaultExpanded?: (row: Row) => boolean;
  /**
   * Items appended after the standard ones in the context menu, acting on the selected rows.
   * 右键菜单里标准项之后追加的项，对选中的行生效。
   */
  menu?: (rows: Row[]) => readonly GridMenuEntry[];
  /**
   * Put the items from menu before the standard ones (copy, export, reset columns) instead of after.
   * 默认标准项（复制、导出、重置列）在前，menu 的项在后；设 true 反过来（照 TradingView：表自己的操作在前、表格工具垫底）。
   */
  extrasFirst?: boolean;
  /**
   * Items placed after the standard ones when extrasFirst is set.
   * extrasFirst 时垫在标准项后面的项。
   */
  menuTail?: () => readonly GridMenuEntry[];
  /**
   * Items added to the menu when the click lands on empty space.
   * 点在空白处时菜单里追加的项。
   */
  panelMenu?: () => readonly GridMenuEntry[];
  /**
   * Gray text at the bottom of the context menu for a row (an id, say).
   * 右键菜单底部的灰字（交易表的 Id、Exec id）。
   */
  rowInfo?: (row: Row) => string;
  /**
   * Summary text of the selected rows for "Ask the agent" (null when there is nothing to write); needs askAgent from the host.
   * 「问 Agent」：把选中的行写成摘要文字（没有可写的返回 null）。要宿主提供 askAgent 才有这一项。
   */
  askText?: (rows: Row[]) => string | null;
  /**
   * File name for the export, without extension.
   * 导出的文件名（不含扩展名）；宿主的 download 能力不在包里，导出由 onExport 接手。
   */
  exportName?: string;
  /**
   * Called with the CSV text and file name; without it there is no export item.
   * 导出 CSV：包里算好文字与文件名，交给宿主存。没给就没有导出。
   */
  onExport?: (csv: string, fileName: string) => void;
  /**
   * A line of text under the table.
   * 表下面的一行说明。
   */
  foot?: ReactNode;
  /**
   * Summary rows at the foot (totals, averages): per-column aggregates over all rows, on the same column template and pinned columns; they stick to the bottom while scrolling.
   * 表尾合计 / 均值行（#77）：按列配聚合，对全部行算，跟表同一份列宽与固定列，滚动时粘在底边。
   */
  summary?: readonly GridSummary<Row>[];
  /**
   * Rows are already sorted by the caller (group rows with children): the header still shows the sort marker but the table does not sort.
   * 行已经由调用方排好（分组行带子行）：表照样画表头的标记，但不再自己排。
   */
  presorted?: boolean;
  /**
   * Tree rows: the table reads as an ARIA treegrid and rows carry aria-level and aria-expanded.
   * 树形行：表按 ARIA treegrid 读，行带 aria-level 与 aria-expanded。
   */
  rowTree?: (row: Row) => {
    level: number;
    expanded?: boolean;
  };
  /**
   * Time zone of time columns: 'local' (default), 'utc' or an IANA name.
   * time 列的时区：'local'（默认）、'utc'、IANA 名。
   */
  timeZone?: string;
  /**
   * Locale for sorting text columns (Intl.Collator); follows the runtime when omitted.
   * 文字列排序的语言（Intl.Collator）；省略跟运行环境。
   */
  sortLocale?: string;
  /**
   * Priority columns (default true): at standard and hero emphasis, when the visible columns do not fit the container, the lowest-priority
   * columns (GridColumn.priority; undeclared ones count up in declaration order) are collapsed and a "+N cols" capsule appears at the right end
   * of the header; clicking it switches to horizontal scrolling with every column. Display only: copy and export still take all visible columns.
   * The header and the rows leave the capsule's width free at the right end, so it never covers the last column (with `stretch` the kept columns fill the container minus the capsule).
   * Needs a header; at least two columns stay. false keeps plain horizontal scrolling.
   * 列优先级（默认 true，#122）：standard 与 hero 分量下，可见列放不下容器时按 GridColumn.priority 从低到高收起（没写的按声明顺序），
   * 表头右端出「+N 列」胶囊，点了切成横向滚动、显示全部列。胶囊出现时表头与数据行在右端让出它的宽度（#128），不盖住最后一列；stretch 的表，保留的列撑满的是容器宽减胶囊宽。
   * 只影响显示：复制与导出仍是全部可见列。要有表头；至少留两列。false 是一直横向滚动。
   */
  collapseColumns?: boolean;
  /**
   * Container width in px for the priority columns; measured with a ResizeObserver when omitted.
   * Give it where the width is known and nothing can be measured (server rendering).
   * 列优先级用的容器宽度（像素）；省略时自己用 ResizeObserver 量。服务端渲染这类量不了、宽度又已知的地方给。
   */
  containerWidth?: number;
  /**
   * Row height tier: compact, default, relaxed for dense panel tables; comfortable (40px rows, 14px text, ruled) for full-page tables.
   * 行高档：compact / default / relaxed 是面板里的密表；comfortable 是整页的表（行 40、正文 14px、默认画行间线）。
   */
  density?: GridDensity;
  /**
   * Locale of compact numbers (K/M/B/T for en-US, CJK myriad units for zh-CN) and date columns; a column's format.locale wins. Defaults to en-US.
   * compact 缩写与 date 列用哪种语言（en-US 是 K/M/B/T，zh-CN 是 万/亿）；列的 format.locale 优先。省略是 en-US。
   */
  locale?: string;
  /**
   * Do not draw the header (a two-column metrics table, say).
   * 不画表头（两列的指标表之类）。
   */
  hideHeader?: boolean;
  /**
   * Extra content after the sort button in each column head (a search icon on the Symbol head, say): given per column id, null for none.
   * 列头里排序按钮后面的附加内容（例如 Symbol 列头上的搜索图标）：按列 id 给，没有返回 null。
   */
  headExtra?: (columnId: string) => ReactNode;
  /**
   * Content at the far right of the header (the "+ add column" button, wired to ColumnPicker); floats over the header end and takes no column.
   * 表头最右端的内容（「+ 加列」按钮，接 ColumnPicker）；浮在表头右端，不占列。
   */
  headEnd?: ReactNode;
  /**
   * Row height follows the content (multi-line cells, buttons in rows): the density height is a minimum and the measured height wins; cell text may wrap.
   * 行高跟着内容走（多行的格子、行里有按钮）：density 的行高是最小高度，量到的真实高度为准；格子里的字可以折行。
   */
  autoRowHeight?: boolean;
  /**
   * Draw a thin rule between rows; on by default for density comfortable.
   * 行与行之间画一道细线；comfortable 默认画。
   */
  ruled?: boolean;
  /**
   * When false, clicking a row neither selects nor opens it and there is no hover tint; only keyboard movement and expanding remain (for tables of mostly buttons). Default true.
   * false：点行不选、不打开，没有悬停底色，只留键盘移动与展开（行里主要是按钮的表）。默认 true。
   */
  selectable?: boolean | {
    selectAllLabel: string;
  };
  /**
   * Bulk actions for the selected rows (#355): when given and the user makes a deliberate multi-selection (2+ rows, or Ctrl/⌘-click, Shift-range, Ctrl+A; a plain click or ↑↓ is navigation and does not show it), a selection bar ("N selected", these actions, Clear) cross-fades in over the header, same height, without moving the body. Receives the selected row ids (the same ids rowId returns). Needs a header and selectable rows.
   * 选中行的批量操作（#355）：给了它、且用户有意多选时（选 2 行以上，或 Ctrl / ⌘ 点、Shift 连选、Ctrl+A；普通点一行与 ↑↓ 是导航，不出栏），表头原地换成选中栏（「N 已选」+ 这里返回的操作 + 清除），与表头同高、叠放交叉淡入，表体不下移、列宽不变。
   * 参数是选中行的 id（就是 rowId 返回的字符串）；没有表头（hideHeader、compact 分量）或 selectable / interactive 为 false 时不出选中栏。
   */
  selectionActions?: (selected: ReadonlySet<string>) => ReactNode;
  /**
   * Interactive (default true): rows can be clicked, selected and moved with the keyboard, with a context menu. false is a read-only ARIA table.
   * 可交互（默认 true）：能点行、选行、键盘移动、右键菜单。false 是只读的展示表：语义是 ARIA table，行不响应点击。
   */
  interactive?: boolean;
  /**
   * Treat column widths as proportions: when the container is wider than the sum, the extra space is shared by width ratio; by default widths are fixed pixels.
   * 列宽当比例：容器比列宽之和宽时按 width 的比例把多出来的撑给各列（对话框里的小表）；默认列宽是定死的像素。
   */
  stretch?: boolean;
  /**
   * Height follows the content (a small table in a dialog): no scrollbar up to maxHeight px. Fills the parent when omitted.
   * 高度跟着内容走（对话框里的小表）：不撑满父级；maxHeight（像素）以内不出滚动条。省略时撑满父级。
   */
  fit?: boolean;
  /** Largest height in px when fit is set. */
  maxHeight?: number;
  /**
   * Live data mode (default false): numeric cells (number, price, quantity, pnl, change) flash the up or down color when their value changes, rows glide to their new place when the sort order changes, and newly added rows are highlighted briefly.
   * 实时数据模式（默认 false，向后兼容）：数值类列（number、price、quantity、pnl、change）的格子值变了闪涨跌色；排序顺序变了行平滑换位（只对已渲染的行）；新增的行高亮一阵。文本列不闪。
   */
  live?: boolean;
  /**
   * Manual row order (controlled): row ids in display order; ids not in it go last. Usually useRowOrder(...).gridProps.
   * 手动行序（受控，#77 G7）：按显示次序的行 id，不在里面的行接在最后；一般摊 useRowOrder(...).gridProps。
   */
  rowOrder?: readonly string[];
  /**
   * Called with the whole new order after a drag, Alt+Up / Alt+Down or a move item in the row menu. Without it rows cannot be reordered.
   * While a column sort is on, reordering is off and Alt+Up / Alt+Down announces why (labels.rowOrder.sorted).
   * 拖行、Alt+↑/↓、右键「上移 / 下移 / 移到顶 / 移到底」之后给出新的整份次序。没给就不能挪行。
   * 按列排序时不能挪（挪了也看不出来）：拖不起来，Alt+↑/↓ 读出原因（labels.rowOrder.sorted），菜单项灰掉。
   */
  onRowOrderChange?: (next: string[]) => void;
  /**
   * Section header rows (watchlist sections): return the heading for a row that is a section header, null / undefined for a normal row.
   * The header spans the full width; dragging it moves the whole section, and dropping rows below it puts them into the section.
   * 分节标题行（自选表的分组）：这一行是标题时返回标题内容，普通行返回 null / undefined。
   * 标题跨满整行；拖标题带着整节走，把行拖到它下面就进了这一节。
   */
  rowSection?: (row: Row) => ReactNode;
  /**
   * Collapsed section ids (controlled); a collapsed section shows only its header row. With it, toggling only notifies through onSectionCollapsedChange.
   * While a column sort is on, section headers stay in place and the rows are sorted inside each section.
   * 收起的分节（受控，#87）：收起的节只留标题行；给了它，收起展开只经 onSectionCollapsedChange 通知调用方，表自己不记。
   * 按列排序时分节标题不参与排序，各节里的行在节内排（照 TradingView 自选表）。
   */
  collapsedSections?: ReadonlySet<string>;
  /** Uncontrolled: section ids collapsed at first. 不受控时一开始就收起的节。 */
  defaultCollapsedSections?: readonly string[];
  /** Called when a section is collapsed or expanded (the triangle, or ArrowLeft / ArrowRight / Enter on its header row). */
  onSectionCollapsedChange?: (id: string, collapsed: boolean) => void;
  /**
   * Summary at the right end of a section header (e.g. the average change of its rows); receives all the rows of the section, collapsed or not.
   * 分节标题右端的组内汇总（如这一节的平均涨跌）：参数是这一节的全部行（收没收起都给全）。
   */
  sectionSummary?: (rows: readonly Row[], section: Row) => ReactNode;
  /**
   * Per-section aggregates in each section header row, under their columns (same aggregates as summary: sum, avg, min, max, median, count or a function); the first visible column keeps the heading.
   * The foot summary rows count only data rows, never section headers.
   * 每一节的组内汇总（#87 补充第 6 条，照 TradingView 自选高级视图按分组汇总）：写在分节标题行里、对齐到各自的列下面，聚合跟表尾 summary 同一套；第一个看得见的列留给标题。
   * 表尾的 summary 只算数据行，不算分节标题行。
   */
  sectionAggregates?: GridSummary<Row>['columns'];
  /**
   * Called when the keyboard cursor moves to another row (click, arrow keys) or leaves the rows; lets host hotkeys act on the current row (Alt+Enter flags it).
   * 键盘所在的行变了（点行、方向键）或没了；宿主的快捷键（Alt+Enter 插旗）作用在它上面。
   */
  onCursorChange?: (id: string | null) => void;
  /**
   * Card view renderer (#435): when given, a table / cards toggle appears at the head end. It gets the rows sorted and filtered exactly as the table shows them, plus the shared selection.
   * 卡片视图怎么画（#435）：给了它，表头右端出表格 / 卡片切换。拿到的行跟表格视图同一份（排好序、筛好），选择与所在行也是同一份；点卡片调 ctx.pick。
   */
  renderCards?: (rows: readonly Row[], ctx: GridCardsContext) => ReactNode;
  /** Current view (controlled). 当前视图（受控）。 */
  view?: GridView;
  /** Initial view when uncontrolled; 'table' by default. 不受控时的初始视图，默认表格。 */
  defaultView?: GridView;
  /** Called when the toggle switches view. 切换视图的回调。 */
  onViewChange?: (view: GridView) => void;
  /** Texts of the view toggle and the card-view sort bar; English defaults. 视图切换与卡片视图排序条的字。 */
  viewLabels?: GridViewLabels;
  /** Extra class names per part. */
  classNames?: Partial<Record<GridSlot, string>>;
};
export declare function DataGrid<Row extends object>({ columns, layout, rows, rowId, label, sort, onSortChange, sortRemovable, onLayoutChange, onResize, onResetColumns, onOpen, restoreRow, rowState, rowClass, rowProps, renderSubRow, expanded, onExpandedChange, defaultExpanded, menu, rowActions, extrasFirst, menuTail, panelMenu, rowInfo, askText, exportName, onExport, foot, summary, presorted, rowTree, timeZone, sortLocale, collapseColumns, containerWidth, density, locale, hideHeader, headExtra, headEnd, autoRowHeight, ruled, selectable: selectionMode, selectionActions, interactive, fit, stretch, maxHeight, live, rowOrder, onRowOrderChange, rowSection, collapsedSections, defaultCollapsedSections, onSectionCollapsedChange, sectionSummary, sectionAggregates, onCursorChange, renderCards, view: viewProp, defaultView, onViewChange, viewLabels, classNames }: DataGridProps<Row>): import("react").JSX.Element;
/**
 * Pure model of GroupedTable: split rows into groups, order the groups by a summary number, put the ungrouped rows in a trailing "other" group,
 * and flatten to the header-plus-rows list DataGrid's sections understand.
 * 分组表（#260）的纯函数：行按组分开、组按汇总数排序、没分进组的放尾部「其他」，再摊平成 DataGrid 分节认得的「标题行 + 行」。
 * 不用 TanStack 的 grouping：DataGrid 已有分节（收起、标题汇总、按列的组内汇总、节内排序），分组表只是把「按哪一列分组、组怎么排」算出来喂给它，
 * 不另起一套表（用户 2026-11-27 定：能做成 DataGrid 的一个能力就不另造表）。
 */
/** One group: its key (null is the trailing "other" group) and its rows in input order. */
type Group<Row> = {
  /** 组键；null 是尾部的「其他」。 */
  key: string | null;
  /** 组内的行，保持传入次序。 */
  rows: readonly Row[];
};
/** What a group summary callback receives. */
type GroupInfo<Row> = Group<Row> & {
  /** 行数。 */
  count: number;
  /** 是不是尾部的「其他」组。 */
  other: boolean;
};
/** 一个标题行或一行数据：DataGrid 里的行是它们的并集（标题行是合成的，不是调用方的行）。 */
type GroupedItem<Row> = {
  kind: 'row';
  row: Row;
} | {
  kind: 'group';
  id: string;
  group: GroupInfo<Row>;
};
type GroupOptions<Row> = {
  groupBy: (row: Row) => string | null | undefined;
  /**
   * 组的排序数：汇总里最该看的那一个（组内合计金额、晋级率……）；省略是行数。null 排在有数的后面。
   */
  metric?: (group: GroupInfo<Row>) => number | null;
  /** desc（默认）大的在前；asc 小的在前。同数保持首次出现的次序。「其他」不参与排序，永远在最后。 */
  order?: 'asc' | 'desc';
};
/** 分组并排序：有组的按汇总数排，「其他」（没有组键的行）放最后；没有行就没有组。 */
export declare function buildGroups<Row>(rows: readonly Row[], { groupBy, metric, order }: GroupOptions<Row>): Group<Row>[];
/** 摊平成 DataGrid 的行：每组一个标题行，后面跟这一组的行。 */
export declare function flattenGroups<Row>(groups: readonly Group<Row>[]): GroupedItem<Row>[];
/** 晋级这类「k/n」：n 是组内行数，k 是满足条件的行数。 */
export declare function countPassed<Row>(rows: readonly Row[], passed: (row: Row) => boolean): {
  k: number;
  n: number;
};
type RowProps = 'columns' | 'rows' | 'rowId' | 'onOpen' | 'restoreRow' | 'rowState' | 'rowClass' | 'rowProps' | 'rowActions' | 'renderSubRow' | 'menu' | 'askText' | 'rowInfo' | 'summary' | 'sectionAggregates' | 'expanded' | 'onExpandedChange' | 'defaultExpanded' | 'rowTree' | 'rowOrder' | 'onRowOrderChange' | 'presorted' | 'rowSection' | 'sectionSummary' | 'collapsedSections' | 'defaultCollapsedSections' | 'onSectionCollapsedChange';
type GroupedTableProps<Row extends object> = Omit<DataGridProps<Item<Row>>, RowProps> & {
  /** Column definitions, a module-level constant (same as DataGrid). 列的定义，模块级常量。 */
  columns: readonly GridColumn<Row>[];
  /** The rows (no header rows: the table makes them). 行（不含组头：组头由表合成）。 */
  rows: readonly Row[];
  /** Returns the stable id of a row. */
  rowId: (row: Row) => string;
  /**
   * Which group a row belongs to: the group key. null, undefined or an empty string puts the row in the trailing "Other" group.
   * 行属于哪一组：返回组键；null、undefined、空串进尾部的「其他」组。
   */
  groupBy: (row: Row) => string | null | undefined;
  /**
   * Heading of a group (what the header row shows next to the triangle); defaults to the group key. Not called for the "Other" group: see otherLabel.
   * 组的标题（组头上三角旁边的字）；默认就是组键。「其他」组不走它，见 otherLabel。
   */
  groupHeading?: (info: GroupInfo<Row>) => ReactNode;
  /** Heading of the trailing group of rows without a group key; defaults to "Other". 没有组键的行那一组的标题，默认「Other」。 */
  otherLabel?: ReactNode;
  /**
   * The number groups are ordered by (total amount, promotion rate…); defaults to the row count. null sorts after the others.
   * 组的排序数：汇总里最该看的那个（合计金额、晋级率……）；默认是行数。null 排在有数的后面。
   */
  groupMetric?: GroupOptions<Row>['metric'];
  /** desc (default): the larger first. asc: the smaller first. The "Other" group is always last. 默认大的在前；「其他」永远在最后。 */
  groupOrder?: GroupOptions<Row>['order'];
  /**
   * Summary at the right end of a group header (k/n promoted, a total…); the row count is always shown by the header itself.
   * 组头右端的汇总（晋级 k/n、合计金额……）；行数组头自己就写了。
   */
  groupSummary?: (info: GroupInfo<Row>) => ReactNode;
  /**
   * Per-group aggregates drawn in the header row under their columns (same aggregates as summary: sum, avg, min, max, median, count or a function); the first visible column keeps the heading.
   * 每组的按列汇总（写在组头里、对齐到各列下面；聚合同 summary），第一个看得见的列留给组头。
   */
  groupAggregates?: GridSummary<Row>['columns'];
  /** Foot summary rows over the data rows (headers excluded). 表尾合计 / 均值行，只算数据行。 */
  summary?: readonly GridSummary<Row>[];
  /** What a plain click on a row does (never called for a group header). 点一行做的事（组头不会触发）。 */
  onOpen?: (row: Row) => void;
  /** Row state predicates (see DataGrid.rowState): which row is open, which rows are voided. */
  rowState?: {
    isOpened?: (row: Row) => boolean;
    isVoided?: (row: Row) => boolean;
  };
  /** Extra class name for a row. */
  rowClass?: (row: Row) => string | undefined;
  /** Extra attributes for a row. */
  rowProps?: DataGridProps<Row>['rowProps'];
  /** Row quick actions (see DataGrid.rowActions). */
  rowActions?: DataGridProps<Row>['rowActions'];
  /** Expandable detail row of a data row (see DataGrid.renderSubRow). */
  renderSubRow?: (row: Row) => ReactNode;
  /** Items appended to the context menu, acting on the selected data rows (group headers are left out). */
  menu?: (rows: Row[]) => ReturnType<NonNullable<DataGridProps<Row>['menu']>>;
  /** Summary text of the selected data rows for "Ask the agent". */
  askText?: (rows: Row[]) => string | null;
  /** Gray text at the bottom of a row's context menu. */
  rowInfo?: (row: Row) => string;
  /**
   * Collapsed group keys (controlled); the "Other" group has key null written as the empty string "". With it, toggling only notifies through onCollapsedChange.
   * 收起的组（受控，组键；「其他」组的键写成空串 ""）。给了它，收起展开只经 onCollapsedChange 通知调用方。
   */
  collapsed?: ReadonlySet<string>;
  /** Uncontrolled: group keys collapsed at first. 不受控时一开始就收起的组。 */
  defaultCollapsed?: readonly string[];
  /** Called when a group is collapsed or expanded; key is "" for the "Other" group. 收起或展开一组（「其他」的键是 ""）。 */
  onCollapsedChange?: (key: string, collapsed: boolean) => void;
};
/** The row type inside the DataGrid: a data row or a synthetic group header. */
type Item<Row> = GroupedItem<Row>;
export declare function GroupedTable<Row extends object>({ columns, rows, rowId, groupBy, groupHeading, otherLabel, groupMetric, groupOrder, groupSummary, groupAggregates, summary, onOpen, rowState, rowClass, rowProps, rowActions, renderSubRow, menu, askText, rowInfo, collapsed, defaultCollapsed, onCollapsedChange, ...grid }: GroupedTableProps<Row>): import("react").JSX.Element;
type ColumnSet = {
  id: string;
  label: string;
  columns: readonly string[];
};
type ColumnPickerLabels = {
  /** 触发按钮上的字与读屏名。 */
  trigger: string;
  /** 列集那一组的名字（芯片组的读屏名与小标题）。 */
  sets: string;
  /** 勾选那一组的小标题。 */
  columns: string;
};
type ColumnPickerProps = {
  /** The same layout as DataGrid's. */
  layout: readonly GridColumnLayout[];
  /** Called with the whole new layout after a column set is chosen or a column is toggled. */
  onLayoutChange: (next: GridColumnLayout[]) => void;
  /**
   * Column sets; omit or leave empty for ticks only.
   * 列集；省略或空就只有勾选。
   */
  sets?: readonly ColumnSet[];
  /** Copy for the trigger and the two group headings (the package carries no language). */
  labels: ColumnPickerLabels;
  /**
   * Icon-only trigger (the read-aloud name stays labels.trigger), for the "+" slot at the far right of the header.
   * 触发按钮只画图标（读屏名仍是 labels.trigger），用在表头最右的「+」位置。
   */
  iconOnly?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ColumnPicker({ layout, onLayoutChange, sets, labels, iconOnly, className }: ColumnPickerProps): import("react").JSX.Element;
type ColumnSetTabsProps = {
  layout: readonly GridColumnLayout[];
  onLayoutChange: (next: GridColumnLayout[]) => void;
  sets: readonly ColumnSet[];
  /** 整行的读屏名。 */
  label: string;
  /** 右侧的按钮位。 */
  children?: React.ReactNode;
  className?: string;
};
export declare function ColumnSetTabs({ layout, onLayoutChange, sets, label, children, className }: ColumnSetTabsProps): import("react").JSX.Element;
/**
 * Pure functions of manual row order: normalize a stored order, move rows to a drop spot, move them one step.
 * 手动行序的纯函数（#77 G7）：把存下的次序对上现有的行、把几行挪到落点、上下挪一格；分节行（分组标题）带着组里的行一起走。
 * 出处：TradingView 自选表拖放排序与「Add section」（自选页、右键菜单，主会话 2026-11-18 实看）；键盘 Alt+↑/↓ 是应用自选表的写法（#22 对齐表 L922）。
 */
/** 分节行判断：返回 true 的 id 是一节的标题行，它后面直到下一个标题的行属于这一节。 */
type IsSection = (id: string) => boolean;
/** 把存下的次序对上现在的行：不在的去掉，新来的按 ids 里的先后接在最后。 */
export declare function normalizeOrder(order: readonly string[] | undefined, ids: readonly string[]): string[];
/** 要挪的行：拖的是分节标题时，连同它那一节的行一起；按 order 的先后返回。 */
export declare function expandMoving(order: readonly string[], moving: readonly string[], isSection?: IsSection): string[];
/**
 * 把 moving 挪到 before 之前（null 是挪到最后），保持它们原来的相对次序。
 * 挪的里面有分节标题时，落点吸到节的边界（下一个标题之前或最后），不把别的节拆开。
 */
export declare function moveRows(order: readonly string[], moving: readonly string[], before: string | null, isSection?: IsSection): string[];
/** 往上（-1）或往下（+1）挪一格：普通行跨过一行（跨过标题就进了上一节或下一节）；分节整节跨过相邻的一节。 */
export declare function moveRowsBy(order: readonly string[], moving: readonly string[], delta: -1 | 1, isSection?: IsSection): string[];
/** 按 order 排行：不在 order 里的行接在最后、保持原来的先后。 */
export declare function applyRowOrder<Row>(rows: readonly Row[], rowId: (row: Row) => string, order: readonly string[]): Row[];
/**
 * 只挪了看得见的一部分行（过滤中）：把新次序填回整份次序里这些行原来的位置，藏起来的行不动。
 * full 里没有的行接在最后。
 */
export declare function mergeVisibleOrder(full: readonly string[], visibleNext: readonly string[]): string[];
type UseRowOrderOptions = {
  /** 现在所有行的 id（按数据源的先后）。 */
  ids: readonly string[];
  /** 受控的次序；给了它，挪动只经 onValueChange 通知。 */
  value?: readonly string[];
  /** 不受控时的初始次序；省略是 ids 的先后。 */
  defaultValue?: readonly string[];
  onValueChange?: (next: string[]) => void;
  /** 分节标题行：拖它带着整节走。 */
  isSection?: IsSection;
};
type RowOrder = {
  /** 对着现在的行整理过的次序。 */
  order: string[];
  /** 把几行挪到 before 之前（null 是最后）。 */
  move: (ids: readonly string[], before: string | null) => void;
  /** 上下挪一格。 */
  moveBy: (ids: readonly string[], delta: -1 | 1) => void;
  /** 回到 ids 的先后。 */
  reset: () => void;
  /** 摊到 DataGrid 上的两个 prop。 */
  gridProps: {
    rowOrder: string[];
    onRowOrderChange: (next: string[]) => void;
  };
};
export declare function useRowOrder({ ids, value, defaultValue, onValueChange, isSection }: UseRowOrderOptions): RowOrder;
/** 右键菜单里挪行的去处。 */
type RowMoveTo = 'up' | 'down' | 'top' | 'bottom';
type Layout = readonly GridColumnLayout[];
/** 把 from 列拖到 to 列的位置（to 原来的位置让给它）。 */
export declare function reorderColumn(layout: Layout, from: string, to: string): GridColumnLayout[];
/** 左移 / 右移一格：跳过藏起来的列，跟看得见的邻居换位；到头不动。 */
export declare function moveColumn(layout: Layout, id: string, direction: -1 | 1): GridColumnLayout[];
/** 显示或隐藏；最后一列看得见的不许藏（表不能空得没有列头可点）。 */
export declare function setColumnVisible(layout: Layout, id: string, visible: boolean): GridColumnLayout[];
/** 固定到左边或取消：固定的列挨着排在最前面（粘在左边的列要连着），取消的回到固定列之后。 */
export declare function setColumnFixed(layout: Layout, id: string, fixed: boolean): GridColumnLayout[];
/** 套用一个列集：集里的列显示并按集的次序排在最前，其余的藏起来、保持原次序排在后面。集里不认识的 id 忽略。 */
export declare function applyColumnSet(layout: Layout, columns: readonly string[]): GridColumnLayout[];
/** 现在看得见的列恰好等于某个列集（不看次序）时返回它的 id。 */
export declare function activeColumnSet(layout: Layout, sets: readonly {
  id: string;
  columns: readonly string[];
}[]): string | undefined;
type EmptyStateSlot = 'root' | 'tag' | 'title' | 'text' | 'actions';
export declare function EmptyState({ tag, title, children, actions, classNames }: {
  /**
   * Small dot-matrix tag such as NO DATA (the caller writes the text).
   * 点阵小标签（NO DATA 之类，调用方给字）。
   */
  tag?: string;
  /** The title. */
  title: string;
  /**
   * The description under the title.
   * 标题下的说明。
   */
  children?: ReactNode;
  /** The action area (buttons). */
  actions?: ReactNode;
  /**
   * Extra class names per part.
   * 各部分额外挂的类名。
   */
  classNames?: Partial<Record<EmptyStateSlot, string>>;
}): import("react").JSX.Element;
export declare function EstimateBadge({ label, title, className }: {
  /** Text on the badge. */
  label: string;
  /** Hover hint. */
  title?: string;
  /** Extra class name on the badge. */
  className?: string;
}): import("react").JSX.Element;
/** 类别：异动 / 公告 / 成交 / 警报 / run；形状与状态色见 event-timeline.css。 */
type EventKind = 'anomaly' | 'notice' | 'fill' | 'alert' | 'run';
type TimelineEvent = {
  /** 稳定的 id（React key 与选中回调用）。 */
  id: string;
  /** 与订单、成交等视图共享的坐标。未给 time 时使用 at。 */
  link?: DataPoint;
  /** 事件发生的时刻（毫秒时间戳）。 */
  at: number;
  kind: EventKind;
  /** 标记旁的短标签与 tooltip 的内容。 */
  label: string;
  /** 成交的方向：买 = 向上三角（--bid），卖 = 向下三角（--ask）。 */
  side?: 'buy' | 'sell';
  /** 关联对象（FillLog 行、公告、RunInspector 的 run……）：tooltip 里显示。 */
  ref?: string;
  symbol?: string;
  account?: string;
};
/** 交易时段：一天里的若干段，单位是该天零点起的分钟数（时区内），如 A 股 [[570, 690], [780, 900]]。 */
type SessionMinutes = readonly (readonly [number, number])[];
/** 毫秒，起止均包含。 */
type ReviewRange = {
  from: number;
  to: number;
};
type EventTimelineLabels = {
  kinds: Record<EventKind, string>;
  now: string;
  /** 顶行的事件数，如「共 8 条」。 */
  count: (n: number) => string;
  /** 聚合标记的读屏名，如「3 个事件」。 */
  cluster: (n: number) => string;
  /** 买 / 卖 / 时间 / 类别 / 内容 / 关联：tooltip 与表格视图用。 */
  buy: string;
  sell: string;
  time: string;
  kind: string;
  content: string;
  ref: string;
  /** 切到表格视图 / 切回时间线的按钮名。 */
  showTable: string;
  showTimeline: string;
  /** 一天的标题，如「11-14」。 */
  day: (day: string, count: number) => ReactNode;
  empty: ReactNode;
};
type EventTimelineProps = {
  events: readonly TimelineEvent[];
  /** 与其他数据视图共用选择和时间窗。未传时保持独立。 */
  dataLink?: DataLinkConfig;
  /** 显示时区（IANA 名，如 Asia/Shanghai）：决定每个事件落在哪一天、钟点写几点。 */
  timeZone: string;
  /** 交易时段（当天零点起的分钟）：段与段之间的空档压成一小段。 */
  session: SessionMinutes;
  /** 「现在」：画一条橙竖线（回放时是回放的当前刻）。 */
  now?: number;
  /** 顶行左侧的范围说明（品种 + 账户），由调用方按联动上下文写。 */
  scope?: ReactNode;
  labels: EventTimelineLabels;
  /** 整条时间线的读屏名。 */
  label: string;
  /** 选中一个事件。独立模式点击聚合标记轮换，联动模式可从聚合标记中直接选一笔。 */
  onSelect?: (event: TimelineEvent) => void;
  /** @deprecated Use `onSelect`; kept for one version. */
  onPick?: (event: TimelineEvent) => void;
  /** 拖选一段轴松手后给出起止毫秒，包含终点。 */
  onBrush?: ((range: ReviewRange) => void) | {
    scopeKey: string;
    /** 外部成交表与时间轴共用的定位。省略时保留上一次选择。 */
    selectedId?: string | null;
    reset: string;
    previous: string;
    next: string;
    onRangeChange?: (range: ReviewRange | null) => void;
  };
  className?: string;
};
export declare function EventTimeline(props: EventTimelineProps): import("react").JSX.Element;
/** pending 待处理；snoozed 稍后（仍算待处理，卡上带标记）；accepted / rejected 已处理；expired 过了有效期没人处理。 */
type DecisionStatus = 'pending' | 'snoozed' | 'accepted' | 'rejected' | 'expired';
/** 队列上的筛选页：待处理页含「稍后」的。 */
type DecisionFilter = 'pending' | 'accepted' | 'rejected' | 'expired';
type DecisionSource = {
  label: string;
  href: string;
};
type DecisionItem = {
  id: string;
  /** 建议动作的字（买入 / 调仓 / 停策略 / 调参数），调用方按界面语言写。 */
  action: string;
  /** 对象：品种或策略的名字。 */
  target: string;
  /** 对象旁的小标（如品种代码、「策略」），可省。 */
  targetTag?: string;
  /** 理由摘要。 */
  rationale: string;
  /** 置信，0 到 1；没有就不画。 */
  confidence?: number;
  /** 依据的一句话（如「回测 2023-2026，夏普 1.4」）。 */
  basis?: string;
  /** 来源链接：点得回出处。 */
  sources: readonly DecisionSource[];
  /** 生成时间、有效期截止（毫秒）；没有 expiresAt 就不过期。 */
  createdAt: number;
  expiresAt?: number;
  status: DecisionStatus;
  /** 已处理（接受、拒绝）时：谁、何时。过期的没有。 */
  resolvedBy?: string;
  resolvedAt?: number;
};
type DecisionQueueLabels = {
  /** 整个件、筛选分段、列表的读屏名。 */
  queue: string;
  filters: string;
  filter: Record<DecisionFilter, string>;
  accept: string;
  reject: string;
  snooze: string;
  /** 接受按钮的读屏与悬停提示：「按住 2 秒确认接受」。 */
  acceptHint: string;
  /** 接受填满后按钮上换的字（已提交）。 */
  accepted: string;
  snoozed: string;
  /** 各状态在一行记录与读屏里的字。 */
  status: Record<DecisionStatus, string>;
  confidence: (percent: number) => string;
  basis: string;
  sources: string;
  details: string;
  /** 「生成于 3 分钟前」 */
  createdAgo: (seconds: number) => string;
  /** 倒计时：「还剩 4:32」，传入剩余秒数。 */
  expiresIn: (seconds: number) => string;
  expired: string;
  /** 已处理的一行：「张三 · 3 分钟前」 */
  resolvedBy: (by: string, ago: string) => string;
  /** 相对时间：已过去的秒数。 */
  ago: (seconds: number) => string;
  absolute: (time: number) => string;
  empty: Record<DecisionFilter, ReactNode>;
  /** 加载中读屏读的话；不给就读 queue。 */
  loading?: string;
};
type DecisionQueueProps = {
  items: readonly DecisionItem[];
  /** 在加载：给了（含 false）队列的列表区就走量出来的骨架，false 时骨架退场、真卡片淡入；不传和以前一样。 */
  loading?: boolean;
  /** 加载时拿来量骨架的示例建议（理由长度、有没有来源与详情跟真的差不多；2 到 3 张卡够用）；不给画几行条。 */
  sample?: readonly DecisionItem[];
  /** 当前时间（毫秒）：倒计时、过期都按它算，调用方每秒更新；件不在渲染里取时间。 */
  now: number;
  labels: DecisionQueueLabels;
  onAccept?: (item: DecisionItem) => void;
  onReject?: (item: DecisionItem) => void;
  onSnooze?: (item: DecisionItem) => void;
  /** 卡上「详情」展开的内容（如 ConsensusBlock）；返回空就没有详情按钮。 */
  renderDetail?: (item: DecisionItem) => ReactNode;
  /** 对象旁的内容（如品种徽标），可省。 */
  renderTarget?: (item: DecisionItem) => ReactNode;
  defaultFilter?: DecisionFilter;
  onFilterChange?: (filter: DecisionFilter) => void;
  /** 按住多久才算接受（毫秒），传给 HoldToConfirm。 */
  holdMs?: number;
  className?: string;
};
export declare function DecisionQueue({ items, loading, sample, now, labels, onAccept, onReject, onSnooze, renderDetail, renderTarget, defaultFilter, onFilterChange, holdMs, className }: DecisionQueueProps): import("react").JSX.Element;
/** 传导层：框架里「谁创造资金 → 谁先取得购买力 → 通道 → 用途 → 收入与利润 → 收益权 → 定价」落在哪一环。 */
type HypothesisLayer = 'strategy' | 'credit' | 'fiscal' | 'crossborder' | 'industry' | 'profit' | 'allocation' | 'haven';
/** pending 待验证；supported 有支持；refuted 被否定；expired 过了检验期限还没结论（由 effectiveStatus 自动算，不靠调用方去改）。 */
type HypothesisStatus = 'pending' | 'supported' | 'refuted' | 'expired';
/** 证据类型：把学者观点、已发生的政策与资金变化、数据、财报分开，不混成一团。 */
type EvidenceKind = 'scholar' | 'policy' | 'data' | 'filing';
type HypothesisEvidence = {
  id: string;
  kind: EvidenceKind;
  /** 来源名与链接：点得回出处。 */
  source: string;
  href: string;
  /** 发布时间（毫秒）。 */
  publishedAt: number;
  /** 一句话说这条证据讲了什么。 */
  summary: string;
  stance: 'support' | 'oppose';
};
type HypothesisAsset = {
  label: string;
  tag?: string;
};
type Hypothesis = {
  id: string;
  /** 命题：一句话，写成能被证伪的样子。 */
  claim: string;
  layer: HypothesisLayer;
  status: HypothesisStatus;
  /** 提前写好的失败条件：出现什么就认为命题不成立。 */
  failure: string;
  /** 检验期限（毫秒）：到期倒计时；过了还是待验证的自动标「过期」。 */
  deadline: number;
  evidence: readonly HypothesisEvidence[];
  /** 关联品种或资产。 */
  assets?: readonly HypothesisAsset[];
};
/** 观察表的一行：传导层 × 核心证据 × 最容易混淆的地方。 */
type WatchRow = {
  layer: HypothesisLayer;
  evidence: string;
  confusion: string;
};
type HypothesisLedgerLabels = {
  ledger: string;
  views: string;
  viewLedger: string;
  viewWatch: string;
  statusFilter: string;
  layerFilter: string;
  clearLayers: string;
  all: string;
  layer: Record<HypothesisLayer, string>;
  status: Record<HypothesisStatus, string>;
  kind: Record<EvidenceKind, string>;
  stance: {
    support: string;
    oppose: string;
  };
  failure: string;
  evidence: string;
  assets: string;
  noEvidence: string;
  /** 一行上的证据对比：「2 支持 · 1 反对」。 */
  tally: (support: number, oppose: number) => string;
  /** 倒计时：传入剩余整天数（0 表示今天到期）。 */
  deadlineIn: (days: number) => string;
  /** 过期：传入已过去的整天数。 */
  overdueBy: (days: number) => string;
  /** 日期的显示，如「2026-11-01」。 */
  date: (time: number) => string;
  empty: ReactNode;
  watchLayer: string;
  watchEvidence: string;
  watchConfusion: string;
  /** 加载中读屏读的话；不给就读 ledger。 */
  loading?: string;
};
type HypothesisLedgerProps = {
  items: readonly Hypothesis[];
  /** 在加载：给了（含 false）账本的列表区就走量出来的骨架，false 时骨架退场、真假说淡入；不传和以前一样。 */
  loading?: boolean;
  /** 加载时拿来量骨架的示例假说（命题长度、证据条数跟真的差不多；4 到 6 条够用）；不给画几行条。 */
  sample?: readonly Hypothesis[];
  /** 观察表的行；不给就没有「观察表」视图。 */
  watch?: readonly WatchRow[];
  /** 当前时间（毫秒）：倒计时、过期都按它算；件不在渲染里取时间。 */
  now: number;
  labels: HypothesisLedgerLabels;
  /** 关联资产旁的内容（如品种徽标），可省。 */
  renderAsset?: (asset: {
    label: string;
    tag?: string;
  }) => ReactNode;
  defaultView?: 'ledger' | 'watch';
  className?: string;
};
export declare function HypothesisLedger({ items, loading, sample, watch, now, labels, renderAsset, defaultView, className }: HypothesisLedgerProps): import("react").JSX.Element;
type NewsSymbol = {
  code: string;
  name?: string;
  /**
   * Current change in percent (-0.59), given by the caller; null writes a dash, omitted draws nothing (#272).
   * 现在的涨跌幅百分数，调用方给（件不取行情）；null 写「—」，不给就不画。
   */
  change?: number | null;
};
/**
 * Tone of a tag after the headline. Only neutral, info and warn: there is no up / down tone, because price colors on a
 * news tag read as a price call (#2189).
 * 标题后标签的语气：只有 neutral / info / warn 三档，没有涨跌两档（涨跌色给新闻标签用，读起来就是价格判断）。
 */
type NewsTagTone = 'neutral' | 'info' | 'warn';
/** A short plain-text tag drawn after the headline (a category, a direction word). 画在标题后面的短标签，纯文本。 */
type NewsTag = {
  label: string;
  tone?: NewsTagTone;
};
type NewsItem = {
  id: string;
  /** 毫秒时间戳。 */
  time: number;
  /** 频道的 value（对应 NewsFeedProps.channels）。 */
  channel: string;
  /** 来源的 value（对应 NewsFeedProps.sources）。 */
  source: string;
  title: string;
  /** 摘要：卡片排法里显示两行。 */
  summary?: string;
  symbols?: readonly NewsSymbol[];
  important?: boolean;
  /** 预计阅读分钟数：写在时间后面（labels.read 传了才写）。 */
  readMinutes?: number;
  /** 有链接就把标题渲染成链接（新窗口打开）。 */
  href?: string;
  /** 类别的 value（对应 NewsFeedProps.categories，如公告类别、增减持）；不带就不在任何类别里，选了类别时会被筛掉。 */
  category?: string;
  /** 组合过滤用的分面取值：键是 NewsFacet.key，值是这条新闻在这个分面上的取值（可多个）。 */
  facets?: Readonly<Record<string, readonly string[]>>;
  /** Tags drawn after the headline, in order. 画在标题后面的标签（按顺序）；纯文本，颜色只重复语气，不表示涨跌。 */
  tags?: readonly NewsTag[];
  /** How many outlets reported this item (merged duplicates). Written as `labels.sourceCount(n)` when above 1. 合并后有几家报道；大于 1 才写。 */
  sourcesCount?: number;
  /** Names of the other outlets, shown as a hover description on the source count. 另外几家的名字，放在来源数的悬停说明里。 */
  alsoFrom?: readonly string[];
};
/** 组合过滤的一个分面（TradingView News Flow 的 Instrument、Market、Corporate activity、Economics、Country、Provider…，主会话 2026-11-15 实测）：类别与取值由调用方定义。 */
type NewsFacet = {
  key: string;
  label: string;
  options: readonly {
    value: string;
    label: string;
  }[];
  /** 只许选一个（TradingView 里只有 Watchlist 如此）。 */
  single?: boolean;
  /** 一开始就在过滤条上。 */
  shown?: boolean;
};
/** The group a row belongs to, returned by `NewsFeedProps.groupBy`. 一行所属的组（小标题）。 */
type NewsGroup = {
  key: string;
  label: ReactNode;
  /** Shown beside the label; the caller counts (the feed may hold only part of the group). 写在小标题旁边的条数，由调用方给。 */
  count?: number;
};
type NewsFilter = {
  /** 空字符串：全部频道。 */
  channel: string;
  /** 空数组：全部来源。 */
  sources: readonly string[];
  query: string;
  /** 选中的类别 value：空数组或不给是全部类别；多选是「或」。 */
  categories?: readonly string[];
  /** 分面选中的取值：键是分面 key；没有这个键或空数组 = 这个分面不筛；多个取值是「或」，分面之间是「且」。 */
  facets?: Readonly<Record<string, readonly string[]>>;
};
/** Bottom state of the list: more to load, loading, nothing left, or a failed load with its retry. 列表底部的状态。 */
type NewsEndState = 'more' | 'loading' | 'end' | {
  error: ReactNode;
  retry: () => void;
};
/** Texts of the bottom row; all optional, English by default. 底部那一行的文字，都可不传，默认英文。 */
type NewsEndLabels = {
  /** Default 'Loading more…'. */
  loadingMore?: string;
  /** Default 'No more items'. */
  endReached?: string;
  /** Default 'Retry'. */
  retry?: string;
};
type NewsFacetsLabels = {
  group: string;
  add: string;
  reset: string;
  remove: string;
  none: string;
};
type NewsFeedLabels = {
  all: string;
  /** 整个件、频道分段、来源芯片组、搜索框、排法分段的读屏名。 */
  feed: string;
  channels: string;
  sources: string;
  clearSources: string;
  /** 类别芯片组的读屏名；传了且 categories 不空才有这一行。 */
  categories?: string;
  /** 类别芯片组的清除钮读屏名。 */
  clearCategories?: string;
  search: string;
  layout: string;
  layoutList: string;
  layoutCard: string;
  pause: string;
  resume: string;
  /** 「3 条新消息」。 */
  newItems: (n: number) => string;
  /** 相对时间：传入已过去的秒数，如「3 分钟前」。 */
  ago: (seconds: number) => string;
  /** 悬停时出的绝对时间。 */
  absolute: (time: number) => string;
  important: string;
  empty: ReactNode;
  /** 组合过滤（传了 facets 才用）：「+ 添加过滤」、浮层里的重置与移除、读屏名。 */
  facets?: NewsFacetsLabels;
  /** 「3 分钟阅读」；传了且条目有 readMinutes 才写（TradingView 的「2 min read」）。 */
  read?: (minutes: number) => string;
  /** 标题行的已保存过滤视图下拉（传了 views 才用）：读屏名与「另存为」。 */
  views?: {
    trigger: string;
    save?: string;
  };
  /** 折叠 / 展开过滤区的按钮读屏名；传了就有这个按钮。 */
  collapse?: string;
  expand?: string;
  /** 加载中读屏读的话；不给就读 feed。 */
  loading?: string;
  /** 每条快捷操作的读屏名与右键菜单名（itemActions 给了才用）。 */
  itemActions?: string;
  /** 「2 sources」：条目的 sourcesCount 大于 1 时写在标题后；不传写英文 `${n} sources`。 */
  sourceCount?: (n: number) => string;
  /** 来源数的悬停说明，传入 alsoFrom 的名字：「Also from A, B」；不传写英文。 */
  alsoFrom?: (names: readonly string[]) => string;
  /** 底部那一行的文字（endState 用）：加载中、到底了、重试；不传写英文。 */
  end?: NewsEndLabels;
};
type NewsFeedProps = {
  items: readonly NewsItem[];
  /**
   * 在加载：给了（含 false）列表区就走骨架，false 时骨架退场、真条目淡入；不传和以前一样。
   * 卡片排法用 sample 量出来的骨架（每张卡的标题行数、摘要、品种胶囊都按真卡量），列表排法画按行高的条。
   */
  loading?: boolean;
  /** 加载时拿来量卡片骨架的示例条目（标题、摘要长度跟真的差不多；3 到 6 条够用）；不给画几行条。 */
  sample?: readonly NewsItem[];
  channels: readonly {
    value: string;
    label: string;
  }[];
  sources: readonly {
    value: string;
    label: string;
  }[];
  /**
   * 组合过滤（照 TradingView News Flow：多个可增删、可重置的多选过滤，条目用 NewsItem.facets 带取值；主会话 2026-11-15 实测）。
   * 类别与取值由调用方传；没传就没有这一排。过滤条上哪些分面在是件里的状态（NewsFacet.shown 给初值）。
   */
  facets?: readonly NewsFacet[];
  /**
   * Category chips (multi-select, ChipGroup) under the sources row; items carry `category`. Without categories (or without labels.categories) there is no such row.
   * 类别芯片（多选，复用 ChipGroup）：条目带 category 取值（公告类别、增减持）；不传就没有这一行。
   */
  categories?: readonly {
    value: string;
    label: string;
  }[];
  onCategoriesChange?: (categories: string[]) => void;
  onFacetsChange?: (picked: Record<string, string[]>) => void;
  /** 选中的那条（阅读窗开着的那条）：行底色加深。给了 reader 时件自己管这一条，不用传。 */
  selected?: string | null;
  /**
   * 阅读窗：给了就是左列表右阅读窗的并排排法（照 TradingView News Flow，主会话 2026-11-15 实测）；点标题打开这一条，返回的节点（一般是 NewsReader）画在右边，
   * 件的宽度不到 900px 时改成盖在列表上的浮层。close 关掉阅读窗。
   */
  reader?: (item: NewsItem, ctx: {
    close: () => void;
  }) => ReactNode;
  /** 标题行的已保存过滤视图（Full feed 这样的下拉）；切换、另存都由调用方处理（件里的过滤状态由调用方用 key 重置）。 */
  views?: readonly ViewOption[];
  view?: string;
  onViewChange?: (key: string) => void;
  onSaveView?: () => void;
  /** 相关品种的画法：stack = 重叠的一排徽标（默认，TradingView 新闻列表），chips = 带代码的胶囊。 */
  symbolStyle?: 'stack' | 'chips';
  /** 当前时间（毫秒）：相对时间按它算；调用方定时更新它。 */
  now: number;
  labels: NewsFeedLabels;
  defaultLayout?: 'list' | 'card';
  /** 点了一条的相关品种。 */
  onSymbolSelect?: (symbol: NewsSymbol, item: NewsItem) => void;
  /** @deprecated Use `onSymbolSelect`; kept for one version. */
  onSymbolPick?: (symbol: NewsSymbol, item: NewsItem) => void;
  /** 每条的快捷操作：悬停出前几颗图标按钮，右键出同一份菜单（RowActions / RowContextMenu）；返回空数组就没有。 */
  itemActions?: (item: NewsItem) => readonly RowAction[];
  /** @deprecated Use `labels.itemActions`; kept for one version. */
  itemActionsLabel?: string;
  /** 选中一条（点标题）：给了，标题是按钮；没给且条目有 href 时标题是链接。 */
  onSelect?: (item: NewsItem) => void;
  /** @deprecated Use `onSelect`; kept for one version. */
  onOpen?: (item: NewsItem) => void;
  onChannelChange?: (channel: string) => void;
  onSourcesChange?: (sources: string[]) => void;
  onPausedChange?: (paused: boolean) => void;
  /**
   * Who filters. 'internal' (default): the feed filters `items` with its own filter bar. 'external': the feed draws `items` as given
   * and the filter bar only reports what the user picked (`onFilterChange`); the caller fetches the rows that match.
   * 谁来筛：internal（默认）件自己筛 items；external 件只画传进来的 items，过滤条只把选择报出去，调用方按条件取数。
   */
  filtering?: 'internal' | 'external';
  /**
   * Filter bar value. When given the bar is controlled (in either mode): the user's picks only change what `filter` says. Without it the feed keeps its own state.
   * In external mode every keystroke in the search box calls `onFilterChange`; debounce on the caller's side.
   * 过滤条的值：给了就是受控（两种 filtering 都一样），用户的选择只改变你传回来的值；不给件自己存。external 时搜索框每敲一个字都调 onFilterChange，防抖由调用方做。
   */
  filter?: NewsFilter;
  /** The filter bar changed: always the whole filter, every field filled in. 过滤条变了：总是整份，字段都给全。 */
  onFilterChange?: (filter: NewsFilter) => void;
  /**
   * The bottom of the list came into view while `endState` is 'more' (or not given): load the next page and set `endState` to 'loading' until it has arrived.
   * 列表底部进了视野（endState 是 'more' 或没给）：取下一页，取的时候把 endState 设成 'loading'。
   */
  onEndReached?: () => void;
  /**
   * The row under the list: 'more' (a sentinel, nothing visible), 'loading', 'end' (no more) or `{ error, retry }`. Without `onEndReached` and `endState` there is no such row.
   * 列表下面那一行：more（看不见的哨兵）、loading、end（到底了）、{ error, retry }（写原因与重试）；onEndReached 与 endState 都不给就没有这一行。
   */
  endState?: NewsEndState;
  /**
   * Group headings: the heading of each run of consecutive items with the same `key`. The caller orders the groups; with groupBy the feed keeps the order of `items` instead of sorting by time.
   * 分组小标题：连续的同组条目前面出一个小标题。组序由调用方排好；给了 groupBy 件不再按时间排序，保持 items 的顺序。
   */
  groupBy?: (item: NewsItem) => NewsGroup;
  /** 'bare' draws only the list (no heading row, channels, search, layout, filters), for a sidebar. 'full' (default) is the whole feed. bare 只画列表，不画标题行、频道、搜索、排法与过滤区（侧栏用）。 */
  chrome?: 'full' | 'bare';
  className?: string;
};
export declare function NewsFeed({ items, loading, sample, channels, sources, facets, categories, onCategoriesChange, onFacetsChange, selected, reader, views, view, onViewChange, onSaveView, symbolStyle, now, labels, defaultLayout, onSymbolSelect: onSymbolSelectProp, onSymbolPick, itemActions, itemActionsLabel, onSelect: onSelectProp, onOpen, onChannelChange, onSourcesChange, onPausedChange, filtering, filter: filterProp, onFilterChange, onEndReached, endState: endStateProp, groupBy, chrome, className }: NewsFeedProps): import("react").JSX.Element;
/** 一块：标题（level 1..4）或正文段落。id 稳定，宿主拿它拼引用（kref:）。 */
type DocBlock = {
  id: string;
  kind: 'heading' | 'paragraph';
  text: string;
  level?: number;
};
type DocOutlineItem = {
  id: string;
  text: string;
  level: number;
};
type DocReaderLabels = {
  /** 整个阅读器的读屏名。 */
  reader: string;
  outline: string;
  search: string;
  /** 命中计数（「3 / 12」）。 */
  matches: (current: number, total: number) => string;
  noMatch: string;
  previous: string;
  next: string;
  /** 引用钮的读屏名与提示（「引用这一段」）。 */
  cite: string;
  empty: string;
};
type DocReaderProps = {
  title: string;
  /** 标题下一行（「2026-04-28 · 年度报告 · 128 页」），调用方写好。 */
  meta?: string;
  blocks: readonly DocBlock[];
  labels: DocReaderLabels;
  /** 滚到这一块并标出来。 */
  activeId?: string;
  /** 点了「引用」：拿到这一块。不给就不画引用钮。 */
  onCite?: (block: DocBlock) => void;
  /** 不画目录（窄格子里）。 */
  hideOutline?: boolean;
  source?: string;
  height?: number;
  className?: string;
};
export declare function DocReader({ title, meta, blocks, labels, activeId, onCite, hideOutline, source, height, className }: DocReaderProps): import("react").JSX.Element;
type NewsReaderSymbol = {
  code: string;
  name?: string;
  logo?: string;
  /** 涨跌幅百分数（-0.59）；不给不画。 */ change?: number;
};
type NewsReaderLabels = {
  reader: string;
  keyPoints: string;
  close: string;
  report: string;
  copyLink: string;
  /** 正文加载时读屏读的话；不给就读 reader。 */
  loading?: string;
  /** 「已更新」：阅读中的这一条被改过（标题、要点或 version 变了）后，标题旁留的标记；不传就不标、也不闪。 */
  updated?: string;
};
type NewsReaderProps = {
  title: string;
  /** 来源名与徽标。 */
  source: string;
  sourceLogo?: string;
  /** 已写好的元信息（「7 分钟前 · 路透 · 2 分钟阅读」）。 */
  meta: string;
  symbols?: readonly NewsReaderSymbol[];
  keyPoints?: readonly string[];
  /** 正文。 */
  children: ReactNode;
  /** 内容版本（修订号或更新时间）：正文改了但标题、要点没变时，靠它让件知道这一条被更新了。 */
  version?: string | number;
  /** 正文在加载：给了（含 false）正文就走量出来的骨架，false 时骨架退场、children 淡入；不传和以前一样。 */
  loading?: boolean;
  /** 加载时拿来量骨架的示例正文（段数、有没有图跟真的差不多就行）；不给画几行条。 */
  sample?: ReactNode;
  labels: NewsReaderLabels;
  onClose?: () => void;
  onReport?: () => void;
  onCopyLink?: () => void;
  /** 点了一个品种胶囊。 */
  onSymbolSelect?: (symbol: NewsReaderSymbol) => void;
  /** @deprecated Use `onSymbolSelect`; kept for one version. */
  onSymbolPick?: (symbol: NewsReaderSymbol) => void;
  className?: string;
};
/** 品种胶囊：徽标 + 代码 + 可选涨跌幅；阅读窗的头部与正文里都用它。 */
export declare function NewsSymbolChip({ symbol, onPick, onSelect }: {
  symbol: NewsReaderSymbol;
  onSelect?: (symbol: NewsReaderSymbol) => void;
  /** @deprecated Use `onSelect`; kept for one version. */
  onPick?: (symbol: NewsReaderSymbol) => void;
}): import("react").JSX.Element;
export declare function NewsReader({ title, source, sourceLogo, meta, symbols, keyPoints, children, version, loading, sample, labels, onClose, onReport, onCopyLink, onSymbolPick, onSymbolSelect, className }: NewsReaderProps): import("react").JSX.Element;
/** 连接状态：ok 正常、degraded 变慢或部分可用、error 出错、offline 断开。名字与颜色由件定，字由调用方给。 */
type LinkState = 'ok' | 'degraded' | 'error' | 'offline';
type MonitorLink = {
  id: string;
  name: string;
  /** 分组名（交易所 API / 行情源 / 引擎……）：只写在悬停提示里，件不认识任何一种。 */
  group?: string;
  state: LinkState;
  /** 往返延迟（毫秒）；没有测到传 null。 */
  latencyMs?: number | null;
  /** 最后一次心跳的毫秒时间戳；没收到过传 null。 */
  lastBeat?: number | null;
  /** 出错时的说明（悬停与读屏用）。 */
  detail?: string;
};
/** 策略实例状态：运行 / 暂停 / 停止 / 出错。 */
type StrategyStatus = 'running' | 'paused' | 'stopped' | 'error';
type StrategyAction = 'start' | 'pause' | 'stop';
type MonitorStrategy = {
  id: string;
  name: string;
  account: string;
  symbol: string;
  status: StrategyStatus;
  /** 持仓，已格式化（含方向与单位）；没有传 null。 */
  position?: string | null;
  /** 今日盈亏：pnl 只定方向（涨跌色），pnlText 是调用方格式化好的字。 */
  pnl?: number | null;
  pnlText?: string | null;
  /** 额度占用，0 到 1（超过 1 算越界，条贴边）；没有额度限制传 null。 */
  quota?: number | null;
  quotaText?: string | null;
  /** 最后一笔成交 / 下单的毫秒时间戳；今天没有传 null。 */
  lastTradeAt?: number | null;
  /** 出错说明。 */
  error?: string;
};
type EventSeverity = 'info' | 'warn' | 'error';
type MonitorEvent = {
  id: string;
  at: number;
  severity: EventSeverity;
  /** 类别的 value（对应 SystemMonitorProps.eventKinds）：下单、成交、拒单、断线、重连、风控触发……由调用方定。 */
  kind: string;
  text: string;
};
type SystemMonitorLabels = {
  /** 整个件的读屏名。 */
  monitor: string;
  /** 面板头标题。 */
  heading: string;
  /** 没有连接 / 没有数据时每块写的字。 */
  notConnected: string;
  links: string;
  strategies: string;
  metrics: string;
  events: string;
  linkState: Record<LinkState, string>;
  strategyStatus: Record<StrategyStatus, string>;
  severity: Record<EventSeverity, string>;
  /** 「3 秒前」：传入已过去的秒数。 */
  ago: (seconds: number) => string;
  /** 「42 ms」。 */
  latency: (ms: number) => string;
  /** 最后心跳那一段的前缀，如「心跳」，没收到过写 noBeat。 */
  heartbeat: string;
  noBeat: string;
  /** 策略表列名。 */
  columns: {
    name: string;
    account: string;
    symbol: string;
    status: string;
    position: string;
    pnl: string;
    quota: string;
    lastTrade: string;
    actions: string;
  };
  /** 启停按钮的名字（读屏与悬停）。 */
  actions: Record<StrategyAction, string>;
  /** 急停按钮上的字、按住提示（「按住 2 秒，停止全部策略」）、填满后的字。 */
  emergencyStop: string;
  emergencyHint: string;
  emergencyDone: string;
  /** 事件筛选：类别芯片组与严重程度分段的读屏名、「全部」「清除」、没有命中。 */
  eventKinds: string;
  eventSeverity: string;
  all: string;
  clearKinds: string;
  noEvents: string;
  /** 额度条读屏：「额度已用 80%」。 */
  quotaUsed: (percent: number) => string;
};
type SystemMonitorMetric = Pick<SparkTileProps, 'label' | 'value' | 'unit' | 'series' | 'sparkLabel' | 'threshold' | 'state' | 'note' | 'trendTone'> & {
  key: string;
};
type SystemMonitorProps = {
  links: readonly MonitorLink[];
  strategies: readonly MonitorStrategy[];
  /** 延迟、错误率等小图；一个都没有就写 notConnected。 */
  metrics: readonly SystemMonitorMetric[];
  events: readonly MonitorEvent[];
  eventKinds: readonly {
    value: string;
    label: string;
  }[];
  /** 当前毫秒时间：「3 秒前」按它算，调用方定时更新（件不在渲染里取时间）。 */
  now: number;
  labels: SystemMonitorLabels;
  /** 启停回调：件只发请求，状态变化由调用方改数据回传。 */
  onStrategyAction?: (strategy: MonitorStrategy, action: StrategyAction) => void;
  /** 急停：按住确认后回调。不给就没有急停按钮。 */
  onEmergencyStop?: () => void;
  /** 额度条转琥珀的占用比（0 到 1）；不给不预警，越界（≥ 1）总是红。预警线属于账户风控，由调用方给。 */
  quotaWarnAt?: number;
  /** 选中一个连接（点连接条上的一项）；给了连接才是按钮。 */
  onSelect?: (link: MonitorLink) => void;
  /** @deprecated Use `onSelect`; kept for one version. */
  onLinkPick?: (link: MonitorLink) => void;
  className?: string;
};
export declare function SystemMonitor({ links, strategies, metrics, events, eventKinds, now, labels, onStrategyAction, onEmergencyStop, quotaWarnAt, onLinkPick, onSelect, className }: SystemMonitorProps): import("react").JSX.Element;
/** 边的验证状态：未检验 / 有证据支持 / 证据反对 / 部分（有支持也有反对，或只在部分条件下成立）。 */
type ChainStatus = 'untested' | 'supported' | 'contradicted' | 'partial';
type ChainNode = {
  id: string;
  label: string;
  /** 一句说明，选中节点时显示。 */
  note?: string;
};
type ChainEdge = {
  id: string;
  from: string;
  to: string;
  status: ChainStatus;
  /** 边上的短标签（如「抵押品与再融资」）；不给就只画状态与证据计数。 */
  label?: string;
  /** 反馈边（沿链回到上游）：虚线之外另标 data-feedback，布局时不参与定层。 */
  feedback?: boolean;
  /** 这条判断怎样算错：写不出失败条件的判断不算判断。 */
  failureCondition?: string;
  evidence?: readonly HypothesisEvidence[];
};
type ChainDirection = 'LR' | 'TB';
type TransmissionChainLabels = {
  /** 整个件的读屏名。 */
  chain: string;
  /** 没有节点时写的字。 */
  notConnected: string;
  status: Record<ChainStatus, string>;
  stance: Record<HypothesisEvidence['stance'], string>;
  kind: Record<EvidenceKind, string>;
  /** 图例标题与右侧各区标题。 */
  legend: string;
  evidence: string;
  noEvidence: string;
  failureCondition: string;
  /** 没写失败条件时的提示。 */
  noFailureCondition: string;
  feedback: string;
  upstream: string;
  downstream: string;
  none: string;
  /** 右侧什么都没选时的提示。 */
  pickHint: string;
  /** 证据计数写在边的标签上：「支 3 反 1」。 */
  counts: (support: number, oppose: number) => string;
  /** 证据发布时间的写法。 */
  date: (at: number) => string;
  /** 边的读屏名：「A 到 B」。 */
  edgeName: (from: string, to: string) => string;
  zoomIn: string;
  zoomOut: string;
  fit: string;
};
type ChainSelection = {
  kind: 'edge' | 'node';
  id: string;
} | null;
type TransmissionChainProps = {
  nodes: readonly ChainNode[];
  edges: readonly ChainEdge[];
  labels: TransmissionChainLabels;
  /** 布局方向：TB 从上到下（默认，链长时横排会宽到缩得看不清），LR 从左到右。 */
  direction?: ChainDirection;
  defaultSelected?: ChainSelection;
  onSelect?: (selection: ChainSelection) => void;
  className?: string;
};
export declare function TransmissionChain({ nodes, edges, labels, direction, defaultSelected, onSelect, className }: TransmissionChainProps): import("react").JSX.Element;
type ToolbarProps = Omit<ComponentProps<'div'>, 'role' | 'aria-label'> & {
  /**
   * Name of the toolbar (read by screen readers).
   * 工具条的名字（屏幕阅读器念）。
   */
  label: string;
  /** 宿主要自己量宽度、找子元素时拿到容器。 */
  ref?: Ref<HTMLDivElement>;
};
export declare function Toolbar({ label, className, ref, onKeyDown, children, ...rest }: ToolbarProps): import("react").JSX.Element;
/** 一组工具（左组或右组）。 */
export declare function ToolbarGroup({ side, className, ...rest }: ComponentProps<'div'> & {
  /** Left group or right group. */
  side: 'left' | 'right';
}): import("react").JSX.Element;
/**
 * 一个工具的槽：宿主用 data-tool 认出它、量它的宽度；folded 的槽只藏起来不拆掉（量宽度还要用）；
 * separator 在它前面画一道分隔线（相邻两个工具属于不同用途组时）。
 */
export declare function ToolSlot({ tool, folded, separator, className, ...rest }: ComponentProps<'span'> & {
  /** Tool id, written as data-tool so the host can measure widths. */
  tool: string;
  /** Folded: hidden but not removed (it is still measured). */
  folded?: boolean;
  /** Draw a divider before it (neighbouring tools belong to different groups). */
  separator?: boolean;
}): import("react").JSX.Element;
export declare function ToolButton({ label, title, keys, pressed, disabled, onClick, className, renderTooltip, children }: {
  /**
   * Name of the button: read by screen readers, and the hover hint when there is no title.
   * 按钮的名字：屏幕阅读器念它，没有 title 时也是悬停提示。
   */
  label: string;
  /**
   * Hover hint (one more sentence than the name).
   * 悬停提示（比名字多一句说明）。
   */
  title?: string;
  /**
   * Shortcut written after the hint (the host writes it from its key map).
   * 悬停提示里跟在后面的快捷键写法（宿主按键位表写好）。
   */
  keys?: ReactNode;
  /**
   * Whether a toggle tool is on (aria-pressed, orange).
   * 开关类工具（绘制对象、交易面板）是否开着。
   */
  pressed?: boolean;
  /** Disable the button. */
  disabled?: boolean;
  /** Called when clicked. */
  onClick: () => void;
  /** Extra class name on the button. */
  className?: string;
  /**
   * Wrap the button in the host's own tooltip component; the package tooltip is used when omitted.
   * 宿主有自己的提示件时用它包按钮（拿到的是按钮元素）；省略时用包里的提示。
   */
  renderTooltip?: (button: ReactElement) => ReactElement;
  /** The icon. */
  children: ReactNode;
}): import("react").JSX.Element;
/**
 * 给一个 role="toolbar" 的元素加方向键与单 Tab 站。返回要放到该元素上的 onKeyDown。
 * 项增减（工具折进 »、禁用状态变化）时自己重排 tabindex，用 MutationObserver，不要求调用方传项的列表。
 */
export declare function useRovingToolbar(ref: RefObject<HTMLElement | null>): {
  onKeyDown: (event: KeyboardEvent) => void;
};
type SmallMultiple = {
  key: string;
  label: string;
  /** 从旧到新；null 是这一格没数（按 gaps 画，默认断开）。 */
  values: readonly (number | null)[];
  /** Threshold lines or bands of this cell (lib/severity colors). 这一张的阈值。 */
  thresholds?: readonly ChartThresholdSpec[];
  /** Per-item value text, overriding formatValue (series with different units in one grid). 这一张自己的写法（同一阵列里单位不同，如只数与百分比），盖掉 formatValue。 */
  format?: (value: number) => string;
};
type SmallMultiplesProps = Partial<SeriesTableViewProps> & ChartStatusProps & {
  items: readonly SmallMultiple[];
  /** 整个阵列的读屏名。 */
  label: string;
  /** 一个值写成什么字（每张小图标题行右边）。 */
  formatValue: (value: number) => string;
  /** 第几个点写成什么（读数行）；不给没有读数行。 */
  formatX?: (index: number) => string;
  /** each：每张小图各用自己的上下范围（看形状）；shared：所有张同一把（可比）。 */
  yScale?: 'each' | 'shared';
  /** 每张小图的最小宽（px），一行放几张由容器宽决定。 */
  minWidth?: number;
  /** 折线区的高（px）。 */
  height?: number;
  /** 给了标题可点（带键盘焦点），点了拿到这一张的 key。 */
  onSelect?: (key: string) => void;
  /** How missing values (null) are drawn: 'break' (default), 'connect' or { maxGap: n }. 缺值的画法。 */
  gaps?: GapMode;
  /**
   * Link group (lib/link-group): the grid shares the crosshair time with other charts of the group. Needs times. Without it the cells still share one crosshair.
   * 联动组：要配 times；不给时阵列里各张照旧共用一个十字线。
   */
  linkGroup?: string | null;
  /** One time (ms) per point, ascending; needed for linkGroup. 每个点的毫秒时刻。 */
  times?: readonly number[];
  /**
   * Stretch the cells to fill the row when there are fewer cells than fit (auto-fit); default keeps the empty tracks (auto-fill).
   * 张数少于一行放得下的数时把各张拉宽铺满（auto-fit）；默认留空位（auto-fill），各张宽度跟别的行一致。
   */
  fit?: boolean;
  className?: string;
};
export declare function SmallMultiples({ items, label, formatValue, formatX, yScale, minWidth, height, onSelect, gaps, linkGroup, times, fit, loading, loadingText, emptyText, emptyDescription, error, actionLabels, tableLabel, tableXHead, source, onExport, onFullscreen, className }: SmallMultiplesProps): import("react").JSX.Element;
type SeriesPoint = {
  /** 毫秒时间戳（UTC）。 */
  at: number;
  /** 每个序列在这一点的值，键是序列的 key；缺的当作没有。 */
  values: Readonly<Record<string, number>>;
  /** 休市（午休、夜盘间隙、节假日）：图上画 bg-100 竖带，时间轴不压缩（压缩会让斜率失真）。 */
  closed?: boolean;
};
type SeriesDef = {
  key: string;
  label: string;
  /** bar：堆叠柱（正的从 0 往上叠、负的从 0 往下叠）；line：折线（净值、权益这类）。 */
  kind: 'bar' | 'line';
  /** 柱或线的颜色，CSS 颜色或设计 token 的变量；不给按下标取序列色（--series-1 到 --series-7 轮着用）。 */
  color?: string;
  /** 成本类（费税）：柱用 ink-100，不着色（成本不是亏损）。 */
  cost?: boolean;
};
type RangeDef = {
  key: string;
  label: string;
  /** 取最近几个日历月（UTC）；null 是全部。 */
  months: number | null;
};
type KpiDef = {
  key: string;
  label: string;
  /** 算哪个序列。 */
  series: string;
  /** sum：区间内求和；last：区间最后一点；avg：区间内平均。 */
  reduce: 'sum' | 'last' | 'avg';
  format: (value: number) => string;
  /** 越低越好的指标：迷你线用 ink-300（SparkTile 的 trendTone）。 */
  lowerIsBetter?: boolean;
  /** 限额线（数值）：图上画 signal-red 虚线，迷你线画琥珀虚线，纵轴把它包进来。 */
  limit?: number;
  /**
   * 图上的阈值（图表契约，#291）：点阈值虚线、区间阈值纹理带，颜色走 lib/severity；不撑大纵轴，超出的在上下沿留记号。跟 limit 不同：limit 是这个指标的限额（纵轴包进来），
   * thresholds 是参考线（预警线、目标区间）。
   */
  thresholds?: readonly ChartThresholdSpec[];
};
type SeriesExplorerColumn = {
  key: string;
  label: string;
  /** 这一行这一格写什么字。 */
  text: (point: SeriesPoint) => string;
  /** 给了就按正负着涨跌色（盈亏列）；不给中性色。费税列别给：成本不是亏损。 */
  tone?: (point: SeriesPoint) => number | null;
};
type SeriesExplorerLabels = {
  /** 图的读屏名。 */
  chart: string;
  /** 区间按钮那一组的读屏名。 */
  ranges: string;
  /** 指标页签那一组的读屏名。 */
  metrics: string;
  /** 「对比上一期」开关的字。 */
  compare: string;
  /** 悬停框里上一期那一行的名字。 */
  previous: string;
  /** 明细表的读屏名。 */
  table: string;
  /** 明细表第一列（时间）的表头。 */
  time: string;
  /** 一个点都没有时写的字。 */
  empty: string;
  /** 迷你线的读屏名（整句，拿到指标名）。 */
  spark: (metric: string) => string;
  /** 限额线的名字（悬停框里与读屏）。 */
  limit: string;
  /** 页脚来源行（例「来源 / 账户服务日结 · 09-30 收盘」）；不给不画。 */
  source?: string;
  /** 图右上三件。 */
  actions: ChartActionsLabels;
  brush: BrushLabels;
  /** 对账顶行的字；不给 reconcile 时用不到。 */
  reconcile?: {
    open: string;
    close: string;
    diff: string;
    ok: string;
    warn: string;
    unit?: string;
  };
};
type SeriesExplorerProps = ChartStatusProps & {
  points: readonly SeriesPoint[];
  series: readonly SeriesDef[];
  ranges: readonly RangeDef[];
  /** 不给取 ranges 的最后一个。 */
  defaultRange?: string;
  /** 指标：每个是一张瓦片、一个页签。 */
  kpis: readonly KpiDef[];
  columns: readonly SeriesExplorerColumn[];
  labels: SeriesExplorerLabels;
  /** 时间戳写成什么：横轴、悬停框、明细表第一列都用它（ISO 次序）；时区与语言由调用方定。 */
  formatAt: (at: number) => string;
  /** 图上的数写成什么：纵轴刻度与悬停框。 */
  formatValue: (value: number) => string;
  /** 相对上一期的变化（比例，0.12 是涨 12%）写成什么。 */
  formatChange: (ratio: number) => string;
  /** 对账：权益序列、净盈亏序列（可选出入金序列）的键，与区间前的期初权益。期末 − 期初 = Σ净盈亏 + 出入金，对不上就亮 warn 灯并写差额。 */
  reconcile?: {
    net: string;
    equity: string;
    cashflow?: string;
    openingEquity: number;
    format: (value: number) => string;
  };
  /** 标题下一行的元信息（等宽大写小字，例「RUN 2C91 · 2025-01 → 2026-12 · CNY」）；不给不画。 */
  meta?: string;
  /** 图上的事件点：按时间落在序列的点上，画编号引线（01、02……按给的次序编号）。 */
  events?: readonly {
    at: number;
    label: string;
  }[];
  /**
   * Market regime strip under the time axis (a RegimeStrip without `scale`): it shares the x axis and the crosshair with the series,
   * and the tooltip gets a row with the regime at the hovered point. Segments are half-open [from, to) in the same unit as `points[].at`.
   * 状态带：画在时间轴下，跟序列共用横轴与十字线，悬停框多一行当前所处的状态；段是左闭右开 [from, to)，单位同 points 的 at。
   */
  regimes?: Omit<RegimeStripProps, 'scale'> & {
    /**
     * Also paint the segments faintly behind the plot as a background band, full height (#433, e.g. sentiment levels from levelSegments).
     * 同时把段淡淡地铺在图背后当背景色带（满高，#433；如用 levelSegments 算出的情绪档位）；带与图例照旧在时间轴下。
     */
    backdrop?: boolean;
  };
  /** 导出与全屏回调不给就不画那个按钮。 */
  onExport?: () => void;
  onFullscreen?: () => void;
  /** 初始展开哪个指标；null 是收起。不给展开第一个。 */
  defaultMetric?: string | null;
  /** 图高（px）。 */
  chartHeight?: number;
  /** 线的缺值（points 里没有这个键）怎么画：'break'（默认）、'connect'、{ maxGap: n }；柱那一格空着。 */
  gaps?: GapMode;
  /**
   * 联动组（lib/link-group）：同组的图共用十字线时刻（points 的 at）；别的图在走时这张画线并在左上角写那一刻的值，不出浮窗。null 或不给是不联动。
   */
  linkGroup?: string | null;
  /** 图下的标注轨道（事件、公告）：放在横轴下、状态带上面，横向与柱对齐；domain 按窗口自动给。 */
  annotations?: Omit<AnnotationTrackProps, 'domain'>;
  className?: string;
};
export declare function SeriesExplorer({ points, series, ranges, defaultRange, kpis, columns, labels, formatAt, formatValue, formatChange, reconcile, meta, events, regimes, onExport, onFullscreen, defaultMetric, chartHeight, gaps, linkGroup, annotations, loading, loadingText, emptyText, emptyDescription, error, className }: SeriesExplorerProps): import("react").JSX.Element;
type AttributionItem = {
  key: string;
  /** 标签（代码、名称或账户短码，由调用方拼好）。 */
  label: string;
  value: number;
  /** fee：费用·税，永远单独一行放最底，不参与折叠。 */
  kind?: 'item' | 'fee';
  /** 已平仓：名称后的点阵小标签文字（例「已平 09-18」），这一行整行删除线、降墨色。 */
  closed?: string;
  /** 品种徽标：有它，标签前画 SymbolMark（代码与名称取自 label 的第一个空格前后）；src 是图片地址，没有 src 画字母圆标。 */
  icon?: {
    src?: string;
  };
  /** 悬停 tooltip 里多写的几行（持仓数、所属账户……），文字由调用方给。 */
  detail?: readonly {
    label: string;
    value: string;
  }[];
};
type AttributionChoice = {
  key: string;
  label: string;
};
/** 一组分段切换（维度、区间）：读屏名、选项、当前值与回调。 */
type AttributionSwitch = {
  label: string;
  options: readonly AttributionChoice[];
  value: string;
  onValueChange?: (key: string) => void;
  /** @deprecated 用 `onValueChange`（G5 统一回调名）；下一个版本删。 */
  onChange?: (key: string) => void;
};
/** 件里的文字（G5：散落的 otherLabel / shareLabel 收进来）。 */
type AttributionBarsLabels = {
  /** 「其他 ×n」写成什么。 */
  other: (folded: number) => string;
  /** tooltip 里占比那一行的标签。 */
  share: string;
};
type AttributionBarsProps = ChartStatusProps & {
  items: readonly AttributionItem[];
  /** 标题（英文部分宽体大写）。 */
  title: string;
  /** 标题下一行的元信息（点阵小字）；拿到对称刻度 ±max，刻度只在这一处写（例「归因 · 今日 · CNY · 刻度 ±80,000」）。 */
  meta?: (scale: number) => string;
  /** 整张图的读屏名。 */
  label: string;
  /** 维度切换（品种 / 账户 / 策略 / 资产类别）；换维度由调用方换 items。 */
  dimensions?: AttributionSwitch;
  /** 区间切换。 */
  ranges?: AttributionSwitch;
  /** 一个贡献写成什么字（行尾数字与 tooltip）；正负号由调用方定。 */
  formatValue: (value: number) => string;
  /** 「其他 ×n」与 tooltip 里占比那一行的字。 */
  labels?: AttributionBarsLabels;
  /** @deprecated 用 `labels.other`；下一个版本删。 */
  otherLabel?: (folded: number) => string;
  /** 占比写成什么字。 */
  formatShare: (share: number) => string;
  /** @deprecated 用 `labels.share`；下一个版本删。 */
  shareLabel?: string;
  /** 汇总行：第一个是合计（大号，左 2px 强调色竖条），其余（正贡献、负贡献）小一号跟在右边；value 决定数字的涨跌色。 */
  readouts?: readonly {
    key: string;
    label: string;
    text: string;
    value?: number;
  }[];
  /** 当前联动的品种：它的条转强调色纹理。 */
  focusKey?: string;
  /** 点击一行（写联动上下文）。 */
  onSelect?: (key: string) => void;
  /** 列头（点阵小字）：编号、项、贡献、占比；表格视图也用。shareTitle 是占比列头的悬停说明（写明分母）。 */
  heads: {
    index: string;
    item: string;
    value: string;
    share: string;
    shareTitle?: string;
  };
  /** 页脚一行：左边点阵 SOURCE，右端「项数 · 声明」。 */
  footer: {
    count: string;
    source?: string;
    note?: string;
  };
  /** 右上角工具的读屏名；导出与全屏的回调不给就不画。表格视图总有。 */
  actionLabels: {
    group: string;
    table: string;
    exportCsv: string;
    fullscreen: string;
  };
  onExport?: () => void;
  onFullscreen?: () => void;
  maxItems?: number;
  className?: string;
};
export declare function AttributionBars({ items, title, meta, label, dimensions, ranges, formatValue, labels, otherLabel, formatShare, shareLabel, readouts, focusKey, onSelect, heads, footer, actionLabels, onExport, onFullscreen, maxItems, loading, loadingText, emptyText, emptyDescription, error, className }: AttributionBarsProps): import("react").JSX.Element;
type GalaxyNode = {
  id: string;
  label: string;
  /** 圆的面积按它定（市值、仓位）；不是正的有限数的点不画。 */
  size: number;
  /** 涨跌幅（小数）；null 是没有数，用中性色。 */
  change: number | null;
  /** 每种分组方式下它属于哪一团：键是分组方式的 id，值是团名（调用方按界面语言写好）。 */
  groups: Readonly<Record<string, string>>;
};
type LabelBox = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};
type GalaxyGroup = {
  key: string;
  count: number;
  total: number;
  x: number;
  y: number;
  r: number;
  /** 团名的框（布局单位）：默认在外接圆正上方；上方被邻团占了就放下方或左右挪开。 */
  label: LabelBox;
};
type GalaxyPlace = {
  x: number;
  y: number;
  r: number;
  group: string;
};
type GalaxyLayout = {
  groups: GalaxyGroup[];
  places: Map<string, GalaxyPlace>;
};
export declare function layoutGalaxy(nodes: readonly GalaxyNode[], groupBy: string, frame: {
  width: number;
  height: number;
  pad: number;
  headroom: number;
  scale?: number;
}): GalaxyLayout;
/** 点 (x, y) 落在哪个点上：包含它的最小的圆；没有返回 null。多个圆重叠时（缝为正，正常不会）取小的。 */
export declare function hitNode(places: ReadonlyMap<string, GalaxyPlace>, x: number, y: number): string | null;
/**
 * 在一团里按方向键走：从 from 出发，只看方向键那一侧（前进分量为正）的点，挑「前进距离与两倍横向偏移合成」最近的；那一侧没有点就留在原地（返回 from）。
 * 不是方向键返回 null。ids 是这一团里的点。
 */
export declare function stepNode(places: ReadonlyMap<string, GalaxyPlace>, ids: readonly string[], from: string, key: string): string | null;
type GalaxyGrouping = {
  id: string;
  label: string;
};
type SymbolGalaxyProps = ChartViewProps & {
  nodes: readonly GalaxyNode[];
  /** 可切换的分组方式；每个点的 groups 里要有这些 id。 */
  groupings: readonly GalaxyGrouping[];
  groupBy?: string;
  defaultGroupBy?: string;
  onGroupByChange?: (id: string) => void;
  /** 整张图的读屏名。 */
  label: string;
  /** 分组切换那一排的读屏名，如「分组方式」。 */
  groupingLabel: string;
  /** 一个点的整句详情（读数行与键盘读屏）。 */
  describe: (node: GalaxyNode) => string;
  /** 一团的读屏名（整句，含个数），如「金融，12 只」。 */
  groupText: (group: string, count: number) => string;
  /** 色例每一档写的字（-2 到 +2：±2 只给涨跌幅绝对值在前 20% 的点）。 */
  legendText: (step: number) => string;
  /** 悬停时的 LCD 提示：标题与几行「名字 / 数值」；不给就只有读数行。 */
  tooltip?: (node: GalaxyNode) => {
    title: ReactNode;
    rows: readonly LcdTooltipRow[];
  };
  onSelect?: (node: GalaxyNode) => void;
  selectedId?: string | null;
  /** 点数达到它就改画 canvas。默认 2000（出自 issue #1918 的设想，待测量，测量票 #1923：没有实测的依据）。 */
  canvasFrom?: number;
  /** 没有悬停也没有聚焦时读数行写什么。 */
  idle?: ReactNode;
  className?: string;
};
export declare function SymbolGalaxy({ nodes, groupings, groupBy, defaultGroupBy, onGroupByChange, label, groupingLabel, describe, groupText, legendText, tooltip, onSelect, selectedId, canvasFrom, idle, className, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source }: SymbolGalaxyProps): import("react").JSX.Element;
type PanelFrameSlot = 'root' | 'header' | 'title' | 'object' | 'actions' | 'brackets' | 'body';
type PanelFrameProps = Omit<ComponentProps<'section'>, 'onToggle'> & {
  /** 焦点面板：标题文字提亮，其余面板标题退后（三层对比）。 */
  focused?: boolean;
  /** 画四角括号（大屏模式下的焦点面板；什么时候算「大屏」是宿主的事）。 */
  brackets?: boolean;
  /** 折叠：只剩标题栏。受控；不传 collapsed 时用 defaultCollapsed 自己管。 */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 宿主要给各部分挂自己的类名时用（应用的旧类名钩子）。 */
  classNames?: Partial<Record<PanelFrameSlot, string>>;
};
export declare function PanelFrame({ focused, brackets, collapsed: controlled, defaultCollapsed, onCollapsedChange, classNames, className, children, ...rest }: PanelFrameProps): import("react").JSX.Element;
/** Texts of PanelFrameHeader (screen-reader names; the package has no language). */
type PanelFrameHeaderLabels = {
  /** 色点的名字。有 linkGroup 时必填。 */
  link?: string;
  /** 折叠按钮展开时与收起时的名字（collapsible 时要给）。 */
  collapse?: string;
  expand?: string;
};
type PanelFrameHeaderProps = ComponentProps<'header'> & {
  /** 标题（h2）。不传就没有标题行（空格子）。不叫 title：那是 header 自己的悬停提示属性，照常透传。 */
  heading?: ReactNode;
  /** 标题只给读屏、不画出来（工具条占着标题栏时）。 */
  headingHidden?: boolean;
  /** 标题后的当前对象（品种、过滤条件），等宽小字。 */
  object?: ReactNode;
  /** 联动组的色点：给组名画那一组的颜色；null 画熄灭的环；不传不画。 */
  linkGroup?: LinkGroup | null;
  labels?: PanelFrameHeaderLabels;
  /** @deprecated Use `labels.link`; kept for one version. */
  linkLabel?: string;
  /** 固定（不跟随联动）：色点变空心圆。 */
  pinned?: boolean;
  /** 标题后的局部工具条。 */
  toolbar?: ReactNode;
  /** 右侧动作槽（设置、最大化、关闭这类图标按钮；不超过三个，更多进设置）。 */
  actions?: ReactNode;
  /** 画折叠按钮；两个名字由调用方经 labels 传。 */
  collapsible?: boolean;
  /** @deprecated Use `labels.collapse`; kept for one version. */
  collapseLabel?: string;
  /** @deprecated Use `labels.expand`; kept for one version. */
  expandLabel?: string;
  classNames?: Partial<Record<PanelFrameSlot, string>>;
};
export declare function PanelFrameHeader({ heading, headingHidden, object, linkGroup, labels, linkLabel, pinned, toolbar, actions, collapsible, collapseLabel, expandLabel, classNames, className, children, ...rest }: PanelFrameHeaderProps): import("react").JSX.Element;
type PanelFrameState = 'ready' | 'loading' | 'empty' | 'disconnected';
/** Texts of PanelFrameBody. */
type PanelFrameBodyLabels = {
  /** loading 时骨架的名字（读屏念，包里没有文字）。 */
  loading?: string;
};
type PanelFrameBodyProps = ComponentProps<'div'> & {
  /** 内容区的状态：ready 画 children；loading 画骨架；empty、disconnected 画空态（不画假数据）。 */
  status?: PanelFrameState;
  /** @deprecated Use `status`; kept for one version. */
  state?: PanelFrameState;
  labels?: PanelFrameBodyLabels;
  /** @deprecated Use `labels.loading`; kept for one version. */
  loadingLabel?: string;
  /** empty、disconnected 时空态的文字与动作；同一个面板两种状态各传各的。 */
  view?: {
    tag?: string;
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
  };
};
export declare function PanelFrameBody({ state: legacyState, status, labels, loadingLabel, view, className, children, ...rest }: PanelFrameBodyProps): import("react").JSX.Element;
type StatusItem = {
  id: string;
  /** 键名（点阵字体，灰），如 QUOTE。 */
  label?: string;
  /** 值（等宽，亮）。 */
  value?: ReactNode;
  /** 前面状态灯的语气（灯用 ledOf 取）；给了就必须给 ledLabel。LED 只表达真实状态，发光体预算整条栏不超过两盏（组件卡）。 */
  tone?: SeverityExt;
  /** @deprecated Use `tone`; kept for one version. */
  led?: LedState;
  ledLabel?: string;
  /** 点击：整项是个按钮（QUOTE → 数据源……）。不给就是纯读数。 */
  onClick?: () => void;
  /** 悬停提示。 */
  title?: string;
  /** 越大越晚被收起，默认 0。 */
  priority?: number;
  /** 永不收起（安全语义的项）。 */
  pinned?: boolean;
  /** 实盘账户这类项：琥珀内描边，也不收起。 */
  live?: boolean;
  /** 隐藏（宿主的「无事则隐藏」规则算出来的结果），隐藏的项不占位、不量。 */
  hidden?: boolean;
};
/** Texts of StatusBar. */
type StatusBarLabels = {
  /** 「…」按钮的名字（读屏念）；有项可能被收起时要给。 */
  more: string;
};
type StatusBarProps = {
  left?: readonly StatusItem[];
  center?: readonly StatusItem[];
  right?: readonly StatusItem[];
  /** 状态栏的名字（读屏念）。 */
  label: string;
  labels?: StatusBarLabels;
  /** @deprecated Use `labels.more`; kept for one version. */
  moreLabel?: string;
  className?: string;
};
export declare function StatusBar({ left, center, right, label, labels, moreLabel, className }: StatusBarProps): import("react").JSX.Element;
type FitItem = {
  id: string;
  /** 这一项画出来的宽度（px）。 */
  width: number;
  /** 越大越晚被收起；默认 0。 */
  priority: number;
  /** 不可收起（实盘账户、未闭合对账这类安全语义的项，组件卡 StatusBar「不可被主题隐藏」）。 */
  pinned: boolean;
};
/**
 * 在 available 宽度里放下 items（按给定次序排，项间距 gap）：放不下就一项项收起，先收优先级最低的，同级收排在后面的；pinned 不收。
 * 有项被收起时要留出「更多」按钮的 moreWidth。返回被收起的 id；pinned 项加起来都放不下时也只收起能收的，不裁 pinned。
 */
export declare function collapsedItems(items: readonly FitItem[], available: number, gap: number, moreWidth: number): string[];
type WorkspaceTab = {
  id: string;
  name: string;
  /** 快捷键提示（如 ⌘1），只显示，不绑定。 */
  hotkey?: string;
};
/** Texts of WorkspaceTabs (screen-reader names). */
type WorkspaceTabsLabels = {
  /** 「+」的名字（给了 onCreate 时要给）。 */
  create?: string;
  /** 「更多」下拉按钮的名字。 */
  more?: string;
};
type WorkspaceTabsProps = {
  workspaces: readonly WorkspaceTab[];
  activeId: string;
  onSelect: (id: string) => void;
  /** 把 id 这个标签挪到 targetId 现在的位置（拖放、Alt+方向键都走这里）。不给就不能排序。 */
  onReorder?: (id: string, targetId: string) => void;
  /** 进改名（双击、F2）；改名的输入框是宿主的事。不给就不能改名。 */
  onRename?: (id: string) => void;
  /** 新建；不给就不画「+」。 */
  onCreate?: () => void;
  /** 条的名字（读屏念）。 */
  label: string;
  labels?: WorkspaceTabsLabels;
  /** @deprecated Use `labels.create`; kept for one version. */
  createLabel?: string;
  /** @deprecated Use `labels.more`; kept for one version. */
  moreLabel?: string;
  className?: string;
};
export declare function WorkspaceTabs({ workspaces, activeId, onSelect, onReorder, onRename, onCreate, label, labels, createLabel, moreLabel, className }: WorkspaceTabsProps): import("react").JSX.Element;
type ReportSide = 'long' | 'short';
type SideFilter = 'all' | ReportSide;
type ReportTrade = {
  id: string;
  side: ReportSide;
  entryTime: number;
  exitTime: number;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  /** 这笔的净盈亏（已扣手续费），账户币种。 */
  pnl: number;
  /** 持仓期间的最大浮盈（≥ 0）与最大浮亏（≤ 0），账户币种。 */
  maxRunup: number;
  maxDrawdown: number;
  entrySignal?: string;
  exitSignal?: string;
};
type ReportOptions = {
  initialCapital: number;
  /** 一年有几个交易日：A 股与美股 252，加密 365。夏普与索提诺按它年化。默认 252。 */
  periodsPerYear?: number;
  /** 年化无风险利率（小数），默认 0。 */
  riskFree?: number;
};
type CurvePoint = {
  time: number;
  equity: number;
  cumulative: number;
  drawdown: number;
  trade: number;
};
type ReportStats = {
  count: number;
  wins: number;
  losses: number;
  breakeven: number;
  netProfit: number;
  grossProfit: number;
  /** ≤ 0。 */
  grossLoss: number;
  /** 总盈利 / |总亏损|；没有亏损是 null。 */
  profitFactor: number | null;
  /** 净盈亏 / 初始资金。 */
  totalReturn: number;
  /** 盈利笔数 / 总笔数，没有交易是 0。 */
  winRate: number;
  avgWin: number;
  /** ≤ 0。 */
  avgLoss: number;
  /** 平均盈利 / |平均亏损|；没有亏损笔是 null。 */
  payoffRatio: number | null;
  /** 每笔平均净盈亏。 */
  expectancy: number;
  largestWin: number;
  largestLoss: number;
  avgDuration: number;
  avgWinDuration: number;
  avgLossDuration: number;
  maxConsecWins: number;
  maxConsecLosses: number;
  currentStreak: {
    kind: 'win' | 'loss';
    count: number;
  } | null;
  finalEquity: number;
  /** ≤ 0，权益从前高回落的最大金额与占前高的比例。 */
  maxDrawdown: number;
  maxDrawdownPct: number;
  maxRunup: number;
  /** 每段回撤（从前高到收复前高，没收复的算到末笔）的平均深度，≤ 0。 */
  avgDrawdown: number;
  /** 最长一段回撤的时长（毫秒）。 */
  longestDrawdown: number;
  sharpe: number | null;
  sortino: number | null;
  /** 年化收益 / |最大回撤比例|。 */
  calmar: number | null;
  cagr: number | null;
  /** 净盈亏 / |最大回撤|。 */
  recoveryFactor: number | null;
  curve: CurvePoint[];
};
export declare function filterTrades(trades: readonly ReportTrade[], side: SideFilter): ReportTrade[];
export declare function computeReport(input: readonly ReportTrade[], options: ReportOptions): ReportStats;
type Histogram = {
  edges: number[];
  counts: number[];
};
/**
 * 直方图：箱宽取 1、2、5 乘 10 的幂（同刻度的好数），边界落在箱宽的整数倍上，所以只要数据跨过 0，0 一定是一条边界
 * （盈亏分布里亏与盈分在两侧）。目标箱数只是个大概。没有数据返回空；全相等给一个箱。
 */
export declare function histogram(values: readonly number[], target?: number): Histogram;
type MetricKey = 'netProfit' | 'grossProfit' | 'grossLoss' | 'profitFactor' | 'totalReturn' | 'maxDrawdown' | 'maxDrawdownPct' | 'winRate' | 'payoffRatio' | 'tradeCount' | 'wins' | 'losses' | 'breakeven' | 'expectancy' | 'avgWin' | 'avgLoss' | 'largestWin' | 'largestLoss' | 'avgDuration' | 'avgWinDuration' | 'avgLossDuration' | 'maxConsecWins' | 'maxConsecLosses' | 'sharpe' | 'sortino' | 'calmar' | 'cagr' | 'recoveryFactor' | 'maxRunup' | 'avgDrawdown' | 'longestDrawdown' | 'finalEquity' | 'buyHold';
type StrategyReportTab = 'overview' | 'performance' | 'analysis' | 'ratios' | 'trades' | 'properties';
type StrategyReportFormat = {
  /** 账户币种的金额，带符号与单位由调用方定（如 +1,234.50）。 */
  money: (value: number) => string;
  /** 小数的百分数：0.123 → 12.30%。 */
  percent: (value: number) => string;
  /** 成交价。 */
  price: (value: number) => string;
  /** 数量。 */
  quantity: (value: number) => string;
  /** 时刻（毫秒）。 */
  time: (value: number) => string;
  /** 时长（毫秒）。 */
  duration: (value: number) => string;
  /** 比率；不给写两位小数。 */
  ratio?: (value: number) => string;
  /** 图表横轴刻度的短时刻；不给用 time。 */
  axisTime?: (value: number) => string;
};
type StrategyReportLabels = {
  /** 整个件的读屏名。 */
  report: string;
  /** 概览加载中读屏读的话；不给就读 report。 */
  loading?: string;
  tabs: {
    group: string;
    overview: string;
    performance: string;
    analysis: string;
    ratios: string;
    trades: string;
    properties: string;
  };
  side: {
    group: string;
    all: string;
    long: string;
    short: string;
  };
  metrics: Record<MetricKey, string>;
  /** 权益曲线：标题、口径、线名、读屏名与图自带的文字。 */
  equity: EquityCurveLabels & {
    title: string;
    hint?: string;
    name: string;
    label: string;
    axisName: string;
  };
  analysis: {
    pnlDistribution: string;
    durationDistribution: string;
    streaks: string;
    win: string;
    loss: string;
    flat: string;
    /** 直方图每根柱的整句，如「-100 到 0：12 笔」。 */
    bar: (from: string, to: string, count: number) => string;
    /** 连续盈亏条里一笔的整句，如「第 5 笔：盈利」。 */
    streakItem: (index: number, result: 'win' | 'loss' | 'flat') => string;
    facts: string;
  };
  list: {
    label: string;
    columns: {
      index: string;
      side: string;
      entryTime: string;
      exitTime: string;
      entryPrice: string;
      exitPrice: string;
      quantity: string;
      pnl: string;
      cumulative: string;
      runup: string;
      drawdown: string;
    };
    sides: {
      long: string;
      short: string;
    };
    detail: {
      entrySignal: string;
      exitSignal: string;
      duration: string;
      return: string;
    };
    resetColumns?: string;
  };
  /** 没有交易（或筛选后没有）。 */
  empty: ReactNode;
};
type StrategyReportProperty = {
  label: string;
  value: string;
};
type StrategyReportPropertyGroup = {
  id: string;
  title: string;
  rows: readonly StrategyReportProperty[];
};
type StrategyReportProps = {
  trades: readonly ReportTrade[];
  /**
   * 概览在加载：给了（含 false）概览页的指标卡就走量出来的骨架（用 format.money(0) 的宽度占位排一次版），false 时骨架退场、真指标淡入；不传和以前一样。
   * 权益曲线、指标表、交易列表是图与表，不在这里画骨架（加载时 trades 给空数组，它们本来就按空画）。
   */
  loading?: boolean;
  initialCapital: number;
  /** 一年几个交易日，夏普与索提诺按它年化。A 股、美股 252，加密 365；默认 252。 */
  periodsPerYear?: number;
  /** 年化无风险利率（小数），默认 0。 */
  riskFree?: number;
  /** 同期买入持有：给一个时刻，返回那时的买入持有权益（起点是初始资金）。不给就不画那条线与那行读数。 */
  benchmark?: {
    name: string;
    at: (time: number) => number;
  };
  /** 属性页：参数与回测设置，分组的键值。 */
  properties: readonly StrategyReportPropertyGroup[];
  format: StrategyReportFormat;
  labels: StrategyReportLabels;
  /** 标在页签行右端的小标（如「演示数据」）。 */
  badge?: string;
  defaultTab?: StrategyReportTab;
  defaultSide?: SideFilter;
  onTabChange?: (tab: StrategyReportTab) => void;
  onSideChange?: (side: SideFilter) => void;
  /** 给了，交易列表的行右键与表头菜单里出「导出 CSV」；回调收到文本与文件名。 */
  onExport?: (csv: string, fileName: string) => void;
  className?: string;
};
export declare function StrategyReport({ trades, loading, initialCapital, periodsPerYear, riskFree, benchmark, properties, format, labels, badge, defaultTab, defaultSide, onTabChange, onSideChange, onExport, className }: StrategyReportProps): import("react").JSX.Element;
type WhiteboardPoint = {
  x: number;
  y: number;
};
type NodeBase = {
  id: string;
  /** 左上角，画布坐标；有 parentId 时相对分组框的左上角。 */
  position: WhiteboardPoint;
  /** 宽高：分组框必给（可拖角改），其余节点不给就按内容。 */
  width?: number;
  height?: number;
  /** 所在分组框的 id：跟着分组框一起拖。 */
  parentId?: string;
};
/** 便签：一段字，双击改。 */
type WhiteboardNoteNode = NodeBase & {
  type: 'note';
  data: {
    text: string;
  };
};
/** 分组框：圈住一组节点，左上角写标题。 */
type WhiteboardGroupNode = NodeBase & {
  type: 'group';
  data: {
    title: string;
  };
};
/** 指标 / 序列：标题、当前值（调用方写好的字）、小折线（从旧到新）。计算由调用方做，件只显示。 */
type WhiteboardMetricNode = NodeBase & {
  type: 'metric';
  data: {
    title: string;
    value: string;
    series?: number[];
    unit?: string;
  };
};
/** 卡片：标题 + 插槽，插槽里画什么由调用方的 renderCard 定（slot 是给它的键）。 */
type WhiteboardCardNode = NodeBase & {
  type: 'card';
  data: {
    title: string;
    slot?: string;
  };
};
/** 假说：状态（与传导链同一套）与支持 / 反对的证据计数。 */
type WhiteboardHypothesisNode = NodeBase & {
  type: 'hypothesis';
  data: {
    title: string;
    status: ChainStatus;
    support?: number;
    oppose?: number;
  };
};
type WhiteboardNode = WhiteboardNoteNode | WhiteboardGroupNode | WhiteboardMetricNode | WhiteboardCardNode | WhiteboardHypothesisNode;
type WhiteboardNodeType = WhiteboardNode['type'];
type WhiteboardEdge = {
  id: string;
  source: string;
  target: string;
  /** 带验证状态的边：线型 + 图标 + 色与 TransmissionChain 同一套；不给是普通边。 */
  status?: ChainStatus;
  /** 反馈边（回到上游）：点线，标签带回环图标；不参与自动布局定层，也不算下游。 */
  feedback?: boolean;
  label?: string;
};
type WhiteboardDoc = {
  nodes: WhiteboardNode[];
  edges: WhiteboardEdge[];
  /** 连接点朝向与上一次自动布局的方向：TB 从上到下（缺省）、LR 从左到右。随文档存，打开时按它还原。 */
  layout?: WhiteboardDirection;
};
type WhiteboardDirection = 'TB' | 'LR';
/**
 * 从一个节点沿边往下走能到的节点与经过的边（不含起点；反馈边默认不走，否则一个环会让整条链都算下游）。
 * 只认图，不算数：改一个指标要重算哪些，交给调用方按这份名单去算。
 */
export declare function getDownstream(edges: readonly WhiteboardEdge[], nodeId: string, options?: {
  includeFeedback?: boolean;
}): {
  nodes: Set<string>;
  edges: Set<string>;
};
/**
 * 自动布局（dagre，TB 从上到下 / LR 从左到右）：只排顶层、不是分组框的节点；分组框与组内节点不动，反馈边不参与定层。
 * sizeOf 给量到的尺寸，没量到用 DEFAULT_SIZE。
 */
export declare function layoutWhiteboard(doc: WhiteboardDoc, direction: WhiteboardDirection, sizeOf?: (node: WhiteboardNode) => {
  width: number;
  height: number;
}): WhiteboardDoc;
type GuideRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
type SnapResult = {
  x: number;
  y: number;
  guideX?: number;
  guideY?: number;
};
/**
 * 对齐吸附：拖动中的框的左 / 中 / 右、上 / 中 / 下离别的框的同类线不到 threshold（画布像素）就贴上去，
 * 并给出要画的辅助线（竖线的 x、横线的 y）。两个方向各自取最近的一条。
 */
export declare function snapToGuides(moving: GuideRect, others: readonly GuideRect[], threshold?: number): SnapResult;
type WhiteboardClip = {
  nodes: WhiteboardNode[];
  edges: WhiteboardEdge[];
};
/** 复制：选中的节点（选了分组框连同组内节点）与两端都在里面的边。 */
export declare function copySelection(doc: WhiteboardDoc, ids: ReadonlySet<string>): WhiteboardClip;
/**
 * 粘贴：换新 id（makeId 给），整体平移 offset；组内节点的分组框也粘了就跟新框走，没粘就留在原框里（原框不在了就变成顶层）。
 * 返回新文档与新节点的 id（粘完选中它们）。
 */
export declare function pasteClip(doc: WhiteboardDoc, clip: WhiteboardClip, offset: WhiteboardPoint, makeId: (old: string) => string): {
  doc: WhiteboardDoc;
  ids: string[];
};
/** 删掉一批节点（连同组内节点与挨着它们的边）与一批边。 */
export declare function removeItems(doc: WhiteboardDoc, nodeIds: ReadonlySet<string>, edgeIds: ReadonlySet<string>): WhiteboardDoc;
type WhiteboardLabels = {
  /** 整块画布的读屏名。 */
  board: string;
  /** 工具条的读屏名。 */
  toolbar: string;
  undo: string;
  redo: string;
  layoutTB: string;
  layoutLR: string;
  fit: string;
  minimap: string;
  copy: string;
  paste: string;
  duplicate: string;
  delete: string;
  addNote: string;
  /** 右键菜单的读屏名。 */
  menu: string;
  /** 「选中下游」：节点工具条与右键菜单里。 */
  selectDownstream: string;
  /** 新便签的默认字。 */
  newNote: string;
  feedback: string;
  status: Record<ChainStatus, string>;
  /** 假说节点的证据计数：「支 3 反 1」。 */
  counts: (support: number, oppose: number) => string;
  /** 指标节点小折线的读屏名。 */
  series: (title: string) => string;
};
type WhiteboardProps = {
  nodes: readonly WhiteboardNode[];
  edges: readonly WhiteboardEdge[];
  /** 每次改动（拖动、连线、删除、粘贴、布局、改字、撤销重做）回整份新文档；拖动中逐帧回，松手时记一步历史。 */
  onChange: (doc: WhiteboardDoc) => void;
  labels: WhiteboardLabels;
  /** 卡片节点的插槽里画什么。 */
  renderCard?: (node: WhiteboardCardNode) => ReactNode;
  /** 选中变化（节点 id 列表）。 */
  onSelectionChange?: (nodeIds: string[]) => void;
  /** 连接点朝向（文档的 layout，受控）：TB 从上到下（缺省）、LR 从左到右；点自动布局时随 onChange 回新值。 */
  layout?: WhiteboardDirection;
  /** 小地图起始开着没有，默认关。 */
  defaultMinimap?: boolean;
  className?: string;
};
export declare function Whiteboard(props: WhiteboardProps): import("react").JSX.Element;
/** 一边的资产（币种、品种）：symbol 是代码，name 给读屏与提示，balance 是可用余额。 */
type SwapAsset = {
  symbol: string;
  name?: string;
  icon?: ReactNode;
  balance?: number;
};
type SwapQuote = {
  /** Amount received for the current input. */
  output: number;
  /** Price of one unit of the pay asset in the receive asset. */
  rate: number;
  /** Fee, in the receive asset. */
  fee?: number;
  /** Price impact as a fraction (0.0123 is 1.23%). */
  priceImpact?: number;
  /** Epoch milliseconds at which the quote lapses; draws the countdown ring. */
  expiresAt?: number;
};
type SwapStatus = 'idle' | 'quoting' | 'ready' | 'submitting' | 'error';
/** 面板里所有可见文字与读屏名，由调用方传（语言、术语随产品）。带 {symbol} 的是模板。 */
type SwapPanelLabels = {
  pay: string;
  receive: string;
  /** Prefix of the balance line, for example "Balance". */
  balance: string;
  max: string;
  /** Accessible name of the flip button. */
  flip: string;
  /** Accessible name of an asset chip, with {side} (pay or receive) and {symbol}. */
  chooseAsset: string;
  rate: string;
  fee: string;
  impact: string;
  slippage: string;
  /** Submit button text; also kept while submitting, with a spinner beside it. */
  submit: string;
  /** @deprecated No longer shown: while submitting the button keeps its text and shows a spinner (Button pending). */
  submitting?: string;
  /** Submit button text after an error. */
  retry: string;
  /** Accessible name of the countdown ring. */
  expires: string;
};
/**
 * 兑换面板：付出一栏（输入、余额、Max）、收到一栏（报价算出的数额）、中间翻转钮、报价明细与提交钮。
 * 状态由调用方管：amount、quote、status 都受控；quoting 时收到栏扫光、提交钮禁用（还没有报价可交）；
 * submitting 时提交钮走 Button 的 pending（字与宽度不变、满 300ms 出转圈、不变灰、吞掉再按，#352）。
 * 提交与重试两段字叠在同一个 grid-area，不显示的那段 visibility: hidden，换字时按钮宽度不变；错误在按钮下方撑开，不把按钮推离光标。
 * 数字格式用 locale（默认浏览器语言）；文案全部走 labels。
 */
export declare function SwapPanel({ amount, onAmountChange, from, to, quote, slippage, status, error, labels, locale, onFlip, onSelectAsset, onSubmit, className }: {
  /** The pay amount as typed (text, so "1." and "" are possible). */
  amount: string;
  /** Called with the new text on every edit of the pay amount. */
  onAmountChange: (value: string) => void;
  /** The asset paid. */
  from: SwapAsset;
  /** The asset received. */
  to: SwapAsset;
  /** Current quote; leave out before the first one arrives. */
  quote?: SwapQuote;
  /** Maximum slippage as a fraction. */
  slippage?: number;
  /** Drives the shimmer on the receive row and the submit button. */
  status: SwapStatus;
  /** Error text shown under the quote (role=alert). */
  error?: string;
  /** All visible text and accessible names. */
  labels: SwapPanelLabels;
  /** BCP 47 tag for number formatting, defaults to the browser language. */
  locale?: string;
  /** Called when the flip button is clicked; swap `from` and `to` yourself. */
  onFlip: () => void;
  /** Called when an asset chip is clicked, to open your asset picker. */
  onSelectAsset?: (side: 'pay' | 'receive') => void;
  /** Called when the submit button is clicked. */
  onSubmit: () => void;
  /** Extra class name on the panel. */
  className?: string;
}): import("react").JSX.Element;
/** One searchable instrument. Data comes from the caller; the component has no market data of its own. */
type SymbolSearchItem = {
  /** Unique id (for example `BINANCE:BTCUSDT`); recent searches are keyed by it. */
  id: string;
  /** Symbol code shown in bold (BTCUSDT, 600519). */
  symbol: string;
  /** Description under the code (Bitcoin / TetherUS). */
  name?: string;
  /** Exchange or source shown on the right (Binance, SSE). */
  exchange?: string;
  /** Segment id this item belongs to (stock, crypto…); used to filter recent searches by segment. */
  market?: string;
  /** Short type tag after the name (spot, perpetual, ETF). */
  type?: string;
  /** Logo URL for SymbolMark; letters are drawn when omitted. */
  logo?: string;
};
/** One segment of the market filter; the caller gives the list, the first is usually "all". */
type SymbolSearchSegment = {
  /** Segment id passed to onQuery; `all` (or any id no item's market equals) shows every recent item. */
  id: string;
  /** Visible label. */
  label: string;
};
/** Text shown by the search; the package ships no language. */
type SymbolSearchLabels = {
  /** Accessible name of the search (and the dialog title, read by screen readers only). */
  title: string;
  /** Input placeholder. */
  placeholder?: string;
  /** Accessible name of the segment control. */
  segments?: string;
  /** Heading of the recent-searches group. */
  recent?: string;
  /** Heading of the results group (shown only when recent searches are listed too). */
  results?: string;
  /** Shown when the query found nothing. */
  empty?: string;
  /** Shown while onQuery is pending. */
  loading?: string;
  /** Shown when onQuery threw or rejected. */
  error?: string;
  /** Accessible name of the clear button; the button is drawn only when this is given. */
  clear?: string;
  /** Announcement for screen readers after results settle (for example `n => \`${n} results\``). */
  resultCount?: (count: number) => string;
};
type SymbolSearchQuery = (query: string, segment: string, signal: AbortSignal) => readonly SymbolSearchItem[] | Promise<readonly SymbolSearchItem[]>;
type SymbolSearchProps = {
  /** Search: return matching items for the query and segment; may be async. The previous call's signal aborts when the query changes. */
  onQuery: SymbolSearchQuery;
  /** Called when a row is chosen (Enter or click). */
  onSelect: (item: SymbolSearchItem) => void;
  /** Market segments, in order; the first is the default. Omit for no segment control. */
  segments?: readonly SymbolSearchSegment[];
  /** Controlled segment id. */
  segment?: string;
  /** Initial segment id when uncontrolled. */
  defaultSegment?: string;
  /** Called when the segment changes. */
  onSegmentChange?: (segment: string) => void;
  /** Initial text in the input (the character typed to open the search). */
  defaultQuery?: string;
  /** Controlled recent searches, newest first. */
  recent?: readonly SymbolSearchItem[];
  /** Called with the new recent list after a selection. */
  onRecentChange?: (recent: SymbolSearchItem[]) => void;
  /** Storage key to persist recent searches (uncontrolled); without it they live in memory only. */
  recentKey?: string;
  /** Storage for recentKey; defaults to localStorage. */
  recentStorage?: StorageLike;
  /** Most recent searches kept. Defaults to 8. */
  recentLimit?: number;
  /** Segment id that means "every market" for filtering recent searches. Defaults to `all`. */
  allSegment?: string;
  /** Delay before onQuery runs after typing, in ms. Defaults to 80. */
  debounceMs?: number;
  /** Text. */
  labels: SymbolSearchLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** 品种搜索面板：可以直接摆在页里，也可以经 SymbolSearchDialog 弹出。 */
export declare function SymbolSearch({ onQuery, onSelect, segments, segment: segmentProp, defaultSegment, onSegmentChange, defaultQuery, recent: recentProp, onRecentChange, recentKey, recentStorage, recentLimit, allSegment, debounceMs, labels, className }: SymbolSearchProps): import("react").JSX.Element;
type SymbolSearchDialogProps = SymbolSearchProps & {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called to open or close (Esc, click outside, after a selection). */
  onOpenChange: (open: boolean) => void;
  /** Keep the dialog open after a selection. Defaults to false. */
  keepOpen?: boolean;
};
/**
 * 弹出的品种搜索：Dialog 的 bare 皮（包里自带整套外观的浮层都走它，见 primitives/dialog.tsx）。
 * 每次打开都重新挂载面板，defaultQuery 就是这次打开时带进来的字（useTypeToSearch 给的）。
 */
export declare function SymbolSearchDialog({ open, onOpenChange, keepOpen, onSelect, ...props }: SymbolSearchDialogProps): import("react").JSX.Element;
type OrderSide$1 = 'buy' | 'sell';
/** How the size box is read: money put in, contracts, or money at risk. */
type SizingMode = 'cost' | 'quantity' | 'risk';
/** 合约规格：contractValue 是一张合约合多少基础币（现货写 1），lotSize 是下单数量的最小步长（张）。 */
type InstrumentSpec = {
  contractValue: number;
  lotSize: number;
  minSize?: number;
};
/** Fee rates as fractions (0.0005 is 0.05%). */
type FeeRates = {
  open: number;
  close: number;
};
type HeldPosition = {
  side: OrderSide$1;
  size: number;
  entryPrice: number;
};
type SizingInput = {
  side: OrderSide$1;
  /** Entry price: the limit price, or the best bid / ask for a market order. */
  price: number;
  /** 1 for spot and unlevered venues. */
  leverage: number;
  fees: FeeRates;
  /** Count the estimated closing fee in the cost. Defaults to true. */
  includeCloseFee?: boolean;
  spec: InstrumentSpec;
  mode: SizingMode;
  /** The number typed in the size box: cost or risk in quote currency, or contracts. */
  amount: number;
  takeProfit?: number;
  /** Required in risk mode. */
  stopLoss?: number;
  /** Maintenance margin rate as a fraction; without it no liquidation price is estimated. */
  maintenanceMarginRate?: number;
  /** Funds available for new orders, in quote currency. */
  available?: number;
  position?: HeldPosition;
};
type SizingIssue = 'no-price' | 'no-amount' | 'no-stop' | 'stop-wrong-side' | 'below-min' | 'exceeds-available';
type ExitEstimate = {
  price: number;
  pnl: number;
};
type SizingResult = {
  /** Order size in contracts, floored to the lot size. */
  contracts: number;
  /** The same size in base currency. */
  baseQuantity: number;
  notional: number;
  margin: number;
  openFee: number;
  /** Estimated fee to close at the entry price. */
  closeFee: number;
  /** Margin plus the fees counted in the cost. */
  cost: number;
  /** Exit price at which fees are just covered. */
  breakeven: number;
  /** Isolated-margin approximation; undefined without a maintenance margin rate or when it cannot be reached. */
  liquidationPrice?: number;
  takeProfit?: ExitEstimate;
  stopLoss?: ExitEstimate;
  /** Net take-profit gain over net stop-loss loss. */
  rewardRisk?: number;
  /** The position after this order fills. */
  after?: HeldPosition;
  issue?: SizingIssue;
};
/** 向下取整到步长：10 U 只能买 0.0159 张时给 0.01，不给 0.02，否则实际占用会超过用户填的数。 */
export declare function floorToStep(value: number, step: number): number;
/** Net profit of closing `contracts` at `exit`, after both fees. */
export declare function exitPnl(side: OrderSide$1, entry: number, exit: number, contracts: number, spec: InstrumentSpec, fees: FeeRates): number;
/** 含手续费的保本价：多头 P(1+开)/(1−平)，空头 P(1−开)/(1+平)。 */
export declare function breakevenPrice(side: OrderSide$1, entry: number, fees: FeeRates): number;
/**
 * 预估强平价（逐仓、正向合约的近似）：保证金加浮动盈亏等于维持保证金加平仓费的那个价。
 * 多头 P(1−1/L)/(1−m−f)，空头 P(1+1/L)/(1+m+f)；多头不加杠杆时到不了，返回 undefined。
 */
export declare function liquidationPrice(side: OrderSide$1, entry: number, leverage: number, maintenanceMarginRate: number, closeFee: number): number | undefined;
/** Largest order, in contracts, that `cost` pays for at this price and leverage. */
export declare function contractsForCost(cost: number, price: number, leverage: number, fees: FeeRates, spec: InstrumentSpec, includeCloseFee?: boolean): number;
/** 按风险：每张在止损价出场亏多少（价差加开平两笔费），风险金额除以它，向下取整。 */
export declare function contractsForRisk(risk: number, side: OrderSide$1, price: number, stop: number, fees: FeeRates, spec: InstrumentSpec): number;
/** 一次算出下单面板要显示的全部数字。数量先定（按填法），其余都从取整后的数量反算，所以显示的占用不会超过用户填的成本。 */
export declare function computeSizing(input: SizingInput): SizingResult;
type OrderType$1 = 'limit' | 'market';
type MarginMode = 'cross' | 'isolated';
/** 开仓还是平仓（双向持仓时才有）：平仓单只减仓，买是平空、卖是平多。 */
type OrderAction = 'open' | 'close';
/** 止盈止损单放在哪：venue 是交易所托管（面板关了也生效），local 是本机盯价触发（进程不在就不生效）。 */
type StopCustody = 'venue' | 'local';
/** 合约规格加显示用的名字：base / quote 是币种代码，sizeUnit 是数量单位（「张」「股」由调用方给）。 */
type OrderTicketInstrument = InstrumentSpec & {
  symbol: string;
  base: string;
  quote: string;
  tickSize: number;
  sizeUnit: string;
};
type OrderTicketAccount = {
  /** Funds available for new orders, in quote currency. */
  available: number;
  fees: FeeRates;
  /** Maintenance margin rate as a fraction; without it no liquidation price is shown. */
  maintenanceMarginRate?: number;
  position?: HeldPosition;
};
/** 最新价与买一 / 卖一；maxBuy / minSell 是交易所的限价（最高买价、最低卖价），给了就在钮下显示。 */
type OrderTicketMarket = {
  last: number;
  bid?: number;
  ask?: number;
  maxBuy?: number;
  minSell?: number;
};
/** 出场模板（ATAS 的 Exit Strategy）：止盈、止损各是离入场价的百分比（0.02 是 2%），选了就按这一栏的方向填进两个框。 */
type ExitTemplate = {
  id: string;
  name: string;
  takeProfit?: number;
  stopLoss?: number;
};
/**
 * 止盈止损框里填的是什么：触发价，或离入场价的涨跌幅（%）、收益率（%，按杠杆）、盈亏额（计价币，含两边手续费）。
 * 后三种对多、空各算出一个触发价，所以一份输入对两个方向都成立。口径照交易所的「高级」止盈止损（CoinEx 帮助中心「合约止盈止损」，2026-11-27 读；OKX 同类入口要登录，待核对）。
 */
type ExitUnit = 'price' | 'change' | 'roe' | 'pnl';
/** 触发价看哪一个：最新成交价、标记价格、指数价格（OKX 下单接口的 tpTriggerPxType / slTriggerPxType）。 */
type TriggerPriceType = 'last' | 'mark' | 'index';
type OrderDraft = {
  side: OrderSide$1;
  type: OrderType$1;
  /** Limit price; undefined for a market order. */
  price?: number;
  contracts: number;
  leverage: number;
  marginMode?: MarginMode;
  /** True for an order placed from the Close tab. */
  reduceOnly: boolean;
  takeProfit?: number;
  stopLoss?: number;
  /** Which price triggers the take-profit and stop-loss; undefined when the venue offers no choice. */
  triggerPrice?: TriggerPriceType;
  sizing: SizingResult;
};
/** 面板里所有可见文字与读屏名。 */
type OrderTicketLabels = {
  action: string;
  actions: Record<OrderAction, string>;
  side: string;
  buy: string;
  sell: string;
  marginMode: string;
  marginModes: Record<MarginMode, string>;
  leverage: string;
  orderType: string;
  orderTypes: Record<OrderType$1, string>;
  price: string;
  /** Shown in the price box for a market order. */
  marketPrice: string;
  /** The button that fills the best bid / ask. */
  best: string;
  sizingMode: string;
  sizingModes: Record<SizingMode, string>;
  /** Accessible name of the percent slider. */
  percent: string;
  available: string;
  /** Largest order the balance allows, per side. */
  maxOpen: Record<OrderSide$1, string>;
  exits: string;
  exitTemplate: string;
  noTemplate: string;
  takeProfit: string;
  stopLoss: string;
  /** Units the TP / SL boxes can be typed in (price is always on); leave out to keep price only. */
  exitUnits?: Partial<Record<ExitUnit, string>>;
  /** Accessible name of the unit switch. */
  exitUnit?: string;
  /** Label of the trigger price selector and its options; leave out to hide it. */
  triggerPrice?: string;
  triggerPrices?: Record<TriggerPriceType, string>;
  /** Short names of the two sides in the TP / SL readout (long, short). */
  exitSides?: Record<OrderSide$1, string>;
  custody: Record<StopCustody, string>;
  size: string;
  notional: string;
  margin: string;
  fees: string;
  cost: string;
  liquidation: string;
  /** Appended to figures that are approximations. */
  estimate: string;
  breakeven: string;
  rewardRisk: string;
  /** Average entry after the fill, shown when a position is held. */
  averageAfter: string;
  issues: Record<Exclude<SizingIssue, 'no-price' | 'no-amount'>, string>;
  submit: Record<OrderSide$1, string>;
  /** Submit button text on the Close tab: buy closes a short, sell closes a long. */
  submitClose: Record<OrderSide$1, string>;
  feeRate: string;
  calculator: string;
  /** Placeholder prefix of the contracts box, followed by the contract value and base currency (「单张委托价值 0.01 BTC」). */
  contractValue?: string;
  /** Labels of the exchange price limits under the buttons; both are needed (with `market.maxBuy` / `minSell`) for the line to show. */
  maxBuyPrice?: string;
  minSellPrice?: string;
  /** The position builder entry in the footer; shown with `onOpenPositionBuilder`. */
  positionBuilder?: string;
  /** Accessible name of the plus next to the available balance; shown with `onTransfer`. */
  transfer?: string;
  /** Accessible name of the help icon at the right end of the order type tabs; shown with `onOpenHelp`. */
  help?: string;
  /** Accessible names of the price stepper arrows; the stepper shows when both are given. */
  stepUp?: string;
  stepDown?: string;
};
/**
 * Order ticket laid out like the OKX perpetual order panel (measured 2026-11-27): open / close, margin mode and leverage cells, limit / market tabs,
 * one shared form (price with BBO, size read as cost, contracts or risk, percent slider, take-profit / stop-loss), a buy and a sell button side by side,
 * and the figures under them in two columns. Colours are KatanaUI tokens.
 */
export declare function OrderTicket({ instrument, account, market, maxLeverage, defaultLeverage, marginModes, hedged, defaultSide, defaultSizingMode, defaultAmount, defaultExits, includeCloseFee, exitTemplates, triggerPriceTypes, stopCustody, price, defaultPrice, onPriceChange, locked, lockedReason, submitting, labels, locale, onSubmit, onLeverageChange, onMarginModeChange, onOpenCalculator, onOpenPositionBuilder, onTransfer, onOpenHelp, className }: {
  /** Contract spec and display names. */
  instrument: OrderTicketInstrument;
  /** Balance, fee rates, maintenance margin rate and any held position. */
  account: OrderTicketAccount;
  /** Last price, best bid / ask and the price limits. */
  market: OrderTicketMarket;
  /** Highest leverage allowed; leave out for spot and unlevered venues, which hides the leverage controls. */
  maxLeverage?: number;
  /** Starting leverage. */
  defaultLeverage?: number;
  /** Margin modes on offer; leave out to hide the selector. */
  marginModes?: readonly MarginMode[];
  /** Long / short (hedge) position mode: shows the Open / Close switch; Close orders are reduce-only. */
  hedged?: boolean;
  /** The side the exit templates fill for (templates are percent distances, and take-profit sits above the entry only for a long). */
  defaultSide?: OrderSide$1;
  /** How the size box is read at first: cost (default), quantity or risk. */
  defaultSizingMode?: SizingMode;
  /** Starting text of the size box. */
  defaultAmount?: string;
  /** Starting take-profit and stop-loss prices; giving either opens the exits section (the buy entry wins when both sides are given). */
  defaultExits?: Partial<Record<OrderSide$1, {
    takeProfit?: string;
    stopLoss?: string;
  }>>;
  /** Count the estimated closing fee in the cost. */
  includeCloseFee?: boolean;
  /** Saved exit templates, as percent distances from the entry. */
  exitTemplates?: readonly ExitTemplate[];
  /** Where stops live: held by the venue, or triggered locally. */
  stopCustody?: StopCustody;
  /** Trigger prices the venue accepts for TP / SL, first is the default; leave out to hide the selector. */
  triggerPriceTypes?: readonly TriggerPriceType[];
  /**
   * Limit price text (controlled), such as a level clicked in an order book. The ticket has one price box now: `buy` wins, then `sell`.
   * 受控价格：现在只有一个价格框，取 buy，没有就取 sell。
   */
  price?: Partial<Record<OrderSide$1, string>>;
  /** Uncontrolled: starting limit price text; defaults to the last price on the tick. */
  defaultPrice?: Partial<Record<OrderSide$1, string>>;
  /** Called with the new text when the price box is typed in, stepped or the best-price button is pressed (once per side, so callers that kept two prices stay in step). */
  onPriceChange?: (price: string, side: OrderSide$1) => void;
  /** Trading is locked: both submit buttons are disabled, the panel still computes and keeps what was typed. */
  locked?: boolean;
  /** Why trading is locked, written under the buttons and read as their description; shown only while locked, its line kept reserved while unlocked. */
  lockedReason?: string;
  /**
   * An order is on its way: true for both buttons, or the side being sent. After 300ms a spinner shows in that submit button (kept at least 500ms);
   * the label and width stay, the button is not greyed out, and another press is swallowed (aria-busy, aria-disabled).
   */
  submitting?: boolean | OrderSide$1;
  /** All visible text and accessible names. */
  labels: OrderTicketLabels;
  /** BCP 47 tag for number formatting, defaults to the browser language. */
  locale?: string;
  /** Called with the order when a submit button is clicked. */
  onSubmit: (order: OrderDraft) => void;
  /** Called when the leverage changes. */
  onLeverageChange?: (leverage: number) => void;
  /** Called when the margin mode changes. */
  onMarginModeChange?: (mode: MarginMode) => void;
  /** Called when the calculator button is clicked; leave out to hide the button. */
  onOpenCalculator?: () => void;
  /** Called when the position builder button is clicked; leave out (or leave `labels.positionBuilder` out) to hide it. */
  onOpenPositionBuilder?: () => void;
  /** Called when the plus next to the available balance is clicked (deposit / transfer); leave out to hide it. */
  onTransfer?: () => void;
  /** Called when the help icon next to the order type tabs is clicked (explain limit and market orders); leave out (or leave `labels.help` out) to hide it. */
  onOpenHelp?: () => void;
  /** Extra class name on the panel. */
  className?: string;
}): import("react").JSX.Element;
type PositionCalculatorLabels = {
  side: string;
  buy: string;
  sell: string;
  entry: string;
  exit: string;
  size: string;
  leverage: string;
  pnl: string;
  /** Return on the margin put up. */
  roe: string;
  liquidation: string;
  /** Appended to figures that are approximations. */
  estimate: string;
  breakeven: string;
};
type PositionCalculatorProps = {
  /** Contract spec plus tick size and unit names. */
  instrument: InstrumentSpec & {
    tickSize: number;
    quote: string;
    sizeUnit: string;
  };
  /** Fee rates as fractions. */
  fees: FeeRates;
  /** Maintenance margin rate as a fraction; without it no liquidation price is shown. */
  maintenanceMarginRate?: number;
  /** Starting side. */
  defaultSide?: OrderSide$1;
  /** Starting entry price, normally the current price. */
  defaultEntry: number;
  /** Starting exit price. */
  defaultExit?: number;
  /** Starting size in contracts. */
  defaultContracts?: number;
  /** Starting leverage. */
  defaultLeverage?: number;
  /** All visible text and accessible names. */
  labels: PositionCalculatorLabels;
  /** BCP 47 tag for number formatting, defaults to the browser language. */
  locale?: string;
  /** Extra class name on the panel. */
  className?: string;
};
/** The calculator body, for placing inline; PositionCalculator wraps it in a dialog. */
export declare function PositionCalculatorPanel({ instrument, fees, maintenanceMarginRate, defaultSide, defaultEntry, defaultExit, defaultContracts, defaultLeverage, labels, locale, className }: PositionCalculatorProps): import("react").JSX.Element;
/** Position calculator in a dialog: prefilled from the current ticket, it answers profit or loss, liquidation and breakeven. */
export declare function PositionCalculator({ open, onOpenChange, title, closeLabel, ...panel }: PositionCalculatorProps & {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called when the dialog asks to open or close. */
  onOpenChange: (open: boolean) => void;
  /** Dialog title. */
  title: string;
  /** Accessible name of the close button. */
  closeLabel: string;
}): import("react").JSX.Element;
/** The drag payload type set on dataTransfer, so a host drop zone can tell a panel tab from other drags. */
export declare const PANEL_TAB_MIME = "application/x-katana-panel-tab";
type PanelTab = {
  id: string;
  name: string;
  /** Small node before the name (an icon or a status dot). */
  icon?: ReactNode;
  /** Small text after the name, for example a count. */
  badge?: string;
  /** False keeps the tab from being removed (no × and Delete does nothing). Defaults to true when onClose is given. */
  closable?: boolean;
  /** What sort of component this is (chart, table, form…); passed to onAdd so the catalog can recommend companions. */
  kind?: string;
  /** This component's own tools, shown in the bar only while its tab is selected. */
  tools?: ReactNode;
  /** What it is showing now, drawn after the name while selected (a symbol and interval, say). */
  context?: string;
  /** Data state, drawn as a dot before the name: live, stale (not updating) or error. */
  status?: PanelTabStatus;
};
type PanelTabStatus = 'live' | 'stale' | 'error';
type PanelTabsLabels = {
  /** Accessible name of a tab's remove button, with {name}. */
  close?: string;
  /** Accessible name of the add button. */
  add?: string;
  /** Accessible name of the overflow button. */
  more?: string;
  /** Accessible name of the selected tab's tools group, with {name}. */
  tools?: string;
  /** Accessible names of the status dots. */
  status?: Partial<Record<PanelTabStatus, string>>;
};
type PanelTabsProps = {
  /** The tabs, in order. */
  tabs: readonly PanelTab[];
  /** Id of the selected tab. */
  activeId: string;
  /** Called when a tab is chosen. */
  onSelect: (id: string) => void;
  /** Called when a tab's × is clicked or Delete is pressed on it; leave out to make tabs permanent. */
  onClose?: (id: string) => void;
  /** Called when the + is clicked, with the selected tab's kind, to open the component catalog; leave out to hide it. */
  onAdd?: (kind: string | undefined) => void;
  /** Moves tab `id` to where `targetId` is (drag within the bar, Alt+arrows); leave out to fix the order. */
  onReorder?: (id: string, targetId: string) => void;
  /** This panel's own actions at the right end (settings, pop out). */
  actions?: ReactNode;
  /** Accessible name of the tab list. */
  label: string;
  /** Accessible names of the buttons. */
  labels?: PanelTabsLabels;
  /** Extra class name on the bar. */
  className?: string;
};
/** Panel tab group: several components stacked in one panel slot, one tab each, with remove, add and overflow. */
export declare function PanelTabs({ tabs, activeId, onSelect, onClose, onAdd, onReorder, actions, label, labels, className }: PanelTabsProps): import("react").JSX.Element;
type FloatingWindowLabels = {
  /** Accessible name of the close button of the in-page floating layer. */
  close: string;
  /** Accessible name of the title bar, which drags and moves with the arrow keys. */
  move: string;
};
type FloatingWindowProps = {
  /** Whether the content is in the small window. Controlled: the host sets it back to false in onClose. */
  open: boolean;
  /** Called when the user closes the window (closes the picture-in-picture window, clicks the close button, presses Esc). */
  onClose?: () => void;
  /** The subtree. It is rendered in place while closed and moves into the window while open, without remounting. */
  children: ReactNode;
  /** Title of the window: the title bar of the in-page layer and its accessible name. */
  title: string;
  /** Drawn in place of the subtree while it is in the window (a line saying where it went, with a button to bring it back). */
  placeholder?: ReactNode;
  /** Width of the window in pixels. */
  width?: number;
  /** Height of the window in pixels. */
  height?: number;
  /** Use only the in-page layer even when the browser has picture-in-picture (embedded pages, tests). */
  inPageOnly?: boolean;
  /** Accessible names. */
  labels: FloatingWindowLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** Which kind of window the subtree is in: in place, the picture-in-picture window or the in-page layer. */
type FloatingWindowMode = 'docked' | 'pip' | 'overlay';
/** Whether the browser can open a real picture-in-picture window now (read when called, so tests can inject or delete the API). */
export declare function isFloatingWindowSupported(): boolean;
/** State and props for a FloatingWindow: `<FloatingWindow {...floating.props} …>`, a button calling `floating.toggle`. */
export declare function useFloatingWindow(initialOpen?: boolean): {
  open: boolean;
  /** Whether the browser has picture-in-picture (false: the in-page layer is used). False on the server and during hydration. */
  supported: boolean;
  show: () => void;
  hide: () => void;
  toggle: () => void;
  props: {
    open: boolean;
    onClose: () => void;
  };
};
/** Floating window: moves a subtree into a top-most small window (real picture-in-picture where available, a draggable in-page layer elsewhere). */
export declare function FloatingWindow({ open, onClose, children, title, placeholder, width, height, inPageOnly, labels, className }: FloatingWindowProps): import("react").JSX.Element;
/** One entry card. */
type StrategyEntry = {
  /** Stable id passed to onOpen. */
  id: string;
  /** Name of the strategy or tool. */
  name: string;
  /** Icon node in a 32px tile; decorative, give it aria-hidden. */
  icon?: ReactNode;
  /** Draws the New badge after the name. */
  isNew?: boolean;
  /** Short tags under the name (three or four words each at most). */
  tags?: readonly string[];
};
type StrategyLauncherLabels = {
  /** Accessible name of the whole launcher. */
  region: string;
  /** Accessible name of the risk notice's close button. */
  dismiss: string;
  /** Text of the New badge. */
  new: string;
};
type StrategyLauncherProps = {
  /** The entry cards, in order. */
  entries: readonly StrategyEntry[];
  /** Called with the entry id when a card is clicked or opened with Enter or Space. */
  onOpen: (id: string) => void;
  /** Risk notice above the cards; nothing is drawn when omitted or after it is closed. */
  notice?: ReactNode;
  /** Called when the risk notice is closed. */
  onNoticeDismiss?: () => void;
  /** How tags are drawn: joined with " / " in one line (default) or as small outlined tags. */
  tagStyle?: 'text' | 'chips';
  /** Accessible names and the New badge text. */
  labels: StrategyLauncherLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** Strategy launcher: a dismissible risk notice over a column of entry cards that each open something the host chooses. */
export declare function StrategyLauncher({ entries, onOpen, notice, onNoticeDismiss, tagStyle, labels, className }: StrategyLauncherProps): import("react").JSX.Element;
/** The drag payload type set on dataTransfer when a catalog card or menu row is dragged. */
export declare const CATALOG_ITEM_MIME = "application/x-katana-component";
type CatalogKind = 'chart' | 'table' | 'list' | 'form' | 'gauge' | 'text';
type CatalogItem = {
  id: string;
  name: string;
  /** Id of one of the categories. */
  category: string;
  /** Which stock thumbnail to draw when no thumbnail node is given. */
  kind?: CatalogKind;
  /** Extra words the search matches (aliases, English names). */
  keywords?: readonly string[];
  /** Already placed in the workspace: drawn with a tick. */
  inUse?: boolean;
  /** Why it cannot be added here (no data for this market, say); drawn greyed with this as its hint. */
  unavailable?: string;
  /** Fits what the user is looking at now; listed first under the recommended heading. */
  recommended?: boolean;
  /** Kinds of component this one goes well beside (an order book beside a chart); recommended when the context is one of them. */
  pairsWith?: readonly string[];
};
type CatalogCategory = {
  id: string;
  name: string;
};
type CatalogGroup = {
  id: string;
  name: string;
  items: readonly CatalogItem[];
};
/**
 * 分组：选了类别只看这一类；没选时先一组「推荐」（宿主标了 recommended，或 pairsWith 含当前的 context；能加且还没在用的），再按类别的次序各一组（推荐的不重复出现）。
 * 空组不返回。每组里能加的排前面、不能加的排后面，各自保持原次序。
 */
export declare function groupCatalog(items: readonly CatalogItem[], categories: readonly CatalogCategory[], options?: {
  category?: string | null;
  query?: string;
  recommendedName?: string;
  context?: string;
}): CatalogGroup[];
type ComponentCatalogLabels = {
  title: string;
  /** One line under the title. */
  hint?: string;
  reset?: string;
  search: string;
  all: string;
  /** Heading of the recommended group; leave out to not show one. */
  recommended?: string;
  /** Shown when the search finds nothing. */
  empty: string;
  /** Appended to the accessible name of a card that is already in the workspace. */
  inUse: string;
};
/** Component catalog: search and category tabs over a grid of cards (drawer), or a compact collapsible list (menu); click to add, or drag out. */
export declare function ComponentCatalog({ variant, items, categories, thumbnails, context, onToggle, onReset, labels, className }: {
  /**
   * drawer (default): title, reset, search, category tabs and a grid of thumbnail cards, for a side drawer or sheet.
   * menu: the compact list that hangs from a + button (title, hint, reset, search and category tabs are not drawn; every category is a collapsible group, each row a name and a +; rows already in use or unavailable are greyed and say why on hover or focus).
   */
  variant?: 'drawer' | 'menu';
  /** Everything that can be added, with its category, in-use and availability flags. */
  items: readonly CatalogItem[];
  /** The categories, in the order their groups appear. */
  categories: readonly CatalogCategory[];
  /** Thumbnail node per item id; items without one get a stock drawing by kind. */
  thumbnails?: Readonly<Record<string, ReactNode>>;
  /** Kind of the component the user is adding next to (the selected panel tab's kind); items that pair with it are recommended. */
  context?: string;
  /** Called when a card is clicked: `add` is true for a card not yet in the workspace, false to remove one that is (the menu variant only adds: rows in use are greyed). */
  onToggle: (id: string, add: boolean) => void;
  /** Called when the reset button is clicked; leave out to hide it. */
  onReset?: () => void;
  /** All visible text and accessible names. The menu variant reads only title (its accessible name), recommended, empty and inUse. */
  labels: ComponentCatalogLabels;
  /** Extra class name on the catalog. */
  className?: string;
}): import("react").JSX.Element;
/** One stage of the sentiment cycle (冰点、修复、发酵、高潮…), defined by the caller. 一个阶段：名字与状态语气。 */
type SentimentStage = {
  id: string;
  name: string;
  /**
   * Severity tone of the stage: colors the band, the legend swatch and the gauge needle (--k-status-*).
   * 阶段的语气（--k-status-*，Graphite 的油画颜料信号色）：带、图例色块与仪表指针都用它；不用类别色，也不用涨跌色。
   */
  tone: Severity;
};
/** One trading day: the caller's score and the stage the caller assigned. 一个交易日：调用方算的情绪分与调用方判的阶段。 */
type SentimentDay = {
  /** Day label, already formatted (「11-18」). 日期，调用方写好。 */
  date: string;
  score: number;
  /** SentimentStage.id. */
  stage: string;
};
/** A side metric drawn as a small line (limit-ups, streak height, losers, seal rate). 旁边的一项小线图。 */
type SentimentMetric = {
  key: string;
  label: string;
  /** One value per day, same order as days. 跟 days 一一对应。 */
  values: readonly number[];
  /** How a value of this metric is written (count, percent…). 这一项的写法。 */
  format: (value: number) => string;
};
/**
 * 当前阶段的规律（#433，TSP E07）：今天所处阶段连续了几天（streak）、窗口里这个阶段出现过几段、平均与最长段长、本段是否已超过平均；
 * 各阶段占的天数（shares，按 stages 次序的整数百分比，相加 100）；当前阶段历史上每一段之后转去哪个阶段（transitions，次数从多到少，同次数按 stages 次序）。
 * 口径照 TSP 市场环境页「当前阶段的历史规律」（frontend/src/custom/market-regime/Page.tsx 的 phaseStreak、phaseStats，MIT，读于 11a52d3）：
 * 平均段长含正在走的这一段；最后一段没有后继，不计入转移。只取口径，实现在这里重写。没有天返回 null。
 */
type StageStats = {
  stage: string;
  streak: number;
  segments: number;
  averageDays: number;
  maxDays: number;
  overAverage: boolean;
  shares: {
    stage: string;
    days: number;
    percent: number;
  }[];
  transitions: {
    stage: string;
    count: number;
    percent: number;
  }[];
};
export declare function stageStats(days: readonly SentimentDay[], order?: readonly string[]): StageStats | null;
/** Texts of SentimentCycle (the package ships no text). */
type SentimentCycleLabels = {
  /** Accessible name of the whole readout. 整块的读屏名。 */
  title: string;
  /** Name over the big score (「情绪分」). 大号读数上的名字。 */
  score: string;
  /** Name of the gauge (「情绪温度」). 刻度仪表的名字。 */
  gauge: string;
  /** Name of the trend line (「近 20 日」). 走势线的名字。 */
  trend: string;
  /** Accessible name of the stage band. 阶段带的读屏名。 */
  band: string;
  /** Accessible name of the side metrics. 小线图阵列的读屏名。 */
  metrics: string;
  /** Mark after today's stage in the legend (「当前」). 图例里今天所在阶段后的标记。 */
  current: string;
  /** Text when there are no days. 没有数据时的字。 */
  empty: string;
  /** With stats: how long today's stage has lasted (「第 3 天」). 给了 stats：今天的阶段走了几天。 */
  streak?: (days: number) => string;
  /** With stats: average and longest run of today's stage in the window (「均 9.7 天 · 最长 21 天」). 窗口里这个阶段的平均与最长段长。 */
  average?: (averageDays: string, maxDays: number, segments: number) => string;
  /** With stats: mark when this run is already longer than the average (「已超均值」). 本段超过平均时的提示。 */
  overAverage?: string;
  /** With stats: what the stage turned into after earlier runs (「之后转去」). 这个阶段往常之后转去哪里，前面的字。 */
  next?: string;
};
type SentimentCycleProps = ChartStatusProps & {
  /** Days oldest first; the last one is today. Scores are on a 0–100 scale. 从旧到新，最后一天是今天；情绪分按 0 到 100 传。 */
  days: readonly SentimentDay[];
  /** Stages in legend order. 阶段，按图例次序。 */
  stages: readonly SentimentStage[];
  /** Side metrics, one value per day. 旁边的小线图，每天一个值。 */
  metrics?: readonly SentimentMetric[];
  /** Texts. */
  labels: SentimentCycleLabels;
  /** How a score is written; defaults to a whole number. 情绪分的写法，默认取整。 */
  formatScore?: (score: number) => string;
  /** Highlight a stage on the band (others dim). 高亮某个阶段。 */
  activeStage?: string | null;
  /** Legend items become toggles: pick a stage, null to clear. 给了图例每项可点，再点同一项传 null。 */
  onStageSelect?: (stage: SentimentStage | null) => void;
  /** Threshold lines or bands on the trend (e.g. an ice-point band under 20, an overheat band over 80); lib/severity colors. 走势线上的阈值。 */
  thresholds?: readonly ChartThresholdSpec[];
  /**
   * Link group (lib/link-group): trend, band and side metrics join it and follow other charts of the group. Needs times.
   * Without it they still share one crosshair among themselves. 联动组（要配 times）；不给时件内照样共用一个十字线。
   */
  linkGroup?: string | null;
  /** One time (ms) per day, ascending; needed for linkGroup. 每天的毫秒时刻。 */
  times?: readonly number[];
  /**
   * Fill the parent's height: the trend takes the space left after the readout and the side metrics (never below 64px), the side metrics grow to 48px.
   * The parent must give a height (a dashboard tile). 撑满父容器的高：走势区吃掉读数与小线图以外的高（不低于 64px），小线图高 48px；父容器要定高（看板格子）。
   */
  fill?: boolean;
  /**
   * Stage statistics (#433, TSP E07): a line under the stage with the run length, the average and longest run and an over-average mark,
   * where the stage went next before, and each stage's share of days in the legend. Needs labels.streak / average to write the line.
   * 阶段规律：阶段下面一行写本段第几天、平均与最长段长、超均值提示、往常之后转去哪；图例每项写占的天数比例。
   */
  stats?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function SentimentCycle({ days, stages, metrics, labels, formatScore, activeStage, onStageSelect, thresholds, linkGroup, times, loading, loadingText, emptyText, emptyDescription, error, fill, stats, className }: SentimentCycleProps): import("react").JSX.Element;
/**
 * Data types and the flattening of ReasonGroupList.
 * 涨停原因分组（#11）的数据形状与纯函数：分组摊成表格行（组头一行、展开时跟着组内个股），按原因筛选，组头的家数与最高板。
 * 分组的次序、组内个股的次序都照调用方给的，不重排；哪只票归哪个原因也由调用方定。
 */
/** One limit-up stock under a reason. 一只涨停股。 */
type ReasonStock = {
  code: string;
  name: string;
  /** Consecutive limit-up count (1 is the first board). 连板数，首板是 1。 */
  board: number;
  /** Change, already a percentage (10 means +10%). 涨跌幅，百分数。 */
  change: number;
  /** First seal time, formatted by the caller (「09:31」). 首次封板时刻。 */
  firstSeal?: string;
  /** Seal order amount. 封单额。 */
  sealAmount?: number;
  /** Turnover amount. 成交额。 */
  turnover?: number;
  /** Extra reason tags shown in the last column. 别的原因标签。 */
  tags?: readonly string[];
  /** Logo image URL; letters without it. 徽标图片地址。 */
  logo?: string;
};
/** One reason with its stocks. 一个原因与它下面的票。 */
type ReasonGroup = {
  id: string;
  reason: string;
  items: readonly ReasonStock[];
};
/** Texts of ReasonGroupList (the package ships no text). */
type ReasonGroupListLabels = {
  /** Accessible name of the table. 表的读屏名。 */
  list: string;
  /** Accessible name of the reason chips. 原因芯片组的读屏名。 */
  filter: string;
  /** Clear button of the chips; no button without it. 芯片清除钮的读屏名。 */
  clear?: string;
  /** Stock count in a group head (「6 家」). 组头的家数。 */
  count: (n: number) => string;
  /** Highest board in a group head (「最高 4 板」). 组头的最高板。 */
  highest: (board: number) => string;
  /** Board cell (「3 板」, 「首板」). 连板列的写法。 */
  board: (board: number) => string;
  /** Column headers. 列头。 */
  columns: {
    name: string;
    board: string;
    change: string;
    firstSeal: string;
    sealAmount: string;
    turnover: string;
    tags: string;
  };
  /** Text when no group is left. 没有分组时的字。 */
  empty: string;
};
type ReasonGroupListProps = {
  /** Groups in the caller's order. 分组，按调用方的次序。 */
  groups: readonly ReasonGroup[];
  /** Texts. */
  labels: ReasonGroupListLabels;
  /** How an amount (seal, turnover) is written; defaults to the short volume form (520.00 M). 金额的写法。 */
  formatAmount?: (value: number) => string;
  /** Reason ids kept by the chips (controlled); empty keeps all. 芯片选中的原因（受控），空是全部。 */
  filter?: readonly string[];
  /** Called when the chips change. */
  onFilterChange?: (filter: string[]) => void;
  /** Group ids that start collapsed. 一开始收起的组。 */
  defaultCollapsed?: readonly string[];
  /** Open a stock row (click or Enter). 点个股行。 */
  onSelect?: (stock: ReasonStock, group: ReasonGroup) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ReasonGroupList({ groups, labels, formatAmount, filter: controlled, onFilterChange, defaultCollapsed, onSelect, className }: ReasonGroupListProps): import("react").JSX.Element;
/**
 * Data types and ranking helpers of BoardStrengthRank.
 * 板块强度排名（#11）的数据形状与纯函数：按调用方给的强度从高到低排名次，跟调用方给的上一期名次比出升降。强度怎么算不在这里。
 */
/** One board (sector or theme) with the caller's strength. 一个板块：调用方算好的强度与强度走势。 */
type BoardStrength = {
  id: string;
  name: string;
  /** Strength now, in the caller's own measure. 当前强度（口径由调用方定）。 */
  strength: number;
  /** Strength history, oldest first, for the inline line or heat strip; with trend="heat" a NaN is a missing period. 强度走势，从旧到新；热力条里 NaN 是缺的一期（空心格）。 */
  series?: readonly number[];
  /** Rank in the previous period (1 is strongest); omit for a newcomer. 上一期名次，新上榜不给。 */
  prevRank?: number;
  /** Limit-up count in the board today. 板块内涨停只数。 */
  limitUps?: number;
  /** Board change, already a percentage. 板块涨跌幅，百分数。 */
  change?: number;
};
/** A ranked board: rank 1 is strongest; move is prevRank − rank (positive climbed), null for a newcomer. */
type RankedBoard = BoardStrength & {
  rank: number;
  move: number | null;
};
/** Texts of BoardStrengthRank (the package ships no text). */
type BoardStrengthRankLabels = {
  /** Accessible name of the table. 表的读屏名。 */
  list: string;
  /** Column headers. 列头。 */
  columns: {
    rank: string;
    name: string;
    strength: string;
    trend: string;
    limitUps: string;
    change: string;
  };
  /** Rank move text: climbed n (「▲2」), fell n, or new. 名次变化的字。 */
  move: {
    up: (n: number) => string;
    down: (n: number) => string;
    same: string;
    new: string;
  };
  /** Accessible sentence of a strength line (「机器人 强度走势」). 强度线的读屏名。 */
  trend: (board: RankedBoard) => string;
  /** Text when there are no boards. 没有板块时的字。 */
  empty: string;
  /** Tooltip of one heat cell (trend="heat"): value and how many periods back (0 is today). 热力条一格的悬停提示。 */
  heatCell?: (value: number | null, back: number) => string;
};
type BoardStrengthRankProps = {
  /** Boards in any order; ranked by strength here. 板块，次序随意，件按强度排。 */
  boards: readonly BoardStrength[];
  /** Texts. */
  labels: BoardStrengthRankLabels;
  /** How a strength value is written; defaults to one decimal. 强度的写法，默认一位小数。 */
  formatStrength?: (value: number) => string;
  /** Show only the top n; all when omitted. 只显示前几名。 */
  limit?: number;
  /** Open a board (click or Enter). 点一行。 */
  onSelect?: (board: RankedBoard) => void;
  /** The board currently open (accent stripe on its left). 正开着的板块 id。 */
  selected?: string | null;
  /**
   * How the strength history is drawn: a line (default) or a heat strip, one cell per period (counts such as limit-ups per day).
   * 走势列画法：迷你线（默认）或行内热力条（一期一格，适合每天涨停数这类计数）。
   */
  trend?: 'line' | 'heat';
  /** Top of the heat scale shared by all rows (so rows compare); the largest value across rows when omitted. 热力条共用的刻度上限（行与行可比）；不给取所有行的最大。 */
  heatMax?: number;
  /**
   * Expandable detail of a row (today's members, say); return null for a row without one. Clicking a row or → expands it, clicking again or ← collapses.
   * 每行可展开的明细（当日成员这类）；返回 null 是这行没有。点行或 → 展开，再点或 ← 收起。
   */
  renderDetail?: (board: RankedBoard) => ReactNode;
  /** Extra class name on the root. */
  className?: string;
};
export declare function BoardStrengthRank({ boards, labels, formatStrength, limit, onSelect, selected, trend, heatMax, renderDetail, className }: BoardStrengthRankProps): import("react").JSX.Element;
/** One trading seat on the list. 一个席位。 */
type DragonSeat = {
  name: string;
  /** Amount bought or sold by this seat (the side it is listed under). 这个席位在所在一边的金额。 */
  amount: number;
  /** Institutional seat (机构专用), tagged in the list. 机构席位。 */
  institution?: boolean;
};
/** One stock on the dragon-tiger list. 龙虎榜上的一只票。 */
type DragonTigerItem = {
  code: string;
  name: string;
  /** Net buy = buy − sell, given by the caller. 净买额，调用方给。 */
  net: number;
  buy?: number;
  sell?: number;
  /** Change, already a percentage. 涨跌幅，百分数。 */
  change?: number;
  /** Why it is listed (「日涨幅偏离 7%」). 上榜原因。 */
  reason?: string;
  /** Top buy and sell seats in the caller's order (usually top five each). 买卖前几席位。 */
  seats?: {
    buy: readonly DragonSeat[];
    sell: readonly DragonSeat[];
  };
  logo?: string;
};
/** Texts of NetBuyBar (the package ships no text). */
type NetBuyBarLabels = {
  /** Accessible name of the list. 列表的读屏名。 */
  list: string;
  /** Column headers. 列头。 */
  columns: {
    name: string;
    change: string;
    net: string;
    buy: string;
    sell: string;
  };
  /** Seat column titles (「买入前五」「卖出前五」). 席位两列的标题。 */
  seats: {
    buy: string;
    sell: string;
  };
  /** Tag on an institutional seat (「机构」). 机构席位的标签。 */
  institution: string;
  /** Scale note under the head, gets the symmetric max (「刻度 ±5 亿」). 刻度说明。 */
  scale?: (max: number) => string;
  /** Text when the list is empty. 没有上榜时的字。 */
  empty: string;
};
type NetBuyBarProps = {
  /** Stocks in the caller's order (usually by net buy). 上榜个股，按调用方的次序。 */
  items: readonly DragonTigerItem[];
  /** Texts. */
  labels: NetBuyBarLabels;
  /** How an amount is written (sign included for net); defaults to the short volume form. 金额写法。 */
  formatAmount?: (value: number) => string;
  /** Code of the opened row (controlled); null for none. 展开的那只（受控）。 */
  expanded?: string | null;
  /** Uncontrolled: the row open at first. 不受控时一开始展开的那只。 */
  defaultExpanded?: string | null;
  /** Called when a row is opened or closed. */
  onExpandedChange?: (code: string | null) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function NetBuyBar({ items, labels, formatAmount, expanded: controlled, defaultExpanded, onExpandedChange, className }: NetBuyBarProps): import("react").JSX.Element;
type PositionSide = 'long' | 'short';
type Position = {
  /** Stable id of the row (an exchange position id or symbol + side). */
  id: string;
  /** Instrument code shown in the first column. */
  symbol: string;
  side: PositionSide;
  /** Absolute position size. */
  quantity: number;
  /** Average entry price. */
  entryPrice: number;
  markPrice: number;
  /** Liquidation price; null when the position cannot be liquidated (cash account, fully hedged). */
  liquidationPrice: number | null;
  /** Unrealized PnL in the settlement currency. */
  unrealizedPnl: number;
  /** Margin held for this position; null for unmargined positions. */
  margin: number | null;
  /** Leverage multiple; null when not applicable. */
  leverage: number | null;
  /** Decimal places of this instrument's prices. */
  pricePrecision?: number;
};
/** Liquidation risk: none (no liquidation price), safe, warn or danger (breached counts as danger). */
type LiquidationRisk = 'none' | 'safe' | 'warn' | 'danger';
/**
 * 标记价到强平价的距离，占标记价的百分比；多头强平价在下，空头在上；已越过强平价给 0 或负数。
 * 没有强平价（null、非正数）或标记价非正数是 null。
 */
export declare function liquidationDistance(side: PositionSide, markPrice: number, liquidationPrice: number | null): number | null;
/**
 * 强平距离的风险档：≤ danger 是危险，≤ warn 是警告，其余安全；没有距离是 none。danger 缺省取 warn 的一半。
 */
export declare function liquidationRisk(distance: number | null, warn: number, danger?: number): LiquidationRisk;
/** 距离在进度条上的填充（0 到 1）：达到刻度上限是满条，0 及以下是空条；没有距离是 0。 */
export declare function liquidationFill(distance: number | null, scaleMax: number): number;
/**
 * 未实现盈亏占保证金的百分比；没有保证金时退到成本（数量 × 开仓均价）；都没有是 null。
 */
export declare function unrealizedPercent(position: Pick<Position, 'unrealizedPnl' | 'margin' | 'quantity' | 'entryPrice'>): number | null;
type PositionTotals = {
  count: number;
  unrealizedPnl: number;
  margin: number;
  /** Total unrealized PnL over total margin, in percent; null when there is no margin. */
  percent: number | null;
  /** How many positions are at the warn or danger level. */
  atRisk: number;
};
/** 表尾合计：行数、盈亏、保证金，以及临近强平（警告或危险）的行数。 */
export declare function positionTotals(positions: readonly Position[], warn: number, danger?: number): PositionTotals;
/** Texts of PositionsTable (the package ships no text). */
type PositionsTableLabels = {
  /** Accessible name of the table. 表的读屏名。 */
  list: string;
  /** Column headers. 列头。 */
  columns: {
    symbol: string;
    side: string;
    quantity: string;
    entry: string;
    mark: string;
    liquidation: string;
    distance: string;
    pnl: string;
    margin: string;
    actions: string;
  };
  /** Side words. 多 / 空。 */
  side: {
    long: string;
    short: string;
  };
  /** Text of the close button. 平仓按钮的字。 */
  close: string;
  /** Text of the take-profit / stop-loss button. 止盈止损按钮的字。 */
  tpsl: string;
  /** Accessible name of the close button of one row (「平仓 BTCUSDT 多」). 一行平仓按钮的读屏名。 */
  closeFor: (position: Position) => string;
  /** Accessible name of the TP/SL button of one row. 一行止盈止损按钮的读屏名。 */
  tpslFor: (position: Position) => string;
  /** Names of the warning icon in the distance cell. 强平距离警示图标的名字。 */
  risk: {
    warn: string;
    danger: string;
  };
  /** Footer texts. 表尾。 */
  totals: {
    label: string;
    count: (count: number) => string;
    pnl: string;
    margin: string;
    atRisk: (count: number) => string;
  };
  /** Text when there are no positions. 没有持仓时的字。 */
  empty: string;
};
type PositionsTableProps = {
  /** Open positions. */
  positions: readonly Position[];
  /** Texts. */
  labels: PositionsTableLabels;
  /** Distance in percent at or below which a row shows the warning color and icon; defaults to 10. */
  liquidationWarnPct?: number;
  /** Distance in percent at or below which the warning turns to danger; defaults to half of the warn distance. */
  liquidationDangerPct?: number;
  /** Distance in percent that fills the whole bar; defaults to three times the warn distance. */
  liquidationScalePct?: number;
  /** Called when the close button of a row is pressed; the caller decides full or partial and confirms with the user. */
  onClose?: (position: Position) => void;
  /** Called when the take-profit / stop-loss button of a row is pressed. */
  onSetTpsl?: (position: Position) => void;
  /** How a price is written; defaults to the position's pricePrecision. */
  formatPrice?: (value: number, position: Position) => string;
  /** How a quantity is written; defaults to up to 8 decimals without trailing zeros. */
  formatQuantity?: (value: number, position: Position) => string;
  /** How a money amount (PnL, margin) is written; defaults to two decimals with grouping. */
  formatAmount?: (value: number) => string;
  /** Hide the footer totals. */
  hideTotals?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PositionsTable({ positions, labels, liquidationWarnPct, liquidationDangerPct, liquidationScalePct, onClose, onSetTpsl, formatPrice: price, formatQuantity: quantity, formatAmount: amount, hideTotals, className }: PositionsTableProps): import("react").JSX.Element;
type OrderSide = 'buy' | 'sell';
/** Limit order, market order, or a conditional (stop / trigger) order. */
type OrderType = 'limit' | 'market' | 'conditional';
/** Open (resting), partial (partly filled), pending (conditional, not triggered yet), canceling (cancel sent, not confirmed). */
type OrderStatus = 'open' | 'partial' | 'pending' | 'canceling';
type Order = {
  /** Stable id of the row (the exchange order id). */
  id: string;
  symbol: string;
  side: OrderSide;
  /** Order type: limit, market or conditional. */
  type: OrderType;
  /** Order price; null for a market order (or a conditional order that becomes a market order). */
  price: number | null;
  /** Trigger price of a conditional order. */
  triggerPrice?: number | null;
  /** Ordered quantity. */
  quantity: number;
  /** Filled quantity so far. */
  filled: number;
  /** Lifecycle status, already normalised by the caller. */
  status: OrderStatus;
  /** Created time in milliseconds. */
  time: number;
  /** Decimal places of this instrument's prices. */
  pricePrecision?: number;
};
/** Filled share, 0 to 1; a non-positive quantity gives 0. */
export declare function fillRatio(order: Pick<Order, 'quantity' | 'filled'>): number;
/** Can be cancelled: anything not already being cancelled. */
export declare const canCancel: (order: Pick<Order, 'status'>) => boolean;
/** Can change its price: not a market order, has a price to change, and no cancel in flight. */
export declare const canAmend: (order: Pick<Order, 'type' | 'price' | 'status'>) => boolean;
/** Orders that "cancel all" would cancel. */
export declare const cancellable: (orders: readonly Order[]) => Order[];
/**
 * Parses what the user typed in the price box: a positive finite number; a comma as decimal or thousands separator and a full-width minus are tolerated.
 * 改价框里的字 → 价格：正的有限数；逗号当千分位去掉。空、非数、零、负数是 null。
 */
export declare function parseAmendPrice(text: string): number | null;
type AmendDecision = {
  kind: 'submit';
  price: number;
} |
/** Same price as before: close the editor without a callback. */
{
  kind: 'unchanged';
} | {
  kind: 'invalid';
};
/** What Enter does on the amend box: send the new price, just close (price unchanged), or stay with an error. */
export declare function amendDecision(order: Pick<Order, 'price'>, text: string): AmendDecision;
/** Texts of OrdersTable (the package ships no text). */
type OrdersTableLabels = {
  /** Accessible name of the table. 表的读屏名。 */
  list: string;
  /** Column headers. 列头。 */
  columns: {
    symbol: string;
    side: string;
    type: string;
    price: string;
    quantity: string;
    filled: string;
    status: string;
    time: string;
    actions: string;
  };
  side: {
    buy: string;
    sell: string;
  };
  type: {
    limit: string;
    market: string;
    conditional: string;
  };
  status: Record<OrderStatus, string>;
  /** Text of the cancel button. 撤单按钮的字。 */
  cancel: string;
  /** Accessible name of the cancel button of one row. 一行撤单按钮的读屏名。 */
  cancelFor: (order: Order) => string;
  /** Accessible name of the pencil button that starts an amend (「改价 BTCUSDT」). 铅笔按钮的读屏名。 */
  amendFor: (order: Order) => string;
  /** Accessible name of the price box while amending. 改价输入框的读屏名。 */
  amendInput: (order: Order) => string;
  /** Text under the price box when the typed price is invalid. 输入非法时的提示。 */
  amendInvalid: string;
  /** Text of the cancel-all button. 「全部撤单」。 */
  cancelAll: string;
  /** The line above the table (「3 张委托」). 表上方的统计。 */
  summary: (count: number) => string;
  /** Text when there are no orders. 没有委托时的字。 */
  empty: string;
};
type OrdersTableProps = {
  /** Working orders. */
  orders: readonly Order[];
  /** Texts. */
  labels: OrdersTableLabels;
  /** Called when the cancel button of a row is pressed. */
  onCancel?: (order: Order) => void;
  /** Called with every order that can still be cancelled when "cancel all" is pressed; the caller confirms with the user. */
  onCancelAll?: (orders: Order[]) => void;
  /** Called when Enter is pressed on a changed, valid price; the caller sends the amend and updates the order. */
  onAmend?: (order: Order, price: number) => void;
  /** How a price is written; defaults to the order's pricePrecision. */
  formatPrice?: (value: number, order: Order) => string;
  /** How a quantity is written; defaults to up to 8 decimals without trailing zeros. */
  formatQuantity?: (value: number, order: Order) => string;
  /** How the created time is written; defaults to HH:MM:SS in UTC. */
  formatTime?: (time: number) => string;
  /** Hide the bar above the table (summary and cancel all). */
  hideBar?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function OrdersTable({ orders, labels, onCancel, onCancelAll, onAmend, formatPrice: price, formatQuantity: quantity, formatTime: time, hideBar, className }: OrdersTableProps): import("react").JSX.Element;
type PositionsOrdersTab = 'positions' | 'orders';
/** Texts of the shell. */
type PositionsOrdersTabsLabels = {
  /** Accessible name of the tab list. 页签组的读屏名。 */
  tabs: string;
  /** Tab names with the count (「持仓 3」). 页签上的字，带数量。 */
  positions: (count: number) => string;
  orders: (count: number) => string;
};
type PositionsOrdersTabsProps = {
  /** Props of the positions tab, passed on to PositionsTable. */
  positions: PositionsTableProps;
  /** Props of the orders tab, passed on to OrdersTable. */
  orders: OrdersTableProps;
  /** Texts of the shell. */
  labels: PositionsOrdersTabsLabels;
  /** Controlled tab; omit for uncontrolled. */
  tab?: PositionsOrdersTab;
  /** Tab shown first when uncontrolled. */
  defaultTab?: PositionsOrdersTab;
  /** Called when the tab changes. */
  onTabChange?: (tab: PositionsOrdersTab) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PositionsOrdersTabs({ positions, orders, labels, tab, defaultTab, onTabChange, className }: PositionsOrdersTabsProps): import("react").JSX.Element;
type MarginLevel = 'safe' | 'warn' | 'danger';
/**
 * Thresholds of the margin ratio, in percent.
 * `higher` (default): a higher ratio is riskier (used margin over equity); warn and danger are the ratios at and above which the level starts, danger above warn.
 * `lower`: a lower ratio is riskier (equity over maintenance margin); warn and danger are the ratios at and below which the level starts, danger below warn.
 */
type MarginThresholds = {
  /** Ratio, in percent, at which the warn level starts. */
  warn: number;
  /** Ratio, in percent, at which the danger level starts. */
  danger: number;
  /** Which way is riskier: `higher` (default) or `lower`. */
  direction?: 'higher' | 'lower';
};
/** Margin ratio in percent: used margin over equity; null when equity is not positive. */
export declare function marginRatioOf(usedMargin: number, equity: number): number | null;
/** Level of a ratio against the thresholds; a ratio at a threshold counts as the riskier level. */
export declare function marginLevel(ratio: number | null, thresholds: MarginThresholds): MarginLevel | null;
type RiskBand = {
  level: MarginLevel;
  from: number;
  to: number;
};
/** The three bands of the bar, from the low end to the high end of 0..scaleMax; `from` and `to` are values, clamped to the scale. */
export declare function riskBands(thresholds: MarginThresholds, scaleMax: number): RiskBand[];
/** Marker position on the bar, 0 to 1; beyond the scale it sits at the edge. */
export declare function riskPosition(ratio: number | null, scaleMax: number): number | null;
/** Texts of AccountEquity (the package ships no text). */
type AccountEquityLabels = {
  /** Accessible name of the whole overview. 概览的读屏名。 */
  region: string;
  equity: string;
  available: string;
  usedMargin: string;
  unrealizedPnl: string;
  marginRatio: string;
  /** Level words next to the margin ratio. 档位词。 */
  level: Record<MarginLevel, string>;
  /** Text under the bar at a threshold (「警告 ≥ 50%」). 风险条下阈值处的字。 */
  threshold: (level: 'warn' | 'danger', value: number, direction: 'higher' | 'lower') => string;
  /** Accessible name of the equity curve. 权益曲线的读屏名。 */
  curve: string;
};
type AccountEquityProps = {
  /** Total equity. */
  equity: number;
  /** Balance that can open new positions. */
  available: number;
  /** Margin held by open positions and orders. */
  usedMargin: number;
  /** Unrealized PnL of all positions. */
  unrealizedPnl: number;
  /** Margin ratio in percent; defaults to usedMargin over equity. Give it when the exchange quotes its own ratio. */
  marginRatio?: number | null;
  /** Risk thresholds of the margin ratio, in percent: { warn, danger, direction }. */
  thresholds: MarginThresholds;
  /** Top of the risk bar in percent; defaults to 1.5 times the outer threshold. */
  scaleMax?: number;
  /** Equity samples from old to new for the mini curve; omit for no curve. */
  curve?: readonly number[];
  /** Settlement currency shown under the readings (USDT). */
  currency?: string;
  /** How a money amount is written; defaults to two decimals with grouping. */
  formatAmount?: (value: number) => string;
  /** How the margin ratio is written; defaults to two decimals and a percent sign. */
  formatRatio?: (value: number) => string;
  /** Texts. */
  labels: AccountEquityLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AccountEquity({ equity, available, usedMargin, unrealizedPnl, marginRatio, thresholds, scaleMax, curve, currency, formatAmount, formatRatio, labels, className }: AccountEquityProps): import("react").JSX.Element;
type Countdown = {
  /** Milliseconds left, never negative. */
  remaining: number;
  /** Whole hours left, not wrapped at 24. */
  hours: number;
  /** Minutes left within the hour. */
  minutes: number;
  /** Seconds left within the minute. */
  seconds: number;
  /** The settlement time has been reached. */
  due: boolean;
};
/** Time left from `now` to `target` (both milliseconds); passing the target gives zero and `due`. */
export declare function countdownTo(target: number, now: number): Countdown;
/** HH:MM:SS; hours are not wrapped at 24, so a 100-hour wait reads 100:00:00. */
export declare function formatCountdown(countdown: Countdown): string;
/** Direction of a rate: positive is up (longs pay shorts), negative is down; zero is flat. */
export declare const rateTone: (rate: number) => Tone;
type FundingBar = {
  time: number;
  rate: number;
  /** Signed height, -1 to 1, of the largest absolute rate in the history. */
  ratio: number;
  tone: Tone;
};
/** History bars: each rate scaled by the largest absolute rate, so the biggest bar fills the half-height; non-finite values are dropped. */
export declare function fundingBars(history: readonly {
  time: number;
  rate: number;
}[]): FundingBar[];
/** A rate in percent with a sign and fixed decimals: `+0.0100%`. */
export declare function formatRate(rate: number, digits?: number): string;
/** One past settlement. */
type FundingPoint = {
  /** Settlement time in milliseconds. */
  time: number;
  /** Rate in percent. */
  rate: number;
};
/** Texts of FundingRate (the package ships no text). */
type FundingRateLabels = {
  /** Accessible name of the whole card. 卡的读屏名。 */
  region: string;
  current: string;
  predicted: string;
  nextSettlement: string;
  history: string;
  /** Who pays whom at the current rate (「多头付空头」), so direction does not rely on color. 谁付谁，方向不只靠颜色。 */
  payer: {
    up: string;
    down: string;
    flat: string;
  };
  /** Text of the countdown when the settlement time has passed. 到点后倒计时处的字。 */
  due: string;
  /** Title of one history bar (「11-22 00:00 +0.0100%」). 一根历史柱的悬停提示。 */
  bar: (point: FundingPoint, rate: string) => string;
  /** Row name of the rate in the history tooltip; defaults to `current`. 历史提示框里费率那一行的名字。 */
  rate?: string;
};
/** A past settlement whose rate may be missing (null): its slot stays empty. 费率可缺的历史点。 */
type FundingHistoryPoint = {
  time: number;
  rate: number | null;
};
type FundingRateProps = ChartStatusProps & {
  /** Current rate in percent (0.01 means 0.01%). */
  rate: number;
  /** Predicted rate of the next settlement, in percent; omit when unknown. */
  predictedRate?: number | null;
  /** Next settlement time in milliseconds. */
  nextSettlement: number;
  /** Clock in milliseconds; omit to follow the system clock once a second. */
  now?: number;
  /** Past rates from old to new; a null (or NaN) rate keeps its slot empty. 历史费率，从旧到新；费率为 null 的格留空。 */
  history?: readonly (FundingPoint | FundingHistoryPoint)[];
  /** Height of the history plot in px; 56 by default. 历史小图的高。 */
  historyHeight?: number;
  /** How a settlement time is written in the history tooltip; without it the tooltip title is `labels.bar`. 历史提示框标题里的时间写法。 */
  formatTime?: (time: number) => string;
  /**
   * Threshold lines or bands on the history (e.g. the exchange's rate cap, ±0.05% extremes); colors follow lib/severity.
   * Out-of-range thresholds leave a marker at the top or bottom edge and do not stretch the axis. The zero line is always drawn.
   * 历史小图上的阈值（交易所上限、极值线）；零线常在。
   */
  thresholds?: readonly ChartThresholdSpec[];
  /** Link group (lib/link-group): the history shares the crosshair time with other charts of the group. 联动组。 */
  linkGroup?: string | null;
  /** Event track under the history (exchange notices, cap changes); the domain follows the history. 历史小图下的标注轨道。 */
  annotations?: Omit<AnnotationTrackProps, 'domain'>;
  /** How a rate is written; defaults to a sign and four decimals (`+0.0100%`). */
  formatRate?: (rate: number) => string;
  /** Texts. */
  labels: FundingRateLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function FundingRate({ rate, predictedRate, nextSettlement, now, history, formatRate, labels, historyHeight, formatTime, thresholds, linkGroup, annotations, loading, loadingText, emptyText, emptyDescription, error, className }: FundingRateProps): import("react").JSX.Element;
/** The six cards, in the order OKX lists them. */
export declare const DERIVATIVES_KINDS: readonly ['openInterestVolume', 'fundingRate', 'takerVolume', 'longShortRatio', 'topTraderRatio', 'basis'];
type DerivativesKind = (typeof DERIVATIVES_KINDS)[number];
/** A value that may be missing; a missing value leaves a gap, it is never drawn as zero. */
type Maybe = number | null | undefined;
/** Open interest (line) and traded volume (bars), per bucket. */
type OpenInterestVolumePoint = {
  /** Bucket time in milliseconds. */
  time: number;
  /** Open interest at the end of the bucket. */
  openInterest: Maybe;
  /** Volume traded in the bucket. */
  volume: Maybe;
};
/** Funding rate of one settlement, in percent (0.01 means 0.01%). */
type FundingRatePoint = {
  /** Settlement time in milliseconds. */
  time: number;
  /** Rate in percent (0.01 means 0.01%). */
  rate: Maybe;
};
/** Taker buy and sell volume of one bucket (both non-negative; the card mirrors sell below zero). */
type TakerVolumePoint = {
  /** Bucket time in milliseconds. */
  time: number;
  /** Taker buy volume. */
  buy: Maybe;
  /** Taker sell volume. */
  sell: Maybe;
};
/** Long and short side of one bucket: accounts or positions, any unit; only their proportion is drawn. */
type LongShortPoint = {
  /** Bucket time in milliseconds. */
  time: number;
  /** Long side (accounts or positions). */
  long: Maybe;
  /** Short side, in the same unit as the long side. */
  short: Maybe;
};
/** Contract price and index price of one bucket; the basis is their difference. */
type BasisPoint = {
  /** Bucket time in milliseconds. */
  time: number;
  /** Contract price. */
  contract: Maybe;
  /** Index price. */
  index: Maybe;
};
/** The series each card takes, from old to new. */
type DerivativesData = {
  openInterestVolume: readonly OpenInterestVolumePoint[];
  fundingRate: readonly FundingRatePoint[];
  takerVolume: readonly TakerVolumePoint[];
  longShortRatio: readonly LongShortPoint[];
  topTraderRatio: readonly LongShortPoint[];
  basis: readonly BasisPoint[];
};
/** Whether a card has anything to draw: at least one point with a finite value in a field of its kind. Empty and all-missing both give the card's empty state. */
export declare function hasData(kind: DerivativesKind, points: readonly object[] | null | undefined): boolean;
/** Periods a card offers by default (ids; the words come from labels.periods). 照 OKX 永续交易页「交易数据」各卡的周期按钮（2026-11-26 在 okx.com/trade-swap/btc-usdt-swap 读）。 */
export declare const DEFAULT_PERIODS: { [K in DerivativesKind]: readonly string[]; };
type AxisSpec = {
  domain: Domain;
  ticks: readonly number[];
};
/**
 * Two value axes that share one set of grid lines: both get the same number of ticks, so the right axis labels sit on the left axis' grid.
 * The shorter tick list is extended upward by whole steps (stays nice). With `lockLeft` the left axis is kept as it is (the 100% axis of a stacked card must not grow past 100):
 * the right one is recomputed with fewer ticks until it fits, then extended. If even the coarsest nice step leaves more ticks than the left axis has
 * (only when the left axis has very few), the right ticks are spread evenly over the data range instead: not round numbers, but still on the left grid lines and never clipping the data.
 * 左右双轴共用一套网格：两边刻度个数相同，右轴的字落在左轴的网格线上；少的那边按整步往上补。lockLeft：左轴不许动（百分比轴不能长过 100），右轴放粗到放得下再补；
 * 粗到头还是比左轴多（左轴刻度很少时才会）就把右轴的刻度在数据范围里均分：不是整数，但仍在左轴的网格线上，也不会切掉数据。
 */
export declare function alignedAxes(left: Domain, right: Domain, count?: number, lockLeft?: boolean): [AxisSpec, AxisSpec];
/** A symmetric axis around zero that covers the largest absolute value: for signed bars (funding rate, mirrored volume, basis). All-zero or empty gives ±1. */
export declare function symmetricAxis(values: readonly Maybe[], count?: number): AxisSpec;
/** Share of the long side, 0 to 1; null when either side is missing or negative, or both are zero. */
export declare function longShare(point: Pick<LongShortPoint, 'long' | 'short'>): number | null;
/** Long / short ratio; null when the short side is missing or not positive. */
export declare function longShortRatioOf(point: Pick<LongShortPoint, 'long' | 'short'>): number | null;
/** Basis of one point: contract price minus index price; null when either price is missing. */
export declare function basisOf(point: Pick<BasisPoint, 'contract' | 'index'>): number | null;
/** Bar of a signed series: value, tone and the side of the zero line it sits on. A missing value has no bar. */
export declare function signedBars(values: readonly Maybe[]): {
  index: number;
  value: number;
  tone: Tone;
}[];
type DerivativesLabels = {
  /** Accessible name of the board. 整个看板的读屏名。 */
  region: string;
  /** Title and the hint behind the info button of each card. 每张卡的标题与「信息」按钮里的说明。 */
  cards: Record<DerivativesKind, {
    title: string;
    info: string;
  }>;
  /** Words of the period buttons, by period id (`1m`, `5m`, `15m`, `1h`, `4h`, `1d`, `7d`, `14d`); an id without a word is shown as is. */
  periods: Record<string, string>;
  /** Accessible name of the period group of one card. */
  periodGroup: (title: string) => string;
  /** Accessible name of the info button of one card. */
  infoButton: (title: string) => string;
  /** Names of the drawn series (legend, tooltip, summary). */
  series: {
    openInterest: string;
    volume: string;
    rate: string;
    buy: string;
    sell: string;
    long: string;
    short: string;
    ratio: string;
    contract: string;
    index: string;
    basis: string;
  };
  /** Joins the readings in one sentence read aloud (latest values, hover readings), e.g. 「，」 in Chinese or `, ` in English. */
  separator: string;
  /** Text of a card with no data. */
  empty: string;
  /** Accessible name of a plot: card title plus the latest values, e.g. 「资金费率，最新 +0.0100%」. */
  plotAria: (title: string, latest: string) => string;
  /** Said when a card has data but no value of the latest bucket can be read. */
  noLatest: string;
  /**
   * Texts of the shared interactive legend (click hides a series, Alt plus click shows only one). Without it the legend is the static list, as before.
   * 共用图例的字；不给就照旧是静态的一行。
   */
  legend?: ChartLegendLabels;
};
/** Number writers of the cards; every one has a default so a card works with no props but its data. */
type DerivativesFormats = {
  /** Volumes and open interest (axis, tooltip); defaults to an English compact number (`1.20 M`). */
  formatAmount: (value: number) => string;
  /** Prices and basis; defaults to thousands separators with at most two decimals. */
  formatPrice: (value: number) => string;
  /** A bucket time in milliseconds; defaults to UTC `MM-DD HH:mm`. */
  formatTime: (time: number) => string;
};
/** Props every card shares, alone or inside the board. */
type DerivativesCardCommon = {
  /** Period ids the buttons offer; defaults to 5m / 1h / 1d (7d / 14d for the funding rate). Words come from labels.periods. */
  periods?: readonly string[];
  /** Selected period (controlled). */
  period?: string;
  /** Initial period when uncontrolled; the first of `periods` by default. */
  defaultPeriod?: string;
  /** Called with the card's kind and the period just picked. */
  onPeriodChange?: (kind: DerivativesKind, period: string) => void;
  /** Texts; required, the package carries no language. */
  labels: DerivativesLabels;
  /** Volumes and open interest; defaults to an English compact number. */
  formatAmount?: DerivativesFormats['formatAmount'];
  /** Prices and basis; defaults to thousands separators and at most two decimals. */
  formatPrice?: DerivativesFormats['formatPrice'];
  /** A bucket time in milliseconds; defaults to UTC `MM-DD HH:mm`. */
  formatTime?: DerivativesFormats['formatTime'];
  /** Height of the plot area in px; 168 by default. */
  chartHeight?: number;
  /**
   * Loading: the grid stays, no data is drawn; the marker shows only after 200ms. 加载：网格照画、不画数据，超过 200ms 才出标记。
   * On the board, a boolean applies to every card, a record to the cards it names.
   */
  loading?: boolean;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Error over the plot: title, description, raw error, retry. Wins over loading and empty. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
  /** Second line of the empty state (the title is labels.empty). 空态的说明。 */
  emptyDescription?: string;
  /**
   * Link group (lib/link-group): cards and charts of one group share the crosshair time; the others draw the line and write the values in their top-left readout.
   * A function gets the selected period, so cards only link while they show the same period (the board does this). null: not linked.
   * 联动组；函数形式按当前周期给组名。
   */
  linkGroup?: string | null | ((period: string | null) => string | null);
  /** Thresholds on the first panel (e.g. extreme funding rates); colors follow lib/severity. 第一块面板上的阈值。 */
  thresholds?: readonly ChartThresholdSpec[];
  /** Event track under the plot; the domain follows the buckets. 图下的标注轨道。 */
  annotations?: Omit<AnnotationTrackProps, 'domain'>;
  /** How missing values (null) of the lines are drawn; bars just leave the slot empty. 线的缺值怎么画。 */
  gaps?: GapMode;
  /** Extra class name on the card. */
  className?: string;
};
type DerivativesCardProps = { [K in DerivativesKind]: DerivativesCardCommon & {
  /** Which card to draw; it decides the shape of `data`. */
  kind: K;
  /** The series of this card, old to new; missing, empty or all-missing shows the empty state. */
  data?: DerivativesData[K] | null;
}; }[DerivativesKind];
export declare function DerivativesCard(props: DerivativesCardProps): import("react").JSX.Element;
type DerivativesBoardProps = Omit<DerivativesCardCommon, 'periods' | 'period' | 'defaultPeriod' | 'loading' | 'error' | 'thresholds' | 'linkGroup'> & {
  /** Loading: true for every card, or by kind. 加载：全部或按卡。 */
  loading?: boolean | Partial<Record<DerivativesKind, boolean>>;
  /** Error of a card, by kind. 按卡的出错。 */
  error?: Partial<Record<DerivativesKind, ChartErrorInfo>>;
  /** Thresholds of a card, by kind (e.g. extreme funding rates). 按卡的阈值。 */
  thresholds?: Partial<Record<DerivativesKind, readonly ChartThresholdSpec[]>>;
  /**
   * Base link group: cards showing the same period link to each other through `${linkGroup}:${period}`. Defaults to a group of its own; null turns linking off.
   * 看板的联动组：同一周期的卡互相联动；默认自带一个组，null 关掉。
   */
  linkGroup?: string | null;
  /** The series of each card; a card with no entry (or an empty one) shows its own empty state. */
  data?: { [K in DerivativesKind]?: DerivativesData[K] | null; };
  /** Which cards to draw and in what order; all six by default. */
  kinds?: readonly DerivativesKind[];
  /** Period ids each card offers, by kind; the defaults of the card where a kind is missing. */
  periods?: Partial<Record<DerivativesKind, readonly string[]>>;
  /** Selected period of each card (controlled), by kind; a kind left out is uncontrolled. */
  period?: Partial<Record<DerivativesKind, string>>;
  /** Initial period of each card when uncontrolled, by kind. */
  defaultPeriod?: Partial<Record<DerivativesKind, string>>;
  /** Narrowest a card gets before the grid drops a column, in px; 360 by default. */
  minCardWidth?: number;
};
export declare function DerivativesBoard({ data, kinds, periods, period, defaultPeriod, minCardWidth, loading, error, thresholds, linkGroup, labels, className, ...common }: DerivativesBoardProps): import("react").JSX.Element;
/**
 * Pure model of OptionsChain: which strike is at the money, which side is in the money, column order of the two wings and default cell text.
 * 期权 T 型报价的纯函数：平值行权价、实值区、两翼的列次序、格子的默认写法。件不定价：买卖价、IV、Delta 都是调用方给的数。
 */
type OptionSide = 'call' | 'put';
type OptionField = 'bid' | 'ask' | 'last' | 'iv' | 'delta' | 'openInterest';
/** Quote of one side of one strike; a missing or null field shows a dash. */
type OptionQuote = Partial<Record<OptionField, number | null>>;
type OptionRow = {
  strike: number;
  call?: OptionQuote;
  put?: OptionQuote;
};
/**
 * The strike nearest to the underlying price; on a tie the lower strike wins. null with no strikes or a non-finite price.
 * 离标的价最近的行权价；一样近取低的；没有行权价或价格不是有限数是 null。
 */
export declare function atmStrike(strikes: readonly number[], underlying: number): number | null;
/** In the money: a call below the underlying price, a put above it; at the money is not in the money. */
export declare function isItm(side: OptionSide, strike: number, underlying: number): boolean;
/**
 * Columns of a wing from the strike outward. The call wing is mirrored, so the first configured field sits next to the strike on both sides:
 * with [bid, ask, last] the call wing reads last, ask, bid | strike | bid, ask, last.
 * 一翼的列次序：认购翼镜像排，所以配置里排第一的字段两翼都紧贴行权价（bid、ask、last 配出来是 last ask bid | 行权价 | bid ask last）。
 */
export declare function wingFields(side: OptionSide, fields: readonly OptionField[]): OptionField[];
/** Rows sorted by strike, low to high; the input is not changed. */
export declare const sortedRows: (rows: readonly OptionRow[]) => OptionRow[];
/** One expiry the caller offers. */
type OptionExpiry = {
  id: string;
  /** Text on the switch button (「11-29」). */
  label: string;
  /** Small text after the label (「7 天」). */
  note?: string;
};
/** Texts of OptionsChain (the package ships no text). */
type OptionsChainLabels = {
  /** Accessible name of the chain. 报价表的读屏名。 */
  region: string;
  /** Accessible name of the expiry switch. 到期日切换的读屏名。 */
  expiry: string;
  /** Name before the underlying price (「标的」). */
  underlying: string;
  call: string;
  put: string;
  strike: string;
  fields: Record<OptionField, string>;
  /** Text of the at-the-money marker on the strike (「平值」). */
  atm: string;
  /** Accessible name of a quote cell (「64000 认购 买价 1,250.00」). */
  cell: (strike: number, side: OptionSide, field: OptionField, text: string) => string;
  /** Text when there are no rows. */
  empty: string;
};
type OptionsChainProps = {
  /** Rows of the selected expiry, any order (sorted by strike here). */
  rows: readonly OptionRow[];
  /** Underlying price: decides the at-the-money row and the in-the-money zone. */
  underlyingPrice: number;
  /** Expiries to switch between. */
  expiries: readonly OptionExpiry[];
  /** The selected expiry id. */
  expiry: string;
  /** Called with the id of the expiry the user picked; the caller swaps `rows`. */
  onExpiryChange?: (id: string) => void;
  /** Columns of each wing, in the order they are listed from the strike outward on the put side; defaults to bid, ask, last, IV, delta, open interest. */
  fields?: readonly OptionField[];
  /** Called when a quote cell is pressed (click, Enter or Space). */
  onQuoteSelect?: (strike: number, side: OptionSide, field: OptionField) => void;
  /** How a cell value is written; defaults to prices with two decimals, IV with one and a percent sign, delta with two. */
  formatValue?: (value: number | null | undefined, field: OptionField) => string;
  /** How the underlying price and strikes are written; defaults to the plain number. */
  formatStrike?: (value: number) => string;
  /** Texts. */
  labels: OptionsChainLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function OptionsChain({ rows, underlyingPrice, expiries, expiry, onExpiryChange, fields, onQuoteSelect, formatValue, formatStrike, labels, className }: OptionsChainProps): import("react").JSX.Element;
type BookSide = 'bid' | 'ask';
type BookLevel = {
  price: number;
  /** 这一档的挂单量；0 或负数当作这一档已经撤光，不进簿。 */
  size: number;
};
type BookRow = {
  price: number;
  size: number;
  /** 从最优价到这一档的累计量。 */
  total: number;
};
type OrderBookMode = 'both' | 'bids' | 'asks';
/** Texts of OrderBook (the package ships no text). */
type OrderBookLabels = {
  /** Accessible name of the whole book. 整个订单簿的读屏名。 */
  list: string;
  /** The mode switch: group name and the three options. 模式切换。 */
  modes: {
    group: string;
    both: string;
    bids: string;
    asks: string;
  };
  /** Accessible name of the merge tick switch. 合并档位切换的读屏名。 */
  tick: string;
  /** Column headers. 列头。 */
  columns: {
    price: string;
    size: string;
    total: string;
  };
  /** Short name of the bid side (「买」), used on the share bar. 买方的短名。 */
  bid: string;
  /** Short name of the ask side (「卖」), used on the share bar. 卖方的短名。 */
  ask: string;
  /** Name of the spread readout (「价差」). 价差读数的名字。 */
  spread: string;
  /** Accessible text of the share bar, gets the two percentage texts. 占比条的读屏文字。 */
  share: (bid: string, ask: string) => string;
  /** Text when there is nothing to show. 没有档位时的字。 */
  empty: string;
};
type OrderBookProps = {
  /** Bid levels in any order; a level with size 0 is treated as gone. 买盘档位，次序不限，量为 0 的档当作已撤光。 */
  bids: readonly BookLevel[];
  /** Ask levels in any order. 卖盘档位，次序不限。 */
  asks: readonly BookLevel[];
  /** Decimal places of a price, from the instrument's tick size; all price math is done on integers at this scale. 价格小数位。 */
  priceDecimals: number;
  /** Decimal places of a size, from the instrument's lot size. 数量小数位。 */
  sizeDecimals: number;
  /** Texts. */
  labels: OrderBookLabels;
  /** Merge ticks to offer (0.1, 0.5, 1, 10); no switch is drawn when empty. 可选的合并档位；不给就不画切换。 */
  tickOptions?: readonly number[];
  /** Selected merge tick (controlled); defaults to the first option, or the smallest price step. 当前合并档位（受控）。 */
  tick?: number;
  /** Uncontrolled: the merge tick at first. 不受控时一开始的合并档位。 */
  defaultTick?: number;
  /** Called when the merge tick is switched. 切换合并档位。 */
  onTickChange?: (tick: number) => void;
  /** Selected mode (controlled): both sides, bids only or asks only. 当前模式（受控）。 */
  mode?: OrderBookMode;
  /** Uncontrolled: the mode at first; defaults to both. 不受控时一开始的模式。 */
  defaultMode?: OrderBookMode;
  /** Called when the mode is switched. 切换模式。 */
  onModeChange?: (mode: OrderBookMode) => void;
  /** Rows per side in both mode (a single-side mode shows twice as many); default 10. 买卖并列时每侧几行，单侧模式翻倍。 */
  depth?: number;
  /** Last traded price, drawn between the ladders; its changed trailing digits flash. 最新成交价。 */
  last?: number;
  /** Direction of the last move, colors the last price. 最新价的涨跌方向，决定它的颜色。 */
  lastTone?: 'up' | 'down';
  /** Called with the merged price and the side of the clicked row (the caller decides what order that means); rows are not clickable without it. 点一行：给合并后的价与这一行在簿的哪侧。 */
  onPriceSelect?: (price: number, side: BookSide) => void;
  /** How a price is written; defaults to fixed priceDecimals places. 价格写法。 */
  formatPrice?: (price: number) => string;
  /** How a size or cumulative size is written; defaults to fixed sizeDecimals places. 数量写法。 */
  formatSize?: (size: number) => string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function OrderBook({ bids, asks, priceDecimals, sizeDecimals, labels, tickOptions, tick: tickProp, defaultTick, onTickChange, mode: modeProp, defaultMode, onModeChange, depth, last, lastTone, onPriceSelect, formatPrice, formatSize, className }: OrderBookProps): import("react").JSX.Element;
/** A price line on the depth chart (liquidation price, resting order). 深度图上的一条价位竖线（强平价、挂单价）。 */
type DepthMarker = {
  /** The price. 价位。 */
  price: number;
  /** What the line is (「强平价」「挂单」); the price is written after it with formatPrice. 线是什么，价格由图写在后面。 */
  label: string;
  /** Color from lib/severity; default warn. 颜色，默认 warn。 */
  severity?: Severity;
  /** Stable key when two lines share a price; defaults to label and price. 稳定的键。 */
  key?: string;
};
/** Texts of DepthChart (the package ships no text). */
type DepthChartLabels = {
  /** Accessible name of the chart. 图的读屏名。 */
  chart: string;
  /** Name of the bid side (「买盘」), used in the hover readout. 买盘的名字。 */
  bid: string;
  /** Name of the ask side (「卖盘」), used in the hover readout. 卖盘的名字。 */
  ask: string;
  /** Name of the mid price marker (「中间价」). 中间价标记的名字。 */
  mid: string;
  /** Hover readout row name for the cumulative size. 悬停读数里累计量一行的名字。 */
  total: string;
  /** Hover readout row name for the distance from the mid price. 悬停读数里距中间价一行的名字。 */
  offset: string;
  /** Text when there are no levels. 没有档位时的字。 */
  empty: string;
};
type DepthChartProps = ChartStatusProps & {
  /** Bid levels in any order; a level with size 0 is treated as gone. 买盘档位，次序不限。 */
  bids: readonly BookLevel[];
  /** Ask levels in any order. 卖盘档位，次序不限。 */
  asks: readonly BookLevel[];
  /** Decimal places of a price. 价格小数位。 */
  priceDecimals: number;
  /** Decimal places of a size. 数量小数位。 */
  sizeDecimals: number;
  /** Texts. */
  labels: DepthChartLabels;
  /** Limit the horizontal domain to this many percent either side of the mid price; all levels when omitted. 把横轴限制在中间价上下各多少个百分点。 */
  rangePct?: number | null;
  /**
   * Plot height in px (default 220), or 'fill' to take the height of the container (give it a definite height); then the chart drops parts by height:
   * below 160px no mid price label, below 50px only the areas. 绘图区高度；'fill' 填满定高的外框并按三档让位。
   */
  height?: number | 'fill';
  /** How a price is written; defaults to fixed priceDecimals places. 价格写法。 */
  formatPrice?: (price: number) => string;
  /** How a size is written; defaults to fixed sizeDecimals places. 数量写法。 */
  formatSize?: (size: number) => string;
  /**
   * Price lines (liquidation price, resting orders): a dashed vertical line each, solid on hover; the label sits above the bottom edge,
   * lines outside the horizontal range leave an arrow mark at that edge. 价位竖线：虚线、悬停变实线；范围外的在边缘留记号。
   */
  markers?: readonly DepthMarker[];
  /** Extra class name on the root. */
  className?: string;
};
export declare function DepthChart({ bids, asks, priceDecimals, sizeDecimals, labels, rangePct, height: heightProp, formatPrice, formatSize, loading, loadingText, emptyText, emptyDescription, error, markers, className }: DepthChartProps): import("react").JSX.Element;
/** 成交的主动方向：buy 是主动买（吃卖盘），sell 是主动卖（吃买盘）。 */
type TradeSide = 'buy' | 'sell';
type Trade = {
  /** 稳定的唯一标识（交易所成交号）；新成交靠它认出来，从顶上进。 */
  id: string | number;
  /** 成交时刻，毫秒时间戳。 */
  time: number;
  price: number;
  size: number;
  side: TradeSide;
};
/** Texts of TradeTape (the package ships no text). */
type TradeTapeLabels = {
  /** Accessible name of the list. 列表的读屏名。 */
  list: string;
  /** Column headers. 列头。 */
  columns: {
    time: string;
    price: string;
    size: string;
  };
  /** Names of the two aggressor sides, read out with each row (「主动买」「主动卖」). 两种主动方向的名字。 */
  sides: Record<TradeSide, string>;
  /** Text of the merged-count badge, gets the number of trades in the row (「×3」). 聚合行的笔数徽标。 */
  count: (n: number) => string;
  /** Text for a large trade, read out with the row. 大单的读屏文字。 */
  large: string;
  /** Text when there are no trades. 没有成交时的字。 */
  empty: string;
};
type TradeTapeProps = {
  /** Trades newest first; ids must be stable so new ones can be told apart. 成交，从新到旧；id 要稳定，新成交靠它认出来。 */
  trades: readonly Trade[];
  /** Decimal places of a price. 价格小数位。 */
  priceDecimals: number;
  /** Decimal places of a size. 数量小数位。 */
  sizeDecimals: number;
  /** Texts. */
  labels: TradeTapeLabels;
  /** Highlight rows whose size is at least this; none when omitted. 大单阈值：量不小于它的行高亮。 */
  largeSize?: number;
  /** Merge consecutive trades at the same price and side into one row. 把紧挨着的同价同方向成交并成一行。 */
  aggregate?: boolean;
  /** Rows to keep, counted after merging; default 50. 最多留几行（聚合后算）。 */
  maxRows?: number;
  /** How a timestamp is written; defaults to UTC HH:MM:SS. 时间写法；默认 UTC 的时分秒。 */
  formatTime?: (time: number) => string;
  /** How a price is written; defaults to fixed priceDecimals places. 价格写法。 */
  formatPrice?: (price: number) => string;
  /** How a size is written; defaults to fixed sizeDecimals places. 数量写法。 */
  formatSize?: (size: number) => string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function TradeTape({ trades, priceDecimals, sizeDecimals, labels, largeSize, aggregate, maxRows, formatTime, formatPrice, formatSize, className }: TradeTapeProps): import("react").JSX.Element;
/** Check state of one hypothesis. */
type CauseStatus = 'open' | 'checking' | 'ruledOut' | 'confirmed';
/** How children cause their parent: or means one is enough, and means they must occur together. */
type CauseGate = 'or' | 'and';
/** Proof behind a verdict. */
type CauseEvidence = {
  /** Kind of proof, such as Log, Diff or Query. */
  kind: string;
  /** The proof itself, shown as code. */
  content: string;
};
/** One hypothesis of the tree. */
type Cause = {
  /** Stable key. */
  id: string;
  /** Hypothesis in one line. */
  title: string;
  /** Check state; defaults to open. */
  status?: CauseStatus;
  /** How the children cause this one; defaults to or. */
  gate?: CauseGate;
  /** Verdict sentence once checked. */
  verdict?: string;
  /** Proof once checked. */
  evidence?: CauseEvidence;
  /** Files or sources involved. */
  files?: readonly string[];
  /** When it was checked, in milliseconds. */
  at?: number;
  /** Narrower hypotheses. */
  children?: readonly Cause[];
};
/** The failure at the top of the tree. */
type CauseFailure = {
  /** Stable key. */
  id: string;
  /** What failed. */
  title: string;
  /** One short detail line, such as how many bars are missing. */
  detail?: string;
  /** How the top hypotheses cause the failure; defaults to or. */
  gate?: CauseGate;
  /** Top hypotheses. */
  children: readonly Cause[];
};
/** One visible row: the failure (depth 0) or a hypothesis. */
type CauseRow = {
  id: string;
  depth: number;
  parentId: string | null;
  /** The failure row has no cause. */
  cause: Cause | null;
  hasChildren: boolean;
};
/** 前序展开成行：故障一行在最前（depth 0），子假设按给的次序。 */
export declare function flattenCauses(failure: CauseFailure): CauseRow[];
/** 根因：已确认，且没有更细的子假设。 */
export declare const isRootCause: (cause: Cause) => boolean;
/** 点亮的路：每个根因与它到故障的所有祖先（含故障）。没有根因时是空集。 */
export declare function litPath(failure: CauseFailure): Set<string>;
/**
 * 键盘移动焦点：返回下一行的 id；这个键不归树管返回 undefined（调用方不 preventDefault）。
 * ↑↓ 上一行 / 下一行（到头不动）；← 父行（故障行不动）；→ 第一个子行（没有子不动）；Home 故障行；End 最后一行。
 */
export declare function moveCause(rows: readonly CauseRow[], currentId: string, key: string): string | undefined;
/** Actions offered on a root cause. */
type RootCauseAction = 'fix' | 'retry';
/** Texts of RootCauseTree (the package ships no text). */
type RootCauseTreeLabels = {
  /** Status words. */
  status: Record<CauseStatus, string>;
  /** Gate words on a parent row (「任一」「同时」). */
  gate: Record<CauseGate, string>;
  /** Tag on a root cause (「根因」). */
  rootCause: string;
  /** Header counts, built by the caller. */
  counts: (counts: Record<CauseStatus, number>) => string;
  /** Accessible name of the evidence panel. */
  evidence: string;
  /** Evidence panel text when nothing is open (「选一行看证据」). */
  pick: string;
  /** Evidence panel text when the open row has no evidence yet. */
  noEvidence: string;
  /** Action button labels. */
  fix: string;
  retry: string;
};
type RootCauseTreeProps = {
  /** The failure and its hypotheses. */
  failure: CauseFailure;
  /** Heading. */
  title: ReactNode;
  /** Accessible name of the tree. */
  label: string;
  /** Controlled open row id; null when no evidence is open. */
  openId?: string | null;
  /** Row opened first when uncontrolled. */
  defaultOpenId?: string | null;
  /** Called when the open row changes. */
  onOpenChange?: (id: string | null) => void;
  /** Called with a root cause and the chosen action; omit to keep the evidence read-only. */
  onAction?: (cause: Cause, action: RootCauseAction) => void;
  /** How a check time in milliseconds is written; omit to hide times. */
  formatTime?: (at: number) => string;
  /** Texts. */
  labels: RootCauseTreeLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RootCauseTree({ failure, title, label, openId: openProp, defaultOpenId, onOpenChange, onAction, formatTime, labels, className }: RootCauseTreeProps): import("react").JSX.Element;
type AxisThreshold = {
  key: string;
  /** 轴上的数值（毫秒、花费、token，跟轴同单位）。 */
  value: number;
  /** 写在列头下面的字（调用方写好单位，如「SLA 800 ms」「预算 ¥2.00」）。 */
  label?: string;
  /** 颜色：lib/severity 的状态色；默认 warn。 */
  tone?: Severity;
};
/** State of one span. */
type SpanStatus = 'running' | 'done' | 'failed';
/** One step of a traced request: a source call, a retry, a parse, a cache read. */
type TraceSpan = {
  /** Stable key. */
  id: string;
  /** Step name. */
  name: string;
  /** Kind of step, such as fetch, retry, parse or cache; picks the bar tint. */
  kind: string;
  /** Running, done or failed; defaults to done. */
  status?: SpanStatus;
  /** Start in milliseconds from the start of the request. */
  start: number;
  /** End in milliseconds from the start of the request; omit while running. */
  end?: number;
  /** Muted text after the name (the URL, the symbol). */
  detail?: string;
  /** One short figure written by the caller, such as rows, bytes or the HTTP status. */
  metric?: string;
  /** Error text of a failed span. */
  error?: string;
  /** Child steps. */
  children?: readonly TraceSpan[];
};
/** One visible row. */
type SpanRow = {
  span: TraceSpan;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
};
/** span 的结束：有 end 用 end；运行中用 now（没给 now 就当刚开始）；不早于开始。 */
export declare function spanEnd(span: TraceSpan, now?: number): number;
/** 整棵树最晚的结束。 */
export declare function traceExtent(root: TraceSpan, now?: number): number;
/** 时间轴的范围与刻度：0 到 max(最晚结束, minRange)，取整齐步长（series-geometry 的 niceTicks）。 */
export declare function traceAxis(extent: number, minRange?: number): {
  range: number;
  ticks: readonly number[];
};
/** 前序展开成可见行：折叠的 span 不展开它的子。 */
export declare function visibleSpans(root: TraceSpan, collapsed: ReadonlySet<string>): SpanRow[];
/** 最慢的一步：跑完的叶子里耗时最长的（并列取先出现的）；没有就是 null。父 span 的耗时含子，不算。 */
export declare function slowestSpan(root: TraceSpan): string | null;
/** 整次请求的状态：根标了失败就是失败（子步失败后重试成功不算失败）；还有运行中的 span 是运行中；否则跑完。 */
export declare function traceStatus(root: TraceSpan): SpanStatus;
/** Result of a key in the waterfall: move focus, or fold / unfold a span. */
type SpanMove = {
  focus: string;
} | {
  toggle: string;
};
/** What moveSpan reads from a row; CostWaterfall's rows pass through it too. */
type SpanMoveRow = Pick<SpanRow, 'parentId' | 'hasChildren' | 'expanded'> & {
  span: {
    id: string;
  };
};
/**
 * 键盘：↑↓ 上下一行；→ 收着的先展开、展开的到第一个子；← 展开的先收起、否则回父；Home / End 头尾。别的键返回 undefined。
 */
export declare function moveSpan(rows: readonly SpanMoveRow[], id: string, key: string): SpanMove | undefined;
/** Texts of TraceWaterfall (the package ships no text). */
type TraceWaterfallLabels = {
  /** Status words, for spans and for the whole request. */
  status: Record<SpanStatus, string>;
  /** Tag on the slowest step (「最慢」). */
  slowest: string;
  /** Name of a span kind (「抓取」「重试」); defaults to the kind itself. */
  kind?: (kind: string) => string;
  /** Column heads. */
  name: string;
  duration: string;
  metric: string;
  /** Field names in the details area. */
  start: string;
  detail: string;
  error: string;
  /** Accessible name of the details area. */
  details: string;
};
type TraceWaterfallProps = ChartStatusProps & {
  /** The request as a span tree; null while nothing has come back yet (pair it with loading, error or emptyText). 还没回来时可传 null。 */
  root: TraceSpan | null;
  /** Heading. */
  title: ReactNode;
  /** Accessible name of the tree. */
  label: string;
  /** Clock in milliseconds from the start of the request; running spans grow to it. */
  now?: number;
  /** Smallest axis range in milliseconds; defaults to the extent of the trace. */
  minRange?: number;
  /** How milliseconds are written (durations and axis ticks). */
  formatMs: (ms: number) => string;
  /** Mark the slowest finished leaf. */
  markSlowest?: boolean;
  /** Controlled folded span ids. */
  collapsed?: readonly string[];
  /** Folded span ids when uncontrolled. */
  defaultCollapsed?: readonly string[];
  /** Called with the folded span ids after a fold or unfold. */
  onCollapsedChange?: (collapsed: readonly string[]) => void;
  /** Controlled span id whose details are open; null when closed. */
  openId?: string | null;
  /** Span id open first when uncontrolled. */
  defaultOpenId?: string | null;
  /** Called when the open span changes. */
  onOpenChange?: (id: string | null) => void;
  /** Texts. */
  labels: TraceWaterfallLabels;
  /**
   * Vertical threshold lines on the time axis (a timeout, an SLA), in milliseconds; they do not stretch the axis, one past it is marked at the end.
   * 时间轴上的竖线（超时、SLA，毫秒）；不撑大轴。
   */
  thresholds?: readonly AxisThreshold[];
  /** Extra class name on the root. */
  className?: string;
};
export declare function TraceWaterfall({ root: rootProp, title, label, now, minRange, formatMs, markSlowest, collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, openId: openProp, defaultOpenId, onOpenChange, labels, thresholds, loading, loadingText, emptyText, emptyDescription, error, className }: TraceWaterfallProps): import("react").JSX.Element;
/** State of one source in the chain. */
type FallbackStatus = 'waiting' | 'trying' | 'failed' | 'answered' | 'skipped';
/** One source in try order. */
type FallbackAttempt = {
  /** Stable key. */
  id: string;
  /** Source name. */
  name: string;
  /** Provider or entry point (「腾讯 · qt 入口」). */
  provider?: string;
  /** Waiting, trying, failed, answered or skipped (not needed). */
  status: FallbackStatus;
  /** Time spent on this source in milliseconds. */
  took?: number;
  /** Why it failed (「限流 · 456」), written by the caller. */
  reason?: string;
  /** Any other short note. */
  note?: string;
};
/** Where a chain stands. */
type FallbackOutcome = {
  /** Source that answered, or null. */
  answeredId: string | null;
  /** Sources that failed. */
  failed: number;
  /** Sources tried so far (failed, trying or answered). */
  tried: number;
  /** One source is still being tried. */
  running: boolean;
  /** Every source failed and none is left to try. */
  exhausted: boolean;
  /** Time spent across tried sources, in milliseconds. */
  elapsed: number;
};
export declare function chainOutcome(attempts: readonly FallbackAttempt[]): FallbackOutcome;
/** 第几级答上的（从 1 数）；没答上是 null。读屏与摘要写「第 2 级」用。 */
export declare function answeredLevel(attempts: readonly FallbackAttempt[]): number | null;
/** Texts of FallbackChain (the package ships no text). */
type FallbackChainLabels = {
  /** Status words. */
  status: Record<FallbackStatus, string>;
  /** Accessible name of the source list. */
  sources: string;
  /** Response node text while waiting, after an answer and after every source failed. */
  pending: string;
  answered: (attempt: FallbackAttempt, level: number) => string;
  exhausted: string;
  /** Summary in the header, built by the caller (levels tried, failures, time). */
  summary: (outcome: FallbackOutcome) => string;
  /** Retry button label. */
  retry: string;
};
type FallbackChainProps = {
  /** Sources in try order. */
  attempts: readonly FallbackAttempt[];
  /** Heading. */
  title: ReactNode;
  /** The request node: what is being fetched, such as a symbol and period. */
  request: ReactNode;
  /** Route or policy name next to the request. */
  route?: ReactNode;
  /** How milliseconds are written. */
  formatMs: (ms: number) => string;
  /** Called by the retry button after every source failed; omit to show no button. */
  onRetry?: () => void;
  /** Texts. */
  labels: FallbackChainLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function FallbackChain({ attempts, title, request, route, formatMs, onRetry, labels, className }: FallbackChainProps): import("react").JSX.Element;
/** One planned job against one rate limit. */
type PlannedRun = {
  /** Stable key. */
  id: string;
  /** Job name. */
  name: string;
  /** Start in minutes from the start of the window. */
  start: number;
  /** How long it runs, in minutes. */
  duration: number;
  /** Load while running, in the limit's unit per minute (requests, weight). */
  rate: number;
};
/** Where a plan stands against its limit. */
type PlanStatus = 'ok' | 'near' | 'over';
/** 负载曲线：第 i 格是 [i·step, (i+1)·step) 这段时间里各任务速率之和（任务盖住这一格的一部分也算满格：限流看的是峰值）。 */
export declare function loadCurve(runs: readonly PlannedRun[], span?: number, step?: number): number[];
/** 峰值与它所在的格（并列取最早的）。 */
export declare function peakOf(curve: readonly number[]): {
  value: number;
  index: number;
};
/** 跟限额比：超过限额是 over；超过 限额 × buffer 是 near；否则 ok。buffer 是 0..1 的比例。 */
export declare function planStatus(peak: number, limit: number, buffer: number): PlanStatus;
/** 开始时间夹进 [earliest, span − duration]；放不下时贴着 earliest。 */
export declare function clampStart(start: number, duration: number, earliest: number, span?: number): number;
/**
 * 键盘挪一个任务：返回新的开始时间；这个键不归它管返回 undefined。
 * ←↓ 早 15 分、→↑ 晚 15 分；Shift 加方向或 PageDown / PageUp 一小时；Home 最早（now 或窗口开始）、End 最晚（还放得下的最后时刻）。
 */
export declare function keyMove(start: number, duration: number, key: string, shift: boolean, earliest: number, span?: number): number | undefined;
/**
 * 错开：把还能挪的任务（开始不早于 earliest 的）一个个重新摆，压低峰值。贪心：负载大的（速率 × 时长）先摆，
 * 每个在 [earliest, span − duration] 里按 15 分一步试，取放下后整条曲线峰值最低的位置，并列取离原位置最近的。已开始的任务不动。
 * 返回新的任务表（次序不变）。贪心不保证全局最优，但每一步都不会让峰值比不动更高（原位置也在候选里）。
 */
export declare function spreadRuns(runs: readonly PlannedRun[], earliest?: number, span?: number, step?: number): PlannedRun[];
/** Texts of RateLimitPlanner (the package ships no text). */
type RateLimitPlannerLabels = {
  /** Status words. */
  status: Record<PlanStatus, string>;
  /** Peak readout (「峰值 1,200 / 分 · 15:05」). */
  peak: (peak: string, at: string) => string;
  /** Legend names of the two lines. */
  limit: string;
  buffer: string;
  /** Accessible name of the job list. */
  runs: string;
  /** Slider text of a job (「回补 · 15:00 → 16:30 · 600 / 分」). */
  run: (run: PlannedRun, start: string, end: string, rate: string) => string;
  /** Tag on a job that has started. */
  locked: string;
  /** Remove button label; the accessible name also gets the job name. */
  remove: string;
  /** Spread button label. */
  spread: string;
  /** Announcement after a move (「回补 挪到 15:30，峰值 900 / 分」). */
  moved: (run: PlannedRun, start: string, peak: string) => string;
  /** Text when there are no jobs. */
  empty: string;
};
type RateLimitPlannerProps = {
  /** Controlled jobs. */
  runs?: readonly PlannedRun[];
  /** Jobs when uncontrolled. */
  defaultRuns?: readonly PlannedRun[];
  /** Called with the new jobs after every drag, key move, spread or removal; controlled jobs without it are read-only. */
  onRunsChange?: (runs: readonly PlannedRun[]) => void;
  /** The source's limit, in its unit per minute. */
  limit: number;
  /** Share of the limit to stay under, 0..1; above it the status is near. */
  buffer: number;
  /** Window length in minutes; defaults to a day. */
  span?: number;
  /** Current time in minutes from the window start; jobs that started before it cannot move. */
  now?: number;
  /** How minutes from the window start are written (「15:05」). */
  formatTime: (minutes: number) => string;
  /** How a load per minute is written, such as 1,200 / min. */
  formatRate: (rate: number) => string;
  /** Heading. */
  title: ReactNode;
  /** Texts. */
  labels: RateLimitPlannerLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RateLimitPlanner({ runs: runsProp, defaultRuns, onRunsChange, limit, buffer, span, now, formatTime, formatRate, title, labels, className }: RateLimitPlannerProps): import("react").JSX.Element;
/** A place in the week: day column and session row, both from 0. */
type Slot = {
  /** Day column, from 0. */
  day: number;
  /** Session row, from 0. */
  session: number;
};
/** One task to schedule. */
type ScheduledTask = {
  /** Stable key. */
  id: string;
  /** Task name. */
  title: string;
  /** Quota the task uses, in the unit of the limit. */
  usage: number;
  /** Who runs it (an agent, a service); muted text on the card. */
  owner?: string;
  /** Text shown when the card's details are open. */
  detail?: string;
  /** Booked place; omit to leave the task in the stack. */
  at?: Slot;
};
/** A piece of a task moved by hand; keeps its usage and place. */
type SchedulePin = {
  /** Stable key of the piece. */
  id: string;
  /** Task it belongs to. */
  taskId: string;
  /** Quota the piece uses. */
  usage: number;
  /** Where it was put. */
  slot: Slot;
};
/** Where a card came from. */
type PieceKind = 'booked' | 'pinned' | 'auto' | 'stack';
/** One card on the board: a whole task or a piece of a split one; slot is null while it waits in the stack. */
type SchedulePiece = {
  /** Stable key of the card. */
  id: string;
  /** Task it belongs to. */
  taskId: string;
  /** Quota the card uses. */
  usage: number;
  /** Where it sits; null while it waits in the stack. */
  slot: Slot | null;
  /** Booked, moved by hand, sorted in by auto mode, or waiting in the stack. */
  kind: PieceKind;
};
type ScheduleInput = {
  /** Tasks in stack order. */
  tasks: readonly ScheduledTask[];
  /** Pieces moved by hand. */
  pins: readonly SchedulePin[];
  /** Booked tasks moved by hand: task id → new place. */
  moved: Readonly<Record<string, Slot>>;
  /** Auto sorts the stack into the week; manual leaves it. */
  mode: 'auto' | 'manual';
  /** Number of day columns. */
  days: number;
  /** Number of session rows. */
  sessions: number;
  /** Quota per session. */
  limit: number;
  /** Smallest piece when a task is split. */
  minPiece: number;
  /** Most cards in one session. */
  maxPerSession: number;
  /** Current session; sessions before it are past. */
  now?: Slot;
};
/** 排一周：订好的与挪过的先占位，栈里的按模式自动填或留在栈里。 */
export declare function buildSchedule(input: ScheduleInput): SchedulePiece[];
/** 一张卡能不能放到 target：不是过去、卡数没满、额度够（它本来就在那格的不重复算）。 */
export declare function canDrop(pieces: readonly SchedulePiece[], piece: SchedulePiece, target: Slot, { limit, maxPerSession, sessions, now }: Pick<ScheduleInput, 'limit' | 'maxPerSession' | 'sessions' | 'now'>): boolean;
/** 拿着卡时的方向键：←→ 前后一天，↑↓ 同一天的上下一个时段；夹在格子里。别的键返回 undefined。 */
export declare function moveSlot(slot: Slot, key: string, days: number, sessions: number): Slot | undefined;
/** Texts of ScheduledRuns (the package ships no text). */
type ScheduledRunsLabels = {
  /** Accessible name of the mode switch, and its two options. */
  mode: string;
  auto: string;
  manual: string;
  /** Heading of the stack, and its text when empty. */
  stack: string;
  stackEmpty: string;
  /** Accessible name of the week. */
  week: string;
  /** Card hint read after its name (「Enter 看详情，Space 拿起」). */
  hint: string;
  /** Word on cards in past sessions. */
  locked: string;
  /** Piece mark on a split task (「1/2」). */
  piece: (index: number, count: number) => string;
  /** Announcements while moving a card by keyboard or pointer. */
  aimed: (task: string, cell: string, room: boolean) => string;
  dropped: (task: string, cell: string) => string;
  noRoom: (task: string, cell: string) => string;
  cancelled: (task: string) => string;
};
/** A move of one card, for the caller to save. */
type ScheduleMove = {
  taskId: string;
  usage: number;
  from: Slot | null;
  to: Slot;
};
type ScheduledRunsProps = {
  /** Tasks in stack order; booked ones carry `at`. */
  tasks: readonly ScheduledTask[];
  /** Day column names, left to right. */
  days: readonly string[];
  /** Session row names, top to bottom (start times). */
  sessions: readonly string[];
  /** Current session; earlier ones are past. */
  now?: Slot;
  /** Quota per session, in the unit of task usage. */
  limit?: number;
  /** Smallest piece when auto mode splits a task. */
  minPiece?: number;
  /** Most cards in one session. */
  maxPerSession?: number;
  /** Controlled mode. */
  mode?: 'auto' | 'manual';
  /** Mode when uncontrolled. */
  defaultMode?: 'auto' | 'manual';
  /** Called when the mode switch changes. */
  onModeChange?: (mode: 'auto' | 'manual') => void;
  /** Called after a card is dropped somewhere new; use it to save. */
  onMove?: (move: ScheduleMove) => void;
  /** Heading. */
  title: string;
  /** Quiet note after the heading, such as the session length. */
  note?: string;
  /** How a usage is written (「35%」). */
  formatUsage: (usage: number) => string;
  /** Texts. */
  labels: ScheduledRunsLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ScheduledRuns({ tasks, days, sessions, now, limit, minPiece, maxPerSession, mode: modeProp, defaultMode, onModeChange, onMove, title, note, formatUsage, labels, className }: ScheduledRunsProps): import("react").JSX.Element;
/** State of one job. */
type QueueJobStatus = 'queued' | 'running' | 'done' | 'failed';
/** One job in the queue. */
type QueueJob = {
  /** Stable key. */
  id: string;
  /** Job name. */
  name: string;
  /** Kind of work, such as backfill, news or factor; picks the tint. */
  kind: string;
  /** Where the job is now. */
  status: QueueJobStatus;
  /** High-priority jobs go to the front of the queue. */
  priority?: 'high' | 'normal';
  /** When it was put in the queue. */
  enqueued: number;
  /** When its current attempt started. */
  started?: number;
  /** When it finished or failed. */
  ended?: number;
  /** Progress of a running job, 0 to 1. */
  progress?: number;
  /** Attempt number, from 1. */
  attempt?: number;
  /** Most attempts allowed. */
  maxAttempts?: number;
  /** A running job held by a rate limit until this time. */
  limitedUntil?: number;
  /** Muted text (the symbol range, the source). */
  detail?: string;
  /** Error text of a failed job. */
  error?: string;
};
/** 排队的次序：高优先在前，同级按入队早晚，再按 id。 */
export declare function queueOrder(jobs: readonly QueueJob[]): QueueJob[];
/** 工位：按开始早晚占槽，槽数是并发数；并发调小后还在跑的照样列出（槽数取两者大的）。空槽是 null。 */
export declare function workerSlots(jobs: readonly QueueJob[], workers: number): (QueueJob | null)[];
/** 积压深度曲线：from 到 to 等分 points 个点（含两端）。 */
export declare function queueDepth(jobs: readonly QueueJob[], from: number, to: number, points?: number): {
  time: number;
  waiting: number;
}[];
/** 曲线的读数：现在、峰值、平均（读屏的文字摘要用）。 */
export declare function depthSummary(depth: readonly {
  waiting: number;
}[]): {
  now: number;
  peak: number;
  average: number;
};
/** Texts of AgentQueue (the package ships no text). */
type AgentQueueLabels = {
  /** Status words; also the four counts and the column heads of queued, done and failed. */
  status: Record<QueueJobStatus, string>;
  /** Column head of the worker slots, and the text of an empty slot. */
  workers: string;
  idle: string;
  /** Name of a job kind; defaults to the kind itself. */
  kind?: (kind: string) => string;
  /** Tag on a high-priority job. */
  high: string;
  /** Place in line (「第 3 位」). */
  place: (place: number) => string;
  /** Attempt text (「第 2 / 3 次」). */
  attempt: (attempt: number, max: number | undefined) => string;
  /** Rate-limit countdown on a running job. */
  limited: (left: string) => string;
  /** Pause and resume button, the stepper group and its two buttons. */
  pause: string;
  resume: string;
  concurrency: string;
  fewer: string;
  more: string;
  /** Depth chart: its name, the backpressure line, and the text summary. */
  depth: string;
  backpressure: string;
  depthSummary: (summary: {
    now: number;
    peak: number;
    average: number;
  }) => string;
  /** Live status line: how many jobs are rate limited, whether backpressure is crossed. */
  live: (limited: number, overBackpressure: boolean) => string;
  /** Details area: its name, field names and actions. */
  details: string;
  waited: string;
  ran: string;
  error: string;
  promote: string;
  cancel: string;
  /** More finished jobs than shown (「还有 12 个」). */
  moreItems: (count: number) => string;
};
type AgentQueueProps = {
  /** Every job, in any order. */
  jobs: readonly QueueJob[];
  /** Concurrency: number of worker slots. */
  workers: number;
  /** Clock in milliseconds; the component does not tick on its own. */
  now: number;
  /** Heading. */
  title: ReactNode;
  /** Muted queue name after the heading. */
  name?: string;
  /** Waiting count above which the queue is under backpressure. */
  backpressure?: number;
  /** Span of the depth chart in milliseconds. */
  window?: number;
  /** Whether the queue is paused. */
  paused?: boolean;
  /** Shows Pause / Resume; called with the new paused state. */
  onPausedChange?: (paused: boolean) => void;
  /** Shows the concurrency stepper; called with the new worker count. */
  onConcurrencyChange?: (workers: number) => void;
  /** Fewest workers the stepper allows. */
  minConcurrency?: number;
  /** Most workers the stepper allows. */
  maxConcurrency?: number;
  /** Controlled pinned job id; null when none. */
  openId?: string | null;
  /** Pinned job when uncontrolled. */
  defaultOpenId?: string | null;
  /** Called when the pinned job changes. */
  onOpenChange?: (id: string | null) => void;
  /** Shows Move to front on queued jobs. */
  onPromote?: (job: QueueJob) => void;
  /** Shows Cancel on queued and running jobs. */
  onCancel?: (job: QueueJob) => void;
  /** Finished and failed jobs shown per column, newest first. */
  finishedLimit?: number;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Texts. */
  labels: AgentQueueLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentQueue({ jobs, workers, now, title, name, backpressure, window, paused, onPausedChange, onConcurrencyChange, minConcurrency, maxConcurrency, openId: openProp, defaultOpenId, onOpenChange, onPromote, onCancel, finishedLimit, formatDuration, labels, className }: AgentQueueProps): import("react").JSX.Element;
/** Kind of step: a sub-agent, a model call or a tool call. */
type CostStepKind = 'agent' | 'llm' | 'tool';
/** State of a step. */
type CostStepStatus = 'running' | 'done' | 'failed';
/** One step of an agent run. */
type CostStep = {
  /** Stable key. */
  id: string;
  /** Step name. */
  name: string;
  /** Sub-agent, model call or tool call. */
  kind: CostStepKind;
  /** Running, done or failed; defaults to done. */
  status?: CostStepStatus;
  /** Model name of a model call, or any muted text. */
  model?: string;
  /** Cost of the step itself; sub-agents add their children on top. Negative is a credit. */
  cost?: number;
  /** Prompt (input) tokens. */
  tokensIn?: number;
  /** Completion (output) tokens. */
  tokensOut?: number;
  /** Duration in milliseconds; a sub-agent without one sums its children. */
  duration?: number;
  /** Prompt, task or tool input shown in the details. */
  input?: string;
  /** Response, result or tool output shown in the details. */
  output?: string;
  /** Error text of a failed step. */
  error?: string;
  /** Steps of a sub-agent. */
  children?: readonly CostStep[];
};
/** What the bars measure. */
type CostMode = 'cost' | 'tokens';
/** Totals of a step with its children. */
type CostTotals = {
  cost: number;
  tokensIn: number;
  tokensOut: number;
  duration: number;
};
/** One visible row with its bar on the cumulative axis. */
type CostRow = {
  step: CostStep;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  totals: CostTotals;
  /** Bar from and to on the axis (from > to for a credit). */
  from: number;
  to: number;
};
/** 一步连同子步的合计：子 Agent 的数是它自己的加上所有子步的；时长没给就取子步之和。 */
export declare function stepTotals(step: CostStep): CostTotals;
/**
 * 前序展开成可见行，每行带它在累计轴上的起止：叶子从当前累计处起、走它自己的量；子 Agent 的条盖住它自己的量加所有子步（展开时子步在它的条里依次排）。
 * 折叠的子 Agent 不展开子步，累计照样走完它整块。
 */
export declare function costRows(steps: readonly CostStep[], collapsed: ReadonlySet<string>, mode: CostMode): CostRow[];
/** 最贵的一步：叶子里当前模式下量最大的（并列取先出现的），带它的祖先（跳过去时要展开）。没有正的就是 null。 */
export declare function priciestStep(steps: readonly CostStep[], mode: CostMode): {
  id: string;
  ancestors: string[];
} | null;
/** Texts of CostWaterfall (the package ships no text). */
type CostWaterfallLabels = {
  /** Accessible name of the mode switch, and the two modes. */
  mode: string;
  cost: string;
  tokens: string;
  /** Kind words. */
  kind: Record<CostStepKind, string>;
  /** Step status words. */
  status: Record<CostStepStatus, string>;
  /** Run status words. */
  run: Record<'live' | 'done' | 'failed', string>;
  /** Button that jumps to the most expensive step. */
  priciest: string;
  /** Column heads. */
  name: string;
  time: string;
  tokensIn: string;
  tokensOut: string;
  /** Input and output field names in the details, per kind (task / result, prompt / response, input / output). */
  io: Record<CostStepKind, readonly [string, string]>;
  /** Accessible name of the details area, and the error field. */
  details: string;
  error: string;
};
/** A budget line: a threshold on the cost or the token axis. 预算线：花费或 token 轴上的阈值。 */
type CostThreshold = AxisThreshold & {
  /** Which axis it belongs to; drawn only in that mode. 属于哪根轴，只在那个模式下画。 */
  mode: CostMode;
};
type CostWaterfallProps = ChartStatusProps & {
  /** Top-level steps in call order. */
  steps: readonly CostStep[];
  /** Heading. */
  title: ReactNode;
  /** Muted task text after the heading. */
  task?: string;
  /** Accessible name of the step tree. */
  label: string;
  /** Run status; defaults to live while any step runs. */
  status?: 'live' | 'done' | 'failed';
  /** Controlled mode. */
  mode?: CostMode;
  /** Mode when uncontrolled. */
  defaultMode?: CostMode;
  /** Called when the mode switch changes. */
  onModeChange?: (mode: CostMode) => void;
  /** Controlled folded sub-agent ids. */
  collapsed?: readonly string[];
  /** Folded sub-agent ids when uncontrolled. */
  defaultCollapsed?: readonly string[];
  /** Called with the folded ids after a fold or unfold. */
  onCollapsedChange?: (collapsed: readonly string[]) => void;
  /** Controlled step id whose details are open; null when closed. */
  openId?: string | null;
  /** Step open first when uncontrolled. */
  defaultOpenId?: string | null;
  /** Called when the open step changes. */
  onOpenChange?: (id: string | null) => void;
  /** Height cap of the step list in pixels; it scrolls past it. */
  maxHeight?: number;
  /** How a cost is written (「¥0.42」). */
  formatCost: (cost: number) => string;
  /** How a token count is written (「12.3k」). */
  formatTokens: (tokens: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Texts. */
  labels: CostWaterfallLabels;
  /**
   * Budget lines on the cumulative axis (vertical, lib/severity colors); one past the axis is marked at its end and does not stretch it.
   * 预算线（竖线）；不撑大轴，超出的在轴端留记号。
   */
  thresholds?: readonly CostThreshold[];
  /** Extra class name on the root. */
  className?: string;
};
export declare function CostWaterfall({ steps, title, task, label, status, mode: modeProp, defaultMode, onModeChange, collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, openId: openProp, defaultOpenId, onOpenChange, maxHeight, formatCost, formatTokens, formatDuration, labels, thresholds, loading, loadingText, emptyText, emptyDescription, error, className }: CostWaterfallProps): import("react").JSX.Element;
/** Kind of a flow step; the first step of a flow is always the trigger. */
type FlowStepKind = 'trigger' | 'action' | 'agent' | 'branch' | 'wait';
/** Test-run state of one step. */
type FlowStepStatus = 'idle' | 'running' | 'done' | 'failed' | 'skipped';
/** One named path of a branch step, with its own steps. */
type FlowPath = {
  /** Stable key. */
  id: string;
  /** Path name, such as Yes, No or Above the limit. */
  label: string;
  /** Steps on this path, top to bottom. */
  steps: readonly FlowStep[];
};
/** One step of a flow. */
type FlowStep = {
  /** Stable key. */
  id: string;
  /** Trigger, action, agent, branch or wait. */
  kind: FlowStepKind;
  /** Step name. */
  title: string;
  /** Muted second line, such as the source or the condition. */
  detail?: string;
  /** Line shown while the step runs. */
  note?: string;
  /** Paths of a branch step. */
  paths?: readonly FlowPath[];
};
/** Where a new step goes: the path (null for the top level) and the index in it. */
type FlowSlot = {
  /** Path id, or null for the top level. */
  path: string | null;
  /** Position in that list. */
  index: number;
};
/** One entry of the add menu. */
type FlowTemplate = {
  /** Stable key; new step ids start with it. */
  key: string;
  /** Kind of the new step. */
  kind: FlowStepKind;
  /** Name of the new step. */
  title: string;
  /** Second line of the new step and of the menu entry. */
  detail?: string;
  /** Note of the new step. */
  note?: string;
  /** Path names of a new branch step. */
  paths?: readonly string[];
};
/** Test-run state of one step, with times in milliseconds from the caller's clock. */
type FlowRun = {
  /** Idle, running, done, failed or skipped. */
  status: FlowStepStatus;
  /** When the step started. */
  started?: number;
  /** When the step ended. */
  ended?: number;
};
/** 读的次序：一步；是条件步就依次走它每条路；再到下一步。 */
export declare function flowOrder(steps: readonly FlowStep[]): string[];
/** 在插入点放一步；最外层插不到触发前面（index 至少是 1）。 */
export declare function insertStep(steps: readonly FlowStep[], slot: FlowSlot, step: FlowStep): FlowStep[];
/**
 * 删一步：条件步的第一条路的步骤留在原处，其余路一起删。触发后面还有步骤时不能删（流程第一步总是触发），返回 null。
 * focus 是读的次序里它前面那一步（删的是第一步就取删完后的第一步，删空了是 null）。
 */
export declare function removeStep(steps: readonly FlowStep[], id: string): {
  steps: FlowStep[];
  focus: string | null;
} | null;
/** 在自己那一列里上下挪一格；到头、触发、或会挪到触发前面时返回 null。 */
export declare function moveStep(steps: readonly FlowStep[], id: string, delta: -1 | 1): FlowStep[] | null;
/** 一步跑了多久：没开始是 undefined；没结束量到 now（没给 now 也是 undefined）；不出负数。 */
export declare function flowElapsed(run: FlowRun | undefined, now?: number): number | undefined;
/** Texts of FlowBuilder (the package ships no text). */
type FlowBuilderLabels = {
  /** Heading when no name is given. */
  untitled: string;
  /** Accessible name of the scrolling canvas. */
  canvas: string;
  /** Kind words, read with each step. */
  kind: Record<FlowStepKind, string>;
  /** Status words read with each step; idle is usually empty. */
  status: Record<FlowStepStatus, string>;
  /** Name of the add button below a step. */
  addAfter: (title: string) => string;
  /** Name of the add button at the top of a path. */
  addInPath: (path: string) => string;
  /** Text of the add button of an empty flow. */
  addTrigger: string;
  /** Accessible name of the add menu. */
  menu: string;
  /** Test-run, stop and undo buttons. */
  run: string;
  stop: string;
  undo: string;
  /** Hint read with each step: the keys that move and remove it. */
  hint: string;
  /** Live lines after adding, removing, moving and undoing. */
  added: (title: string) => string;
  removed: (title: string) => string;
  moved: (title: string) => string;
  undone: string;
  /** Live line when a test run ends. */
  finished: (counts: Record<FlowStepStatus, number>) => string;
  /** Path names of a new branch whose template names none. */
  defaultPaths: readonly string[];
};
type FlowBuilderProps = {
  /** Workflow name in the header. */
  name?: ReactNode;
  /** Steps, controlled. */
  steps?: readonly FlowStep[];
  /** Steps at first, uncontrolled. */
  defaultSteps?: readonly FlowStep[];
  /** Called with the whole new list after every add, move, remove and undo. */
  onStepsChange?: (steps: readonly FlowStep[]) => void;
  /** Test-run state per step id. */
  run?: Readonly<Record<string, FlowRun>>;
  /** Clock in milliseconds for the elapsed time of running steps; the component does not tick on its own. */
  now?: number;
  /** Whether a test run is going; defaults to whether any step is running. */
  running?: boolean;
  /** Selected step id, controlled. */
  selected?: string | null;
  /** Selected step id at first, uncontrolled. */
  defaultSelected?: string | null;
  /** Called with the selected step id, or null when cleared; open your inspector here. */
  onSelect?: (id: string | null) => void;
  /** Shows Test run once the flow has two steps. */
  onRun?: () => void;
  /** Shows Stop while a test run is going. */
  onStop?: () => void;
  /** Entries of the add menu below the trigger. */
  templates: readonly FlowTemplate[];
  /** Entries of the add menu of an empty flow. */
  triggers: readonly FlowTemplate[];
  /** Canvas height in px. */
  height?: number;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Icon of a step; defaults to one per kind. */
  renderIcon?: (step: FlowStep) => ReactNode;
  /** Texts. */
  labels: FlowBuilderLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function FlowBuilder({ name, steps: stepsProp, defaultSteps, onStepsChange, run, now, running: runningProp, selected: selectedProp, defaultSelected, onSelect, onRun, onStop, templates, triggers, height, formatDuration, renderIcon, labels, className }: FlowBuilderProps): import("react").JSX.Element;
/** State of one agent. */
type AgentRunStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped';
/** One step of a sub-agent, listed in its tasks window. */
type AgentRunStep = {
  /** Step name. */
  title: string;
  /** State of the step. */
  status: AgentRunStatus;
  /** Tool the step used. */
  tool?: string;
  /** Duration in milliseconds. */
  duration?: number;
};
/** One agent of a run, with the agents it started. */
type RunAgent = {
  /** Stable key. */
  id: string;
  /** Agent name. */
  name: string;
  /** What it is doing, in one line. */
  task: string;
  /** Queued, running, waiting (needs you), done, failed or stopped. */
  status: AgentRunStatus;
  /** Model name. */
  model?: string;
  /** Tool names, shown as small tiles before the task. */
  tools?: readonly string[];
  /** The decision it waits for. */
  ask?: string;
  /** Why it failed. */
  error?: string;
  /** Its own cost; branch cards add up the children. */
  cost?: number;
  /** Start in milliseconds. */
  started?: number;
  /** End in milliseconds. */
  ended?: number;
  /** Its steps, opened in a tasks window. */
  steps?: readonly AgentRunStep[];
  /** Sub-agents it started. */
  children?: readonly RunAgent[];
};
/** Answer to an agent that needs you or failed. */
type AgentResolution = 'approve' | 'reject' | 'retry' | 'dismiss';
/** One visible row, in reading order. */
type AgentRow = {
  agent: RunAgent;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
};
/** 分支花费：自己加整棵子树；没有一个有效数字是 undefined（NaN、无穷不算）。 */
export declare function branchCost(agent: RunAgent): number | undefined;
/** 耗时：没开始是 undefined；没结束量到 now（没给 now 是 undefined）；开始在将来、结束早于开始都算 0。 */
export declare function agentElapsed(agent: Pick<RunAgent, 'started' | 'ended'>, now?: number): number | undefined;
/** Totals over a set of trees. */
type AgentTotals = {
  agents: number;
  running: number;
  waiting: number;
  failed: number;
  done: number;
  cost: number | undefined;
};
/** 合计：几个 Agent、在跑、要你、失败、做完，花费（整片森林）。 */
export declare function agentTotals(roots: readonly RunAgent[]): AgentTotals;
/** 前序展开成可见行：收起的分支不展开它的子。 */
export declare function visibleAgents(roots: readonly RunAgent[], collapsed: ReadonlySet<string>): AgentRow[];
/** Texts of the agent cards, shared by AgentTree and AgentFleet (the package ships no text). */
type AgentRunLabels = {
  /** Status words; waiting is usually 「要你」. */
  status: Record<AgentRunStatus, string>;
  /** Sub-agent count read with a branch. */
  children: (count: number) => string;
  /** Word before a branch's summed cost. */
  branch: string;
  /** Answer buttons. */
  approve: string;
  reject: string;
  retry: string;
  dismiss: string;
  /** Accessible names of the answer window and of the tasks window. */
  answerOf: (name: string) => string;
  stepsOf: (name: string) => string;
  /** Tile for tools past the third. */
  more: (count: number) => string;
  /** Hint read with each card: the keys that fold, open and select. */
  hint: string;
};
/** Texts of the totals bar. */
type AgentBarLabels = {
  agents: (count: number) => string;
  running: (count: number) => string;
  waiting: (count: number) => string;
  failed: (count: number) => string;
};
/** Texts of AgentTree. */
type AgentTreeLabels = AgentRunLabels & {
  /** Totals bar. */
  bar: AgentBarLabels;
  /** Accessible name of the tree. */
  tree: string;
};
type AgentTreeProps = {
  /** The orchestrator with its sub-agents; rebuild it as the run goes on. */
  root: RunAgent;
  /** Folded branch ids, controlled. */
  collapsed?: readonly string[];
  /** Folded branch ids at first, uncontrolled. */
  defaultCollapsed?: readonly string[];
  /** Called with the folded ids after a fold or unfold. */
  onCollapsedChange?: (collapsed: readonly string[]) => void;
  /** Called when a card is clicked or gets Enter. */
  onSelect?: (agent: RunAgent) => void;
  /** Called with the person's answer to an agent that needs you or failed; update its status in your data. */
  onResolve?: (agent: RunAgent, action: AgentResolution) => void;
  /** Clock in milliseconds for running times; the component does not tick on its own. */
  now?: number;
  /** Heading. */
  title: ReactNode;
  /** How a cost is written. */
  formatCost: (cost: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Texts. */
  labels: AgentTreeLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentTree({ root, collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, onSelect, onResolve, now, title, formatCost, formatDuration, labels, className }: AgentTreeProps): import("react").JSX.Element;
/** Texts of AgentFleet. */
type AgentFleetLabels = AgentRunLabels & {
  /** Totals bar. */
  bar: AgentBarLabels;
  /** Accessible name of the column of main agents. */
  fleet: string;
  /** Phrase explaining the status ring of a main agent from its sub-agent totals. */
  ring: (totals: AgentTotals) => string;
  /** Name of the open tree. */
  subAgentsOf: (name: string) => string;
  /** Line in the open pane of a main agent without sub-agents. */
  noSubAgents: string;
};
type AgentFleetProps = {
  /** Main agents, each with its sub-agents. */
  agents: readonly RunAgent[];
  /** Id of the main agent whose tree is open, or null; controlled. */
  open?: string | null;
  /** Open main agent at first, uncontrolled; defaults to the first agent. */
  defaultOpen?: string | null;
  /** Called with the main agent id that opens, or null when its tree folds. */
  onOpenChange?: (id: string | null) => void;
  /** Called when a sub-agent card is clicked or gets Enter. */
  onSelect?: (agent: RunAgent) => void;
  /** Called with the person's answer to a sub-agent that needs you or failed. */
  onResolve?: (agent: RunAgent, action: AgentResolution) => void;
  /** Clock in milliseconds for running times; the component does not tick on its own. */
  now?: number;
  /** Heading. */
  title: ReactNode;
  /** How a cost is written. */
  formatCost: (cost: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Texts. */
  labels: AgentFleetLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentFleet({ agents, open: openProp, defaultOpen, onOpenChange, onSelect, onResolve, now, title, formatCost, formatDuration, labels, className }: AgentFleetProps): import("react").JSX.Element;
/** State of one crew member. */
type CrewStatus = 'working' | 'idle' | 'paused' | 'waiting' | 'done' | 'failed';
/** One crew member, with the members it leads. */
type CrewAgent = {
  /** Stable key. */
  id: string;
  /** Agent name or role. */
  name: string;
  /** Working, idle, paused, waiting (needs you), done or failed. */
  status: CrewStatus;
  /** What it is doing right now, in one line. */
  activity?: string;
  /** Share of the context window in use, 0 to 1. */
  context?: number;
  /** Context window size in tokens; shows 「136k / 200k」 next to the bar. */
  contextLimit?: number;
  /** Model name. */
  model?: string;
  /** Tool names. */
  tools?: readonly string[];
  /** Last hand-off it received. */
  last?: {
    from: string;
    text: string;
  };
  /** Its task, in the details. */
  task?: string;
  /** Start in milliseconds. */
  started?: number;
  /** End in milliseconds. */
  ended?: number;
  /** Cost so far. */
  cost?: number;
  /** Tokens used so far. */
  tokens?: number;
  /** Members it leads. */
  children?: readonly CrewAgent[];
};
/** One hand-off between two members; a new id lights the receiving card. */
type CrewHandoff = {
  id: string;
  from: string;
  to: string;
  label?: string;
};
/** Steering action from the details. */
type CrewSteer = 'message' | 'pause' | 'stop' | 'resume' | 'approve' | 'decline' | 'retry';
/** One project of the switcher, with its crew's counts. */
type CrewProject = {
  id: string;
  name: string;
  working?: number;
  needsYou?: number;
};
/** 上下文条的档：ok / warn（≥ 80%）/ danger（≥ 95%）。 */
export declare function crewContextLevel(ratio: number): 'ok' | 'warn' | 'danger';
/** 详情里能用的引导动作：留言总在；在忙可暂停、停止；暂停可继续；等你可批准、拒绝；失败可重试。 */
export declare function steerActions(status: CrewStatus): CrewSteer[];
/** Texts of AgentCrew (the package ships no text). */
type AgentCrewLabels = {
  /** Status words; waiting is usually 「要你」. */
  status: Record<CrewStatus, string>;
  /** Steering buttons. */
  steer: Record<CrewSteer, string>;
  /** Accessible name of the crew tree. */
  tree: string;
  /** Header counts. */
  counts: (counts: {
    total: number;
    working: number;
    waiting: number;
  }) => string;
  /** Accessible name of the project switcher, and the counts of one project. */
  project: string;
  projectCounts: (project: CrewProject) => string;
  /** Context share read with a card. */
  context: (percent: number) => string;
  /** Hint read with each card. */
  hint: string;
  /** Field names in the details. */
  details: {
    task: string;
    model: string;
    time: string;
    cost: string;
    tokens: string;
    tools: string;
    last: string;
  };
  /** Close button of the details. */
  close: string;
  /** Label of the message field and its send button. */
  message: string;
  send: string;
  /** Live line for a new hand-off. */
  handed: (from: string, to: string, label?: string) => string;
  /** Live line after a steering action. */
  steered: (name: string, action: string) => string;
  /** Tile for tools past the third. */
  more: (count: number) => string;
};
type AgentCrewProps = {
  /** The lead agent with its members. */
  root: CrewAgent;
  /** Hand-offs so far; a new id lights the receiving card, the ones present at first do not. */
  handoffs?: readonly CrewHandoff[];
  /** Heading when there is no project switcher. */
  title: ReactNode;
  /** Projects of the switcher, which replaces the heading. */
  projects?: readonly CrewProject[];
  /** Selected project id. */
  project?: string;
  /** Called with the chosen project id; swap root and handoffs for that project's crew. */
  onProjectChange?: (id: string) => void;
  /** Shows the steering actions; called with the person's choice and the message text. */
  onSteer?: (agent: CrewAgent, action: CrewSteer, message?: string) => void;
  /** Called when a card is clicked or gets Enter. */
  onSelect?: (agent: CrewAgent) => void;
  /** Clock in milliseconds for the time in the details; the component does not tick on its own. */
  now?: number;
  /** How a cost is written. */
  formatCost: (cost: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** How a token count is written (「136k」). */
  formatTokens: (tokens: number) => string;
  /** Texts. */
  labels: AgentCrewLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentCrew({ root, handoffs, title, projects, project, onProjectChange, onSteer, onSelect, now, formatCost, formatDuration, formatTokens, labels, className }: AgentCrewProps): import("react").JSX.Element;
/** 科目的种类：普通行、小计（毛利、营业利润）、合计（净利润）。小计加粗，合计上方一条细线。 */
type StatementItemKind = 'line' | 'subtotal' | 'total';
/** 一个科目：id、名字（调用方按界面语言给）、父科目（没有就是顶层）、种类。 */
type StatementItem = {
  id: string;
  label: string;
  parent?: string;
  kind?: StatementItemKind;
};
/** 一个期间：id（数据里的键，如 2026Q3）、列头的字（调用方给）。 */
type StatementPeriod = {
  id: string;
  label: string;
};
/** 一格：数，或带更正标记（这一格是第几版披露，>1 就是更正过）。 */
type StatementValue = number | null | {
  value: number | null;
  revision?: number;
  note?: string;
};
/** 各科目各期间的值：values[科目 id][期间 id]。 */
type StatementValues = Readonly<Record<string, Readonly<Record<string, StatementValue>>>>;
/** 显示哪种数：原值、同比、环比。 */
type StatementMode = 'value' | 'yoy' | 'qoq';
type StatementTableLabels = {
  /** 表的读屏名。 */
  table: string;
  /** 科目列的列头。 */
  item: string;
  /** 原值 / 同比 / 环比开关的读屏名与三个字。 */
  modeGroup: string;
  value: string;
  yoy: string;
  qoq: string;
  /** 频率开关的读屏名（给了 frequencies 才画）。 */
  frequencyGroup?: string;
  /** 折叠钮的读屏名（「收起 营业收入」）。 */
  collapse: (item: StatementItem) => string;
  expand: (item: StatementItem) => string;
  /** 更正标记的提示（第几版）。 */
  revised: (revision: number, note?: string) => string;
  /** 没有科目时写什么。 */
  empty: string;
};
type StatementTableProps<F extends string = string> = {
  items: readonly StatementItem[];
  /** 期间，从早到晚。 */
  periods: readonly StatementPeriod[];
  values: StatementValues;
  labels: StatementTableLabels;
  /** 一年几期：季报 4、年报 1；同比往前比这么多列。默认 4。 */
  periodsPerYear?: number;
  /** 原值怎么写；默认 compact（K / M / B）。 */
  formatValue?: (value: number, item: StatementItem) => string;
  /** 显示哪种数；不给用内部状态（默认原值）。 */
  mode?: StatementMode;
  onModeChange?: (mode: StatementMode) => void;
  /** 频率开关（季 / 年 / TTM）：给了就画，选中哪个由调用方控制并换 periods 与 values。 */
  frequencies?: readonly {
    id: F;
    label: string;
  }[];
  frequency?: F;
  onFrequencyChange?: (frequency: F) => void;
  /** 一开始收起的科目。 */
  defaultCollapsed?: readonly string[];
  /** 来源一行。 */
  source?: string;
  maxHeight?: number;
  className?: string;
};
export declare function StatementTable<F extends string = string>({ items, periods, values, labels, periodsPerYear, formatValue, mode: modeProp, onModeChange, frequencies, frequency, onFrequencyChange, defaultCollapsed, source, maxHeight, className }: StatementTableProps<F>): import("react").JSX.Element;
/** 越高越好、越低越好；不写就不着色（字段语义推不出的不自动给方向，KATANAview invariants「数据」）。 */
type CompsBetter = 'higher' | 'lower';
type CompsRow = {
  id: string;
  symbol: string;
  name?: string;
  /** 本公司：置顶、高亮，不参与排序。 */
  subject?: boolean;
  values: Readonly<Record<string, number | null | undefined>>;
};
/** 一个指标列。format 写原数（倍数、百分比由调用方定）；better 不写不着色；group 是列集页签的 id。 */
type CompsMetric = {
  id: string;
  label: string;
  /** 表头第二行的小字（口径：TTM、FY2026E）。 */
  sub?: string;
  group?: string;
  better?: CompsBetter;
  format: (value: number) => string;
  width?: number;
};
type CompsTableLabels = {
  table: string;
  /** 公司那一列的列头。 */
  symbol: string;
  /** 列集页签那一行的读屏名。 */
  groups: string;
  /** 表尾两行的行名。 */
  median: string;
  mean: string;
  /** 本公司那一行的标记字（「本公司」），读屏也念。 */
  subject: string;
  empty: string;
};
type CompsTableProps = {
  rows: readonly CompsRow[];
  metrics: readonly CompsMetric[];
  /** 列集页签：给了就画，一组一个；第一组默认选中。 */
  groups?: readonly {
    id: string;
    label: string;
  }[];
  labels: CompsTableLabels;
  source?: string;
  maxHeight?: number;
  className?: string;
};
export declare function CompsTable({ rows, metrics, groups, labels, source, maxHeight, className }: CompsTableProps): import("react").JSX.Element;
/**
 * Tone of a run or step: the status tones plus progress (running), drawn in the neutral bright color, not the accent (#211).
 * 运行与步骤的语气：状态语气加 progress（在跑），画成中性亮色（--k-status-progress-foreground），不用强调橙（#211：橙与失败红色弱时分不开）。
 */
type RunTone = SeverityExt | 'progress';
/** State of one run: running, blocked (waits for an answer), done, paused or failed. */
type RunDetailStatus = 'running' | 'blocked' | 'done' | 'paused' | 'failed';
/** State of one step of a run. */
type RunDetailStepStatus = 'done' | 'running' | 'pending' | 'blocked' | 'failed';
/** The button in the top right: it changes with the state of the run. */
type RunDetailAction = 'pause' | 'resume' | 'cancel' | 'rerun';
/** One step of a run. */
type RunDetailStep = {
  /** Stable key. */
  id: string;
  /** Step name. */
  name: string;
  /** State of the step. */
  status: RunDetailStepStatus;
  /** How long the step took, in milliseconds; shown on a finished step. */
  duration?: number;
};
/** Tone of a run state: running progress (neutral bright), blocked warn, done ok, paused neutral, failed danger. */
export declare const runTone: (status: RunDetailStatus) => RunTone;
/** Tone of a step state. */
export declare const runStepTone: (status: RunDetailStepStatus) => RunTone;
/** The header action of a state: pause while running, resume when paused, cancel when blocked, run again when done or failed. */
export declare const runHeaderAction: (status: RunDetailStatus) => RunDetailAction;
/** Progress as a fraction in [0, 1]; a missing or non-finite value is 0. */
export declare const clampRunProgress: (progress: number) => number;
/** Progress as a whole percent, 0 to 100, rounded down (never shows 100% before the run is done; matches the ticks). */
export declare const runPercent: (progress: number) => number;
/** How many ticks are lit, and which one is the current tick (-1 when none). */
type RunSegments = {
  filled: number;
  current: number;
};
/**
 * Splits `ticks` into lit and dark: the lit ones are the whole ticks the progress has passed.
 * The current tick is the first dark one, only while running; a finished run lights all ticks.
 */
export declare function runSegments(progress: number, ticks: number, status: RunDetailStatus): RunSegments;
/** Which time line a state shows: the left text and whether the right text (time left) is shown. */
type RunTimeLine = {
  left: 'elapsed' | 'blocked' | 'completed';
  remaining: boolean;
};
/** The time line of a state: elapsed and time left while running; blocked says how long ago; done says how long it took. */
export declare const runTimeLine: (status: RunDetailStatus) => RunTimeLine;
/** Collapsible parts of the detail, in reading order. */
type RunDetailSection = 'next' | 'details' | 'steps';
/** The step to point at: the first step that is running or blocked (undefined when none). */
export declare const currentRunStep: (steps: readonly RunDetailStep[]) => RunDetailStep | undefined;
/** Heading level of a title: 2 to 6 (h1 belongs to the page). */
type RunHeadingLevel = 2 | 3 | 4 | 5 | 6;
/** The level to draw: whole numbers 2 to 6 as given; anything else (undefined, NaN, 1, 7) is 2. */
export declare const runHeadingLevel: (level: number | undefined) => RunHeadingLevel;
/** The level of the titles one step below `level` (section titles, group titles, the question title); stays at 6. */
export declare const runSubHeadingLevel: (level: number | undefined) => RunHeadingLevel;
/** One key-value row of the details. */
type RunDetailRow = {
  /** Stable key. */
  id: string;
  /** Key (left). */
  label: string;
  /** Icon before the value. */
  icon?: ReactNode;
  /** Value (right). */
  value: ReactNode;
};
/** A suggested action offered when the run is done. */
type RunNextAction = {
  /** Stable key; the callback gets it back. */
  id: string;
  /** Action name. */
  label: string;
  /** Icon before the name. */
  icon?: ReactNode;
  /** Estimated duration in milliseconds, written on the right of the button. */
  estimate?: number;
};
/** The question a blocked run waits on. */
type RunQuestion = {
  /** What is missing or unclear (the card title). */
  title: ReactNode;
  /** One line of explanation. */
  description?: ReactNode;
};
/** Texts of AgentRunDetail (the package ships no text). */
type AgentRunDetailLabels = {
  /** Back button. */
  back: string;
  /** State words; shown beside the percent. */
  status: Record<RunDetailStatus, string>;
  /** Names of the header action. */
  actions: Record<RunDetailAction, string>;
  /** Accessible name of the progress bar. */
  progress: string;
  /** Spoken value of the progress bar, built from the whole percent and the state word (「76%，阻塞」); the caller writes the joining text. */
  progressValue: (percent: number, status: string) => string;
  /** Time line texts, each built from a duration already written by `formatDuration`. */
  elapsed: (time: string) => string;
  remaining: (time: string) => string;
  blocked: (time: string) => string;
  completed: (time: string) => string;
  /** Confirm button on the question card. */
  confirm: string;
  /** Section titles. */
  next: string;
  details: string;
  steps: string;
  /** Estimate on a "run next" button (「~2 分钟」), built from a written duration. */
  estimate: (time: string) => string;
  /** Step state words: read by screen readers on every step, written on the right for running, blocked and failed. */
  step: Record<RunDetailStepStatus, string>;
};
type AgentRunDetailProps = {
  /** Run name (the title). */
  name: ReactNode;
  /** State of the run. */
  status: RunDetailStatus;
  /** Progress, 0 to 1. */
  progress: number;
  /** Time used so far, in milliseconds (running, paused, failed). */
  elapsed?: number;
  /** Time left, in milliseconds (running). */
  remaining?: number;
  /** How long it has been blocked, in milliseconds (blocked). */
  blockedFor?: number;
  /** Total time it took, in milliseconds (done). */
  took?: number;
  /** How a duration in milliseconds is written (「6m 12s」). */
  formatDuration: (ms: number) => string;
  /** Number of ticks in the bar, rounded down and kept between 1 and 120; not a finite number is 40. @default 40 */
  ticks?: number;
  /** The question card of a blocked run. */
  question?: RunQuestion;
  /** Called by the confirm button on the question card. */
  onConfirm?: () => void;
  /** Suggested next actions of a finished run. */
  next?: readonly RunNextAction[];
  /** Called with the id of the chosen suggestion. */
  onNext?: (id: string) => void;
  /** Key-value rows of the details. */
  details?: readonly RunDetailRow[];
  /** Steps, in order. */
  steps?: readonly RunDetailStep[];
  /** Shows the back button. */
  onBack?: () => void;
  /** Shows the header action (pause, resume, cancel or run again by state); called with which one. */
  onAction?: (action: RunDetailAction) => void;
  /** Sections folded when first drawn. */
  defaultCollapsed?: readonly RunDetailSection[];
  /** Called when a section is folded or unfolded. */
  onSectionToggle?: (section: RunDetailSection, open: boolean) => void;
  /** Heading level of the run name, 2 to 6 (default 2); the section titles and the question title are one level below. Pass the level that fits the outline of the page. */
  headingLevel?: RunHeadingLevel;
  /** Texts. */
  labels: AgentRunDetailLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentRunDetail({ name, status, progress, elapsed, remaining, blockedFor, took, formatDuration, ticks, question, onConfirm, next, onNext, details, steps, onBack, onAction, defaultCollapsed, onSectionToggle, headingLevel, labels, className }: AgentRunDetailProps): import("react").JSX.Element;
/** One run of the list. */
type RunListItem = {
  /** Stable key; the callback gets it back. */
  id: string;
  /** Run name. */
  name: string;
  /** Muted line under the name (「48 contractors · United States」). */
  subtitle?: string;
  /** State of the run. */
  status: RunDetailStatus;
  /** Relative time already written by the caller (「Started 6m ago」). */
  when?: string;
};
/** A titled group of runs. */
type RunListGroup = {
  /** Stable key. */
  id: string;
  /** Group heading. */
  title: string;
  /** Runs of the group, in order. */
  items: readonly RunListItem[];
};
/** Texts of AgentRunList (the package ships no text). */
type AgentRunListLabels = {
  /** State words. */
  status: Record<RunDetailStatus, string>;
};
type AgentRunListProps = {
  /** Heading of the list. */
  title?: ReactNode;
  /** Right side of the heading, usually a button such as "New agent". */
  actions?: ReactNode;
  /** Groups of runs. */
  groups: readonly RunListGroup[];
  /** The run whose detail is open. */
  selectedId?: string | null;
  /** Called with the id of the run to open. */
  onOpen?: (id: string) => void;
  /** Heading level of the list title, 2 to 6 (default 2); the group titles are one level below. Pass the level that fits the outline of the page. */
  headingLevel?: RunHeadingLevel;
  /** Texts. */
  labels: AgentRunListLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentRunList({ title, actions, groups, selectedId, onOpen, headingLevel, labels, className }: AgentRunListProps): import("react").JSX.Element;
/** How the children of a group combine. */
type RuleMode = 'and' | 'or';
/** What kind of values a field holds; the operators offered follow it. */
type RuleFieldType = 'number' | 'enum' | 'text';
/** How a value is entered for an operator. */
type RuleInput = 'number' | 'range' | 'option' | 'list' | 'text';
/** One choice of an enum field or of an action parameter. */
type RuleOption = {
  value: string;
  label: string;
};
/** One operator of a field type, such as >, between, crosses above, is any of. */
type RuleOperator = {
  /** Stable key stored in the JSON. */
  value: string;
  /** Text shown on the operator select and in the readback. */
  label: string;
  /** number: one number; range: min and max; option: one choice; list: several choices; text: free text. */
  input: RuleInput;
  /** A number input may switch to another number field (close crosses above MA20). */
  allowRef?: boolean;
};
/** One field a condition can test. */
type RuleField = {
  /** Stable key stored in the JSON. */
  key: string;
  /** Text shown on the field select. */
  label: string;
  /** Group heading in the field select. */
  group?: string;
  /** number, enum or text; decides the operators. */
  type: RuleFieldType;
  /** Unit written after a number, such as % or 100M. */
  unit?: string;
  /** Smallest number allowed. */
  min?: number;
  /** Largest number allowed. */
  max?: number;
  /** Step of the number box's arrow keys. */
  step?: number;
  /** Choices of an enum field. */
  options?: readonly RuleOption[];
};
/** One parameter of an action, such as the channel of an alert or the side of an order draft. */
type RuleActionParam = {
  /** Stable key of the parameter in RuleAction.params. */
  key: string;
  /** Accessible name of the parameter control. */
  label: string;
  /** option: pick one of options; text: free text; number: a number. */
  input: 'option' | 'text' | 'number';
  /** Choices when input is option. */
  options?: readonly RuleOption[];
  /** Word shown between the action and the parameter, such as "to". */
  connector?: string;
  /** Unit of a number parameter. */
  unit?: string;
  /** Smallest number of a number parameter. */
  min?: number;
  /** Largest number of a number parameter. */
  max?: number;
  /** The parameter may stay empty. */
  optional?: boolean;
};
/** One kind of action the THEN part can hold. */
type RuleActionDef = {
  /** Stable key stored in the JSON. */
  kind: string;
  /** Text shown on the action select and in the readback. */
  label: string;
  /** The parameters in the order they are shown; each is required unless it says optional. */
  params?: readonly RuleActionParam[];
  /** The action only produces a draft for a person to confirm (an order draft); the row carries a draft mark. */
  draft?: boolean;
};
/** Everything the caller defines: fields, operators per field type, actions. */
type RuleSchema = {
  /** The fields a condition can test. */
  fields: readonly RuleField[];
  /** Operators offered for each field type. */
  operators: Readonly<Record<RuleFieldType, readonly RuleOperator[]>>;
  /** Action kinds; without them the builder has no THEN part. */
  actions?: readonly RuleActionDef[];
  /** The if-true list must hold at least one action; default false (a screening rule may have only WHEN). */
  requireActions?: boolean;
  /** Deepest nesting of groups, the root counts as 1; default 3. */
  maxDepth?: number;
};
/** The value of a condition; its kind follows the operator's input (ref when a number is replaced by another field). */
type RuleValue = {
  kind: 'number';
  value: number | null;
} | {
  kind: 'range';
  min: number | null;
  max: number | null;
} | {
  kind: 'text';
  value: string;
} | {
  kind: 'list';
  values: readonly string[];
} | {
  kind: 'ref';
  field: string | null;
};
/** One condition: field, operator and value. A locked one cannot be removed or moved, and its field and operator cannot change. */
type RuleCondition = {
  type: 'condition';
  id: string;
  field: string;
  op: string;
  value: RuleValue;
  locked?: boolean;
};
/** A group of conditions and groups combined with and / or. */
type RuleGroup = {
  type: 'group';
  id: string;
  mode: RuleMode;
  children: readonly RuleNode[];
};
type RuleNode = RuleCondition | RuleGroup;
/** One action of the THEN part; params holds the value of each parameter by its key. */
type RuleAction = {
  id: string;
  kind: string;
  params?: Readonly<Record<string, string | number>>;
};
/** The whole rule, the controlled value of RuleBuilder. */
type Rule = {
  /** The condition tree; its root group is always there. */
  when: RuleGroup;
  /** Actions when the conditions hold; may be empty unless schema.requireActions says so. */
  ifTrue: readonly RuleAction[];
  /** Actions when they do not. */
  ifFalse: readonly RuleAction[];
};
/** What is wrong with a row. */
type RuleIssueCode = 'unknown-field' | 'unknown-operator' | 'required' | 'out-of-range' | 'range-order' | 'unknown-option' | 'ref-invalid' | 'ref-self' | 'empty-group' | 'too-deep' | 'unknown-action' | 'no-action';
/** Which control of the row the issue belongs to. */
type RuleIssuePart = 'field' | 'op' | 'value' | 'min' | 'max' | 'param' | 'row';
/** One problem found by validateRule. id is the condition, group or action; 'ifTrue' for a missing action list. */
type RuleIssue = {
  id: string;
  code: RuleIssueCode;
  part: RuleIssuePart;
  /** Key of the action parameter, for part param. */
  key?: string;
  /** The field's smallest number, for out-of-range. */
  min?: number;
  /** The field's largest number, for out-of-range. */
  max?: number;
};
/**
 * Checks the whole rule and returns every problem in reading order (empty when it is valid).
 * 整棵校验：条件的值（必填、数值范围、区间次序、选项存在、引用）、空组、超出层数、动作种类与各个参数、schema.requireActions 为真时若为真至少一个动作。
 * 组件的红框与读屏说明读的就是这份结果，所以它和件里看到的错误一定一致。
 */
export declare function validateRule(rule: Rule, schema: RuleSchema): RuleIssue[];
/** One action parameter in the readback: its text (blank when not filled in) and the connector word before it, if any. */
type RuleTextParam = {
  text: string;
  connector: string | undefined;
};
/** Texts that turn a rule into a sentence; the caller supplies all of them (the package ships no language). */
type RuleTextTemplates = {
  /** Wraps the whole condition text, such as (body) => `When ${body}`. */
  when: (body: string) => string;
  /** Between two conditions of an and group. */
  and: string;
  /** Between two conditions of an or group. */
  or: string;
  /** Wraps a nested group with more than one member, such as (inner) => `(${inner})`. */
  group: (inner: string) => string;
  /** One condition from its field, operator and value text. */
  condition: (field: string, operator: string, value: string) => string;
  /** A number with its unit. */
  number: (value: number, unit: string | undefined) => string;
  /** A range from its two number texts. */
  range: (min: string, max: string) => string;
  /** A list of choices, such as (labels) => labels.join(' / '). */
  list: (labels: readonly string[]) => string;
  /** Stands for a value that is not filled in yet. */
  blank: string;
  /** Stands for a rule with no conditions. */
  empty: string;
  /** Wraps the actions that run when the conditions hold, such as (actions) => `then ${actions}`. */
  ifTrue: (actions: string) => string;
  /** Wraps the actions that run when they do not, such as (actions) => `otherwise ${actions}`. */
  ifFalse: (actions: string) => string;
  /** One action from its label and its parameters (text and connector word each, in the order they are shown). */
  action: (label: string, params: readonly RuleTextParam[]) => string;
  /** Between two actions. */
  actionJoin: string;
  /** Between the condition part and the action parts. */
  join: string;
};
/**
 * Reads the whole rule back as one sentence, with the caller's templates.
 * 回读整棵规则：「当 市场 是 A 股 且（成交额 > 5 亿 或 换手率 > 3%），那么 发告警」。嵌套的组（成员多于一个）加括号；没填的值写 blank；没有动作的段不写。
 */
export declare function ruleToText(rule: Rule, schema: RuleSchema, templates: RuleTextTemplates): string;
/** Texts of RuleBuilder (the package ships no text). */
type RuleBuilderLabels = {
  /** Heading of the conditions part, such as WHEN. */
  when: string;
  /** Heading of the actions part, such as THEN. */
  actions: string;
  /** Chip over the actions that run when the conditions hold, such as "If true". */
  ifTrue: string;
  /** Chip over the actions that run when they do not. */
  ifFalse: string;
  /** Accessible name of the one-line readback of the rule (the name of the group that holds the sentence). */
  readback: string;
  /** Visible word of each combine mode, such as And and Or. */
  mode: Record<RuleMode, string>;
  /** Accessible name of the combine button, such as (current, next) => `Combine with ${current}; switch to ${next}`. */
  switchMode: (current: string, next: string) => string;
  /** Title and accessible name of a nested group, such as (n, mode) => `Group · ${n} conditions · ${mode}`; mode is the visible word of its combine mode (And or Or). */
  group: (conditions: number, mode: string) => string;
  /** Accessible name of the top group of conditions, such as (n, mode) => `Conditions · ${n} · ${mode}`. */
  rootGroup: (conditions: number, mode: string) => string;
  addCondition: string;
  addGroup: string;
  addAction: string;
  /** Accessible names of the controls of a row. */
  field: string;
  operator: string;
  value: string;
  min: string;
  max: string;
  action: string;
  /** Visible word between the two bounds of a range, such as "to". */
  rangeTo: string;
  /** Name of the button that swaps a number for another field (pressed when it is a field). */
  refToggle: string;
  /** Name of the select of the other field. */
  refField: string;
  /** Placeholder of the select of the other field. */
  refPlaceholder: string;
  /** Placeholder of an enum value select. */
  valuePlaceholder: string;
  /** Text and name of the add button of a multi-value. */
  addValue: string;
  /** Placeholder and name of the search box of the multi-value list. */
  searchValue: string;
  /** Shown when the search finds nothing. */
  noValue: string;
  /** Name of the remove button of a chip, such as (label) => `Remove ${label}`. */
  removeValue: (label: string) => string;
  /** Live line after changing the field cleared the value because the new field has another type or unit, such as "Value cleared: the new field has another unit". */
  valueCleared: string;
  /** Name of the lock icon of a locked condition. */
  locked: string;
  /** Mark on an action that only produces a draft. */
  draft: string;
  /** Name of the drag handle, such as (summary) => `Move: ${summary}`; the hint is read with it. */
  handle: (summary: string) => string;
  /** Name of the delete button of a row. */
  remove: (summary: string) => string;
  /** Name of the delete button of a group that holds a locked condition (it cannot be deleted); say why, such as (summary) => `Cannot delete ${summary}: it holds a locked condition`. */
  removeBlocked: (summary: string) => string;
  /** Read with the handle: the keys that move and remove a row. */
  hint: string;
  undo: string;
  redo: string;
  /** Status line when the rule has problems, such as (n) => `${n} issues`. */
  issueCount: (count: number) => string;
  /** Name of the status button when the rule has problems: it shows every problem and moves focus to the first, such as (n) => `${n} issues: show all and go to the first`. */
  issueAction: (count: number) => string;
  /** Status line when it has none. */
  valid: string;
  /** Why a row is wrong, in words. */
  issue: (issue: RuleIssue) => string;
  /** Live lines. */
  added: (summary: string) => string;
  removed: (summary: string) => string;
  /** After a move: the row, its new position (from 1) and how many rows the list has. */
  moved: (summary: string, position: number, total: number) => string;
  modeChanged: (mode: string) => string;
  undone: string;
  redone: string;
  dragCancelled: string;
};
type RuleBuilderProps = {
  /** Fields, operators per field type and actions. */
  schema: RuleSchema;
  /** The rule, controlled. */
  value?: Rule;
  /** The rule at first, uncontrolled. */
  defaultValue?: Rule;
  /** Called with the whole new rule after every edit, move, add, remove, undo and redo. */
  onValueChange?: (rule: Rule) => void;
  /** Templates of the one-line readback. */
  templates: RuleTextTemplates;
  /** Texts. */
  labels: RuleBuilderLabels;
  /** When problems show on rows: touched (the default) shows a row's problems once it was edited; all shows every problem. */
  showIssues?: 'touched' | 'all';
  /** Level of the WHEN and THEN headings (the if-true and if-false chips are one level lower); default 4. Pick the level that follows the heading above the builder so heading-order holds. */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RuleBuilder({ schema, value, defaultValue, onValueChange, templates, labels, showIssues, headingLevel, className }: RuleBuilderProps): import("react").JSX.Element;
/** Whether an agent is running, paused or disabled. */
type AgentStatus = 'running' | 'paused' | 'disabled';
/** How an agent starts: on a schedule, on an event, on an upload, or by hand. */
type AgentTrigger = 'schedule' | 'event' | 'upload' | 'manual';
/** How one run ended (or that it is still going). */
type AgentRunResult = 'ok' | 'failed' | 'running' | 'cancelled';
/**
 * 语气：Severity 四档加「进行中」。进行中用中性亮色（--k-content-primary-foreground），不用 accent：
 * Graphite 下 accent 是橙，跟失败红在色弱下几乎分不出（#211）；「在动」靠转圈图标与状态词表达。
 */
type AgentTone = Severity | 'progress';
/** 状态 → 语气：在跑是进行中，暂停是 warn（有人停了它，要留意），停用是 neutral（不再期待它动）。 */
export declare const agentStatusTone: (status: AgentStatus) => AgentTone;
/** 运行结果 → 语气：成功 ok、失败 danger、在跑进行中、取消 neutral。 */
export declare const runResultTone: (result: AgentRunResult) => AgentTone;
/** One day of activity: the date (YYYY-MM-DD) and how many times the agent ran. */
type AgentActivityDay = {
  date: string;
  count: number;
};
/** 热力格最高一档的编号；0 档（没跑）另算，不在 5 档里。 */
export declare const ACTIVITY_LEVELS = 5;
/**
 * 固定上限的线性档位：0 是没跑，跑过的按次数占 max 的比例分 1 到 5 档（向上取整：只要跑过至少是 1 档，达到 max 是 5 档）。
 * 给固定的 max（如每日计划上限）时用它，几个 Agent 的格子才互相比得了；不给 max 时 activityGrid 改用分位数（activityCuts）。
 * 负数、非有限数当 0；max 不是正数时跑过的算 1 档。
 */
export declare function activityLevel(count: number, max: number): number;
/**
 * 分位数档位的切点：只看跑过的日子（0 次不进分布），取 20 / 40 / 60 / 80 分位（线性插值，同 quant/calendar-model 用的 80 分位那把尺子），升序去重。
 * 一天一个离群值（重放跑了 300 次）不会把其余日子压成同一档；全是同一个次数时没有切点，全部落 1 档（每天都只跑 1 次不会比每天 12 次的更「热」）。
 */
export declare function activityCuts(counts: readonly number[]): number[];
/** 按切点分档：0 次是 0 档，跑过的是 1 加上「严格大于的切点个数」（最多 5 档）。 */
export declare function activityLevelByCuts(count: number, cuts: readonly number[]): number;
/** 这批数据里单日最大的次数（没有数据是 0）。 */
export declare const activityMax: (days: readonly AgentActivityDay[]) => number;
/** 总次数（负数与非有限数不计）。 */
export declare const activityTotal: (days: readonly AgentActivityDay[]) => number;
type ActivityCell = {
  date: string;
  count: number;
  level: number;
  /** 在第几周（列）、星期几（行），都从 0 起。 */
  col: number;
  row: number;
};
type ActivityGridModel = {
  /** 几周（列）。 */
  cols: number;
  /** 先按行（星期）再按列（周）排好，跟 role=grid 的读序一致。 */
  rows: readonly (readonly ActivityCell[])[];
  /** 按日期从旧到新。 */
  cells: readonly ActivityCell[];
  /** 每个月第一天所在的列（含区间起点那一列），月份从 0 起（一月是 0）。 */
  months: readonly {
    col: number;
    month: number;
  }[];
  /** 区间里单日最大的次数（固定上限时是那个上限）。 */
  max: number;
  /** 分位数模式的切点；给了固定 max 走线性档位时是空数组。 */
  cuts: readonly number[];
};
/**
 * 把每日次数排成「一列一周、一行一个星期」的格子。区间取 from 到 to（含），不给就取 days 里最早与最晚的一天；
 * days 里没有的日子算没跑（0 次），区间外的数据不画。重复的日期次数相加。
 * 档位：默认按区间里「跑过的日子」的次数分位数分（activityCuts）；给了 max 就是固定上限的线性档位（activityLevel）。
 */
export declare function activityGrid(days: readonly AgentActivityDay[], options?: {
  /** First day (YYYY-MM-DD); defaults to the earliest day in days. */
  from?: string;
  /** Last day (YYYY-MM-DD); defaults to the latest day in days. */
  to?: string;
  /** Which weekday a column starts on (0 Sunday, 1 Monday). Defaults to 1. */
  weekStart?: 0 | 1;
  /** Count that fills the top shade; defaults to the largest day in range. */
  max?: number;
}): ActivityGridModel;
/** 末日往前数 weeks 周（整 7 × weeks 天）的起点，给「最近 N 周」用：返回 to 往前 weeks×7−1 天的日期。 */
export declare const recentFrom: (to: string, weeks: number) => string;
/** 周跳的步长：PageUp / PageDown 跳 4 周。 */
export declare const ACTIVITY_PAGE_WEEKS = 4;
/**
 * 格间键盘（返回新格在 cells 里的下标；这个方向没有格子或不是该处理的键返回 null，调用方此时不 preventDefault，让页面照常滚）：
 * ← → 前后一周，目标那一周（首列、末列是残列）没有同一个星期几的格子就取那一列里离得最近的一行；
 * ↑ ↓ 前一天后一天，到列头列尾不动（接到上一周会让人迷路）；
 * PageUp / PageDown 前后 4 周（同一规则取最近的行），不够 4 周就夹到第一周或最后一周；
 * Home / End 当前行（星期几）的第一周与最后一周，Ctrl+Home / Ctrl+End 整张图的第一天与最后一天。
 */
export declare function moveActivity(cells: readonly ActivityCell[], index: number, key: string, ctrl?: boolean): number | null;
type AgentActivityProps = {
  /** Runs per day; days that are missing count as no runs. */
  days: readonly AgentActivityDay[];
  /** First day shown (YYYY-MM-DD); defaults to the earliest day in days. */
  from?: string;
  /** Last day shown (YYYY-MM-DD); defaults to the latest day in days. */
  to?: string;
  /** Which weekday a column starts on (0 Sunday, 1 Monday). Defaults to 1. */
  weekStart?: 0 | 1;
  /**
   * Count that fills the top shade. Without it the five shades follow the quantiles of the days that ran (an outlier day does not flatten the rest);
   * with it the shades are linear against this count, so several agents can be compared.
   */
  max?: number;
  /** Twelve month names, January first; written above the first column of each month. Without it no month row is drawn. */
  monthLabels?: readonly string[];
  /** Seven weekday names indexed like JavaScript (0 is Sunday); written for Monday, Wednesday and Friday, and used as each row's accessible name. */
  weekdayLabels?: readonly string[];
  /** Accessible name of the grid. */
  label: string;
  /** The whole sentence for one day, read by screen readers and written in the readout line ("11-03 ran 12 times"). */
  describe: (cell: {
    date: string;
    count: number;
  }) => string;
  /** Legend ends; without it no legend is drawn. */
  legend?: {
    less: string;
    more: string;
  };
  /** What the readout line says when no cell is hovered or focused (a total, say). */
  idle?: ReactNode;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentActivity({ days, from, to, weekStart, max, monthLabels, weekdayLabels, label, describe, legend, idle, className }: AgentActivityProps): import("react").JSX.Element;
/** The drawer's tabs. */
type AgentDrawerTab = 'usage' | 'configure' | 'history';
/** One metric card on the usage page: label, value, a change badge. */
type AgentMetric = {
  id: string;
  label: string;
  /** Value as text, formatted by the caller ("155"). */
  value: string;
  /** Small text after the value ("hours"). */
  unit?: string;
  /** Icon before the label; decorative. */
  icon?: ReactNode;
  /** Change versus the last period, written by the caller ("+8%"), with the tone it should wear (more time saved is ok, more cost is warn). */
  delta?: {
    text: string;
    tone: Severity;
  };
};
/** One row of the recent runs list. */
type AgentRecentRun = {
  id: string;
  /** Who or what started it: a person's name, or the source ("price breakout"). */
  actor: string;
  /** How it started; shows the trigger's icon before the name. */
  trigger?: AgentTrigger;
  result: AgentRunResult;
  /** Start time in milliseconds; written by formatTime. */
  startedAt: number;
  /** How long it took in milliseconds; a run still going has none. */
  durationMs?: number;
};
/** Texts of AgentDrawer. */
type AgentDrawerLabels = {
  /** Names of the properties. */
  properties: {
    status: string;
    tags: string;
    trigger: string;
    owner: string;
    created: string;
  };
  /** The three statuses as words. */
  statuses: Record<AgentStatus, string>;
  /** The four triggers as words. */
  triggers: Record<AgentTrigger, string>;
  /** The four run results as words. */
  results: Record<AgentRunResult, string>;
  /** Tab names and the accessible name of the tab list. */
  tabs: {
    list: string;
    usage: string;
    configure: string;
    history: string;
  };
  /** Heading above the activity grid. */
  activity: string;
  /** Accessible name of the activity grid. */
  activityGrid: string;
  /** Ends of the activity legend. */
  legend: {
    less: string;
    more: string;
  };
  /** Heading above the recent runs. */
  recentRuns: string;
  /** Line when there are no runs. */
  noRuns: string;
  /** Accessible name of the metric cards. */
  metrics: string;
};
type AgentDrawerProps = {
  /** Agent name. */
  name: ReactNode;
  /** One line about it. */
  description?: ReactNode;
  /** Whether the agent is running, paused or disabled. */
  status: AgentStatus;
  /** Tags, as text. */
  tags?: readonly string[];
  /** How it starts; detail is the schedule or the rule ("weekdays 08:30"). */
  trigger: {
    kind: AgentTrigger;
    detail?: string;
  };
  /** Who is responsible. Without avatar the initials show. */
  owner: {
    name: string;
    avatar?: string;
    initials?: string;
  };
  /** Creation date, formatted by the caller. */
  created: ReactNode;
  /** Metric cards at the top of the usage page. */
  metrics?: readonly AgentMetric[];
  /** Activity grid data and sentence writer; see AgentActivity. */
  activity: Pick<AgentActivityProps, 'days' | 'from' | 'to' | 'weekStart' | 'max' | 'monthLabels' | 'weekdayLabels' | 'describe' | 'idle'>;
  /** Recent runs, newest first. */
  runs: readonly AgentRecentRun[];
  /** Called with the run id when a row is clicked or gets Enter; without it the rows are plain text. */
  onOpenRun?: (id: string) => void;
  /** How a run's start is written ("6m ago"); the component does not read the clock. */
  formatTime: (at: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Content of the Configure tab; without it there is no such tab. */
  configure?: ReactNode;
  /** Content of the History tab; without it there is no such tab. */
  history?: ReactNode;
  /** Current tab (controlled). A tab without content falls back to usage. */
  tab?: AgentDrawerTab;
  /** Tab at first (uncontrolled); defaults to usage. A tab without content falls back to usage. */
  defaultTab?: AgentDrawerTab;
  /** Called when the tab changes. */
  onTabChange?: (tab: AgentDrawerTab) => void;
  /** Actions pinned at the bottom (notify me, pause agent); the component runs none of them. */
  footer?: ReactNode;
  /** Writes the title element; inside a Sheet pass `(props) => <SheetTitle {...props} />` so the dialog is named by it. Defaults to an h2. */
  renderTitle?: (props: {
    className: string;
    children: ReactNode;
  }) => ReactNode;
  /** Writes the description element; inside a Sheet pass `(props) => <SheetDescription {...props} />`. Defaults to a p. */
  renderDescription?: (props: {
    className: string;
    children: ReactNode;
  }) => ReactNode;
  /** Texts. */
  labels: AgentDrawerLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** 名字缩写：多个词取前两个词的首字母，单个词（含中文名）取前两个字。 */
export declare function initialsOf(name: string): string;
export declare function AgentDrawer({ name, description, status, tags, trigger, owner, created, metrics, activity, runs, onOpenRun, formatTime, formatDuration, configure, history, tab, defaultTab, onTabChange, footer, renderTitle, renderDescription, labels, className }: AgentDrawerProps): import("react").JSX.Element;
type SurfaceSelection = {
  row: number;
  start: number;
  end: number;
};
type OptionsSurfaceProps = {
  /** Instrument and spot quote. */
  heading: ReactNode;
  /** Unique expiry labels in row order. */
  expiries: readonly string[];
  /** Unique strike labels in column order. */
  strikes: readonly string[];
  /** Named metrics with expiry-by-strike values and a formatter. Null marks a missing quote. */
  modes: readonly {
    label: string;
    values: readonly (readonly (number | null)[])[];
    format: (value: number) => string;
  }[];
  /** Localized grid, mode, payoff and empty labels. */
  labels: {
    grid: string;
    mode: string;
    payoff: string;
    empty: string;
  };
  /** Returns one payoff per strike and a summary for the previewed legs. */
  inspect: (selection: SurfaceSelection) => {
    payoff: readonly number[];
    summary: ReactNode;
  };
  /** Confirms a valid selection on release, Enter or Space. */
  onSelect?: (selection: SurfaceSelection) => void;
};
/** 行为参考 https://x.com/eliakuratli/status/2137938723455345096 。行列按调用方传入顺序，起点为买腿。 */
export declare function OptionsSurface({ heading, expiries, strikes, modes, labels, inspect, onSelect }: OptionsSurfaceProps): import("react").JSX.Element;
type WorkspaceEntry = CatalogItem & {
  code?: string;
  description?: string;
  market?: string;
  tools?: readonly string[];
  cells?: readonly {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  }[];
  favorite?: boolean;
  lastUsed?: number;
  updated?: number;
  created?: number;
};
type WorkspaceOrder = 'recommended' | 'recent' | 'name' | 'shuffle' | 'category' | 'tools' | 'created' | 'updated' | 'match';
type Labels = Record<'search' | 'all' | 'favorites' | 'sort' | 'view' | 'cards' | 'list' | 'empty' | 'clear' | 'apply' | 'offline' | 'featured' | 'shuffle' | 'inUse', string> & {
  orders: Record<WorkspaceOrder, string>;
  toolCount: (n: number) => string;
};
type WorkspaceLibraryProps = {
  /** Templates or panels in recommended order, keyed by stable IDs. */
  items: readonly WorkspaceEntry[];
  /** Filter labels in display order. */
  categories: readonly CatalogCategory[];
  /** All visible labels and accessible control names. */
  labels: Labels;
  /** Called only on explicit activation. */
  onApply: (item: WorkspaceEntry) => void;
  /** Toggle a saved template in the host store. Omit to hide favorites. */
  onFavorite?: (id: string, favorite: boolean) => void;
  /** Render the selected panel before adding it. Return null for disconnected data. Without this, entries open directly. */
  preview?: (item: WorkspaceEntry) => ReactNode;
  /** Format the host timestamp for list rows. */
  formatTime?: (time: number) => string;
  /** Close the containing dialog on Escape. */
  onDismiss?: () => void;
};
export declare function WorkspaceLibrary({ items, categories, labels, onApply, onFavorite, preview, formatTime, onDismiss }: WorkspaceLibraryProps): import("react").JSX.Element;
type NotificationItem = {
  id: string;
  title: string;
  time: string;
  read: boolean;
  detail: ReactNode;
};
type NotificationCenterProps = {
  /** Ordered groups with stable, globally unique notification IDs. */
  groups: readonly {
    id: string;
    label: string;
    items: readonly NotificationItem[];
  }[];
  /** Localized filter labels, actions and empty states. */
  labels: Record<'filter' | 'all' | 'unread' | 'readAll' | 'markRead' | 'markUnread' | 'empty' | 'caughtUp', string>;
  /** Persist one or more explicit changes. Expanding never acknowledges a notification. */
  onReadChange: (ids: readonly string[], read: boolean) => void;
};
/** 只展示和标记已读，不改告警的确认、静音或处置状态。 */
export declare function NotificationCenter({ groups, labels, onReadChange }: NotificationCenterProps): import("react").JSX.Element;
/** 与 DistributionBars 的 bins.brush 配套，返回每一档的事件和选中状态。下标左闭右开，null 表示不限制。 */
export declare function useDistributionBrush(bins: readonly {
  key: string;
}[], value: BrushWindow | null, onValueChange: (value: BrushWindow | null) => void): (index: number) => HTMLAttributes<HTMLDivElement>;
type SunburstNode = {
  /** Unique across the tree. */
  id: string;
  label: string;
  /** Non-negative leaf weight. Branches sum their children. */
  value?: number;
  children?: readonly SunburstNode[];
  /** Secondary reading, e.g. a signed execution deviation. */
  detail?: string;
  color?: string;
};
type SunburstProps = {
  /** Accessible name and identifier for the root total. */
  label: string;
  /** Message shown when the series has no positive weight. */
  empty: string;
  /** Compact legend for a dashboard with adjacent charts. */
  variant?: 'standard' | 'compact';
  /** Fit labels to the available arc. Compact charts omit them unless explicitly enabled. */
  labels?: 'auto' | 'none';
  /** Non-negative values grouped by stable parent and child ids. */
  nodes: readonly SunburstNode[];
  /** Active node, or null for the full series. */
  selected: string | null;
  /** Choose a node or return to its parent. */
  onSelect: (id: string | null) => void;
  /** Format chart values and the compact center total. */
  format?: (value: number) => string;
};
/** Hierarchy navigation inspired by https://uiarc.dev/components/sunburst. */
export declare function Sunburst({ nodes, selected, onSelect, label, empty, variant, labels, format }: SunburstProps): import("react").JSX.Element;
type LatencyDistributionProps = {
  /** Accessible heading for the shared scale. */
  label: string;
  /** Per-source samples in milliseconds. Negative or non-finite values are ignored. */
  rows: readonly {
    id: string;
    label: string;
    samples: readonly number[];
  }[];
  /** Explanation for a row without valid samples. */
  empty: string;
  /** Format the five-number summary and the median. */
  format?: (value: number) => string;
  /** Select the source by id. */
  onSelect?: (id: string) => void;
};
/** Min, quartiles, median and max. All rows share the same millisecond scale. */
export declare function LatencyDistribution({ label, rows, empty, format, onSelect }: LatencyDistributionProps): import("react").JSX.Element;
type ComparisonValue = number | string | boolean | null | undefined;
type ComparisonColumn = {
  id: string;
  label: string;
  /** Optional supporting line and header action. */
  hint?: ReactNode;
  action?: ReactNode;
  /** Initial selection when no explicit column is supplied. */
  featured?: boolean;
};
type ComparisonRow = {
  id: string;
  label: string;
  hint?: ReactNode;
  /** Unformatted values keyed by column id. Missing values never become zero. */
  values: Readonly<Record<string, ComparisonValue>>;
};
type ComparisonGroup = {
  id: string;
  label: string;
  rows: readonly ComparisonRow[];
  defaultOpen?: boolean;
};
type ComparisonMatrixProps = {
  /** Accessible name of the comparison table and narrow column picker. */
  label: string;
  /** Row-heading column, differences switch, empty state and optional Boolean readouts. */
  labels: {
    feature: string;
    differences: string;
    empty: string;
    included?: string;
    excluded?: string;
  };
  /** Two to five alternatives in reading order. */
  columns: readonly ComparisonColumn[];
  /** Collapsible row groups. Row ids should be unique within each group. */
  groups: readonly ComparisonGroup[];
  /** Format a raw value without changing how differences are calculated. When onSelect is set, return non-interactive content. */
  format?: (value: ComparisonValue, columnId: string, row: ComparisonRow, group: ComparisonGroup) => ReactNode;
  /** Pin a column or highlight an external row. Omit column and row for local state. */
  selection?: {
    column?: string;
    defaultColumn?: string;
    row?: string | null;
    group?: string;
    onColumnChange?: (id: string) => void;
  };
  /** A cell supplies its column. A row heading supplies the selected column. */
  onSelect?: (rowId: string, columnId: string, groupId: string) => void;
  /** Additional class for the root element. */
  className?: string;
};
/** A grouped comparison with a sticky header, column focus and an all-column differences filter. */
export declare function ComparisonMatrix({ label, labels, columns, groups, selection, onSelect, format, className }: ComparisonMatrixProps): import("react").JSX.Element;
type SortableTableSort = {
  key: string;
  direction: 'asc' | 'desc';
};
type SortableTableColumn<Row> = {
  key: string;
  label: string;
  /** Raw sortable value. Defaults to row[key]. */
  value?: (row: Row) => unknown;
  /** Custom display only, never used to infer order. */
  render?: (row: Row) => ReactNode;
  numeric?: boolean;
  sortable?: boolean;
  width?: string | number;
  className?: string;
};
type SortableTableProps<Row extends object> = {
  /** Link single selection and show rows inside the shared filters. Multiple selection stays local. */
  dataLink?: DataLinkConfig;
  /** Source records in their original order. */
  rows: readonly Row[];
  /** Columns, value accessors and display formats. */
  columns: readonly SortableTableColumn<Row>[];
  /** Stable key independent of the displayed row index. */
  rowKey: keyof Row | ((row: Row) => string);
  /** Accessible table title. */
  caption: string;
  /** Initial or controlled ordering, locale and accessible sort descriptions. */
  sorting?: {
    sort?: SortableTableSort | null;
    defaultSort?: SortableTableSort | null;
    onSortChange?: (sort: SortableTableSort) => void;
    locale?: string;
    sortLabel?: (label: string, direction?: 'asc' | 'desc') => string;
  };
  /** Single or multiple selection by stable keys. */
  selection?: {
    mode: 'single' | 'multiple';
    selectedKeys?: readonly string[];
    defaultSelectedKeys?: readonly string[];
    onSelectionChange?: (keys: string[]) => void;
    rowLabel?: (row: Row) => string;
    selectAllLabel?: string;
    clearLabel?: string;
  };
  /** Table density, summary and empty state. */
  presentation?: {
    variant?: 'compact' | 'full';
    className?: string;
    emptyMessage?: string;
    summarize?: (selected: number, total: number) => string;
  };
};
/** Native sortable table with stable row motion and optional controlled single or multiple selection. */
export declare function SortableTable<Row extends object>({ rows: allRows, dataLink, columns, rowKey, caption, sorting, selection: supplied, presentation }: SortableTableProps<Row>): import("react").JSX.Element;
export { type AccountEquityLabels, type AccountEquityProps, type ActivityCell, type ActivityGridModel, type AgentActivityDay, type AgentActivityProps, type AgentBarLabels, type AgentCrewLabels, type AgentCrewProps, type AgentDrawerLabels, type AgentDrawerProps, type AgentDrawerTab, type AgentFleetLabels, type AgentFleetProps, type AgentMetric, type AgentQueueLabels, type AgentQueueProps, type AgentRecentRun, type AgentResolution, type AgentRow, type AgentRunDetailLabels, type AgentRunDetailProps, type AgentRunLabels, type AgentRunListLabels, type AgentRunListProps, type AgentRunResult, type AgentRunStatus, type AgentRunStep, type AgentStatus, type AgentTone, type AgentTotals, type AgentTreeLabels, type AgentTreeProps, type AgentTrigger, AiInsightCard, type AiInsightCardProps, type AttributionBarsLabels, type AttributionBarsProps, type AttributionChoice, type AttributionItem, type AttributionSwitch, type AxisSpec, type BasisPoint, type BoardStrength, type BoardStrengthRankLabels, type BoardStrengthRankProps, type BookLevel, type BookRow, type BookSide, type CatalogCategory, type CatalogGroup, type CatalogItem, type CatalogKind, type Cause, type CauseEvidence, type CauseFailure, type CauseGate, type CauseRow, type CauseStatus, type ChainDirection, type ChainEdge, type ChainNode, type ChainSelection, type ChainStatus, type ColumnFormat, type ColumnPickerLabels, type ColumnPickerProps, type ColumnSet, type ColumnSetTabsProps, type ColumnType, type ComparisonColumn, type ComparisonGroup, type ComparisonMatrixProps, type ComparisonRow, type ComparisonValue, type ComponentCatalogLabels, type CompsBetter, type CompsMetric, type CompsRow, type CompsTableLabels, type CompsTableProps, ConsensusBlock, type ConsensusBlockProps, type ConsensusParty, type ConsensusState, type ConsensusVerdict, type CostMode, type CostRow, type CostStep, type CostStepKind, type CostStepStatus, type CostTotals, type CostWaterfallLabels, type CostWaterfallProps, type CrewAgent, type CrewHandoff, type CrewProject, type CrewStatus, type CrewSteer, type DataFields, type DataGridHost, type DataGridLabels, type DataGridProps, type DataGridTexts, type DataLinkConfig, type DataPoint, type DataSelection, type DecisionFilter, type DecisionItem, type DecisionQueueLabels, type DecisionQueueProps, type DecisionSource, type DecisionStatus, type DepthChartLabels, type DepthChartProps, type DepthMarker, type DerivativesBoardProps, type DerivativesCardCommon, type DerivativesCardProps, type DerivativesData, type DerivativesKind, type DerivativesLabels, type DocBlock, type DocOutlineItem, type DocReaderLabels, type DocReaderProps, type DragonSeat, type DragonTigerItem, type EmptyStateSlot, type EventKind, type EventSeverity, type EventTimelineLabels, type EventTimelineProps, type EvidenceKind, type ExitEstimate, type ExitTemplate, type FallbackAttempt, type FallbackChainLabels, type FallbackChainProps, type FallbackOutcome, type FallbackStatus, type FeeRates, type FitItem, type FloatingWindowLabels, type FloatingWindowMode, type FloatingWindowProps, type FlowBuilderLabels, type FlowBuilderProps, type FlowCellState, type FlowDivergenceGauge, type FlowDomGauge, type FlowGaugeData, FlowGauges, type FlowGaugesLabels, type FlowGaugesProps, type FlowPath, type FlowRun, type FlowSignedGauge, type FlowSlot, type FlowStep, type FlowStepKind, type FlowStepStatus, type FlowTemplate, type FundingBar, type FundingPoint, type FundingRateLabels, type FundingRatePoint, type FundingRateProps, type GalaxyGroup, type GalaxyGrouping, type GalaxyLayout, type GalaxyNode, type GalaxyPlace, type GridAction, type GridCardsContext, type GridColumn, type GridColumnLayout, type GridDensity, type GridHeat, type GridMenuEntry, type GridPillTone, type GridRowProps, type GridSide, type GridSlot, type GridSummary, type GridSummaryRowProps, type GridTone, type GridView, type GridViewLabels, type Group, type GroupInfo, type GroupOptions, type GroupedItem, type GroupedTableProps, type HeldPosition, type Histogram, type Hypothesis, type HypothesisAsset, type HypothesisEvidence, type HypothesisLayer, type HypothesisLedgerLabels, type HypothesisLedgerProps, type HypothesisStatus, type InsightDriver, type InsightMetric, type InstrumentSpec, type IsSection, type KpiDef, type LatencyDistributionProps, LinkGroupProvider, type LinkState, type LiquidationRisk, type LongShortPoint, type MarginLevel, type MarginMode, type MarginThresholds, Meter, type MeterDisplay, type MeterProps, type MeterTone, type MetricInsight, type MetricKey, type MonitorEvent, type MonitorLink, type MonitorStrategy, type NetBuyBarLabels, type NetBuyBarProps, type NewsEndLabels, type NewsEndState, type NewsFacet, type NewsFeedLabels, type NewsFeedProps, type NewsFilter, type NewsGroup, type NewsItem, type NewsReaderLabels, type NewsReaderProps, type NewsReaderSymbol, type NewsSymbol, type NewsTag, type NewsTagTone, type NotificationCenterProps, type NotificationItem, type OpenInterestVolumePoint, type OrderSide as OpenOrderSide, type OrderType as OpenOrderType, type OptionExpiry, type OptionField, type OptionQuote, type OptionRow, type OptionSide, type OptionsChainLabels, type OptionsChainProps, type OptionsSurfaceProps, type Order, type OrderAction, type OrderBookLabels, type OrderBookMode, type OrderBookProps, type OrderDraft, type OrderSide$1 as OrderSide, type OrderStatus, type OrderTicketAccount, type OrderTicketInstrument, type OrderTicketLabels, type OrderTicketMarket, type OrderType$1 as OrderType, type OrdersTableLabels, type OrdersTableProps, type PanelFrameBodyLabels, type PanelFrameBodyProps, type PanelFrameHeaderLabels, type PanelFrameHeaderProps, type PanelFrameProps, type PanelFrameSlot, type PanelFrameState, type PanelTab, type PanelTabsLabels, type PanelTabsProps, type PieceKind, type PillValue, type PlanStatus, type PlannedRun, type PortfolioRunFormat, PortfolioRunGrid, type PortfolioRunGridProps, type PortfolioRunLabels, type PortfolioRunRow, type PortfolioRunSummary, type Position, type PositionCalculatorLabels, type PositionCalculatorProps, type PositionSide, type PositionTotals, type PositionsOrdersTab, type PositionsOrdersTabsLabels, type PositionsOrdersTabsProps, type PositionsTableLabels, type PositionsTableProps, type ProgressValue, type QueueJob, type QueueJobStatus, type RangeDef, type RangeValue, type RankedBoard, type RateLimitPlannerLabels, type RateLimitPlannerProps, type ReasonGroup, type ReasonGroupListLabels, type ReasonGroupListProps, type ReasonStock, RegimeBand, type RegimeBandProps, type RegimeColor, type RegimeSegment, type RegimeState, RegimeStrip, type RegimeStripLabels, type RegimeStripProps, ReplayTransport, type ReplayTransportLabels, type ReplayTransportProps, type ReportOptions, type ReportSide, type ReportStats, type ReportTrade, type RootCauseAction, type RootCauseTreeLabels, type RootCauseTreeProps, type RowMoveTo, type RowOrder, type Rule, type RuleAction, type RuleActionDef, type RuleActionParam, type RuleBuilderLabels, type RuleBuilderProps, type RuleCondition, type RuleField, type RuleFieldType, type RuleGroup, type RuleInput, type RuleIssue, type RuleIssueCode, type RuleIssuePart, type RuleMode, type RuleNode, type RuleOperator, type RuleOption, type RuleSchema, type RuleTextTemplates, type RuleValue, type RunAgent, type RunDetailAction, type RunDetailRow, type RunDetailSection, type RunDetailStatus, type RunDetailStep, type RunDetailStepStatus, type RunHeadingLevel, type RunListGroup, type RunListItem, type RunMode, RunModeBadge, type RunModeBadgeProps, type RunNextAction, type RunQuestion, type RunSegments, type RunStatus, type RunTimeLine, type RunTone, type ScheduleMove, type SchedulePiece, type SchedulePin, type Slot as ScheduleSlot, type ScheduledRunsLabels, type ScheduledRunsProps, type ScheduledTask, type SentimentCycleLabels, type SentimentCycleProps, type SentimentDay, type SentimentMetric, type SentimentStage, type SeriesDef, type SeriesExplorerColumn, type SeriesExplorerLabels, type SeriesExplorerProps, type SeriesPoint, type SessionMinutes, type SideFilter, type SizingInput, type SizingIssue, type SizingMode, type SizingResult, type SmallMultiple, type SmallMultiplesProps, type SortSpec, type SortableTableColumn, type SortableTableProps, type SortableTableSort, type SpanMove, type SpanRow, type SpanStatus, type StageStats, type StatementItem, type StatementItemKind, type StatementMode, type StatementPeriod, type StatementTableLabels, type StatementTableProps, type StatementValue, type StatementValues, type StatusBarLabels, type StatusBarProps, type StatusItem, type StopCustody, type StrategyAction, type StrategyEntry, type StrategyLauncherLabels, type StrategyLauncherProps, type StrategyReportFormat, type StrategyReportLabels, type StrategyReportProperty, type StrategyReportPropertyGroup, type StrategyReportProps, type StrategyReportTab, type StrategyStatus, type SummaryAggregate, type SummaryColumn, type SunburstNode, type SunburstProps, type SurfaceSelection, type SwapAsset, type SwapPanelLabels, type SwapQuote, type SwapStatus, type SymbolGalaxyProps, type SymbolPart, type SymbolSearchDialogProps, type SymbolSearchItem, type SymbolSearchLabels, type SymbolSearchProps, type SymbolSearchQuery, type SymbolSearchSegment, type SymbolValue, type SystemMonitorLabels, type SystemMonitorMetric, type SystemMonitorProps, type TakerVolumePoint, type TimelineEvent, type TraceSpan, type TraceWaterfallLabels, type TraceWaterfallProps, type Trade, type TradeSide, type TradeTapeLabels, type TradeTapeProps, type TransmissionChainLabels, type TransmissionChainProps, UptimeBars, type UptimeBarsProps, type UptimeCell, type UptimeStatus, type UseRowOrderOptions, type WatchRow, type WhiteboardCardNode, type WhiteboardDirection, type WhiteboardDoc, type WhiteboardEdge, type WhiteboardGroupNode, type WhiteboardHypothesisNode, type WhiteboardLabels, type WhiteboardMetricNode, type WhiteboardNode, type WhiteboardNodeType, type WhiteboardNoteNode, type WhiteboardProps, type WorkspaceEntry, type WorkspaceLibraryProps, type WorkspaceOrder, type WorkspaceTab, type WorkspaceTabsLabels, type WorkspaceTabsProps, bindData, countConsensus, createLinkHub, dataField, dataPoint, linkedRows, nextDataSelection, uptimeShare, useDataLink };
