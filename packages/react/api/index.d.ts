// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { CnFunction } from "cn";
import { CSSProperties, ComponentProps, ElementType, HTMLAttributes, KeyboardEvent as KeyboardEvent$1, PointerEvent as PointerEvent$1, ReactElement, ReactNode, Ref, RefObject } from "react";
import { Accordion as Accordion$1, AccordionItem as AccordionItem$1, AccordionPanel, AccordionTrigger as AccordionTrigger$1 } from "@ui-sdk/react/accordion";
import { Severity, SeverityExt } from "./_shared/severity.js";
import { AlertDialog as AlertDialog$1, AlertDialogBackdrop, AlertDialogContent as AlertDialogContent$1, AlertDialogDescription as AlertDialogDescription$1, AlertDialogTitle as AlertDialogTitle$1, AlertDialogTrigger as AlertDialogTrigger$1 } from "@ui-sdk/react/alert-dialog";
import { VariantProps } from "class-variance-authority";
import { Checkbox as Checkbox$1 } from "@ui-sdk/react/checkbox";
import { Command as Command$1 } from "cmdk";
import { Dialog as Dialog$1, DialogBackdrop, DialogClose as DialogClose$1, DialogContent as DialogContent$1, DialogDescription as DialogDescription$1, DialogTitle as DialogTitle$1, DialogTrigger as DialogTrigger$1 } from "@ui-sdk/react/dialog";
import { ContextMenu as ContextMenu$1, DropdownMenu as DropdownMenu$1, Menubar as Menubar$1, NavigationMenu as NavigationMenu$1, Select as Select$1, Slider as Slider$1 } from "radix-ui";
import { Label as Label$1 } from "@ui-sdk/react/label";
import { HoverCard as HoverCard$1, HoverCardContent as HoverCardContent$1, HoverCardTrigger as HoverCardTrigger$1 } from "@ui-sdk/react/hover-card";
import { PopoverClose as PopoverClose$1, PopoverContent as PopoverContent$1, PopoverTrigger as PopoverTrigger$1 } from "@ui-sdk/react/popover";
import { Progress as Progress$1 } from "@ui-sdk/react/progress";
import { ScrollArea as ScrollArea$1, ScrollAreaScrollbar } from "@ui-sdk/react/scroll-area";
import { Separator as Separator$1 } from "@ui-sdk/react/separator";
import { Switch as Switch$1 } from "@ui-sdk/react/switch";
import { Tabs as Tabs$1, TabsList as TabsList$1, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { Toggle as Toggle$1, ToggleGroup as ToggleGroup$1 } from "@ui-sdk/react/toggle";
import { Tooltip as Tooltip$1, TooltipContent as TooltipContent$1, TooltipTrigger as TooltipTrigger$1 } from "@ui-sdk/react/tooltip";
import { AiInsightCard, AiInsightCardProps, InsightDriver, InsightMetric, LINK_GROUPS, Led, LedState, LinkGroup, MetricInsight, PortfolioRunFormat, PortfolioRunGrid, PortfolioRunGridProps, PortfolioRunLabels, PortfolioRunRow, PortfolioRunSummary, ReplayTransport, ReplayTransportLabels, ReplayTransportProps, RunMode, RunModeBadge, RunModeBadgeProps, RunStatus, UptimeBars, UptimeBarsProps, UptimeCell, UptimeStatus, ViewOption, ViewSwitcher, ViewSwitcherLabels, ViewSwitcherProps, uptimeShare } from "./_shared/ai-insight-card.js";
import { CalendarDayEvent, CalendarEventProps, CalendarEventSource, CalendarInsight } from "./_shared/calendar-events.js";
import { RowAction, RowActionMenuItems, RowActions, RowActionsProps, RowContextMenu, RowContextMenuProps, SymbolMenuInput, symbolMenu } from "./_shared/live-line.js";
import { CodeChip, CodeName, CompactValue, CompareBar, CompareBarProps, CompareBarSide, FactItem, FactList, FactListProps, HEAT_LEVELS, HeatStrip, HeatStripProps, LegacyQuoteRow, MarketBrowser, MarketBrowserLabels, MarketBrowserProps, MarketCategory, MarketRow, MarketSort, MiniChart, MiniChartProps, ParsedSymbolList, PeriodStrip, PeriodStripCell, PeriodStripProps, PeriodStripVariant, PriceTag, PriceTagProps, QuoteCard, QuoteCardLabels, QuoteCardProps, QuoteGroup, QuoteStrip, QuoteStripProps, QuoteTable, QuoteTableLabels, QuoteTableProps, QuoteTableRow, RangeBar, RangeBarProps, RatingGauge, RatingGaugeProps, RatingPanel, RatingPanelGauge, RatingPanelLabels, RatingPanelProps, RatingPanelTimeframe, RatingPanelVerdict, SparkAxis, Sparkline, SparklineProps, SparklineVariant, SymbolListEntry, SymbolMark, SymbolMarkProps, SymbolNote, SymbolNoteLabels, SymbolNoteProps, TREEMAP_H, TREEMAP_W, TickerItem, TickerTape, TickerTapeLabels, TickerTapeProps, Treemap, TreemapBlock, TreemapCell, TreemapClasses, TreemapItem, TreemapLayoutOptions, TreemapProps, UnitValue, colorStep, filterMarketRows, formatSymbolList, heatLevel, heatMax, layoutTreemap, parseSymbolList, rangeShare, ratingAngle, ratingZone, sparkPoints, sparkTone, symbolMarkLetters } from "./_shared/symbol-note.js";
import { FormatPrice, QuoteRow, QuoteTone, plainPrice, quoteTone, rowTone } from "./_shared/watchlist.js";
import { Tone } from "./_shared/index.js";
import { DataFields, DataLinkConfig, DataPoint, DataSelection, LINK_FIELDS, LinkField, LinkGroupProvider, LinkGroupState, LinkHub, bindData, createLinkHub, dataField, dataPoint, linkedRows, nextDataSelection, useDataLink, useLinkGroup, useLinkHub } from "./_shared/data-link.js";
import { Avatar as Avatar$1 } from "@ui-sdk/react/avatar";
import { Token as Mention, TokenInputValue, TokenInputValue as MentionValue, fromText as mentionsFromText, toText as mentionsToText } from "@ui-sdk/react/token-input";
import { DotAgentProps, DotAgentProps as DotAgentProps$1, DotAgentStep, DotCountdownProps, DotCountdownProps as DotCountdownProps$1, DotFieldProps, DotFieldProps as DotFieldProps$1, DotIdenticonProps, DotIdenticonProps as DotIdenticonProps$1, DotNumberProps, DotNumberProps as DotNumberProps$1, DotStep, formatTimeLeft, useDotSequence } from "@katana-ui/dots/react";
import { DOT_AGENT_STATES, DOT_AGENT_STATUSES, DOT_FIELD_PRESETS, DOT_FIELD_PRESET_NAMES, DOT_LAYOUTS, DOT_LOOKS, DOT_LOOK_NAMES, DOT_MORPHS, DOT_PATTERNS, DOT_PATTERN_NAMES, DOT_SHAPES, DOT_TONE_COLOR, DotAgentSpec, DotAgentStatus, DotCell, DotFieldConfig, DotFieldController, DotFieldOptions, DotFieldPreset, DotLattice, DotLayout, DotLookName, DotLookSpec, DotMorph, DotPattern, DotPreset, DotShape, DotStatus, DotStatusItem, DotTone, FieldInput, ImageToGridOptions, PatternDef, buildLattice, createDotField as createDotField$1, definePattern, ditherGrid, fromPresetJson, imageToGrid, pixelsToGray, resampleSeries, sampleField, toPresetJson } from "@katana-ui/dots";
import { PersistedStateOptions, StorageLike, readPersisted, usePersistedState } from "./_shared/use-persisted-state.js";
import { GaugeBar, GaugeBarClasses, GaugeBarProps, GaugeSegment, GaugeTone } from "./_shared/gauge-bar.js";
import { ChartStatusProps } from "./_shared/rating-text.js";
import "./_shared/tokens.js";
import { useScroll } from "motion/react";
import { Radio, RadioGroup as RadioGroup$1 } from "@ui-sdk/react/radio";
import { Collapsible as Collapsible$1, CollapsiblePanel, CollapsibleTrigger as CollapsibleTrigger$1 } from "@ui-sdk/react/collapsible";
/** 拼类名，后写的 Tailwind 类盖住前面冲突的（调用方传 className 能改样式）。 */
export declare const cn: CnFunction;
/**
 * 键盘焦点环：读 characteristics 的 --k-focused-*（颜色取全局焦点环 token --focus-ring，2px 实线，外移 2px，#471、#1943）。鼠标点击不画（focus-visible）。
 * 基础写 outline-0 而不是 outline-none：Tailwind 的 outline-none 会把 --tw-outline-style 设成 none，后面的 outline-2 就画不出来。
 * 菜单项这类贴边的行用 focusRingInset，环画在里面，免得被菜单的圆角与滚动裁掉。
 */
export declare const focusRing = "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:outline-offset-(--k-focused-outlineOffset) focus-visible:outline-(color:--k-focused-outlineColor)";
export declare const focusRingInset = "outline-0 focus-visible:outline-(length:--k-focused-outlineWidth) focus-visible:-outline-offset-2 focus-visible:outline-(color:--k-focused-outlineColor)";
/**
 * 悬停开合：鼠标停在触发器上 openDelay 毫秒后开，离开触发器与弹层 closeDelay 毫秒后收。
 * Radix 的菜单、弹层没有「悬停打开」（Base UI 的 openOnHover 有），这里补一个：open、onOpenChange 接到 Root，
 * hover 摊在触发器和弹层内容两处（指针从触发器移进弹层时，进入内容会取消待收的计时）。
 * 触屏不触发（照 Base UI openOnHover 只管鼠标与笔）。数字由调用方给：参照 Base UI 的 delay / closeDelay，各处原来的值。
 */
export declare function useHoverOpen({ openDelay, closeDelay }: {
  /** Milliseconds the pointer must rest on the trigger before it opens. */
  openDelay: number;
  /** Milliseconds after the pointer leaves the trigger and content before it closes. */
  closeDelay: number;
}): {
  open: boolean;
  /** 接 Root 的 onOpenChange：Esc、点外面、选了项收起时清掉待办的计时。 */
  onOpenChange: (next: boolean) => void;
  byHover: import("react").RefObject<boolean>;
  /**
   * 接菜单内容的 onCloseAutoFocus：悬停开的菜单收起时，焦点回到打开前的地方，而不是触发器。
   * Radix 的下拉菜单没有 onOpenAutoFocus，悬停打开时它仍会把焦点移进菜单，这里在收起时还回去。
   */
  onCloseAutoFocus: (event: Event) => void;
  hover: {
    onPointerEnter: (event: PointerEvent$1) => void;
    onPointerLeave: (event: PointerEvent$1) => void;
  };
};
/** 渲染静态预览用：里面的浮层内容（Tooltip、Popover、Dialog、菜单、Select 的内容）原地渲染。 */
export declare function InlineOverlays({ children }: {
  children: ReactNode;
}): import("react").JSX.Element;
/** 间距刻度名，从小到大。 */
declare const SPACE_STEPS: readonly ['space-hair', 'space-1', 'space-dense', 'space-2', 'space-3', 'space-4', 'space-5', 'space-6', 'space-8'];
/** 一个间距刻度名（如 `'space-3'`）。 */
type SpaceStep = (typeof SPACE_STEPS)[number];
/** 原语可以渲染成的元素：容器与列表的语义标签。 */
type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'main' | 'ul' | 'ol';
type ClusterProps = HTMLAttributes<HTMLElement> & {
  /**
   * Gap between children, both across and down, a spacing step name.
   * 块与块、行与行之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Cross-axis alignment of the children in a row.
   * 同一行里子节点的上下对齐。
   */
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch';
  /**
   * Main-axis distribution of the children in a row.
   * 同一行里子节点的左右分布。
   */
  justify?: 'start' | 'center' | 'end' | 'between';
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Cluster({ gap, align, justify, as: Tag, className, style, ...rest }: ClusterProps): import("react").JSX.Element;
/** 三档分量。 */
type Emphasis = 'hero' | 'standard' | 'compact';
type EmphasisProviderProps = {
  /**
   * The emphasis of everything inside.
   * 里面所有件的分量。
   */
  value: Emphasis;
  /** The content. */
  children?: ReactNode;
};
/** 给里面的件定分量；不包就是 standard。 */
export declare function EmphasisProvider({ value, children }: EmphasisProviderProps): import("react").JSX.Element;
/** 读最近一层 EmphasisProvider 给的分量；没有就是 standard。 */
export declare function useEmphasis(): Emphasis;
type GridProps = HTMLAttributes<HTMLElement> & {
  /**
   * Smallest width of a cell in pixels; as many columns as fit are used.
   * 每格的最小宽（px），放得下几列就几列。
   */
  min?: number;
  /**
   * Gap between cells, a spacing step name.
   * 格与格之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Grid({ min, gap, as: Tag, className, style, ...rest }: GridProps): import("react").JSX.Element;
type ReelProps = HTMLAttributes<HTMLElement> & {
  /**
   * Gap between children, a spacing step name.
   * 子节点之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Reel({ gap, as: Tag, className, style, tabIndex, ...rest }: ReelProps): import("react").JSX.Element;
type SidebarProps = HTMLAttributes<HTMLElement> & {
  /**
   * Which child is the narrow one: the first (start) or the last (end).
   * 哪一个子节点是窄的：第一个（start）还是最后一个（end）。
   */
  side?: 'start' | 'end';
  /**
   * Width of the narrow child: a spacing step name or a number of pixels.
   * 窄的那块的宽度：间距刻度名，或像素数（刻度最大 32，放不下一块侧栏，所以也收像素）。
   */
  sideWidth?: SpaceStep | number;
  /**
   * Smallest share of the container the wide child keeps before the two stack (0 to 1).
   * 宽的那块最少占容器的几成（0 到 1），再少就上下叠。
   */
  contentMin?: number;
  /**
   * Gap between the two children, a spacing step name.
   * 两块之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Sidebar({ side, sideWidth, contentMin, gap, as: Tag, className, style, ...rest }: SidebarProps): import("react").JSX.Element;
type StackProps = HTMLAttributes<HTMLElement> & {
  /**
   * Gap between children, a spacing step name.
   * 子节点之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Stack({ gap, as: Tag, className, style, ...rest }: StackProps): import("react").JSX.Element;
type SwitcherProps = HTMLAttributes<HTMLElement> & {
  /**
   * Container width in pixels below which all children stack.
   * 容器窄于它（px）时，所有子节点上下叠。
   */
  threshold?: number;
  /**
   * Gap between children, a spacing step name.
   * 子节点之间的间距，取间距刻度名。
   */
  gap?: SpaceStep;
  /**
   * Element to render.
   * 渲染成哪个元素。
   */
  as?: LayoutTag;
};
export declare function Switcher({ threshold, gap, as: Tag, className, style, ...rest }: SwitcherProps): import("react").JSX.Element;
export declare const RESTYLING = "data-k-restyling";
export declare const RESTYLE_ATTRIBUTES: readonly ['data-theme', 'data-updown', 'data-density'];
/** 给根节点装上监听；返回卸载函数。没有 document 的环境（SSR、单测）什么都不做。 */
export declare function installThemeRestyle(root?: HTMLElement | undefined): () => void;
type AccordionBase = Omit<ComponentProps<typeof Accordion$1>, 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'collapsible'>;
type AccordionProps = AccordionBase & ({
  /** One item open at a time. */
  type: 'single';
  /** The open item's value (controlled). */
  value?: string;
  /** The open item's value at first (uncontrolled). */
  defaultValue?: string;
  /** Called with the open item's value; an empty string once it closes. */
  onValueChange?: (value: string) => void;
  /** Lets the open item close itself. */
  collapsible?: boolean;
} | {
  /** Any number of items open. */
  type: 'multiple';
  /** The open items' values (controlled). */
  value?: string[];
  /** The open items' values at first (uncontrolled). */
  defaultValue?: string[];
  /** Called with the open items' values. */
  onValueChange?: (value: string[]) => void;
  collapsible?: never;
});
declare function Accordion({ type, value, defaultValue, onValueChange, collapsible, ...props }: AccordionProps): import("react").JSX.Element;
declare function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionItem$1>): import("react").JSX.Element;
declare function AccordionTrigger({ className, children, onKeyDown, onPointerDown, ...props }: Omit<ComponentProps<typeof AccordionTrigger$1>, 'children'> & {
  /** The heading's content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function AccordionContent({ className, children, ...props }: Omit<ComponentProps<typeof AccordionPanel>, 'children'> & {
  /** The panel's content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare const alertVariants: (props?: ({
  tone?: "danger" | "neutral" | "ok" | "warn" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Alert({ className, tone: toneProp, role, ...props }: ComponentProps<'div'> & {
  /** Color of the stripe and the icon: neutral (default), ok, warn or danger. `'default'` is the deprecated name of neutral. */
  tone?: Severity | 'default' | null;
}): import("react").JSX.Element;
declare function AlertTitle({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function AlertDescription({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
type ContentHandlers = {
  /** Called when Escape is pressed; call `preventDefault()` to keep it open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Called on a pointer press outside; call `preventDefault()` to keep it open. */
  onPointerDownOutside?: (event: Event) => void;
  /** Called when focus moves outside; call `preventDefault()` to keep it open. */
  onFocusOutside?: (event: Event) => void;
  /** Called on any interaction outside (pointer or focus); call `preventDefault()` to keep it open. */
  onInteractOutside?: (event: Event) => void;
};
/** Radix 式内容口子的类型：焦点与关闭回调、asChild、forceMount。 */
type CompatContent = ContentHandlers & {
  /** Called when focus moves into the content; preventDefault keeps focus where it is. */
  onOpenAutoFocus?: (event: Event) => void;
  /** Called when focus returns on close; preventDefault keeps focus where it is. */
  onCloseAutoFocus?: (event: Event) => void;
  /** Keep the content in the page while closed (hidden). */
  forceMount?: true;
  /** Merge the content's props onto its only child. */
  asChild?: boolean;
};
declare const buttonVariants: (props?: ({
  variant?: "danger" | "default" | "ghost" | "icon" | "link" | "primary" | null | undefined;
  size?: "icon" | "md" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type ButtonEffect = 'magnetic' | 'dot-morph' | 'clip-corners';
/**
 * Button height: sm or md (default); icon is the 28px square for icon-only buttons.
 * 尺寸统一 sm | md（体检 §4，G1）；icon 是形状（正方形），不是高度档，留着；'default' 是旧名，等于 md。
 */
type ButtonSize = 'sm' | 'md' | 'icon';
declare function Button({ className, variant, size: sizeProp, asChild, type, effect, magnetStrength, magnetRadius, pending, spinIcon, onClick, 'aria-disabled': ariaDisabled, children, ref, ...props }: ComponentProps<'button'> & Omit<VariantProps<typeof buttonVariants>, 'size'> & {
  /**
   * Height: sm is 26px, md (default) is 30px, icon is a 28px square. `'default'` is the deprecated name of md.
   */
  size?: ButtonSize | 'default' | null;
  /** Render the child element itself (a link, a menu trigger) instead of wrapping it in a button. */
  asChild?: boolean;
  /**
   * Optional hover effect from SmoothUI: magnetic leans toward the pointer, dot-morph stretches a leading dot into a bar, clip-corners cuts the corners wider.
   * 可选的悬停效果（改自 SmoothUI）：magnetic 朝指针偏、dot-morph 前面一颗点拉成竖条、clip-corners 四个角切口变大；dot-morph 不能与 asChild 同用。
   */
  effect?: ButtonEffect;
  /** How far a magnetic button leans: the fraction of the pointer offset it follows (0 to 1). */
  magnetStrength?: number;
  /** Distance in px from the button center within which a magnetic button reacts. */
  magnetRadius?: number;
  /**
   * The action is running. After 300ms a small spinner appears in place (kept at least 500ms); the label and the width do not change.
   * While it runs a second press is swallowed (aria-disabled, still focusable), aria-busy is true, and the button is not greyed out.
   * 动作进行中：满 300ms 才在原地出转圈（出了至少留 500ms），字与宽度不变；期间再按无效（aria-disabled，仍可聚焦），aria-busy=true，不灰。asChild 时只有 aria 与吞掉传给 Button 的 onClick，没有转圈（子元素自己的点击处理不归这里管）。
   */
  pending?: boolean;
  /**
   * Use with pending when the button's own icon already means the action (refresh, sync): that icon turns from the press, at least one whole turn, and stops on a whole turn; no separate spinner.
   * 按钮自己的图标就是动作（刷新、同步）：pending 时转它自己，按下立刻转，至少一整圈、停在整圈上，不另出转圈。
   */
  spinIcon?: boolean;
}): import("react").JSX.Element;
declare function AlertDialog({ onOpenChange, ...props }: Omit<ComponentProps<typeof AlertDialog$1>, 'onOpenChange'> & {
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
}): import("react").JSX.Element;
declare function AlertDialogTrigger({ asChild, children, ...props }: Omit<ComponentProps<typeof AlertDialogTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
/** 以前 Radix 的 Portal；UI SDK 的浮层在顶层，不需要它，留着是为了对外的导出不变。 */
declare function AlertDialogPortal({ children }: {
  children?: ReactNode;
}): ReactNode;
declare function AlertDialogOverlay({ className, ...props }: Omit<ComponentProps<typeof AlertDialogBackdrop>, 'render'>): import("react").JSX.Element;
/**
 * 确认对话框本体。size：default 与 Dialog 同宽（560，OpenMarket 高级设置实测）；sm 是 320，取 shadcn alert-dialog 的 sm 尺寸（max-w-xs），
 * 给一句话就说得清的确认（删一行、撤一张单）。窄屏两档四边都留 16（#382 浮层避让）。
 * 关闭后焦点：有触发器回触发器；由代码打开的回到打开前拿着焦点的元素（UI SDK 的 finalFocus 默认）。
 */
declare function AlertDialogContent({ className, overlayClassName, size, onOpenAutoFocus, onCloseAutoFocus, onEscapeKeyDown, forceMount, asChild, children, ...props }: Omit<ComponentProps<typeof AlertDialogContent$1>, 'render' | 'children' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'inline'> & CompatContent & {
  /** The content. */
  children?: ReactNode;
  /** Width: default is 560px like Dialog, sm is 320px for a one-line confirmation. */
  size?: 'default' | 'sm';
  /** Extra class name on the backdrop. */
  overlayClassName?: string;
}): import("react").JSX.Element;
declare function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function AlertDialogBody({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function AlertDialogTitle({ className, ...props }: Omit<ComponentProps<typeof AlertDialogTitle$1>, 'render'>): import("react").JSX.Element;
declare function AlertDialogDescription({ className, ...props }: Omit<ComponentProps<typeof AlertDialogDescription$1>, 'render'>): import("react").JSX.Element;
/** 确认钮：画成我们的 Button。variant 默认 primary；删除、平仓、撤单这类不可撤回的用 danger。 */
declare function AlertDialogAction({ variant, ...props }: Omit<ComponentProps<typeof Button>, 'variant'> & {
  /** Button style: primary by default, danger for an action that cannot be undone. */
  variant?: 'primary' | 'danger' | 'default';
}): import("react").JSX.Element;
/** 取消钮：打开时焦点落在它上面。Esc 关掉对话框但不点它：取消要做的事写在 AlertDialog 的 onOpenChange 里。 */
declare function AlertDialogCancel({ ...props }: ComponentProps<typeof Button>): import("react").JSX.Element;
declare const cardVariants: (props?: ({
  variant?: "ghost" | "primary" | "secondary" | "tertiary" | null | undefined;
  interactive?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Card({ className, variant, interactive, asChild, ...props }: ComponentProps<'div'> & VariantProps<typeof cardVariants> & {
  /** Render the single child (an a or a button, so the whole card is one target) with the card skin. */
  asChild?: boolean;
}): import("react").JSX.Element;
/** Title, description and an optional action in the top-right corner. */
declare function CardHeader({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function CardTitle({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function CardDescription({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** Sits in the header's top-right corner (a menu button, a small toggle). */
declare function CardAction({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function CardContent({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function CardFooter({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function Checkbox({ className, indicator, ...props }: ComponentProps<typeof Checkbox$1> & {
  /**
   * Mark inside the box: the default 6px square, or a tick (and dash when indeterminate) that draws itself with a stroke.
   * 框里的符号：默认 6px 方块；check 是一笔写出来的勾（半选是横杠），改自 SmoothUI checkbox。
   */
  indicator?: 'square' | 'check';
}): import("react").JSX.Element;
declare function Dialog({ onOpenChange, ...props }: Omit<ComponentProps<typeof Dialog$1>, 'onOpenChange'> & {
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
}): import("react").JSX.Element;
declare function DialogTrigger({ asChild, children, ...props }: Omit<ComponentProps<typeof DialogTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
/** 以前 Radix 的 Portal；UI SDK 的浮层在顶层，不需要它，留着是为了对外的导出不变。 */
declare function DialogPortal({ children }: {
  children?: ReactNode;
}): ReactNode;
declare function DialogClose({ asChild, children, ...props }: Omit<ComponentProps<typeof DialogClose$1>, 'render' | 'children'> & {
  /** Merge the close button's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function DialogOverlay({ className, ...props }: Omit<ComponentProps<typeof DialogBackdrop>, 'render'>): import("react").JSX.Element;
/**
 * 对话框本体。带了 closeLabel 就在标题栏右上角画一个关闭钮（读屏器读这个名字）；包里不放文案，名字由调用方传。
 * bare：不带皮肤也不带位置（居中、宽度、背景、边、阴影都不给），只有层级与入场的挂钩（data-bare，入场动效由调用方的样式用 --k-in-* 变量配，见 theme/motion.css）；
 * 命令搜索、指标库、品种搜索这类自带整套外观的浮层用它。overlayClassName 改背板的样子。
 * 关闭后焦点去哪：要自己指定就传 onCloseAutoFocus（Radix 的写法：event.preventDefault() 后自己 focus）；不传是回到触发器，没有触发器时回到打开前拿着焦点的元素（UI SDK 的 finalFocus 默认）。
 */
declare function DialogContent({ className, overlayClassName, children, closeLabel, bare, onOpenAutoFocus, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, forceMount, asChild, ...props }: Omit<ComponentProps<typeof DialogContent$1>, 'render' | 'children' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'inline'> & CompatContent & {
  /** The content. */
  children?: ReactNode;
  /** When given, draws a close button at the top right of the title bar and uses this as its accessible name. */
  closeLabel?: string;
  /** Skip the skin and the position; the caller's class names style the content. */
  bare?: boolean;
  /** Extra class name on the backdrop. */
  overlayClassName?: string;
}): import("react").JSX.Element;
declare function DialogHeader({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function DialogBody({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function DialogFooter({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** bare：不带标题的皮肤（只要 aria 关系），字样由调用方的类名给——自带整套外观的浮层、设置窗左栏的窗名用。 */
declare function DialogTitle({ className, bare, ...props }: Omit<ComponentProps<typeof DialogTitle$1>, 'render'> & {
  /** Skip the title style. */
  bare?: boolean;
}): import("react").JSX.Element;
declare function DialogDescription({ className, bare, ...props }: Omit<ComponentProps<typeof DialogDescription$1>, 'render'> & {
  /** Skip the description style. */
  bare?: boolean;
}): import("react").JSX.Element;
declare function Command({ className, ...props }: ComponentProps<typeof Command$1>): import("react").JSX.Element;
/** 命令面板对话框：title 与 description 读屏用（不显示），所以必填；内容放 CommandInput、CommandList。 */
declare function CommandDialog({ title, description, children, className, commandProps, ...props }: ComponentProps<typeof Dialog> & {
  /** Title for screen readers (not shown, required). */
  title: string;
  /** Description for screen readers (not shown, required). */
  description: string;
  /** Extra class name on the dialog content. */
  className?: string;
  /** Props passed to the Command inside. */
  commandProps?: ComponentProps<typeof Command$1>;
}): import("react").JSX.Element;
declare function CommandInput({ className, ...props }: ComponentProps<typeof Command$1.Input>): import("react").JSX.Element;
declare function CommandList({ className, ...props }: ComponentProps<typeof Command$1.List>): import("react").JSX.Element;
declare function CommandEmpty({ className, ...props }: ComponentProps<typeof Command$1.Empty>): import("react").JSX.Element;
declare function CommandGroup({ className, ...props }: ComponentProps<typeof Command$1.Group>): import("react").JSX.Element;
declare function CommandSeparator({ className, alwaysRender, ...props }: ComponentProps<'div'> & {
  /** Keep the line while a search is typed (cmdk hides separators during a search by default). */
  alwaysRender?: boolean;
}): import("react").JSX.Element | null;
declare function CommandItem({ className, ...props }: ComponentProps<typeof Command$1.Item>): import("react").JSX.Element;
declare function CommandShortcut({ className, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
/** 可用高度取 Radix Popper 给的 --radix-popper-available-height（Radix 菜单）或 UI SDK 写在内容上的 --available-height（Popover 的 menu 皮肤），都已扣 16px 边距与固定栏（lib/overlay-room.ts）；放不下内部滚动，截断边渐隐（k-fade，#382）。 */
export declare const menuContainerClass = "k-pop k-fade k-mat-overlay k-text-body z-50 max-h-[var(--radix-popper-available-height,var(--available-height))] min-w-[180px] overflow-x-hidden overflow-y-auto p-1.5 leading-none text-(color:--k-content-body-foreground) outline-0";
export declare const menuRowClass: string;
export declare const menuSeparatorClass = "k-pop-sep -mx-1.5 my-1 h-px bg-(--k-overlay-borderColor)";
/** 行里的文字（带图标时图标在它前面）：占满剩下的宽，把快捷键、提示推到右端。 */
export declare function MenuItemLabel({ className, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
/** 图标列：固定 16px 宽，没有图标的行文字缩进同样的量（theme/menu.css）。 */
export declare function MenuItemIcon({ className, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
/** 行尾的小字提示（「未实装」之类）。 */
export declare function MenuItemHint({ className, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
/** 勾选列：固定 10px 宽，勾是强调色；没有勾的行不占这一列（theme/menu.css 把它们的文字对齐过来）。 */
export declare function MenuCheckColumn({ children }: {
  children: ReactNode;
}): import("react").JSX.Element;
declare function ContextMenu({ ...props }: ComponentProps<typeof ContextMenu$1.Root>): import("react").JSX.Element;
declare function ContextMenuTrigger({ ...props }: ComponentProps<typeof ContextMenu$1.Trigger>): import("react").JSX.Element;
declare function ContextMenuPortal({ ...props }: ComponentProps<typeof ContextMenu$1.Portal>): import("react").JSX.Element;
declare function ContextMenuContent({ className, ...props }: ComponentProps<typeof ContextMenu$1.Content>): import("react").JSX.Element;
declare function ContextMenuGroup({ ...props }: ComponentProps<typeof ContextMenu$1.Group>): import("react").JSX.Element;
declare function ContextMenuItem({ className, variant, bare, ...props }: ComponentProps<typeof ContextMenu$1.Item> & {
  /** Style of the row: danger uses the danger text color. */
  variant?: 'default' | 'danger';
  /** Skip the row skin. */
  bare?: boolean;
}): import("react").JSX.Element;
declare function ContextMenuCheckboxItem({ className, children, bare, ...props }: ComponentProps<typeof ContextMenu$1.CheckboxItem> & {
  bare?: boolean;
}): import("react").JSX.Element;
declare function ContextMenuRadioGroup({ ...props }: ComponentProps<typeof ContextMenu$1.RadioGroup>): import("react").JSX.Element;
declare function ContextMenuRadioItem({ className, children, ...props }: ComponentProps<typeof ContextMenu$1.RadioItem>): import("react").JSX.Element;
declare function ContextMenuLabel({ className, ...props }: ComponentProps<typeof ContextMenu$1.Label>): import("react").JSX.Element;
declare function ContextMenuSeparator({ className, ...props }: ComponentProps<typeof ContextMenu$1.Separator>): import("react").JSX.Element;
declare function ContextMenuShortcut({ ...props }: ComponentProps<'kbd'>): import("react").JSX.Element;
declare function ContextMenuSub({ open, defaultOpen, onOpenChange, ...props }: ComponentProps<typeof ContextMenu$1.Sub>): import("react").JSX.Element;
declare function ContextMenuSubTrigger({ className, children, ...props }: ComponentProps<typeof ContextMenu$1.SubTrigger>): import("react").JSX.Element;
declare function ContextMenuSubContent({ className, sideOffset, alignOffset, onEscapeKeyDown, onFocusOutside, ref, ...props }: ComponentProps<typeof ContextMenu$1.SubContent>): import("react").JSX.Element;
declare function DropdownMenu({ open: openProp, defaultOpen, onOpenChange, closeOnScroll, ...props }: ComponentProps<typeof DropdownMenu$1.Root> & {
  /** Closes the menu when the page or a container holding its trigger scrolls. */
  closeOnScroll?: boolean;
}): import("react").JSX.Element;
declare function DropdownMenuPortal({ ...props }: ComponentProps<typeof DropdownMenu$1.Portal>): import("react").JSX.Element;
declare function DropdownMenuTrigger({ ref, ...props }: ComponentProps<typeof DropdownMenu$1.Trigger>): import("react").JSX.Element;
/**
 * morph：菜单从触发按钮本身长出来、盖住按钮，收起时缩回按钮（图标按钮展开成菜单，theme/continuity.css、lib/trigger-morph.ts）。
 * 给工具条上的单个图标按钮用；带文字的按钮、表格里一排的按钮照常从下面弹出。
 */
declare function DropdownMenuContent({ className, sideOffset, morph, ...props }: ComponentProps<typeof DropdownMenu$1.Content> & {
  /** Grow the menu out of its trigger button (covering it) and shrink it back on close, instead of popping up beside it. */
  morph?: boolean;
}): import("react").JSX.Element;
declare function DropdownMenuGroup({ ...props }: ComponentProps<typeof DropdownMenu$1.Group>): import("react").JSX.Element;
/** bare：不带菜单行的皮肤，样子全由调用方的类名给（右边的图钉列、布局缩略图这类不是文字行的项）。 */
declare function DropdownMenuItem({ className, variant, bare, ...props }: ComponentProps<typeof DropdownMenu$1.Item> & {
  /** Style of the row: danger uses the danger text color. */
  variant?: 'default' | 'danger';
  /** Skip the row skin. */
  bare?: boolean;
}): import("react").JSX.Element;
/** 勾选项：默认带勾选列（勾是 ✓，未勾时留空占着宽度）；bare 不带皮肤也不带勾选列（图钉、星标这类用图标表示开关的项）。 */
declare function DropdownMenuCheckboxItem({ className, children, bare, ...props }: ComponentProps<typeof DropdownMenu$1.CheckboxItem> & {
  /** Skip the row skin. */
  bare?: boolean;
}): import("react").JSX.Element;
declare function DropdownMenuRadioGroup({ ...props }: ComponentProps<typeof DropdownMenu$1.RadioGroup>): import("react").JSX.Element;
/** variant="bare"：同勾选项的 bare，不带皮肤也不带勾选列（一排图标里选一个）。 */
declare function DropdownMenuRadioItem({ className, children, variant, ...props }: ComponentProps<typeof DropdownMenu$1.RadioItem> & {
  /** bare skips the row skin and the check column. */
  variant?: 'default' | 'bare';
}): import("react").JSX.Element;
declare function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof DropdownMenu$1.Label>): import("react").JSX.Element;
declare function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof DropdownMenu$1.Separator>): import("react").JSX.Element;
declare function DropdownMenuShortcut({ ...props }: ComponentProps<'kbd'>): import("react").JSX.Element;
declare function DropdownMenuSub({ open, defaultOpen, onOpenChange, ...props }: ComponentProps<typeof DropdownMenu$1.Sub>): import("react").JSX.Element;
declare function DropdownMenuSubTrigger({ className, children, ...props }: ComponentProps<typeof DropdownMenu$1.SubTrigger>): import("react").JSX.Element;
declare function DropdownMenuSubContent({ className, sideOffset, alignOffset, onEscapeKeyDown, onFocusOutside, ref, ...props }: ComponentProps<typeof DropdownMenu$1.SubContent>): import("react").JSX.Element;
/** 调用方能改 slot 名（Radix 时代 `{...props}` 在后，写 data-slot 就能盖掉默认名；UI SDK 的件把自己的名字写在最后，所以换成 render 写回）。 */
type SlotOverride = {
  /** Replaces the default data-slot name, which styles and selectors key on. */
  'data-slot'?: string;
};
declare function Label({ className, 'data-slot': slot, ...props }: ComponentProps<typeof Label$1> & SlotOverride): import("react").JSX.Element;
declare const fieldVariants: (props?: ({
  orientation?: "horizontal" | "vertical" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Field({ className, orientation, invalid, disabled, shakeOnInvalid, ...props }: ComponentProps<'div'> & VariantProps<typeof fieldVariants> & {
  /** Turns the label to the danger color, marks the control aria-invalid and shows FieldError. */
  invalid?: boolean;
  /** Dims the label to 45% and disables the control. */
  disabled?: boolean;
  /**
   * Shake the whole field once (3px) when it turns invalid.
   * 变成无效的那一刻左右抖一下（改自 SmoothUI form 的 shake，幅度压小）。
   */
  shakeOnInvalid?: boolean;
}): import("react").JSX.Element;
/** 控件要展开的属性：id 对上标签，aria-describedby 指向渲染着的说明与错误，invalid 时 aria-invalid。在 Field 外面调用返回空对象。 */
declare function useFieldControl(): {};
declare function FieldSet({ className, ...props }: ComponentProps<'fieldset'>): import("react").JSX.Element;
declare function FieldLegend({ className, ...props }: ComponentProps<'legend'>): import("react").JSX.Element;
declare function FieldGroup({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** 标签 + 说明的一栏（horizontal 的 Field 里放在左边）。 */
declare function FieldContent({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function FieldLabel({ className, ...props }: ComponentProps<typeof Label>): import("react").JSX.Element;
declare function FieldDescription({ className, id, ...props }: ComponentProps<'p'>): import("react").JSX.Element;
/** How an error takes its room: expand opens from zero height, line keeps one line reserved even without an error. */
type FieldErrorReserve = 'expand' | 'line';
/**
 * 错误：Field 的 invalid 为真（在 Field 外面用时 children 非空）才算「有错」；children 是调用方写的话。
 * 不在流里瞬间挂载（#352，文档站「设计决策 · 状态切换」的报错样板）：一直渲染，两种占地方式——
 *   expand（默认）：grid-template-rows 0fr → 1fr 撑开，展开 --dur-snappy / --ease-snappy、收起 --dur-exit / --ease-exit（theme/form-motion.css）；
 *     收起时留着上一条错误的字一起收，收完 visibility: hidden；父级的 gap 由 --k-reveal-gap 抵掉、挪进撑开的高度里，没错时不多占一条缝。
 *   line：预留一行（min-height: 1lh），没错时 visibility: hidden，出错时下面一动不动。
 * role=alert、id 与 aria-describedby 只在真有错时挂上；没错时整块 aria-hidden。
 */
declare function FieldError({ className, id, children, reserve, ...props }: ComponentProps<'div'> & {
  /**
   * How the error takes its room: 'expand' (default) opens from zero height and closes back; 'line' keeps one line reserved and only toggles visibility.
   * Neither pushes the layout in a single frame.
   */
  reserve?: FieldErrorReserve;
}): import("react").JSX.Element;
/** 字段之间的分隔线；有 children 时线中间写一小段字（「或」之类，调用方给）。 */
declare function FieldSeparator({ children, className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function Popover({ open: openProp, defaultOpen, onOpenChange, closeOnScroll, modal, children }: {
  /** Whether the popover is open (controlled). */
  open?: boolean;
  /** Whether it starts open (uncontrolled). */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Closes the popover when the page or a container holding its trigger scrolls, so it never floats away open. */
  closeOnScroll?: boolean;
  /** Whether the rest of the page is inert while it is open; false by default. */
  modal?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function PopoverTrigger({ asChild, children, ref, ...props }: Omit<ComponentProps<typeof PopoverTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child instead of rendering a button. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function PopoverClose({ asChild, children, ...props }: Omit<ComponentProps<typeof PopoverClose$1>, 'render' | 'children'> & {
  /** Merge the close button's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare const skin: {
  readonly panel: 'k-mat-overlay k-fade k-text-body z-50 max-h-(--available-height) w-72 overflow-y-auto p-3 text-(color:--k-content-body-foreground) outline-0';
  readonly menu: "k-pop k-fade k-mat-overlay k-text-body z-50 max-h-[var(--radix-popper-available-height,var(--available-height))] min-w-[180px] overflow-x-hidden overflow-y-auto p-1.5 leading-none text-(color:--k-content-body-foreground) outline-0";
  readonly bare: 'z-50 outline-0';
};
/**
 * Surface of a popover or hover card: `glass` follows the theme (Graphite draws translucent blurred glass, Console a solid fill);
 * `solid` always draws the opaque overlay fill with no blur, for data cards over tables where numbers would show through.
 */
type OverlayMaterial = 'glass' | 'solid' | 'window';
/** Radix 式的内容口子（见 lib/radix-compat.tsx），加两个 Radix Popper 的选项：不再起作用，留着是为了调用方不用改。 */
type PopoverCompat = CompatContent & {
  /** Hide while the anchor is scrolled under a sticky bar or out of view (only matters with closeOnScroll off); on by default. */
  hideWhenDetached?: boolean;
  /** Whether the popover flips to stay on screen; always on. */
  avoidCollisions?: boolean;
};
declare function PopoverContent({ className, align, sideOffset, appearance, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, onOpenAutoFocus, onCloseAutoFocus, forceMount, asChild, hideWhenDetached, avoidCollisions: _avoidCollisions, children, ref, ...props }: Omit<ComponentProps<typeof PopoverContent$1>, 'render' | 'children' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'inline' | 'anchor'> & PopoverCompat & {
  /**
   * How the popup looks: `variant` is its skin (`panel` default, `menu`, `bare`); `material` is its surface —
   * `glass` follows the theme, `solid` always draws the opaque overlay fill with no blur (data cards over tables);
   * `window` is the denser glass of dialogs, for large settings windows.
   */
  appearance?: {
    variant?: keyof typeof skin;
    material?: OverlayMaterial;
  };
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function PopoverAnchor({ asChild, children, ref, ...props }: ComponentProps<'div'> & {
  asChild?: boolean;
}): import("react").ReactElement<any, string | import("react").JSXElementConstructor<any>>;
declare function PopoverHeader({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function PopoverTitle({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function PopoverDescription({ className, ...props }: ComponentProps<'p'>): import("react").JSX.Element;
declare function HoverCard({ openDelay, closeDelay, ...props }: Omit<ComponentProps<typeof HoverCard$1>, 'delay' | 'closeDelay'> & {
  /** Milliseconds the pointer rests before it opens. */
  openDelay?: number;
  /** Milliseconds before it closes once the pointer leaves. */
  closeDelay?: number;
}): import("react").JSX.Element;
declare function HoverCardTrigger({ asChild, children, ...props }: Omit<ComponentProps<typeof HoverCardTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function HoverCardContent({ className, align, sideOffset, material, ref, ...props }: Omit<ComponentProps<typeof HoverCardContent$1>, 'render'> & {
  /** Surface: `glass` follows the theme; `solid` is opaque with no blur (data cards over tables). */
  material?: Exclude<OverlayMaterial, 'window'>;
}): import("react").JSX.Element;
declare const dropdown: {
  readonly Item: typeof DropdownMenuItem;
  readonly CheckboxItem: typeof DropdownMenuCheckboxItem;
  readonly Separator: typeof DropdownMenuSeparator;
  readonly Label: typeof DropdownMenuLabel;
  readonly Group: typeof DropdownMenuGroup;
  readonly Sub: typeof DropdownMenuSub;
  readonly SubTrigger: typeof DropdownMenuSubTrigger;
  readonly SubContent: typeof DropdownMenuSubContent;
};
declare const context: {
  readonly Item: typeof ContextMenuItem;
  readonly CheckboxItem: typeof ContextMenuCheckboxItem;
  readonly Separator: typeof ContextMenuSeparator;
  readonly Label: typeof ContextMenuLabel;
  readonly Group: typeof ContextMenuGroup;
  readonly Sub: typeof ContextMenuSub;
  readonly SubTrigger: typeof ContextMenuSubTrigger;
  readonly SubContent: typeof ContextMenuSubContent;
};
/** 当前菜单（下拉或右键）对应的一套项零件：数据驱动的菜单渲染（MenuEntries、面板目录）在两种菜单里共用同一份代码。 */
export declare function useMenuParts(): typeof dropdown | typeof context;
declare const inputVariants: (props?: ({
  size?: "md" | "sm" | null | undefined;
  multiline?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * Text field height: sm or md (default).
 * 尺寸统一 sm | md（体检 §4，G1）；'default' 是旧名，等于 md。
 */
type InputSize = 'sm' | 'md';
declare function Input({ className, size: sizeProp, floatingLabel, caption, unit, align, wrapperClassName, id, ...props }: Omit<ComponentProps<'input'>, 'size'> & {
  /** Height: sm is 26px, md (default) is 30px; `'default'` is the deprecated name of md. */
  size?: InputSize | 'default' | null;
  /**
   * Label that rests inside the box like a placeholder and floats into a 14px band above it on focus or when there is a value; the placeholder prop is ignored.
   * 浮动标签：静止时盖在框里，聚焦或有内容时缩小升到框上面一条 14px 的留白里（改自 SmoothUI float-input）；传了它，placeholder 不显示。
   */
  floatingLabel?: string;
  /**
   * Label inside the box on the left (a string becomes a real label for the input; a node, such as a select, is rendered as is and needs its own accessible name).
   * 框内左边的标签（字串会成为这个输入框的 label；传节点——比如填法下拉——原样画，读屏名自己给）。与 NumberInput 的 caption 同名同意。
   */
  caption?: ReactNode;
  /** Unit inside the box on the right, such as USDT or ×. 框内右边的单位。 */
  unit?: string;
  /** Text alignment of the value; with caption or unit the value is usually `end`, right next to the unit. */
  align?: 'start' | 'end';
  /** Extra class name on the outer box when caption or unit is given (the box height, for example); `className` always goes to the input. */
  wrapperClassName?: string;
}): import("react").JSX.Element;
declare function Progress({ className, value, max, tone, ...props }: Omit<ComponentProps<typeof Progress$1>, 'value'> & {
  /**
   * Fill color: neutral (default), ok, warn or danger. Only changes the fill; do not rely on color alone for status, write text beside it.
   * `'default'` is the deprecated name of neutral.
   */
  tone?: Severity | 'default' | null;
  /**
   * From 0 to max; omitted or null is the indeterminate state.
   * 0 到 max；不给或 null 是不确定态。
   */
  value?: number | null;
}): import("react").JSX.Element;
declare function ScrollArea({ className, children, viewportClassName, type, ...props }: ComponentProps<typeof ScrollArea$1> & {
  /** Extra class name on the scrolling viewport inside. */
  viewportClassName?: string;
}): import("react").JSX.Element;
declare function ScrollBar({ className, orientation, ...props }: ComponentProps<typeof ScrollAreaScrollbar>): import("react").JSX.Element;
declare function Separator({ className, orientation, decorative, ...props }: ComponentProps<typeof Separator$1>): import("react").JSX.Element;
declare const sheetVariants: (props?: ({
  side?: "bottom" | "left" | "right" | "top" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Sheet({ onOpenChange, ...props }: Omit<ComponentProps<typeof Dialog$1>, 'onOpenChange'> & {
  /** Called when the sheet opens or closes. */
  onOpenChange?: (open: boolean) => void;
}): import("react").JSX.Element;
declare function SheetTrigger({ asChild, children, ...props }: Omit<ComponentProps<typeof DialogTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function SheetClose({ asChild, children, ...props }: Omit<ComponentProps<typeof DialogClose$1>, 'render' | 'children'> & {
  /** Merge the close button's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
/** 以前 Radix 的 Portal；UI SDK 的浮层在顶层，不需要它，留着是为了对外的导出不变。 */
declare function SheetPortal({ children }: {
  children?: ReactNode;
}): ReactNode;
declare function SheetOverlay({ className, ...props }: Omit<ComponentProps<typeof DialogBackdrop>, 'render'>): import("react").JSX.Element;
/** closeLabel：给了就在右上角画关闭钮（读屏读这个名字）；包里不放文案。 */
declare function SheetContent({ className, children, side, closeLabel, onOpenAutoFocus, onCloseAutoFocus, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, forceMount, asChild, ...props }: Omit<ComponentProps<typeof DialogContent$1>, 'render' | 'children' | 'initialFocus' | 'finalFocus' | 'keepMounted' | 'inline'> & CompatContent & VariantProps<typeof sheetVariants> & {
  /** The content. */
  children?: ReactNode;
  /** When given, draws a close button at the top right and uses this as its accessible name. */
  closeLabel?: string;
}): import("react").JSX.Element;
declare function SheetHeader({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function SheetBody({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function SheetFooter({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function SheetTitle({ className, ...props }: Omit<ComponentProps<typeof DialogTitle$1>, 'render'>): import("react").JSX.Element;
declare function SheetDescription({ className, ...props }: Omit<ComponentProps<typeof DialogDescription$1>, 'render'>): import("react").JSX.Element;
declare const selectTriggerVariants: (props?: import("class-variance-authority/types").ClassProp | undefined) => string;
/** 触发器上的小箭头：单选与多选共用，开时翻转（触发器 data-state=open）。 */
declare function SelectArrow(): import("react").JSX.Element;
declare const selectItemClass = "k-text-caption relative flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-inner)] px-2 py-1.5 leading-[1.4] whitespace-nowrap text-(color:--k-content-secondary-foreground) outline-0 transition-[background-color] duration-(--dur-hover) ease-(--ease-hover) select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:data-[state=unchecked]:bg-(--k-selectable-background-hover) data-[state=checked]:bg-(--k-selectable-background-selected) data-[state=checked]:font-semibold data-[state=checked]:text-(color:--k-content-primary-foreground)";
declare function Select(props: ComponentProps<typeof Select$1.Root>): import("react").JSX.Element;
declare function SelectValue(props: ComponentProps<typeof Select$1.Value>): import("react").JSX.Element;
declare function SelectTrigger({ className, children, ...props }: ComponentProps<typeof Select$1.Trigger>): import("react").JSX.Element;
declare function SelectContent({ className, children, container, ref, ...props }: ComponentProps<typeof Select$1.Content> & {
  /** Optional portal container; defaults to nearest ancestor `<dialog>` when inside one, otherwise `document.body`. */
  container?: ComponentProps<typeof Select$1.Portal>['container'];
}): import("react").JSX.Element;
declare function SelectItem({ className, leading, children, ...props }: ComponentProps<typeof Select$1.Item> & {
  /**
   * Content before the label (a color swatch, say); it is not shown in the trigger value.
   * 文字前面的东西（色带之类）；不进触发器上的值。
   */
  leading?: ReactNode;
}): import("react").JSX.Element;
declare function Slider({ className, value, min, max, step, thumbLabels, disabled, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, ...props }: Omit<ComponentProps<typeof Slider$1.Root>, 'value' | 'defaultValue' | 'orientation'> & {
  /**
   * One value per thumb; two values make a range.
   * 受控：每个把手一个值。
   */
  value: readonly number[];
  /**
   * Accessible name of each thumb (the name goes on the real slider element, not on the Root).
   * 每个把手的名字（读屏器读它；名字只放在真正的 slider 上，Root 是没有 role 的 span）。
   */
  thumbLabels?: readonly string[];
}): import("react").JSX.Element;
declare function Switch({ className, onKeyDown, ...props }: ComponentProps<typeof Switch$1>): import("react").JSX.Element;
declare function Tabs({ className, bare, activationMode, onValueChange, onKeyDownCapture, onPointerDownCapture, 'data-slot': slot, ...props }: Omit<ComponentProps<typeof Tabs$1>, 'activation' | 'value' | 'defaultValue' | 'onValueChange'> & {
  /** Skip the skin. */
  bare?: boolean;
  /** The selected tab's value (controlled). */
  value?: string;
  /** The selected tab's value at first (uncontrolled). */
  defaultValue?: string;
  /** Called with the chosen tab's value. */
  onValueChange?: (value: string) => void;
  /** automatic (default): arrow keys select as they move; manual: they only move focus, Enter or Space selects. */
  activationMode?: 'automatic' | 'manual';
} & SlotOverride): import("react").JSX.Element;
declare const tabsListVariants: (props?: ({
  variant?: "bare" | "default" | "line" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function TabsList({ className, variant, children, 'data-slot': slot, onKeyDown, ...props }: Omit<ComponentProps<typeof TabsList$1>, 'children'> & VariantProps<typeof tabsListVariants> & SlotOverride & {
  /** The tab triggers. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function TabsTrigger({ className, bare, children, 'data-slot': slot, ...props }: ComponentProps<typeof TabsTab> & SlotOverride & {
  /** Skip the skin. */
  bare?: boolean;
}): import("react").JSX.Element;
declare function TabsContent({ className, forceMount, ...props }: ComponentProps<typeof TabsPanel> & {
  /** Keep the panel in the page while it isn't selected (hidden then). */
  forceMount?: true;
}): import("react").JSX.Element;
declare const toggleGroupVariants: (props?: ({
  size?: "md" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare const toggleItemVariants: (props?: ({
  size?: "md" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * Segmented control size: md is the bordered settings style, sm the 26px toolbar style.
 * 体检 §4：原来叫 variant（default | sm），其实是尺寸，改名 size（sm | md）；variant 留一个版本作兼容。
 */
type ToggleGroupSize = 'sm' | 'md';
declare function ToggleGroup({ className, size: sizeProp, variant, fullWidth, split, value, onValueChange, pillClassName, textClassName, children, ...props }: Omit<ComponentProps<typeof ToggleGroup$1>, 'children' | 'type' | 'multiple' | 'value' | 'defaultValue' | 'onValueChange'> & SlotOverride & {
  /** The content. */
  children?: ReactNode;
  /** Size: md (default) is the bordered settings style, sm is the 26px toolbar style. */
  size?: ToggleGroupSize;
  /**
   * Old name of size: 'default' is md, 'sm' is sm.
   * @deprecated Use `size`.
   */
  variant?: 'default' | 'sm';
  /**
   * Stretch the group to the full width and give every item an equal share.
   * 撑满整行，各项等分宽度。
   */
  fullWidth?: boolean;
  /**
   * Separate buttons, each with its own border and a small gap, instead of one shared container; the selected one is filled (no sliding pill). Pair with `tone` on the items for a buy / sell switch.
   * 各项分开成钮：不要共用的容器底与边，每项自带边、留小缝；选中的整格填色（没有滑块）。配合项上的 tone 做买卖开关。
   */
  split?: boolean;
  /**
   * Extra class name on the selected pill.
   * 选中块、文字外壳上额外挂的类（应用里的样式与测试按这两个类找它们）。
   */
  pillClassName?: string;
  /** Extra class name on the text wrapper. */
  textClassName?: string;
  /**
   * The selected item; null means none is selected.
   * null：一个都没选。
   */
  value: string | null;
  /** Called with the newly selected value. */
  onValueChange: (value: string) => void;
}): import("react").JSX.Element;
declare function ToggleGroupItem({ className, children, value, tone, ...props }: Omit<ComponentProps<typeof Toggle$1>, 'value' | 'children'> & {
  /** The content. */
  children?: ReactNode;
  /** The value of this item. */
  value: string;
  /**
   * Fill colour of the selected item in a `split` group: up (--pnl-up) or down (--pnl-down); follows the theme's red-up / green-down setting.
   * split 组里选中项的填色：up 取 --pnl-up，down 取 --pnl-down，随主题的红涨绿跌设置走。
   */
  tone?: 'up' | 'down';
}): import("react").JSX.Element;
declare const tooltipContentClass: string;
declare function TooltipProvider({ delayDuration, children }: {
  /** Milliseconds the pointer rests before a tooltip inside opens. */
  delayDuration?: number;
  /** Kept for compatibility; UI SDK decides how long the next tooltip opens at once. */
  skipDelayDuration?: number;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function Tooltip({ delayDuration, disableHoverableContent: _ignored, ...props }: Omit<ComponentProps<typeof Tooltip$1>, 'delay'> & {
  /** Kept for compatibility; a UI SDK tooltip never takes the pointer. */
  disableHoverableContent?: boolean;
  /** Milliseconds the pointer rests before it opens; the provider's value by default. */
  delayDuration?: number;
}): import("react").JSX.Element;
declare function TooltipTrigger({ asChild, children, ...props }: Omit<ComponentProps<typeof TooltipTrigger$1>, 'render' | 'children'> & {
  /** Merge the trigger's props onto its only child. */
  asChild?: boolean;
  /** The content. */
  children?: ReactNode;
}): import("react").JSX.Element;
declare function TooltipContent({ className, sideOffset, children, arrow, ref, ...props }: Omit<ComponentProps<typeof TooltipContent$1>, 'render'> & {
  /** Draw a small arrow pointing at the trigger's center; it stays on the center when the tooltip is shifted to fit (#382). 默认没有箭头（OpenMarket 的样子）。 */
  arrow?: boolean;
}): import("react").JSX.Element;
export declare function MultiSelect({ values, options, onValuesChange, empty, label, separator, width, triggerClassName, contentClassName }: {
  /** Ids of the selected options. */
  values: readonly string[];
  /**
   * Options as [id, label] pairs, shown and reported in this order.
   * [id, 显示的字]，按这个顺序显示与上报。
   */
  options: readonly (readonly [string, string])[];
  /** Called with the full list of selected ids after one option toggles. */
  onValuesChange: (values: string[]) => void;
  /**
   * Text on the trigger when nothing is selected.
   * 一个都没选时触发器上写的字。
   */
  empty: string;
  /** Accessible name of the trigger. */
  label?: string;
  /**
   * Text placed between the selected option names.
   * 已选项名字之间的分隔（例：中文的「、」）。
   */
  separator: string;
  /** Trigger width in px. */
  width?: number;
  /**
   * Extra class name on the trigger, for app styles and tests to find it.
   * 应用里的样式、测试按这两个类找触发器与弹层。
   */
  triggerClassName?: string;
  /** Extra class name on the popup, for app styles and tests to find it. */
  contentClassName?: string;
}): import("react").JSX.Element;
type RuleTipProps = {
  /**
   * Rule name, shown bold on the first line.
   * 规则名，第一行加粗。
   */
  name: string;
  /**
   * The rule as written (a filter expression); monospace and wraps anywhere.
   * 规则原文（筛选表达式），等宽，可在任意处折行。
   */
  expression: string;
  /**
   * Source or a one-line explanation, in secondary text; omitted when not given.
   * 出处或一句说明（次级字色）；不给不画。
   */
  note?: string;
  /**
   * Basis in small print, e.g. "Rule score · not backtested"; omitted when not given.
   * 口径小字（如「规则评分 · 未历史校准」）；不给不画。
   */
  basis?: string;
  /**
   * Which side the card opens on, bottom by default; it moves to another side when there is no room.
   * 卡出在哪一边，默认下方；放不下时自动换边。
   */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /**
   * The trigger (a tag, a badge, a button); the card's events are merged onto it, no wrapper is added. It needs its own accessible name.
   * 触发元素（标签、徽记、按钮）；事件合并到它身上，不多包一层。它要自带读屏名。
   */
  children: ReactElement;
  /** Extra class names on the card. */
  className?: string;
};
/** A hover card for a rule badge: name, the rule's expression in monospace, a note and the basis in small print. */
export declare function RuleTip({ name, expression, note, basis, side, children, className }: RuleTipProps): import("react").JSX.Element;
type ChipItem = {
  value: string;
  label: string;
  /** 命中数：写在芯片右边，等宽数字。 */
  count?: number;
  /**
   * A small mark before the label (a level meter, a color dot); decorative, hidden from screen readers.
   * 标签前的小记号（强度格、色点）；只是装饰，读屏不读（#434）。
   */
  lead?: ReactNode;
  disabled?: boolean;
};
/** Texts of ChipGroup (the package ships no text). */
type ChipGroupLabels = {
  /** Given: a clear button appears at the end while something is selected; its accessible name and title. 清除钮的读屏名与 title。 */
  clear?: string;
};
type ChipGroupProps = {
  items: readonly ChipItem[];
  /** 选中的 value（受控）。 */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** 整组的读屏名。 */
  label: string;
  /** multiple 可以选多个（默认）；single 最多一个。 */
  selection?: 'multiple' | 'single';
  /** Texts: clear (optional; no clear button without it). */
  labels?: ChipGroupLabels;
  /** Old name of labels.clear, kept for one release. @deprecated Use labels.clear. */
  clearLabel?: string;
  className?: string;
};
/** Facet filter chips: each chip is an aria-pressed toggle; multiple (default) or single selection, optional clear button. */
export declare function ChipGroup({ items, value, onValueChange, label, selection, labels, clearLabel: legacyClear, className }: ChipGroupProps): import("react").JSX.Element;
type FilterOperator = {
  value: string;
  label: string;
};
/** 预设条件：主文字 + 灰色副标题（TradingView 选股器过滤浮层的预设列表，主会话 2026-11-15 实测）。 */
type FilterPreset = {
  key: string;
  label: string;
  hint?: string;
  op: string;
  value: string;
};
type FilterField = {
  key: string;
  label: string;
  /** 「+」浮层里的分组名；不给归到末尾的未分组。 */
  group?: string;
  /** 值怎么输入：number / text。默认 number。 */
  input?: 'number' | 'text';
  operators: readonly FilterOperator[];
  presets?: readonly FilterPreset[];
  /** 一开始就在过滤条上。 */
  shown?: boolean;
};
type FilterCondition = {
  id: string;
  field: string;
  op: string;
  value: string;
  /** 来自预设时的名字，芯片上写它；手动设的写「运算符 值」。 */
  label?: string;
};
export declare function matchCondition(condition: Pick<FilterCondition, 'op' | 'value'>, cell: number | string | null | undefined): boolean;
/** 所有条件都满足（条件之间是「且」）；同一字段的多条也是且。getCell 按字段键取这一行的值。 */
export declare function applyFilters<Row>(rows: readonly Row[], conditions: readonly FilterCondition[], getCell: (row: Row, field: string) => number | string | null | undefined): Row[];
/** 芯片上写的一句话：预设写它的名字，手动的写「运算符 值」。 */
export declare function conditionText(condition: FilterCondition, field: FilterField): string;
type FilterBarLabels = {
  /** 整条的读屏名。 */
  bar: string;
  /** 「+」的读屏名与浮层标题。 */
  add: string;
  /** 「⋯」的读屏名。 */
  more: string;
  reset: string;
  search: string;
  noMatch: string;
  presets: string;
  manual: string;
  operator: string;
  value: string;
  apply: string;
  /** 从条上拿掉这个过滤。 */
  remove: string;
  /** 清除这个字段的条件。 */
  clear: string;
  back: string;
  otherGroup: string;
  /** 撤销 / 重做按钮的读屏名；两个都不传就没有这一对按钮（照 TradingView 选股器标题行的撤销重做，2026-11-15 实测）。 */
  undo?: string;
  redo?: string;
};
type FilterBarProps = {
  fields: readonly FilterField[];
  /** The conditions (controlled). */
  value: readonly FilterCondition[];
  /** Called with the new conditions (set, clear, remove, reset, undo, redo). */
  onValueChange?: (next: FilterCondition[]) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onChange?: (next: FilterCondition[]) => void;
  labels: FilterBarLabels;
  /** 条上一开始有哪些字段（键）；不给就取 field.shown 为真的，再没有就取前 6 个。 */
  defaultShown?: readonly string[];
  className?: string;
};
/** Screener filter row: one pill per field with presets and a manual operator + value; add, reset, undo and redo. */
export declare function FilterBar({ fields, value, onValueChange, onChange: legacyOnChange, labels, defaultShown, className }: FilterBarProps): import("react").JSX.Element;
type FontRole = 'ui' | 'cjk' | 'num' | 'mono';
type FontKind = 'system' | 'web' | 'local';
type FontOption = {
  id: string;
  label: string;
  /** CSS font-family 里写的名字（不含回退）。system 项为空，用默认栈。 */
  family: string;
  roles: readonly FontRole[];
  kind: FontKind;
  /** web 项：npm 包名（应用引它的 CSS）。 */
  pkg?: string;
  license?: string;
  note?: string;
};
export declare const FONT_CATALOG: readonly FontOption[];
type FontChoice = Record<FontRole, string>;
/** num 默认 'follow-ui'：数据字跟界面字体走（加 tnum）。 */
export declare const DEFAULT_FONTS: FontChoice;
export declare const fontsFor: (role: FontRole) => FontOption[];
/** 由选择算出要写到根节点上的字体变量；值等于默认时返回 undefined（不写）。 */
export declare function fontVariables(choice: FontChoice): Record<string, string | undefined>;
type RenderingSettingsValue = {
  /** grayscale：灰度平滑（默认）；system：交回系统默认（macOS 上可能是子像素）。 */
  smoothing: 'grayscale' | 'system';
  /** 网格、基线、柱子与格子吸到设备像素。 */
  pixelSnap: boolean;
  /** 全部文字档的字重加减，-60..+60，默认 0。 */
  weightAdjust: number;
  /** 全部文字档的字号缩放，0.85..1.3，默认 1；结果取整到整像素。 */
  textScale: number;
  /** 数字 0 带斜线。 */
  slashedZero: boolean;
  /** 中英混排按大写字母高度对齐汉字回退字体。 */
  cjkAdjust: boolean;
  /** 按角色选的字体（font-catalog.ts 的 id）。 */
  fonts: FontChoice;
};
export declare const DEFAULT_RENDERING: RenderingSettingsValue;
/** 把设置写到根节点（或给定节点）上；默认值对应的属性会移除，根节点保持干净。 */
export declare function applyRendering(value: RenderingSettingsValue, root?: HTMLElement): void;
/** 从根节点读回当前设置（没写过的项是默认值）。 */
export declare function readRendering(target?: HTMLElement): RenderingSettingsValue;
type RenderingSettingsLabels = {
  smoothing: string;
  smoothingHint: string;
  grayscale: string;
  system: string;
  pixelSnap: string;
  pixelSnapHint: string;
  weight: string;
  weightHint: string;
  scale: string;
  scaleHint: string;
  zero: string;
  zeroHint: string;
  cjk: string;
  cjkHint: string;
  /** No longer used: a one-item setting is a Switch, not an on / off segment. Kept for one release. @deprecated */
  on?: string;
  /** No longer used: see `on`. @deprecated */
  off?: string;
  reset: string;
  fonts: string;
  fontRoles: Record<FontRole, {
    title: string;
    hint: string;
  }>;
  followUi: string;
  kinds: {
    system: string;
    web: string;
    local: string;
  };
};
export declare const RENDERING_LABELS_ZH: RenderingSettingsLabels;
type RenderingSettingsProps = {
  /** The current settings (controlled). */
  value: RenderingSettingsValue;
  /** Called with the whole new settings object when any row changes or Reset is pressed. */
  onValueChange?: (next: RenderingSettingsValue) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onChange?: (next: RenderingSettingsValue) => void;
  /** Texts; defaults to RENDERING_LABELS_ZH. */
  labels?: RenderingSettingsLabels;
};
/**
 * Rendering settings panel: one row per setting (smoothing, pixel snap, weight, scale, slashed zero, CJK alignment, fonts).
 * 渲染设置面板：受控件，值由调用方保存；一般在 onValueChange 里调 applyRendering 并存盘。
 */
export declare function RenderingSettings({ value, onValueChange, onChange: legacyOnChange, labels }: RenderingSettingsProps): import("react").JSX.Element;
type SideNavItem = {
  id: string;
  label: ReactNode;
  href: string;
  /** 16px 图标（如 lucide 的图标）；同一组里有的有、有的没有时，没有的留出同宽的空位，字对齐。 */
  icon?: ReactNode;
  keywords?: string;
  title?: string;
};
type SideNavGroup = {
  id: string;
  title: string;
  icon?: ReactNode;
  items: readonly SideNavItem[];
};
/** Texts of SideNav. */
type SideNavLabels = {
  /** 搜索框的占位与读屏名；不给就不显示搜索框。 */
  search?: string;
  /** 搜索没有结果时的文字。 */
  empty?: string;
};
type SideNavProps = {
  groups: readonly SideNavGroup[];
  /** 当前项的 id。 */
  current?: string;
  /** 顶部（品牌、面包屑、收起按钮等）。 */
  header?: ReactNode;
  /** 底部（版本、链接等）。 */
  footer?: ReactNode;
  labels?: SideNavLabels;
  /** @deprecated Use `labels.search`; kept for one version. */
  searchLabel?: string;
  /** @deprecated Use `labels.empty`; kept for one version. */
  emptyLabel?: string;
  /** Shortcut that focuses the search box, registered with useHotkeys (Mod is ⌘ on Mac, Ctrl elsewhere); null for none. Defaults to Mod+K. */
  searchHotkey?: string | null;
  'aria-label'?: string;
};
/** 侧栏导航：分组链接 + 当前项轨迹 + 悬停轨迹 + 过滤框。 */
export declare function SideNav({ groups, current, header, footer, labels, searchLabel, emptyLabel, searchHotkey, ...rest }: SideNavProps): import("react").JSX.Element;
/** 字体变了（Web 字体加载完、换了渲染设置的字体、缩放改了 DPR）时清掉所有缓存。 */
export declare function resetTextMeasure(): void;
/**
 * 把一个 CSS 字体变量（如 --font-num）与字号字重拼成 canvas 认的 font 串，去掉 pretext 量不准的系统别名
 * （-apple-system、BlinkMacSystemFont、system-ui），留下第一个具名字体起的栈。
 */
export declare function fontFor(weight: number, sizePx: number, familyVar?: string, element?: Element): string;
/** 一行字的宽度（像素，像 CSS max-content）。letterSpacing 对应 CSS 的 letter-spacing（px，每个字后面都加，含最后一个）。 */
export declare function measureText(text: string, font: string, letterSpacing?: number): number;
/** 放不放得下：留 2px 余量（系统字体量出来的是估计值）。 */
export declare const fitsWidth: (text: string, font: string, maxWidth: number) => boolean;
/** 放不下就从尾巴截、加省略号（单行，给 SVG / canvas 用）。按字素截，不会截断表情或组合字。 */
export declare function truncateText(text: string, font: string, maxWidth: number, ellipsis?: string): string;
/** 多行折行（给 SVG 的 <tspan> 或 canvas 逐行画）：返回每行文字与宽度；maxLines 之后的折进最后一行并加省略号。 */
export declare function wrapText(text: string, font: string, maxWidth: number, lineHeight: number, maxLines?: number): {
  lines: {
    text: string;
    width: number;
  }[];
  height: number;
};
/** 一段字在给定宽度下的高度（给虚拟列表预先定行高，不用渲染出来量）。 */
export declare function textHeight(text: string, font: string, maxWidth: number, lineHeight: number): number;
/** 给文档（或 shadow root）装上委托监听；返回卸载函数。没有 document 的环境（SSR、单测）什么都不做。 */
export declare function installTruncationTitles(root?: Document | ShadowRoot | undefined): () => void;
/** 数值闪烁的时长；对应 --dur-flash。 */
export declare const LIVE_FLASH_MS = 600;
/** 新条目高亮的时长；对应 --dur-enter。 */
export declare const LIVE_ENTER_MS = 1200;
/** 重排位移的时长；对应 --dur-reorder。 */
export declare const LIVE_REORDER_MS = 240;
/** 同一格两次闪烁之间至少隔多久：行情密的时候不晃眼（节流，只在 JS 里，不是 CSS 变量）。 */
export declare const LIVE_FLASH_GAP_MS = 1000;
type FlashDirection = 'up' | 'down';
type ValueFlash = {
  /** 这一次变化的方向；没有变化、被节流、首次渲染、非数值时是 null；闪完（约 LIVE_FLASH_MS 后）自己回到 null。 */
  flash: FlashDirection | null;
  /** 每闪一次加一；放在元素的 key 上，CSS 动画才会重放。 */
  key: number;
};
/**
 * 数值变大返回 'up'、变小返回 'down'，并给一个递增的 key。
 * 首次渲染不闪；null、undefined、NaN、Infinity 不闪（下一个有效值也当作「首次」，不拿它跟没有的东西比）；
 * 同一实例 gapMs（默认 1 秒）内最多触发一次：窗口里的变化直接换值、不补闪（行情密时补闪只会拖尾，Bloomberg 的做法也是丢掉）。
 * enabled 为 false 时照常跟踪值，只是不闪。
 */
export declare function useValueFlash(value: number | null | undefined, { enabled, gapMs }?: {
  enabled?: boolean;
  gapMs?: number;
}): ValueFlash;
/**
 * 返回本次新出现的 id 集合：上一次渲染没有、这一次有的。
 * 首次渲染的全部算旧的，不高亮；高亮 LIVE_ENTER_MS（1200ms）后自动清掉；一个 id 走了又回来算新的。
 */
export declare function useEnterMarks(ids: readonly string[]): ReadonlySet<string>;
/**
 * 状态（字符串）变了，给一次性的 flash：key 每变一次加一（放在元素的 key 上让 CSS 动画重放），flash 在 LIVE_FLASH_MS 内为 true。
 * 首次渲染不闪；null、undefined 不算状态，也不闪。不节流：状态变化本来就少，每一次都该看见。
 */
export declare function useStatusFlash(status: string | null | undefined): {
  flash: boolean;
  key: number;
};
/**
 * ids 的顺序变了，让行用 FLIP（First-Last-Invert-Play）从旧位置平滑移到新位置，LIVE_REORDER_MS（240ms），缓动 --ease-snappy。
 * 子元素用 data-live-id 标识；没渲染的行（虚拟列表之外的）没有元素，跳过；新出现的行没有旧位置，也跳过（它走 useEnterMarks）。
 * 用 Web Animations API 的 element.animate，只动 transform，不改 DOM 顺序，也不占用元素的 className / style。
 * layout（可选，如行高）跟 ids 一起变时不播、直接到位：行在变高，只挪位置会让挪动中的行互相盖住（#552）。
 * 旧位置在顺序要变的那次渲染里量：这时 DOM 还没动，量到的就是眼前看到的（播到一半的行带着它此刻的位移，所以接着走不跳），
 * 顺序没变的提交一次都不量。以前每次提交都量，刚写完 DOM 就读，逼浏览器当场重算（切页时每张表一次）。
 */
export declare function useFlipList(containerRef: RefObject<HTMLElement | null>, ids: readonly string[], layout?: string | number): void;
type MotionPreferenceValue = 'full' | 'reduce' | 'system';
/** motion/react 的 reducedMotion：full 不看系统（never），reduce 一律减少（always），system 跟系统（user）。纯函数。 */
export declare const reducedMotionOf: (value: MotionPreferenceValue) => 'never' | 'always' | 'user';
/** 这一档在当前系统设置下算不算「减少」。纯函数。 */
export declare const isReduced: (value: MotionPreferenceValue, systemReduce: boolean) => boolean;
/**
 * Whether motion is reduced here: the nearest MotionPreference, else data-motion on the root element, else full (not reduced).
 * 这里要不要减少动态效果：先看最近的 MotionPreference，没有就看根元素上的 data-motion，都没有是 full（不减少）。
 */
export declare function useMotionReduced(): boolean;
type MotionPreferenceProps = {
  /**
   * full (default): full motion, ignoring the system setting; reduce: reduced motion; system: follow prefers-reduced-motion.
   * full（默认）：完整动效，不看系统；reduce：减少；system：跟系统。
   */
  value?: MotionPreferenceValue;
  /** The content that follows this preference. 跟这一档走的内容。 */
  children?: ReactNode;
};
/**
 * Sets the reduced-motion preference for everything inside: writes data-motion (CSS), configures motion/react and feeds useMotionReduced.
 * 给里面所有件定「减少动态效果」：写 data-motion（CSS 读）、配 motion/react 的 MotionConfig、给 useMotionReduced 上下文。外面包一层 display: contents，不占排版。
 */
export declare function MotionPreference({ value, children }: MotionPreferenceProps): import("react").JSX.Element;
type DateRange = {
  start: string;
  end: string;
};
type RangePreset = 'today' | 'week' | 'month' | 'ytd';
type WeekStart = 'mon' | 'sun';
type DateRangeLabels = {
  /** 起点、终点日期框的读屏名。 */
  start: string;
  end: string;
  /** 日历按钮的读屏名与日历弹层的名字。 */
  pickRange: string;
  calendar: string;
  previousMonth: string;
  nextMonth: string;
  /** 预设组的读屏名，与每个预设、「自定义」的字。 */
  presets: string;
  preset: Readonly<Record<RangePreset, string>>;
  custom: string;
};
/** commit="apply" 时多要的文案：脚上的状态字与两颗钮。 */
type DateRangeApplyLabels = {
  /** 状态字：还没点第一天。 */
  pickFirst: string;
  /** 状态字：已选 days 天（含首尾，数的是日历上高亮的格数）。带数字的文案一律传函数，英文要在里面处理单复数（1 day / 3 days）。 */
  selected: (days: number) => string;
  /** 脚上两颗钮的字。 */
  apply: string;
  clear: string;
};
type DateRangePickerBaseProps = CalendarEventProps & {
  /** The current range (inclusive YYYY-MM-DD pair); null means nothing picked. */
  value: DateRange | null;
  /** Called with a valid range once both ends are filled and start ≤ end (typing, calendar or a preset). */
  onValueChange?: (range: DateRange) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onValue?: (range: DateRange) => void;
  /** 今天（YYYY-MM-DD，按应用的显示时区算好）：预设从它算。 */
  today: string;
  /** 一周从哪天起，默认周一。 */
  weekStart?: WeekStart;
  /** 能选的最早、最晚日期（YYYY-MM-DD）。 */
  min?: string;
  max?: string;
  /** 给日期各段与日历的语言（顺序）：中文界面 zh-CN，英文界面 en-CA。 */
  locale: string;
  className?: string;
};
type DateRangePickerProps = DateRangePickerBaseProps & ({
  /** immediate（默认）：点完终点、点预设就上报并收起。apply：改动先放草稿，点「应用」才上报并收起，Esc 或点外面丢掉草稿。 */
  commit?: 'immediate';
  labels: DateRangeLabels & Partial<DateRangeApplyLabels>;
} | {
  commit: 'apply';
  labels: DateRangeLabels & DateRangeApplyLabels;
});
/** Date range field: two typed date fields, a two-month calendar and presets (today, this week, this month, year to date). */
export declare function DateRangePicker({ value, onValueChange, onValue: legacyOnValue, today, weekStart, min, max, commit, labels, locale, className, events, insight }: DateRangePickerProps): import("react").JSX.Element;
type TreeNode = {
  id: string;
  label: string;
  /** 字前面的图标。 */
  icon?: ReactNode;
  /** 字后面的数量（子项数、命中数），等宽数字。 */
  count?: number;
  disabled?: boolean;
  /** 有子项（包括空数组以外的）就能展开。 */
  children?: readonly TreeNode[];
};
type TreeViewProps = {
  items: readonly TreeNode[];
  /** 整棵树的读屏名。 */
  label: string;
  /** 选择方式，默认单选；none 只展开收起，点行不选。 */
  selectionMode?: 'none' | 'single' | 'multiple';
  /** 选中的 id（受控）。 */
  value?: readonly string[];
  /** 选中的 id 初值（不受控）。 */
  defaultValue?: readonly string[];
  /** 选中变了：给出整份 id。 */
  onValueChange?: (value: string[]) => void;
  /** @deprecated Use `value`; kept for one version. */
  selectedKeys?: readonly string[];
  /** @deprecated Use `defaultValue`; kept for one version. */
  defaultSelectedKeys?: readonly string[];
  /** @deprecated Use `onValueChange`; kept for one version. */
  onSelectionChange?: (keys: string[]) => void;
  expandedKeys?: readonly string[];
  defaultExpandedKeys?: readonly string[];
  onExpandedChange?: (keys: string[]) => void;
  /** 双击或按 Enter 激活一行（打开这个数据集之类）。给了它，点行是「选中这一行」（多选要按 Ctrl / Shift）；不给，点行是「切换选中」。 */
  onAction?: (id: string) => void;
  className?: string;
};
export declare function TreeView({ items, label, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, value, defaultValue, onValueChange, expandedKeys, defaultExpandedKeys, onExpandedChange, onAction, className }: TreeViewProps): import("react").JSX.Element;
/** One option of a ListBox. */
type ListBoxOption = {
  id: string;
  /** The option's text; also what type-ahead matches. */
  label: string;
  /** A second line under the label, in the secondary color. */
  description?: string;
  /** Icon before the label (decorative). */
  icon?: ReactNode;
  /** A value at the right end, before the check (a count, a balance); tabular figures. */
  trailing?: ReactNode;
  disabled?: boolean;
};
/** A titled group of options. */
type ListBoxGroup = {
  id: string;
  /** Heading of the group (announced as the group's name). */
  title: string;
  options: readonly ListBoxOption[];
};
type ListBoxProps = {
  /** Options, or titled groups of options; the two can be mixed. */
  items: readonly (ListBoxOption | ListBoxGroup)[];
  /** Accessible name of the list. */
  label: string;
  /** single (default): exactly one stays selected once picked; multiple: each click toggles. */
  selectionMode?: 'single' | 'multiple';
  /** Selected option ids (controlled). */
  value?: readonly string[];
  /** Selected option ids at first (uncontrolled). */
  defaultValue?: readonly string[];
  /** Called with the whole list of selected ids. */
  onValueChange?: (value: string[]) => void;
  /** Called when an option is activated with Enter or a double click (open the layout, switch the account). With it a click selects only that option (Ctrl / Shift extend a multiple selection), the same as TreeView. */
  onAction?: (id: string) => void;
  /** Draw an edge and a fill around the list (a standalone list); without it the list blends into its container. */
  bordered?: boolean;
  /** Height after which the list scrolls inside itself (px or any CSS length). */
  maxHeight?: number | string;
  /** Shown in place of the options when items is empty. */
  emptyLabel?: string;
  /** Extra class names on the list. */
  className?: string;
};
/** A list of options on the page (role listbox), on the UI SDK Listbox. */
export declare function ListBox({ items, label, selectionMode, value, defaultValue, onValueChange, onAction, bordered, maxHeight, emptyLabel, className }: ListBoxProps): import("react").JSX.Element;
/** Texts of Calendar (the package ships no text). */
type CalendarLabels = {
  /** Accessible name of the previous-month button. */
  previousMonth: string;
  /** Accessible name of the next-month button. */
  nextMonth: string;
};
type CalendarProps = CalendarEventProps & {
  /** Selected day, YYYY-MM-DD (controlled); '' for none. */
  value?: string;
  /** Selected day at first (uncontrolled). */
  defaultValue?: string;
  /** Called with the picked day, YYYY-MM-DD. */
  onValueChange?: (day: string) => void;
  /** Earliest day that can be picked (YYYY-MM-DD); earlier days are disabled and the previous button stops there. */
  min?: string;
  /** Latest day that can be picked (YYYY-MM-DD). */
  max?: string;
  /** Days that are shown but cannot be picked (non-trading days, holidays): return true for YYYY-MM-DD to grey it out. */
  unavailable?: (day: string) => boolean;
  /** Which month opens when nothing is selected (YYYY-MM-DD of any day in it); defaults to today's month. */
  defaultFocusedValue?: string;
  /** First column of the week: mon (default) or sun. */
  weekStart?: WeekStart;
  /** BCP 47 locale for month and weekday names, for example 'zh-CN'. */
  locale: string;
  /** Accessible name of the calendar. */
  label: string;
  /** Accessible names of the two month buttons. */
  labels: CalendarLabels;
  /** Disable the whole calendar. */
  disabled?: boolean;
  /** Extra class names on the calendar's outer element. */
  className?: string;
};
/** A standalone month calendar (one day), on the UI SDK Calendar, in the DateTimeInput calendar skin. */
export declare function Calendar({ value, defaultValue, onValueChange, min, max, unavailable, defaultFocusedValue, weekStart, locale, label, labels, disabled, className, events, insight }: CalendarProps): import("react").JSX.Element;
declare function Combobox({ ...props }: ComponentProps<typeof Popover>): import("react").JSX.Element;
declare function ComboboxTrigger({ className, children, ...props }: ComponentProps<typeof PopoverTrigger>): import("react").JSX.Element;
/** 弹层：宽跟触发器一样（最窄 220），里面是 Command，children 放 ComboboxInput、ComboboxList 与别的（例如底下的按钮）。 */
declare function ComboboxContent({ className, children, label, commandProps, ...props }: ComponentProps<typeof PopoverContent> & {
  /**
   * Accessible name of the search box and the list (required: cmdk names the combobox and the listbox with it).
   * 搜索框与列表的读屏名（必填：cmdk 用它给 combobox 与 listbox 起名）。
   */
  label: string;
  /** Props passed to the Command inside (for example shouldFilter: false to rank on your own). */
  commandProps?: ComponentProps<typeof Command>;
}): import("react").JSX.Element;
declare const ComboboxInput: typeof CommandInput;
declare const ComboboxList: typeof CommandList;
declare const ComboboxEmpty: typeof CommandEmpty;
declare const ComboboxGroup: typeof CommandGroup;
declare function ComboboxItem({ selected, prefix, description, className, children, value, ...props }: Omit<ComponentProps<typeof CommandItem>, 'prefix'> & {
  /** Selected: draws a check mark on the left and sets data-checked. */
  selected?: boolean;
  /**
   * Node before the text (avatar, icon, flag). Decorative: hidden from screen readers, so the row text must carry the name.
   * 文字前面的节点（头像、图标、旗）；纯装饰，读屏不读，名字要写在行的文字里。
   */
  prefix?: ReactNode;
  /**
   * Second line under the text (a role, an exchange). Searched by the row's value only if you put it in keywords.
   * 文字下面的第二行说明（角色、交易所）。要按它搜，把它也放进 keywords。
   */
  description?: ReactNode;
}): import("react").JSX.Element;
export declare const DOT_SIZE = 4;
export declare const DOT_PITCH = 6;
export declare function DotMatrix({ id, color }: {
  /** Id of the pattern; it must differ for every chart on the same page. */
  id: string;
  /** Fill color of the dots. */
  color?: string;
}): import("react").JSX.Element;
/**
 * Ready-made sprites so the `sprite` path is usable without hand-authoring a
 * grid. `alien` and `alienAlt` are the two frames of a space-invader style
 * marcher: alternate them on a timer to animate it.
 */
export declare const ARCADE_SPRITES: Record<string, number[][]>;
type ArcadePixelAnimate = 'none' | 'type' | 'wipe' | 'blink' | 'marquee';
interface ArcadePixelProps {
  /** Reveal animation played on mount. `marquee` scrolls the message forever. */
  animate?: ArcadePixelAnimate;
  className?: string;
  /** Fixed display width in pixel cells. Defaults to the content width. */
  columns?: number;
  /** Curved vignette, chromatic fringing and a faint flicker over the canvas. */
  crt?: boolean;
  /** Gap, in CSS pixels, between pixel cells. */
  gap?: number;
  /** Phosphor bloom bleeding out of lit pixels. A number sets its intensity (0-1). */
  glow?: boolean | number;
  /** Whether the reveal animation repeats indefinitely. */
  loop?: boolean;
  /** Colors indexed by sprite/font value. Index 0 is treated as background. */
  palette?: string[];
  /** Size, in CSS pixels, of a single pixel cell. */
  pixelSize?: number;
  /** Overlays a CRT-style scanline pattern. */
  scanlines?: boolean;
  /** Animation speed multiplier. Higher plays faster. */
  speed?: number;
  /** 2D array of palette indices. Takes precedence over `text` when both are set. */
  sprite?: number[][];
  /** Text rendered through the built-in 5x7 pixel font. Ignored if `sprite` is set. */
  text?: string;
  /**
   * Accessible name; defaults to text. Without either (a bare sprite) the display is decorative and hidden from screen readers.
   * 读屏名，不给用 text；纯精灵又没给就当装饰（包里不带兜底文案，改前写死英文 pixel art）。
   */
  label?: string;
}
export declare const ArcadePixel: ({ sprite, text, palette, columns, pixelSize, gap, scanlines, crt, glow, animate, speed, loop, label, className }: ArcadePixelProps) => import("react").JSX.Element;
/**
 * Color of the number: a Severity (neutral, ok, warn, danger), a price direction (up, down, flat) or accent (current focus).
 * G3 起收成 Severity + Tone + accent：改前的 neutral / up / down / accent / warn 都还在，ok、danger、flat 是新增。
 */
type LcdTone = Severity | Tone | 'accent';
/**
 * 没有数据时 value 传 null。note：数字下面的一行小字（不放第二个数值：需要对比就再开一个读数窗）。
 * fill：撑满所在的格子（KPI 行里每格一个）；默认按内容收缩。
 */
export declare function Lcd({ label, value, inline, fill, tone, note }: {
  /** Small dot-matrix label. */
  label: string;
  /** The reading; pass null when there is no data and it shows a dash. */
  value: string | null;
  /** Put the label and the number on one line. */
  inline?: boolean;
  /** Fill the cell it sits in (one per cell in a KPI row); by default it shrinks to its content. */
  fill?: boolean;
  /** Number color: neutral, ok, warn, danger; up, down, flat (price direction, follows data-updown); accent (current focus). */
  tone?: LcdTone;
  /** A 10px line under the number (unit, basis); do not put a second value here. */
  note?: string;
}): import("react").JSX.Element;
/** Freshness of a data source: live, delayed, stalled, closed (market closed, last data of the session) or waiting (nothing received yet). */
type FreshnessState = 'live' | 'delayed' | 'stalled' | 'closed' | 'waiting';
/** All freshness states, from best to worst, then the two that are not judged (closed, waiting). */
export declare const FRESHNESS_STATES: readonly FreshnessState[];
/** The light's tone for a state: live ok (green), delayed warn (yellow), stalled danger (red); closed and waiting are unlit. */
export declare const freshnessTone: (state: FreshnessState) => SeverityExt;
/** One "name value" row in the hover card. */
type FreshnessDetail = {
  label: string;
  value: string;
};
type FreshnessBadgeProps = {
  /** Freshness state; the caller decides the thresholds (how old counts as delayed or stalled). */
  state: FreshnessState;
  /** Text of the state (Live, Delayed, Stalled, Closed, Waiting for data); also the light's accessible name. */
  status: string;
  /** The reading on the badge, e.g. "3s ago". Omit it (no data yet, or closed) and the badge shows the status text. */
  reading?: string;
  /** Rows of the hover card: source, refresh period, last success, last error. */
  details?: readonly FreshnessDetail[];
  /** Click, Enter or Space asks the caller to fetch again. Omit for sources that cannot be refetched: the badge is then aria-disabled but still focusable, so the card can be read. */
  onReload?: () => void;
  /** Hint shown at the bottom of the card and read after the state, e.g. "Click to refetch"; only used with onReload. */
  reloadHint?: string;
  /**
   * Short form of the reading for narrow places, e.g. "59s". When the full reading does not fit, the badge shows this instead;
   * if this does not fit either (or is not given), only the light is left. The full reading stays in the accessible name and the card.
   */
  compactText?: string;
  /** Accessible name of the badge; defaults to status, reading and reloadHint joined by ", ". */
  label?: string;
  /** Extra classes for the root element. */
  className?: string;
};
/** A freshness light plus a reading; hover or focus shows the details, click refetches. */
export declare function FreshnessBadge({ state, status, reading, details, onReload, reloadHint, compactText, label, className }: FreshnessBadgeProps): import("react").JSX.Element;
/** 默认一秒一格：读数写到秒（「3 秒前」）。 */
export declare const NOW_TICK_MS = 1000;
/**
 * The current time (epoch ms), re-read every `intervalMs` (default 1000) on the interval's boundaries; only the component that calls it re-renders.
 * Pauses while the tab is hidden and ticks once as soon as it is visible again.
 * `clock` reads the time (default `Date.now`); pass the data source's clock when tests move time. It may be an inline function.
 *
 * 每隔 intervalMs 读一次「现在」，跳点落在 intervalMs 的整数倍上；标签页隐藏时停，回来马上走一格。clock 可以每次渲染都是新函数（不会重置计时）。
 */
export declare function useNow(intervalMs?: number, clock?: () => number): number;
type TierMarkProps = {
  /**
   * How many bars are lit, from 0 to steps; null means the item is not tiered (no data): no bar is lit and every bar is dashed.
   * 亮几格（0 到 steps）；null 是不分档（数据不足），一格不亮、每格画虚线框。超出范围的数按边界取。
   */
  level: number | null;
  /**
   * Total number of bars, 4 by default.
   * 总格数，默认 4。
   */
  steps?: number;
  /**
   * Color of the lit bars, usually a CSS variable the caller sets per tier; currentColor by default.
   * 亮格的颜色，一般是调用方按档给的 CSS 变量；默认 currentColor。
   */
  color?: string;
  /**
   * Accessible name. Without it the mark is decorative (aria-hidden) and the tier name must be in the text next to it.
   * 读屏名。不给时件只是装饰（aria-hidden），档名由旁边的字给；给了改成 role=img。
   */
  label?: string;
  /** Extra class names on the root. */
  className?: string;
};
/** A few bars rising from low to high; the lit ones tell which tier an item is in. */
export declare function TierMark({ level, steps, color, label, className }: TierMarkProps): import("react").JSX.Element;
/** One "label: value" line under the heading. `value` may hold line breaks ("\n"); each becomes its own line. */
type SourcedNumberRow = readonly [label: string, value: string];
type SourcedNumberCardProps = {
  /** What the number is, e.g. "P/E (TTM)". Wraps when long. */
  name: string;
  /** The number as text the caller has formatted, e.g. "23.41" or "—" when missing. Never truncated. */
  value: string;
  /** Colors the value as a price change (follows `data-updown`). Leave it out to keep the value uncolored. */
  tone?: Tone;
  /** Everything under the heading: `rows` are "label: value" lines (report period, filing date, unit, basis…), `notes` sentences under the lines (why the value is missing, caveats), `footer` a small line at the bottom (e.g. how to move between cells with the keyboard). */
  details?: {
    rows?: readonly SourcedNumberRow[];
    notes?: readonly string[];
    footer?: ReactNode;
  };
  /** Id for `aria-describedby` on the cell the card describes. */
  id?: string;
  /** Extra class on the root element. */
  className?: string;
  /** Inline style on the root element. */
  style?: CSSProperties;
};
/** Hover card for one number in a table: name and value, where it comes from, and notes. Layout only; open it in your own popover. */
export declare function SourcedNumberCard({ name, value, tone, details, id, className, style }: SourcedNumberCardProps): import("react").JSX.Element;
/** Size of a tag: sm is the micro superscript size, md the caption size. */
type TagSize = 'sm' | 'md';
/**
 * Tone of a tag: a status (neutral, ok, warn, danger, info) or a price direction (up, down). Direction tones follow `data-updown`.
 * 状态语气或涨跌语气；涨跌跟着 data-updown 换色。告警、提示这类不是方向的标记用状态语气，不用 up / down。
 */
type TagTone = Severity | 'info' | 'up' | 'down';
type TagProps = ComponentProps<'span'> & {
  /** Tone of the text, and of the fill or the edge: neutral (default), ok, warn, danger, info, or the direction tones up and down. */
  tone?: TagTone;
  /** sm is micro text with line height 1 (marks after a symbol name); md is caption text (inline marks). Defaults to md. */
  size?: TagSize;
  /** Draw a 1px edge in the text color on a transparent fill instead of a tinted fill. */
  outlined?: boolean;
  /**
   * Widest the tag may get (px number or any CSS length, e.g. `'7em'`); longer text is cut with an ellipsis and, when the
   * children are plain text, the full text goes into `title` (unless you give one).
   * 最大宽度；超出截断，字是纯文本时全名进 title（自己给了 title 用自己的）。
   */
  maxWidth?: number | string;
};
/** A small inline label: the text says what it is; color only repeats the tone. */
export declare function Tag({ tone, size, outlined, maxWidth, className, style, title, children, ...props }: TagProps): import("react").JSX.Element;
/** Size of a pill: md is 24px tall (default), sm 20px. */
type PillSize = 'sm' | 'md';
type PillProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Text of the pill: one or two words. */
  children: ReactNode;
  /** Leading icon (13px); decorative, so give it aria-hidden. */
  icon?: ReactNode;
  /** Pressed state (aria-pressed): the pill becomes a toggle drawn in the selected look. Leave undefined for an action pill. */
  selected?: boolean;
  /** Given: an × button at the end removes the pill; Backspace or Delete on the pill does the same. */
  onDismiss?: () => void;
  /** Accessible name of the × button, for example "Remove P/E < 20"; required with onDismiss (the package ships no text). */
  dismissLabel?: string;
  /** md (24px, default) or sm (20px). */
  size?: PillSize;
};
/**
 * One pill. The body is a button when it has onClick or selected, otherwise plain text;
 * with onDismiss a second button (×) sits at the end. className goes on the outer span, the other props on the body button.
 */
export declare function Pill({ children, icon, selected, onDismiss, dismissLabel, size, disabled, className, onKeyDown, ...props }: PillProps): import("react").JSX.Element;
/** Tone of a system status: a Severity, or info (blue: news, not a problem). */
type SystemStatusTone = Severity | 'info';
type SystemStatusProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** info (default), neutral, ok, warn or danger: the color of the bar and the shape of its icon. */
  tone?: SystemStatusTone;
  /** A short bold lead before the message, for example "Scheduled maintenance". */
  title?: ReactNode;
  /** Buttons or links at the end of the bar (a small Button, a Link). */
  actions?: ReactNode;
  /** Replace the tone's icon; pass null for no icon. */
  icon?: ReactNode;
  /** Given: a close button at the right end calls it. */
  onDismiss?: () => void;
  /** Accessible name of the close button; required with onDismiss (the package ships no text). */
  dismissLabel?: string;
};
/** A full-width system message bar: icon, optional bold title, one or two lines of message, actions, close. */
export declare function SystemStatus({ tone, title, actions, icon, onDismiss, dismissLabel, role, className, children, ...props }: SystemStatusProps): import("react").JSX.Element;
type LinkProps = ComponentProps<'a'> & {
  /** primary (default): the primary text color; secondary: the secondary text color (footnotes, captions). */
  tone?: 'primary' | 'secondary';
  /** Opens in a new tab (target=_blank, rel=noopener noreferrer) and ends with an external-link icon. */
  external?: boolean;
  /** Read after the text when external, for example "(opens in a new tab)"; the package ships no text. */
  externalLabel?: string;
  /** Render the single child (a router's Link) with this skin instead of an a. */
  asChild?: boolean;
};
/** An inline text link, always underlined. */
export declare function Link({ tone, external, externalLabel, asChild, className, children, target, rel, ...props }: LinkProps): import("react").JSX.Element;
type PanelProps = ComponentProps<'div'> & {
  /** Fill: primary (default, the brightest container fill), secondary or tertiary. */
  variant?: 'primary' | 'secondary' | 'tertiary';
};
/** A full-height container with a container fill; its content scrolls inside it. */
export declare function Panel({ variant, className, ...props }: PanelProps): import("react").JSX.Element;
type CodeVariant = 'muted' | 'plain';
type CodeProps = {
  /** Literal inline code, including repeated spaces. */
  text: string;
  /** A subtle surface for commands, or unpadded text for identifiers. Defaults to muted. */
  variant?: CodeVariant;
  /** Extra classes on the native code element. */
  className?: string;
};
/** A selectable single line of code. Overflow is clipped visually without shortening the source text. */
export declare function Code({ text, variant, className }: CodeProps): import("react").JSX.Element;
/** 一串快捷键方块：parts 是每一块上的字，label 是读屏读的整串。 */
export declare function Kbd({ parts, label }: {
  /** The text on each key cap. */
  parts: readonly string[];
  /** The whole shortcut as read by screen readers (required). */
  label: string;
}): import("react").JSX.Element;
/** 一面旗：id、读屏与菜单里的名字（调用方按界面语言给）、颜色（状态色）。 */
type FlagDef = {
  id: string;
  label: string;
  color: Severity;
};
/** 哪一行插了哪面旗：行 id → 旗 id；没插的行不在里面。 */
type FlagMap = Readonly<Record<string, string>>;
/** 旗子的图形：10×12 的燕尾旗（左边一道旗杆）。 */
type FlagGlyphProps = {
  /** Status color of the flag; omit to inherit the text color. */
  color?: Severity;
  /** Draw the outline only (no flag on the row). */
  hollow?: boolean;
};
export declare function FlagGlyph({ color, hollow }: FlagGlyphProps): import("react").JSX.Element;
type FlagMarkProps = {
  /**
   * The flag on this row; omit for none (a hollow gray flag shows only on row hover or focus).
   * 插着的旗；省略是没插（只在行悬停或自己获得焦点时出一面空心灰旗）。
   */
  flag?: FlagDef;
  /**
   * Click handler, usually toggle(id) from useFlags; without it the mark is read-only.
   * 点它：一般是 useFlags 的 toggle(id)。没给就是只读的标记（span）。
   */
  onToggle?: () => void;
  /**
   * Accessible name written by the caller (e.g. "Flag BTCUSDT").
   * 读屏名（「给 BTCUSDT 插旗」这类，调用方写）；插着旗时后面会念 aria-pressed。
   */
  label: string;
  /**
   * Set false inside single-tab-stop containers such as DataGrid; keyboard users flag through the row menu. Default true.
   * 在 DataGrid 这类单 Tab 停靠点的容器里设 false：按钮不进 Tab 顺序，键盘走行菜单。
   */
  focusable?: boolean;
  /**
   * Keep the hollow flag visible when unflagged (outside a hover row); by default it shows only on row hover or focus.
   * 没插时也一直显示空心旗（不在行里用时）；默认只在行悬停或焦点时出。
   */
  alwaysShown?: boolean;
  /** Extra class name. */
  className?: string;
};
/** 行里的旗：插着是实心状态色旗，没插是空心灰旗（平时藏着）。 */
export declare function FlagMark({ flag, onToggle, label, focusable, alwaysShown, className }: FlagMarkProps): import("react").JSX.Element | null;
type UseFlagsOptions = {
  /** 有哪几面旗（次序就是菜单与过滤按钮的次序）。 */
  flags: readonly FlagDef[];
  /** 受控：哪一行插了哪面旗。 */
  value?: FlagMap;
  defaultValue?: FlagMap;
  onValueChange?: (next: FlagMap) => void;
  /** 受控：按哪面旗过滤（null 是不过滤）。 */
  filter?: string | null;
  defaultFilter?: string | null;
  onFilterChange?: (next: string | null) => void;
};
/** 旗标菜单的一项（形状同 RowAction，能直接接 DataGrid 的 rowActions / menu）。 */
type FlagMenuItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
};
type Flags = {
  flags: readonly FlagDef[];
  value: FlagMap;
  /** 这一行插的旗。 */
  flagOf: (id: string) => FlagDef | undefined;
  /** 插旗（null 是拔掉）。 */
  setFlag: (id: string, flag: string | null) => void;
  /** 点旗：插着就拔掉，没插就插上最近用过的那面（头一次是第一面）；照 TradingView 的 Flag/Unflag。 */
  toggle: (id: string) => void;
  /** 拔掉所有旗（TradingView 的 Unflag all symbols）。 */
  clearAll: () => void;
  /** 每面旗插了几行。 */
  counts: Readonly<Record<string, number>>;
  filter: string | null;
  setFilter: (flag: string | null) => void;
  /** 按当前过滤留下的行（不过滤时原样返回）。 */
  filterRows: <Row>(rows: readonly Row[], rowId: (row: Row) => string) => readonly Row[];
  /** 一行的旗标菜单：每面旗一项（插着的那面再点是拔掉），最后「拔掉」；unflagLabel 不给就没有最后一项。 */
  menu: (id: string, unflagLabel?: string) => FlagMenuItem[];
};
/** 插一面旗、拔掉，返回新的对照表（纯函数）。 */
export declare function setFlagIn(map: FlagMap, id: string, flag: string | null): FlagMap;
/** 每面旗插了几行（纯函数）。 */
export declare function countFlags(map: FlagMap, flags: readonly FlagDef[]): Record<string, number>;
export declare function useFlags({ flags, value, defaultValue, onValueChange, filter, defaultFilter, onFilterChange }: UseFlagsOptions): Flags;
type FlagFilterProps = {
  /** The store returned by useFlags. */
  flags: Flags;
  /**
   * Accessible name of the group (e.g. "Filter by flag").
   * 整组的读屏名（「按旗过滤」）。
   */
  label: string;
  /**
   * Name of one flag button; defaults to the flag label and its count.
   * 一面旗的按钮名（默认是旗名加个数）。
   */
  itemLabel?: (flag: FlagDef, count: number) => string;
  /**
   * Also show flags that no row carries; by default only used flags and the active filter show.
   * 没插过的旗也出按钮。
   */
  showEmpty?: boolean;
  /** Extra class name. */
  className?: string;
};
/** 按旗过滤：一排旗标按钮，按下的那面是当前过滤，再点取消（照 TradingView 自选表上方的旗标按钮）。 */
export declare function FlagFilter({ flags, label, itemLabel, showEmpty, className }: FlagFilterProps): import("react").JSX.Element | null;
/** Texts of LinkGroupPicker (the package ships no text). */
type LinkGroupPickerLabels = {
  /**
   * Accessible name of the button and the menu (e.g. "Link group"); the current group's name follows it.
   * 按钮与菜单的读屏名（「联动组」）；按钮名后面接当前那组的名字。
   */
  trigger: string;
  /**
   * Name of the unlinked option (e.g. "Unlinked").
   * 「不联动」那一项的字。
   */
  none: string;
  /**
   * Names of the groups; a group without a name shows its letter.
   * 每组的名字；没给的组写字母 A–D。
   */
  groups?: Partial<Record<LinkGroup, string>>;
};
type LinkGroupPickerProps = {
  /** Group of the panel; null is unlinked. */
  value: LinkGroup | null;
  /** Called with the chosen group, or null when the user unlinks the panel. */
  onValueChange: (group: LinkGroup | null) => void;
  /**
   * What the panel shows now (the state from useLinkGroup). A group joined from the menu takes the fields it has not set yet from here.
   * 件现在显示的联动状态（useLinkGroup 返回的状态）；从菜单进组时，组里还没设过的字段取它（见 joinLinkGroup）。不给就不交。
   */
  carry?: LinkGroupState;
  /** Texts written by the caller. */
  labels: LinkGroupPickerLabels;
  /** Extra class name of the button. */
  className?: string;
};
/**
 * Hands a panel's state to a group it joins: fields the group has not set yet (symbol, interval, range) take the panel's values; set fields stay.
 * 进组：组里还没设过的品种、周期、可见区间取件现在的值（经 hub.set），设过的不动。所以进空组时件还显示原来的品种，进有值的组时件改看组的。
 */
export declare function joinLinkGroup(hub: LinkHub, group: LinkGroup, carry: LinkGroupState): void;
/** Dot button plus menu that puts a panel into link group A–D or unlinks it. */
export declare function LinkGroupPicker({ value, onValueChange, carry, labels, className }: LinkGroupPickerProps): import("react").JSX.Element;
type ShortcutRecorderLabels = {
  /** 没有快捷键时框里的字：「未设置」。 */
  empty: string;
  /** 录键态框里的字：「按下新的快捷键」。 */
  recording: string;
  /** 清除按钮的读屏名。 */
  clear: string;
  /** 冲突提示：「已被 xx 使用」。 */
  conflict: (action: string) => string;
  /** 要求带修饰键时，只按了单键的提示。 */
  needModifier: string;
};
type ShortcutRecorderProps = {
  /** 当前快捷键（规范串，见 shortcut-model）；null 是没设。 */
  value: string | null;
  /** Called with the new combo (canonical string) or null when cleared; conflicts and invalid combos do not call it. */
  onValueChange?: (next: string | null) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onValue?: (next: string | null) => void;
  /** 读屏名：这是哪个动作的快捷键。 */
  label: string;
  labels: ShortcutRecorderLabels;
  /** 已被占用的组合：组合串 → 占着它的动作名。自己当前的值不算冲突。 */
  conflicts?: Readonly<Record<string, string>>;
  /** 规范串里的一块怎么写（Meta → ⌘ 之类）；不给原样写。 */
  partLabel?: (part: string) => string;
  /** 要求至少带一个修饰键（单个字母键会和打字撞）；默认不要求。 */
  requireModifier?: boolean;
  disabled?: boolean;
  className?: string;
};
/** Hotkey recorder: click, press a combo, and it is stored unless it conflicts with the given table. */
export declare function ShortcutRecorder({ value, onValueChange, onValue, label, labels, conflicts, partLabel, requireModifier, disabled, className }: ShortcutRecorderProps): import("react").JSX.Element;
type KeyEventLike = Pick<KeyboardEvent, 'code' | 'key' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'>;
/** 平台：mac 把 Mod 当 ⌘，other 当 Ctrl。 */
type HotkeyPlatform = 'mac' | 'other';
/** 运行环境的平台（没有 navigator 时当 other）。 */
export declare function detectPlatform(): HotkeyPlatform;
/** 把声明的组合串写成规范串：认 Mod 与常见别名（cmd、option、esc），修饰键排成规范次序，单个字母大写。 */
export declare function normalizeCombo(spec: string, platform: HotkeyPlatform): string;
/** 这次按键的规范串（输入法组字中、只按修饰键返回 null）。 */
export declare function comboOfEvent(event: KeyEventLike & {
  isComposing?: boolean;
  keyCode?: number;
}): string | null;
/** 事件落在可打字的地方：文本输入框、textarea、select、contenteditable（复选框、按钮这类 input 不算）。 */
export declare function isEditableTarget(target: EventTarget | null): boolean;
/** 注册表里一条快捷键（不含处理函数的部分，给总览表与冲突检测用）。 */
type HotkeyEntry = {
  id: string;
  /** 规范串（已按平台换掉 Mod）；多个是「或」。 */
  combos: readonly string[];
  label: string;
  scope: string;
  enabled: boolean;
};
/** 冲突：同一个组合在同一作用域里、或一边是 global 的两条以上都开着。 */
type HotkeyConflict = {
  combo: string;
  ids: readonly string[];
};
/** global 作用域：任何时候都在；别的作用域开着时，它们的同组合优先于 global。 */
export declare const GLOBAL_SCOPE = "global";
export declare function findConflicts(entries: readonly HotkeyEntry[]): HotkeyConflict[];
/** 规范串里的一块在这个平台上怎么写：Mac 的 ⌘ ⌥ ⇧ ⌃，方向键写箭头，Escape 写 Esc；别的平台 Meta 写 Win。 */
export declare function partLabelFor(platform: HotkeyPlatform): (part: string) => string;
/** 一个组合拆成给 Kbd 画的块。 */
export declare const comboKeys: (combo: string, platform: HotkeyPlatform) => string[];
/** 组件里声明的一条快捷键。 */
type HotkeyBinding = {
  /** 稳定的 id（改键、冲突提示认它）。 */
  id: string;
  /** 组合串，可写 Mod（Mac 是 ⌘，别处 Ctrl）；数组是几种按法「或」。 */
  combo: string | readonly string[];
  /** 总览表里的名字（调用方按界面语言写）。 */
  label: string;
  /** 作用域（总览表按它分组）；省略是 global。 */
  scope?: string;
  handler: (event: KeyboardEvent) => void;
  /** false 时不触发、总览表里灰着；默认 true。 */
  enabled?: boolean;
  /** 在输入框里也触发（Esc、Mod+K 这类）；默认 false。 */
  allowInInput?: boolean;
  /** 触发后 preventDefault；默认 true。 */
  preventDefault?: boolean;
};
type HotkeyRegistry = {
  readonly platform: HotkeyPlatform;
  /** 登记一条，返回注销函数。 */
  register: (binding: HotkeyBinding) => () => void;
  /** 现在登记着的（按登记先后）。 */
  entries: () => readonly HotkeyEntry[];
  conflicts: () => readonly HotkeyConflict[];
  /** 只让这些作用域生效（global 总在）；null 是全开。 */
  setActiveScopes: (scopes: readonly string[] | null) => void;
  activeScopes: () => readonly string[] | null;
  /** 把一次按键交给注册表；触发了返回 true（测试与宿主自己的监听用）。 */
  dispatch: (event: KeyboardEvent) => boolean;
  subscribe: (listener: () => void) => () => void;
};
/** 建一个注册表；target 是挂监听的地方（默认 window），有登记时才挂上。 */
export declare function createHotkeyRegistry({ platform, target }?: {
  platform?: HotkeyPlatform;
  target?: EventTarget;
}): HotkeyRegistry;
/** 给子树一个注册表（测试、多窗口、要自己定平台时用）；不包也行，用默认的。 */
export declare function HotkeysProvider({ registry, children }: {
  registry: HotkeyRegistry;
  children?: ReactNode;
}): import("react").JSX.Element;
/** 当前的注册表（没有 Provider 时是默认的那个）。 */
export declare const useHotkeyRegistry: () => HotkeyRegistry;
/**
 * 在组件里声明快捷键：挂上时登记，卸下时注销；handler 总是读最新的（不用 useCallback）。
 * 组合、名字、作用域、开关变了会重新登记。
 */
export declare function useHotkeys(bindings: readonly HotkeyBinding[]): void;
/** 读注册表里现在的快捷键与冲突（变了会重画）。 */
export declare function useHotkeyEntries(registry?: HotkeyRegistry): {
  entries: readonly HotkeyEntry[];
  conflicts: readonly HotkeyConflict[];
  platform: HotkeyPlatform;
};
type ShortcutSheetLabels = {
  /** Accessible name of the search box (e.g. "Find shortcut"). */
  search: string;
  /** Placeholder of the search box; defaults to the search label. */
  searchPlaceholder?: string;
  /** Text when nothing matches. */
  empty: string;
  /** Word between alternative combos (e.g. "or"). */
  or: string;
  /** Conflict note on a row: names of the other actions on the same combo. */
  conflict: (others: string) => string;
  /** Heading of a scope; defaults to the scope id. */
  scope?: (scope: string) => string;
  /** Texts of the recorder when rebinding is on. */
  recorder?: ShortcutRecorderLabels;
};
type ShortcutSheetProps = {
  /** Texts written by the caller. */
  labels: ShortcutSheetLabels;
  /** Scope order of the sections; scopes not listed follow in first-registered order. */
  scopeOrder?: readonly string[];
  /** Sections open at first; the rest start collapsed (as in TradingView). While searching, every section with a match is open. */
  defaultOpenScopes?: readonly string[];
  /** Registry to read; defaults to the one from HotkeysProvider or the module default. */
  registry?: HotkeyRegistry;
  /** Turns each row into a ShortcutRecorder; called with the action id and the new combo (null clears). */
  onComboChange?: (id: string, combo: string | null) => void;
  /** Extra class name. */
  className?: string;
};
export declare function ShortcutSheet({ labels, scopeOrder, defaultOpenScopes, registry, onComboChange, className }: ShortcutSheetProps): import("react").JSX.Element;
/** 一步：值、产生它的操作种类、时刻；sealed 是撤销 / 重做回来的，不再跟下一次 push 合并。 */
type UndoEntry<T> = {
  value: T;
  kind?: string;
  at: number;
  sealed?: boolean;
};
type UndoState<T> = {
  past: readonly UndoEntry<T>[];
  present: UndoEntry<T>;
  future: readonly UndoEntry<T>[];
};
type UndoPushOptions = {
  /** 操作的种类：跟上一步同种且在 mergeMs 之内就合并成一步。不给不合并。 */
  kind?: string;
  /** 时间戳（毫秒）；默认 Date.now()，单测里给。 */
  at?: number;
};
type UndoStackOptions = {
  /** 最多留几步可撤销；默认 100。 */
  limit?: number;
  /** 同种操作隔多久以内算同一步（毫秒）；默认 800。给 Infinity 就只看 kind。 */
  mergeMs?: number;
  /** 绑定 Mod+Z / Mod+Shift+Z / Ctrl+Y：true 绑在 document 上，给 ref 就只在那个元素（含子孙）有焦点时接。默认不绑。 */
  hotkeys?: boolean | RefObject<HTMLElement | null>;
};
/** 新栈：只有当前值。 */
export declare const undoInit: <T>(value: T, at?: number) => UndoState<T>;
/** 压一步：同 kind 且在 mergeMs 之内只换当前值；否则当前值进 past，清掉 future，past 超过 limit 丢最旧的。 */
export declare function undoPush<T>(state: UndoState<T>, value: T, { kind, at }?: UndoPushOptions, { limit, mergeMs }?: Pick<UndoStackOptions, 'limit' | 'mergeMs'>): UndoState<T>;
/** 撤销一步；没有可撤的原样返回。 */
export declare function undoBack<T>(state: UndoState<T>): UndoState<T>;
/** 重做一步；没有可重做的原样返回。 */
export declare function undoForward<T>(state: UndoState<T>): UndoState<T>;
/** 一次按键是撤销、重做还是都不是。isMac 决定 Mod 是 ⌘ 还是 Ctrl。 */
export declare function undoKeyOf(event: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>, isMac: boolean): 'undo' | 'redo' | null;
type UndoStack<T> = {
  value: T;
  /** 记一步新值（同时就是当前值）。 */
  push: (value: T, options?: UndoPushOptions) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  /** 可撤 / 可重做的步数（给按钮的提示：「撤销（3）」）。 */
  undoCount: number;
  redoCount: number;
  /** 撤销会撤掉的那步、重做会重做的那步的 kind（给提示写「撤销 拖列宽」）。 */
  undoKind: string | undefined;
  redoKind: string | undefined;
  /** 换成新值并清空历史（载入存档、切换视图）。 */
  reset: (value: T) => void;
};
/** 撤销 / 重做栈。值经 push 改；undo / redo 改回去。返回的函数引用稳定（push 随 limit、mergeMs 变）。 */
export declare function useUndoStack<T>(initial: T, options?: UndoStackOptions): UndoStack<T>;
type UndoHotkeysOptions = {
  /** Names in the shortcuts overview (written by the caller). */
  labels: {
    undo: string;
    redo: string;
  };
  /** Scope of both bindings; defaults to global. */
  scope?: string;
  /** False turns both off (e.g. while the panel is not focused); defaults to true. */
  enabled?: boolean;
  /** Id prefix, so two stacks on one page do not replace each other; defaults to "undo-stack". */
  id?: string;
};
/** 两条绑定（纯函数，钩子与单测共用）：Mac 上没有 Ctrl+Y。 */
export declare function undoHotkeyBindings(stack: Pick<UndoStack<unknown>, 'undo' | 'redo'>, { labels, scope, enabled, id }: UndoHotkeysOptions, platform: HotkeyPlatform): HotkeyBinding[];
/** 在注册表里登记一个撤销栈的撤销 / 重做；平台取注册表的。 */
export declare function useUndoHotkeys(stack: Pick<UndoStack<unknown>, 'undo' | 'redo'>, options: UndoHotkeysOptions): void;
/**
 * Pure helpers for the multi-step flow of the command palette: selections, the select-all tri-state, filtering, header tags.
 * 命令面板多步命令的纯函数（#194）：勾选、全选三态、按输入筛选当前步的选项、头部句子里的小标签。
 * 一步的选择就是一串 id（string[]）；整个流程的选择是 { 步 id: id 串 }，onRun 收到的就是它。
 * 交互参照 Jamie Merrill 的 Command menu（2026-11-24 看）：只借「命令里还有几步」「步骤页的头部句子与全选」，实现原创。
 */
/** One option of a checklist step. */
type PaletteOption = {
  id: string;
  label: string;
  /** Gray text after the label (plain text is also searched). */
  description?: string;
  /** Extra words the filter also matches. */
  keywords?: readonly string[];
  disabled?: boolean;
};
/** Selections of a whole flow: step id → chosen ids. */
type StepSelections = Readonly<Record<string, readonly string[]>>;
type PaletteStepBase = {
  /** Key of this step in the selections passed to onRun. */
  id: string;
  /** Word before this step's tags in the header sentence (for example "in", "for"); written by the caller. */
  joiner?: string;
  /** Heading above the list of this step. */
  heading?: string;
  /** Placeholder of the filter box on this step; defaults to the palette's. */
  placeholder?: string;
  /** Text of the primary button on this step; defaults to "Next" (or the run text on the last step). */
  actionLabel?: string;
  /** Whether the primary button needs at least one selection. Default true. */
  required?: boolean;
};
/** The built-in step: a checklist with a select-all row. */
type PaletteChecklistStep = PaletteStepBase & {
  kind: 'checklist';
  options: readonly PaletteOption[];
  /** Text of the select-all row; defaults to the palette's labels. */
  selectAllLabel?: string;
};
/** A step whose page the caller draws; its value is a list of ids like any other step. */
type PaletteCustomStep = PaletteStepBase & {
  kind: 'custom';
  /** Header tags for the chosen ids; defaults to the ids themselves. */
  tags?: (selected: readonly string[]) => string[];
  render: (context: {
    selected: readonly string[];
    onSelectedChange: (next: readonly string[]) => void;
    /** What is typed in the filter box. */
    search: string;
  }) => ReactNode;
};
type PaletteStep = PaletteChecklistStep | PaletteCustomStep;
/** Texts of the step pages, written by the caller (English fallbacks when not given). */
type CommandStepsLabels = {
  /** Badge on a command row: "2 steps". */
  steps: (count: number) => string;
  /** Left of the footer: "2 selected". */
  selected: (count: number) => string;
  /** Read out when the step changes: "Step 2 of 3: Select fields". */
  stepOf: (step: number, total: number, heading?: string) => string;
  back: string;
  next: string;
  /** Primary button on the last step. */
  run: string;
  selectAll: string;
};
/** 面板里的一条命令。 */
type PaletteCommand = {
  /** 稳定的 id（「最近」记它）。 */
  id: string;
  label: string;
  /** 分组名（调用方写好的字）；同名的排在一组，按第一次出现的先后。 */
  group?: string;
  /** 搜索时也认的词（别名、英文名）。 */
  keywords?: readonly string[];
  /** 行尾的快捷键提示（写好的字或 Kbd）。 */
  shortcut?: ReactNode;
  icon?: ReactNode;
  /** Gray text after the label (plain text is also searched). */
  description?: string;
  /** Small badge after the label, for example "2 steps"; commands with steps get labels.steps(count) when this is not given. */
  meta?: ReactNode;
  /** Steps to walk through before running: selecting the command opens the first step instead of closing the palette. */
  steps?: readonly PaletteStep[];
  /** Text of the primary button on the last step; defaults to labels.steps.run. */
  runLabel?: string;
  disabled?: boolean;
  /** Called when the command is selected; not used for commands with steps (see onRun on the palette). */
  onSelect?: () => void;
};
type CommandPaletteLabels = {
  /** Dialog title for screen readers (not shown). */
  title: string;
  /** Dialog description for screen readers (not shown). */
  description: string;
  /** Placeholder of the search box. */
  placeholder: string;
  /** Text when nothing matches. */
  empty: string;
  /** Heading of the recent group. */
  recent: string;
  /** Heading of commands without a group; defaults to none. */
  ungrouped?: string;
  /** Texts of the step pages (badge, count, buttons); English fallbacks for any left out. */
  steps?: Partial<CommandStepsLabels>;
};
type CommandPaletteProps = {
  /** Whether the palette is open (controlled). */
  open: boolean;
  /** Called when the palette opens or closes; selecting a command closes it. */
  onOpenChange: (open: boolean) => void;
  /** All commands. */
  commands: readonly PaletteCommand[];
  /** Texts written by the caller. */
  labels: CommandPaletteLabels;
  /** Recent command ids, newest first (controlled). */
  recent?: readonly string[];
  /** Called with the new recent list after a command is selected. */
  onRecentChange?: (next: string[]) => void;
  /** localStorage key to keep the recent list when it is not controlled. */
  recentKey?: string;
  /** How many recent commands to keep and show. Default 5. */
  recentLimit?: number;
  /** Called when the primary button of the last step is pressed, with the command id and the chosen ids per step id; the palette closes after it. */
  onRun?: (commandId: string, selections: StepSelections) => void;
};
/** 选了一条以后的最近列表：放到最前、去重、截到 limit（纯函数）。 */
export declare function pushRecent(recent: readonly string[], id: string, limit?: number): string[];
/** 最近的 id 换成还在的命令（删掉的命令不显示）。 */
export declare const recentCommands: (recent: readonly string[], commands: readonly PaletteCommand[], limit?: number) => PaletteCommand[];
export declare function CommandPalette({ open, onOpenChange, commands, labels, recent: controlled, onRecentChange, recentKey, recentLimit, onRun }: CommandPaletteProps): import("react").JSX.Element;
type BadgeItem = {
  id: string;
  /** 上标上的字（单字）。 */
  label: string;
  /** 全称：读屏名，也是悬停提示。 */
  text: string;
  /** 语气：风险标记（如 ST）给 warn 或 danger；不给是 neutral。 */
  tone?: Severity;
};
/** 一排上标徽标；没有徽标时什么都不画。 */
export declare function BadgeGroup({ items }: {
  /** The badges: label is the one-character mark, text is the full name (accessible name and hover hint), tone colors a risk flag. */
  items: readonly BadgeItem[];
}): import("react").JSX.Element | null;
/** 每一位的当前字，和滚出去的旧字（没变的位没有）：旧字只给 CSS 画，不进文本。 */
export declare function rollSlots(text: string, from: string, rolling: boolean): {
  char: string;
  out?: string;
}[];
/**
 * 一位从旧字转到新字时转轮上要经过的字：涨是 旧、旧+1 ……新-1（往上转），跌是 旧、旧-1 ……新+1（往下转，列表给「从上到下」的次序，旧字在最下）。
 * steps 是要走的格数，也是 strip 里的行数。不是数字的位（逗号、小数点换了别的符号）只走一格、只有旧字。
 */
export declare function rollStrip(char: string, out: string, direction: 'up' | 'down', ramp?: number): {
  strip: string;
  steps: number;
};
export declare function RollingText({ text, value, animate: animateProp, ramp, stagger, boxed, resize }: {
  /** The whole string to show, including thousands separators and the decimal point. */
  text: string;
  /** The same number as a value, used to decide the direction of the change. */
  value: number;
  /** When false the text is replaced without rolling. */
  animate: boolean;
  /** How many intermediate characters a changed non-digit slot (a letter in a ticker code) rolls through before landing; 0 swaps it directly. */
  ramp?: number;
  /** Milliseconds between changed digits, starting from the last one; 0 rolls them all together. */
  stagger?: number;
  /** Draws every character in its own small bordered cell, like a counter. */
  boxed?: boolean;
  /** When the number of characters changes (999 to 1,000) fade the changed characters in instead of swapping them. */
  resize?: boolean;
}): import("react").JSX.Element;
/** 把值夹进 [min, max] 并吸附到步长（从 min 起算）。纯函数。 */
export declare function scrubSnap(value: number, min: number, max: number, step: number): number;
/** 指针横坐标（相对条左端）到值。条宽为 0（还没排版）返回 null。纯函数。 */
export declare function scrubValueAt(x: number, width: number, min: number, max: number, step: number): number | null;
type ScrubberProps = {
  /** Name shown on the left of the bar and read by screen readers, for example "Quantity". */
  label: string;
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Called whenever the value changes while dragging or pressing keys. */
  onValueChange?: (value: number) => void;
  /** Lowest value, at the left end. */
  min?: number;
  /** Highest value, at the right end. */
  max?: number;
  /** Distance between two values; the value snaps to it. */
  step?: number;
  /** Number of tick dots between the ends; 0 hides them. */
  ticks?: number;
  /** Turns the value into the text on the right, for example a price or a date; two decimals when omitted. */
  format?: (value: number) => string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function Scrubber({ label, value: controlled, defaultValue, onValueChange, min, max, step, ticks, format, className }: ScrubberProps): import("react").JSX.Element;
/**
 * Number box: a value with an optional unit suffix; type, use the arrow keys or drag left and right to change it.
 * 数字框：一个框，值 + 可选的单位后缀，没有滑块、没有 −/+ 按钮。三种改法：
 * 直接打字（越界夹进范围）、上下方向键（按步长，Shift 或 PageUp/PageDown 十档，Alt 精调）、按住左右拖（Shift 粗调、Alt 精调，规则见 number-field-model）。
 * 角色是 spinbutton（WAI-ARIA 数字微调框模式）：带当前值、范围，有单位时带「值 + 单位」的文字。
 * 只在值合法时回调，空串不回调；回调的值一定在 min / max 之内。
 * expression 打开后框里还能写算式（`+10%`、`*2`、`100*1.5`，规则见 number-expression），回车或离开时按当前值算；caption 是框内左边的文字标签，
 * 同样是拖动区（功能参照 Arc Scrub input，uiarc.dev/docs/components/scrub-input，2026-11-14 读，实现原创）。
 */
type NumberInputProps = {
  /** The current value. */
  value: number;
  /** Called when the value changes; empty or non-numeric input does not call it. Values are always within min / max. */
  onValueChange?: (value: number) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onValue?: (value: number) => void;
  /** Unit suffix; when given, screen readers read the value together with the unit. */
  unit?: string;
  /** Lower bound; values below it are clamped. */
  min?: number;
  /** Upper bound; values above it are clamped. */
  max?: number;
  /** Step size. */
  step?: number;
  /** sm is 26px high; md (the default) is 30px. */
  size?: 'sm' | 'md';
  /** Width of the box in px. */
  width?: number;
  /** Accessible name. */
  label?: string;
  /** Show the red border. */
  invalid?: boolean;
  /**
   * Greyed out: cannot type, drag, or step with the arrow keys.
   * 灰掉：不能打字、不能拖、方向键不动它。
   */
  disabled?: boolean;
  /**
   * Sentinel value (for example -1 or 0 meaning automatic): while the value equals it and the user is not typing, the box shows autoText.
   * 哨兵值（例：-1、0 表示「自动」）：值等于它、又没在打字时，框里写 autoText，不把内部的数露给用户。
   */
  autoValue?: number;
  /** Text shown in place of the sentinel value. */
  autoText?: string;
  /**
   * Allow typing an expression, evaluated on Enter or blur (Esc discards); text that is not an expression turns red.
   * 框里可以写算式：回车或离开时算（Esc 放弃）。写不成算式的字标红。
   */
  expression?: boolean;
  /**
   * Text label inside the box on the left (dragging it changes the value like dragging the box); the accessible name still comes from label.
   * 框内左边的文字标签（拖它与拖整个框一样改值）；读屏名仍由 label 给。
   */
  caption?: string;
};
/** Number box (spinbutton): type, arrow keys or drag to change the value. */
export declare function NumberInput({ value, onValueChange, onValue, unit, min, max, step, size, width, label, invalid, disabled, autoValue, autoText, expression, caption }: NumberInputProps): import("react").JSX.Element;
/** 读屏名与按钮名：包里不带文字，调用方按界面语言给。label 是调用方给的字段名（「起点」）。 */
type DateTimeLabels = {
  date: (label: string) => string;
  pickDate: (label: string) => string;
  calendar: (label: string) => string;
  time: (label: string) => string;
  previousMonth: string;
  nextMonth: string;
};
/** Date (and optional time) field typed segment by segment, with a calendar button. Values are YYYY-MM-DD and HH:mm(:ss) strings. */
type DateTimeInputProps = CalendarEventProps & {
  /**
   * Field name used to build the accessible names: the date is read as "<label> date", the time as "<label> time".
   * 读屏用的名字：日期叫「<label>的日期」，时刻叫「<label>的时刻」。
   */
  label: string;
  /** The date as YYYY-MM-DD. */
  date: string;
  /** Called with the new date. */
  onDate: (value: string) => void;
  /**
   * The time as HH:mm or HH:mm:ss; omit it (and onTime) for a date-only field.
   * 不给就只有日期。
   */
  time?: string;
  /** Called with the new time. */
  onTime?: (value: string) => void;
  /**
   * Include seconds in the time.
   * 时刻带秒（补录成交）。
   */
  seconds?: boolean;
  /**
   * Earliest selectable date (YYYY-MM-DD); days outside the range are disabled and typed dates outside it are marked invalid.
   * 能选的最早、最晚日期（YYYY-MM-DD）：日历里范围外的日子灰着点不了，框里打了范围外的日期标成不合法。
   */
  min?: string;
  /** Latest selectable date (YYYY-MM-DD). */
  max?: string;
  /** sm is 26px high; md (the default) is 30px. */
  size?: 'sm' | 'md';
  /** Focus the field on mount, like the native attribute. */
  autoFocus?: boolean;
  /** Extra class name on the root. */
  className?: string;
  /** Accessible names and button names (the package ships no text; the caller passes them in the UI language). */
  labels: DateTimeLabels;
  /**
   * Locale for the date and time segments: zh-CN or en-CA, both year-month-day.
   * 给分段输入与日历的语言（年-月-日的顺序）：中文界面 zh-CN（分隔由下面换成「-」），英文界面 en-CA。
   */
  locale: string;
};
/** Date and time field: year-month-day segments, a calendar popover and an optional 24-hour time field. */
export declare function DateTimeInput({ label, date, onDate, time, onTime, seconds, min, max, size, autoFocus, className, labels, locale, events, insight }: DateTimeInputProps): import("react").JSX.Element;
/**
 * What is about to arrive: table rows, a curve, columns, a scatter of points, a row of figures (cards),
 * a row of names (strip), or one value inside a line of text (inline).
 */
type SkeletonShape = 'rows' | 'line' | 'bars' | 'dots' | 'cards' | 'strip' | 'inline';
/**
 * 骨架本身：要来什么就画什么的影子，让人一眼知道这里会出什么。读屏读 label（调用方传，包里不带文字）。
 * 出现的时机由 LoadingGate 管。一屏有好几块在等时，只让一块动，其余给 motion="still"。
 * rows：撑满面板主体时每行占一个表格行高（样式里按 --row-base 排）。皮肤在 ../theme/loading.css。
 */
export declare function Skeleton({ label, lines, rows, shape, motion }: {
  /** What screen readers read (required). */
  label: string;
  /** How many rows, cards or names to draw; the other shapes ignore it. */
  lines?: number;
  /** Fill the panel body with one table row height per line. */
  rows?: boolean;
  /** The silhouette to draw; rows by default. */
  shape?: SkeletonShape;
  /** still: draw it without motion, for all but one of several waiting areas. */
  motion?: 'play' | 'still';
}): import("react").JSX.Element;
type Common = {
  /**
   * Accessible name read while loading (required; the package ships no text).
   * 读屏名（必填，包里不带文字）：加载期间由 role=status 读出。
   */
  label: string;
  /**
   * Whether we are waiting; data mode defaults to "data is empty".
   * 在等：不给时按数据是否为空算（data 模式），plain 模式必须给。
   */
  loading?: boolean;
  /**
   * Remember the measured shape under this key.
   * 按这个 key 记住形状，下次进来第一帧就是准的。
   */
  id?: string;
  /**
   * Called once when content has replaced the skeleton.
   * 内容替换掉骨架并淡入结束时调一次。
   */
  onReveal?: () => void;
  /**
   * Milliseconds to wait before the bars show; defaults to LoadingWait's 500.
   * 骨架出现前等多久（毫秒），默认与 LoadingWait 同一个 500ms。
   */
  delay?: number;
  /**
   * Minimum milliseconds the bars stay once shown, even if the data arrives sooner; defaults to LoadingWait's 500.
   * 骨架条出现以后至少留多久（毫秒），数据早到也等满再揭示，默认与 LoadingWait 同一个 500ms。
   */
  minShown?: number;
  /** Class name for the root element. */
  className?: string;
};
type MeasuredSkeletonDataProps<T> = Common & {
  /**
   * The data; loading while null or undefined.
   * 为空（null / undefined）就是在加载。
   */
  data: T | null | undefined;
  /**
   * Example data laid out to draw the skeleton before real data arrives.
   * 数据没来之前用它排版画骨架；形状要和真数据差不多（文字行数、有没有图）。
   */
  sample?: T;
  /** Renders the content from the data. */
  children: (data: T) => ReactNode;
};
type MeasuredSkeletonPlainProps = Common & {
  data?: never;
  /**
   * Example content measured while loading, instead of children.
   * 加载期间量它来画骨架（给了就替换 children）；不给就量 children。
   */
  sample?: ReactNode;
  /** The content shown once loading is done. */
  children: ReactNode;
};
type MeasuredSkeletonProps<T = unknown> = MeasuredSkeletonDataProps<T> | MeasuredSkeletonPlainProps;
export declare function MeasuredSkeleton<T>(props: MeasuredSkeletonProps<T>): import("react").JSX.Element;
type ToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
type ToastPhase = 'entering' | 'open' | 'closing';
/** 收起过渡的时长：与 theme/motion.css 里 toast 的 translate 过渡同一个 token（--dur-snappy，333ms），调用方在这么久之后再摘节点（原 AlertToasts 取 250，过渡没播完就被摘掉，所以改成取 token 的值）。 */
export declare const TOAST_EXIT_MS = 333;
declare function ToastViewport({ className, position, style, ...props }: ComponentProps<'div'> & {
  /** Which corner: at the bottom corners new toasts stack upward from the window edge, at the top corners downward. */
  position?: ToastPosition;
}): import("react").JSX.Element;
declare function Toast({ className, phase, tone, ref, ...props }: ComponentProps<'div'> & {
  /** Tone of the color bar and the icon: neutral (default), ok, warn or danger. Say it in the title too, not only in color. */
  tone?: Severity;
  /** entering is just inserted (draw one frame, then switch to open so the transition has a start); closing is leaving (its height folds so the rest slide into place), and the caller removes the node after TOAST_EXIT_MS. */
  phase?: ToastPhase;
}): import("react").JSX.Element;
/** 图标 + 文字 + 关闭钮并排。 */
declare function ToastContent({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** 左边的图标：16px，颜色跟 Toast 的 tone（neutral 是强调色）。不传 children 画铃铛。 */
declare function ToastIcon({ className, children, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
declare function ToastText({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
declare function ToastTitle({ className, ...props }: ComponentProps<'p'>): import("react").JSX.Element;
declare function ToastDescription({ className, ...props }: ComponentProps<'p'>): import("react").JSX.Element;
/** 关掉这一条的钮。label 是读屏名（必填）。 */
declare function ToastClose({ label, className, ...props }: Omit<ComponentProps<typeof Button>, 'aria-label'> & {
  /** Accessible name (required; the package ships no text). */
  label: string;
}): import("react").JSX.Element;
/**
 * 动作 toast 的那一个钮（如「撤销」）：文字由调用方给，强调色字，悬停才有底。
 * 做法：先把操作做了，再弹这一条给「撤销」；不能撤销的事先确认（AlertDialog），不要事后 toast。
 */
declare function ToastAction({ className, ...props }: ComponentProps<typeof Button>): import("react").JSX.Element;
/**
 * 可选的倒计时环：16px 的空心环随剩余比例变短，中间不写秒数（密度优先）。
 * 计时仍在调用方（toast-queue），包里不计时；remaining 由调用方传，0 到 1。纯装饰，不进读屏。
 */
declare function ToastCountdown({ remaining, className, ...props }: Omit<ComponentProps<'svg'>, 'children'> & {
  /** Time left as a fraction, 1 (just shown) down to 0 (about to close). The caller keeps the clock. */
  remaining: number;
}): import("react").JSX.Element;
/** 两条以上时放在最后的「全部关掉」，在视口里离窗口边最远的一头；靠左的角靠左。 */
declare function ToastClear({ className, ...props }: ComponentProps<'button'>): import("react").JSX.Element;
/** 一条结果态：点了动作钮以后，这一条原地换成它。 */
type ToastStackResult = {
  /** 默认 ok（成功态，绿色语气）。 */
  tone?: Severity;
  /** 默认按语气取图标。 */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 结果态停多久（毫秒）；不写取叠放层的 resultDuration，Infinity 不自动消失。 */
  duration?: number;
};
type ToastStackAction = {
  /** 钮上的字（包里不带文案，调用方传）。 */
  label: string;
  /** 点了以后先调这个（真正去撤销）。 */
  onAction?: (item: ToastStackItem) => void;
  /** 有：这一条原地换成它；没有：点了就关掉这一条。 */
  result?: ToastStackResult;
};
type ToastStackItem = {
  id: string;
  tone?: Severity;
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 停多久（毫秒）后自己关；不写取叠放层的 duration，Infinity 不自动消失。 */
  duration?: number;
  action?: ToastStackAction;
};
type ToastStackLabels = {
  /** 区域的读屏名（role=region 的 aria-label）。 */
  region: string;
  /** 每一条关闭钮的读屏名。 */
  close: string;
};
/** 不受控时用 ref 拿到的方法；受控时也能用，结果经 onItemsChange 交回。 */
type ToastStackHandle = {
  /** 压进一条（成为最前面的）；id 已存在就原地更新；返回 id。超过 max 时最旧的先收。 */
  push: (item: Omit<ToastStackItem, 'id'> & {
    id?: string;
  }) => string;
  dismiss: (id: string) => void;
  clear: () => void;
};
type ToastStackProps = {
  /** Controlled list of toasts, oldest first: the last one is the front. 给了它就由调用方持有，变化经 onItemsChange 交回。 */
  items?: ToastStackItem[];
  /** Initial list when uncontrolled; push through the ref afterwards. 不受控的初始条目表。 */
  defaultItems?: ToastStackItem[];
  /** Called with the next list whenever a toast is pushed, dismissed, expires, settles into its result or is trimmed by max. */
  onItemsChange?: (items: ToastStackItem[]) => void;
  /** Accessible names (required; the package ships no text): region is the live region's aria-label, close names every close button. */
  labels: ToastStackLabels;
  /** Which corner (default bottom-right): at the bottom corners the newest sits on the window edge and older ones peek upward; at the top corners the reverse. */
  position?: ToastPosition;
  /** Most toasts kept (default 5); the oldest goes first. 受控时调用方给多了，只画最新的 max 条。 */
  max?: number;
  /** Default time on screen in ms (default 5000, Infinity never expires); an item's own duration wins. */
  duration?: number;
  /** How long a result state stays after its action button was clicked, in ms (default 2400). */
  resultDuration?: number;
  /** Force expanded or collapsed; leave it out to follow the pointer and keyboard focus (true also pauses the timers). */
  expanded?: boolean;
  /** Pause every timer from outside; expanded, hovered, keyboard-focused, touch-opened stacks and a hidden page (tab switched away) already pause by themselves. */
  paused?: boolean;
  /** Render in the document flow instead of fixed to a window corner (docs and screenshots). */
  inline?: boolean;
  /** Extra classes for the viewport region. */
  className?: string;
  /** Handle with push, dismiss and clear; works when controlled too, the result goes out through onItemsChange. */
  ref?: Ref<ToastStackHandle>;
};
export declare function ToastStack({ items, defaultItems, onItemsChange, labels, position, max, duration, resultDuration, expanded: expandedProp, paused: pausedProp, inline, className, ref }: ToastStackProps): import("react").JSX.Element;
type CopyFailReason = 'unsupported' | 'denied' | 'render';
/** 复制的结果：copied 写进了剪贴板；downloaded 剪贴板不行（reason 说为什么）、改成下载了文件；failed 连图都没拍出来或文字没写进去。 */
type CopyResult = {
  status: 'copied';
  kind: 'image' | 'text';
} | {
  status: 'downloaded';
  kind: 'image';
  reason: Exclude<CopyFailReason, 'render'>;
  filename: string;
} | {
  status: 'failed';
  kind: 'image' | 'text';
  reason: CopyFailReason;
};
type CopyImageOptions = {
  /** 退回下载时的文件名（不带也行，补 .png）；默认 chart.png。 */
  filename?: string;
  /** 底色；默认取节点或最近一个有底色的祖先的背景色（图片默认透明，贴进聊天里会变成黑底或白底）。 */
  background?: string;
  /** 像素倍数；默认 devicePixelRatio（至少 1，最多 3）。 */
  scale?: number;
  /** 剪贴板拿不到时不下载，直接返回 failed。默认 false（退回下载）。 */
  noDownload?: boolean;
  /** 把图里用到的网页字体内嵌进图片（不嵌就退回系统字体）。默认 true。 */
  embedFonts?: boolean;
};
/** 剪贴板能不能写图：要 ClipboardItem、clipboard.write，且是安全上下文。 */
export declare function canCopyImage(): boolean;
/** 把元素拍成 PNG（不碰剪贴板）。拍不出来时抛错。 */
export declare function elementToPng(node: Element, options?: Pick<CopyImageOptions, 'background' | 'scale' | 'embedFonts'>): Promise<Blob>;
/**
 * 把元素拍成 PNG 写进剪贴板；剪贴板不支持或被拒，就退回下载（options.noDownload 时不下载）。
 * 要在点击处理里直接调用（不要先 await 别的），浏览器才认这是用户手势。不抛错，结果见 CopyResult。
 */
export declare function copyImage(node: Element, options?: CopyImageOptions): Promise<CopyResult>;
/** 写一段文字进剪贴板（复制代码、复制直链）。不抛错。 */
export declare function copyText(text: string): Promise<CopyResult>;
type CopyToastLabels = {
  /** 视口的读屏名。 */
  region: string;
  /** 写进剪贴板了：图、文字。 */
  copiedImage: string;
  copiedText: string;
  /** 改成下载了（标题）；说明取下面的原因。 */
  downloaded: string;
  /** 没复制成（标题）。 */
  failed: string;
  /** 原因：剪贴板不支持（非 https、浏览器不支持写图）、被拒（没给权限）、拍图失败。 */
  unsupported: string;
  denied: string;
  render: string;
  /** 关掉的读屏名。 */
  close: string;
};
type CopyToastItem = {
  id: number;
  result: CopyResult;
  phase: ToastPhase;
};
/** 一条复制结果提示的状态：report 交一个结果（或 Promise），dismiss 收起。 */
export declare function useCopyFeedback({ duration }?: {
  duration?: number;
}): {
  toast: CopyToastItem | null;
  report: (result: CopyResult | Promise<CopyResult>) => Promise<CopyResult>;
  dismiss: () => void;
  pause: () => void;
  resume: () => void;
};
type CopyToastProps = {
  /** The toast to show, from useCopyFeedback (null shows nothing). */
  toast: CopyToastItem | null;
  /** All text (titles, reasons, close name); the package ships none. */
  labels: CopyToastLabels;
  /** Dismiss handler; renders the close button when given. */
  onDismiss?: () => void;
  /** Pause the auto-dismiss while the pointer or focus is inside (useCopyFeedback pause). 指针或焦点进来时停计时。 */
  onPause?: () => void;
  /** Resume the auto-dismiss when the pointer or focus leaves (useCopyFeedback resume). */
  onResume?: () => void;
  /** Window corner of the viewport; default bottom-right. */
  position?: ToastPosition;
  /** Set false to render only the toast, without the fixed viewport (docs, screenshots, your own viewport). 默认 true。 */
  viewport?: boolean;
};
/** 复制结果的一条提示。 */
export declare function CopyToast({ toast, labels, onDismiss, onPause, onResume, position, viewport }: CopyToastProps): import("react").JSX.Element | null;
/** 等到多久（从开始等算）转成带重试的琥珀条。states.md 加载态：超过 10s。 */
export declare const LOADING_TIMEOUT_MS = 10000;
/** 骨架出现之后的三段：loading 是「加载 X」，slow 是「仍在加载」，timeout 是琥珀条加重试。 */
type LoadingPhase = 'loading' | 'slow' | 'timeout';
/**
 * Texts of the loading states (the package ships none); the sentences with a source get null when there is none.
 * 加载态的文字：包里不带文字，调用方按界面语言给。带来源的几句，source 没有时传 null。G3 起叫 labels（原 LoadingTexts，体检 §4 统一 labels）。
 * 搬自 src/ui/LoadingView.tsx（#1860），原来的文字（括号里）由应用的适配层给：
 * 内容（「内容」）、noResponse（「没有回应」）、loadingLed（「加载中」）、retry（「重试」）、
 * loading（「加载 <name> · <source>」）、slow（「仍在加载 · <source>」）、timeout（「<source>还没回应」）、skeleton（「正在载入」）。
 */
type LoadingLabels = {
  skeleton: string;
  content: string;
  noResponse: string;
  loadingLed: string;
  retry: string;
  loading: (name: string, source: string | null) => string;
  slow: (source: string | null) => string;
  timeout: (source: string | null) => string;
};
/**

 * Old name kept for one release.

 * @deprecated Use LoadingLabels.

 */
type LoadingTexts = LoadingLabels;
/**
 * @deprecated Use Loading with phase: it draws the same block.
 * 「在等」这一块长什么样（#1234，states.md 加载态与错误态），按所处的一段画：
 * - loading / slow：顶部 caption，LED on（橙、不呼吸）+「加载 <内容> · <来源>」，2s 起改说「仍在加载 · <来源>」；
 * - timeout：话和重试浮在正中（像素牌「无信号」），骨架留着、压暗；
 * - 没到 500ms（phase 为 null）：什么也不画（撑满时留一个空的行区给 LoadingWait 去量高度）。
 * 只管画，计时与量高度在 LoadingWait；错误文案每句不超过 12 字，先说怎么办。
 */
export declare function LoadingView({ phase, labels: given, texts: legacy, label, what, source, rows, measured, fill, header, areaRef, onRetry }: {
  /** The current phase; null draws nothing. */
  phase: LoadingPhase | null;
  /** All the text; required unless the deprecated texts is given. */
  labels?: LoadingLabels;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.
   */
  texts?: LoadingLabels;
  /** Accessible name of the skeleton. */
  label?: string;
  /** What is loading, shown in the caption. */
  what?: string;
  /** Where it loads from; omitted when absent. */
  source?: string | null;
  /**
   * Number of skeleton rows.
   * 骨架画几行。
   */
  rows: number;
  /**
   * The row count was measured (fill mode): each row takes one table row height.
   * 行数是量出来的（撑满面板主体）：每行占一个表格行高。
   */
  measured: boolean;
  /** Fill the parent. */
  fill: boolean;
  /** The real header when it is already known. */
  header?: ReactNode;
  /** Ref to the area whose height is measured. */
  areaRef?: Ref<HTMLDivElement>;
  /** When given, the amber bar offers a retry button. */
  onRetry?: () => void;
}): import("react").JSX.Element | null;
type LoadingProps = {
  /** All the text (the package ships none); required unless the deprecated texts is given. */
  labels?: LoadingLabels;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.
   */
  texts?: LoadingLabels;
  /**
   * Whether we are waiting for data. Omit the prop entirely to use Loading as a Suspense boundary (React.lazy, use());
   * passing pending={undefined} still means data mode (treated as not pending).
   * 在等数据：写了这个属性就按它（undefined 当 false）；属性不写才是 Suspense 边界（等的是代码或 promise，没有来源）。
   */
  pending?: boolean;
  /**
   * Pin one phase and draw it at once, without timers and without mounting children (docs, tests, screenshots).
   * 钉在某一段直接画：不计时、不挂 children。
   */
  phase?: LoadingPhase;
  /**
   * Accessible name of the skeleton; defaults to labels.skeleton.
   * 读屏读的话；调用方有更具体的就给（「正在载入分析组件」）。
   */
  label?: string;
  /** What is loading, shown in the caption "loading <what> · <source>". */
  what?: string;
  /** Where it loads from, the second part of the caption; omitted when absent (and always in Suspense mode). */
  source?: string | null;
  /** How many lines to draw when the visible height is unknown. */
  lines?: number;
  /** Fill the parent; the line count is measured from the container height. */
  fill?: boolean;
  /** The real header when it is already known; the skeleton only covers what is below it. */
  header?: ReactNode;
  /** When given, the amber bar after 10 seconds offers a retry button. */
  onRetry?: () => void;
  /** The content shown once loading is done. */
  children?: ReactNode;
};
export declare function Loading(props: LoadingProps): import("react").JSX.Element;
/**
 * @deprecated Use Loading without pending: it is the same Suspense boundary.
 * 旧的 Suspense 写法，G3 起并进 Loading（不给 pending 就是它），留一个版本作兼容。
 */
export declare function LoadingBoundary(props: Omit<LoadingProps, 'pending' | 'phase' | 'source' | 'header'>): import("react").JSX.Element;
/** Texts of PasswordInput (the package ships no text). */
type PasswordInputLabels = {
  /**
   * Accessible name of the show/hide button. It does not change with state; aria-pressed says whether the text is shown.
   * 切换按钮的读屏名。名字不随状态变，当前是不是显示着由 aria-pressed 表达。
   */
  toggle: string;
};
type PasswordInputProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & {
  /** Texts: toggle (required unless the deprecated toggleLabel is given). */
  labels?: PasswordInputLabels;
  /** Old name of labels.toggle, kept for one release. @deprecated Use labels.toggle. */
  toggleLabel?: string;
  /** Show the plain text from the start. */
  defaultVisible?: boolean;
  /** Called when the visibility is toggled. */
  onVisibleChange?: (visible: boolean) => void;
  /** Same as Input: md is 30px (the default), sm is 26px; 'default' is the deprecated name of md. */
  size?: 'sm' | 'md' | 'default';
};
/** Secret field: masked by default, with an eye button that shows or hides the text without stealing focus. */
export declare function PasswordInput({ labels, toggleLabel, defaultVisible, onVisibleChange, size, className, ref, disabled, ...props }: PasswordInputProps): import("react").JSX.Element;
/** Texts of DeleteButton (the package ships no text). */
type DeleteButtonLabels = {
  /** Accessible name of the confirm button after it expands. 展开后「确认」的读屏名。 */
  confirm: string;
  /** Accessible name of the cancel button after it expands. 展开后「取消」的读屏名。 */
  cancel: string;
  /**
   * Announced to screen readers after confirming; nothing is announced when omitted.
   * 确认之后读屏播报的话；不给就不播。
   */
  done?: string;
  /** Announced to screen readers after cancelling. 取消之后读屏播报的话。 */
  kept?: string;
};
type DeleteButtonProps = {
  /**
   * Accessible name of the original button, for example "Delete workspace" (required).
   * 原按钮的读屏名，如「删除工作区」。
   */
  label: string;
  /** Texts: confirm and cancel (required unless the deprecated confirmLabel / cancelLabel are given), done and kept. */
  labels?: DeleteButtonLabels;
  /** Old name of labels.confirm, kept for one release. @deprecated Use labels.confirm. */
  confirmLabel?: string;
  /** Old name of labels.cancel, kept for one release. @deprecated Use labels.cancel. */
  cancelLabel?: string;
  /** Old name of labels.done, kept for one release. @deprecated Use labels.done. */
  doneLabel?: string;
  /** Old name of labels.kept, kept for one release. @deprecated Use labels.kept. */
  keptLabel?: string;
  /** Called when the confirm button is clicked; the first click on the original button does not call it. */
  onConfirm?: () => void;
  /** Called on cancel (including Esc, a click outside, and tabbing away). */
  onCancel?: () => void;
  /** Disable the original button. */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
/** Danger button that confirms in place: the first click expands confirm and cancel buttons instead of opening a dialog. */
export declare function DeleteButton({ label, labels, confirmLabel, cancelLabel, doneLabel, keptLabel, onConfirm, onCancel, disabled, className }: DeleteButtonProps): import("react").JSX.Element;
/** Texts of HoldToConfirm (the package ships no text). */
type HoldToConfirmLabels = {
  /**
   * Screen-reader description and hover tip, such as "Hold 2 s to confirm"; without it screen-reader users do not know they must hold.
   * 读屏与悬停提示：「按住 2 秒确认」这类，由调用方按界面语言写。
   */
  hint: string;
  /** Text that replaces children once filled, until release; omitted means children stay. 填满后的字。 */
  confirmed?: ReactNode;
};
type HoldToConfirmProps = {
  /** Button text. 按钮上的字。 */
  children: ReactNode;
  /** Called once when the fill completes; release and press again to trigger again. 填满时回调，一次按住只回调一次。 */
  onConfirm: () => void;
  /** How long to hold until full, in ms (default 2000). 按住多久填满。 */
  holdMs?: number;
  /** How long the fill takes to drain after release, in ms (default 200). 松手后退回要多久。 */
  releaseMs?: number;
  /** Texts: hint (required unless the deprecated hint prop is given) and confirmed. */
  labels?: HoldToConfirmLabels;
  /** Old name of labels.hint, kept for one release. @deprecated Use labels.hint. */
  hint?: string;
  /** Old name of labels.confirmed, kept for one release. @deprecated Use labels.confirmed. */
  confirmedLabel?: ReactNode;
  /**
   * Fill color: danger (default) is red, warn amber, ok green, neutral 10% white; 'default' is the deprecated name of neutral.
   * 填充的语气：danger 红（默认）、warn 琥珀、ok 绿、neutral 中性（10% 白）。
   */
  tone?: Severity | 'default';
  disabled?: boolean;
  className?: string;
};
/** Button that only fires after being held until its fill completes (pointer, Space or Enter); a click never fires it. */
export declare function HoldToConfirm({ children, onConfirm, holdMs, releaseMs, labels, hint: legacyHint, confirmedLabel: legacyConfirmed, tone, disabled, className }: HoldToConfirmProps): import("react").JSX.Element;
/** One entry of the menu half. */
type SplitButtonAction = {
  /** Stable key of the entry. */
  key: string;
  /** Text of the menu row. */
  label: string;
  /** Called when the entry is chosen. */
  onSelect: () => void;
  /** Icon before the label. */
  icon?: ReactNode;
  /** Shortcut hint shown at the right edge of the row; display only, the caller binds the key. */
  shortcut?: string;
  /** Grey the entry out. */
  disabled?: boolean;
  /** Draw the entry in the danger color (close all, reverse). */
  danger?: boolean;
};
/** Texts of SplitButton (the package ships no text). */
type SplitButtonLabels = {
  /** Accessible name of the arrow half and of its menu, for example "More order types". */
  menu: string;
};
type SplitButtonProps = {
  /** Content of the main half. */
  children: ReactNode;
  /** Called when the main half is pressed. */
  onClick: () => void;
  /** Entries of the menu half, in order. */
  actions: readonly SplitButtonAction[];
  /** Texts: menu (required, names the arrow half). */
  labels: SplitButtonLabels;
  /** Look of both halves: default, primary (solid) or danger. */
  variant?: 'default' | 'primary' | 'danger';
  /** Height of both halves: md is 30px (default), sm is 26px. */
  size?: 'sm' | 'md';
  /** Disable both halves. */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
/** A main action and a menu of related actions in one control: the left half runs, the arrow half opens the menu. */
export declare function SplitButton({ children, onClick, actions, labels, variant, size, disabled, className }: SplitButtonProps): import("react").JSX.Element;
type TagCommitOptions = {
  /** Tidy a raw tag before it is checked (trim is always done first). */
  normalize?: (tag: string) => string;
  /** Return a message to turn a tag down, or null to accept it. */
  validate?: (tag: string) => string | null | undefined;
  /** Largest number of tags. */
  max?: number;
};
/** Texts of TagInput (the package ships no text). */
type TagInputLabels = {
  /** Accessible name of the remove button on a tag, for example (tag) => `Remove ${tag}`. */
  remove: (tag: string) => string;
  /** Announced when a typed tag repeats one already in the list. */
  duplicate: (tag: string) => string;
  /** Announced after tags are added. */
  added?: (tags: string[]) => string;
  /** Announced after a tag is removed. */
  removed?: (tag: string) => string;
  /** Announced when Backspace or an arrow key selects a tag, for example "600519 selected, Backspace removes it". */
  picked?: (tag: string) => string;
  /** Shown and announced when max is reached and a tag was turned away. */
  full?: string;
};
type TagInputProps = {
  /** Accessible name of the field. */
  label: string;
  /** Tags (controlled). */
  value?: readonly string[];
  /** Starting tags (uncontrolled). */
  defaultValue?: readonly string[];
  /** Called with the new list after a tag is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Hint shown while there are no tags and no draft. */
  placeholder?: string;
  /** Tidy a raw tag before it is checked, for example uppercasing a symbol. */
  normalize?: TagCommitOptions['normalize'];
  /** Return a message to turn a tag down; the draft stays and the message shows under the field. */
  validate?: TagCommitOptions['validate'];
  /** Largest number of tags. */
  max?: number;
  /** Height of the field: md is 30px (default), sm is 26px. */
  size?: 'sm' | 'md';
  /** Grey out the field and its tags. */
  disabled?: boolean;
  /** Id of the text box, for a visible label's htmlFor. */
  id?: string;
  /** Texts: remove and duplicate are required; the other announcements are optional. */
  labels: TagInputLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** A text field that turns what is typed into removable tags: Enter or a comma adds, Backspace selects then removes. */
export declare function TagInput({ label, value, defaultValue, onValueChange, placeholder, normalize, validate, max, size, disabled, id, labels, className }: TagInputProps): import("react").JSX.Element;
type TagComboboxOption = {
  /** Stable id reported in value. */
  id: string;
  /** Main text of the row and the tag. */
  label: string;
  /** Second line of the row, for example a role. It is searched and highlighted too. */
  description?: string;
  /** Node before the text in the row and in the tag (avatar, icon). Decorative: hidden from screen readers, the label carries the name. */
  prefix?: ReactNode;
  /** Extra words that match without showing. */
  keywords?: readonly string[];
};
/** Texts of TagCombobox (the package ships no text). */
type TagComboboxLabels = {
  /** Accessible name of the remove button on a tag, for example (label) => `Remove ${label}`. */
  remove: (label: string) => string;
  /** Shown (and announced) when nothing matches what is typed. */
  empty: string;
  /** Accessible name of the list. Defaults to the field's label. */
  list?: string;
  /** Accessible name of the arrow button at the right end; leave it out to draw no button. */
  toggle?: string;
  /** Announced after an option is picked. */
  added?: (label: string) => string;
  /** Announced after a tag is removed. */
  removed?: (label: string) => string;
  /** Announced when Backspace or an arrow key selects a tag, for example "Aisha selected, Backspace removes it". */
  picked?: (label: string) => string;
};
type TagComboboxProps = {
  /** Accessible name of the field. */
  label: string;
  /** Rows, in the order shown. */
  options: readonly TagComboboxOption[];
  /** Ids of the selected options (controlled). Tags show in this order. */
  value?: readonly string[];
  /** Starting ids (uncontrolled). */
  defaultValue?: readonly string[];
  /** Called with the new list of ids after one option is picked or removed. */
  onValueChange?: (value: string[]) => void;
  /** Hint shown while there are no tags and nothing is typed. */
  placeholder?: string;
  /** Texts: remove and empty are required. */
  labels: TagComboboxLabels;
  /** The list starts open (uncontrolled). */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Grey out the field and its tags. */
  disabled?: boolean;
  /** Id of the text box, for a visible label's htmlFor. */
  id?: string;
  /** Extra class name on the field. */
  className?: string;
  /** Extra class name on the popup list. */
  contentClassName?: string;
  /** Ref to the text input, for focusing it from outside. */
  ref?: Ref<HTMLInputElement>;
};
/** A field that holds the picked options as removable tags and filters a list while you type. */
export declare function TagCombobox({ label, options, value, defaultValue, onValueChange, placeholder, labels, defaultOpen, onOpenChange, disabled, id, className, contentClassName, ref }: TagComboboxProps): import("react").JSX.Element;
/** Texts of CopyButton (the package ships no text). */
type CopyButtonLabels = {
  /** The button text, and its accessible name. */
  copy: string;
  /** Shown and announced after a successful copy. */
  copied: string;
  /** Shown and announced when the clipboard refused. */
  failed: string;
};
type CopyButtonProps = {
  /** The text written to the clipboard. */
  value: string;
  /** Texts (required). */
  labels: CopyButtonLabels;
  /** default is the bordered button, ghost has no surface, icon shows only the glyph. */
  variant?: 'default' | 'ghost' | 'icon';
  /** Height of the text variants: md 30px, sm 26px (default). */
  size?: 'sm' | 'md';
  /** Disables the button. */
  disabled?: boolean;
  /** Called with the outcome of every copy; pass it on to useCopyFeedback to show a toast with the reason. */
  onResult?: (result: CopyResult) => void;
  /** Extra class name on the button. */
  className?: string;
};
/** Copies a text and says in place whether it worked, without changing size. */
export declare function CopyButton({ value, labels, variant, size, disabled, onResult, className }: CopyButtonProps): import("react").JSX.Element;
type StatusDotStatus = 'online' | 'busy' | 'away' | 'degraded' | 'offline';
/** dot is filled, ring hollow, bar carries a minus, moon is a crescent, diamond a turned square. */
type StatusDotShape = 'dot' | 'ring' | 'bar' | 'moon' | 'diamond';
type StatusDotMark = {
  tone: Severity | 'info';
  shape: StatusDotShape;
};
export declare const STATUS_DOT_MARKS: Record<StatusDotStatus, StatusDotMark>;
type StatusDotProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Preset that sets the color and the shape together. */
  status: StatusDotStatus;
  /** Text of the status (required; the package ships no text). */
  label: string;
  /** text (default) writes the label beside the mark; mark draws only the mark and keeps the label for screen readers. */
  variant?: 'text' | 'mark';
  /** Mark size: sm 8px, md 10px (default), lg 12px. */
  size?: 'sm' | 'md' | 'lg';
  /** Color and shape for a status outside the presets; overrides the preset. */
  mark?: StatusDotMark;
  /** Breathe a slow halo while the status is live; use it on one mark, not on every row. */
  live?: boolean;
  /** Other labels this mark can show; the widest one holds the room so a change moves nothing beside it. */
  reserve?: readonly string[];
};
/** A status mark whose shape changes along with its color, with its label. */
export declare function StatusDot({ status, label, variant, size, mark, live, reserve, className, ...props }: StatusDotProps): import("react").JSX.Element;
type AvatarSize = 'sm' | 'md' | 'lg';
type AvatarStatusValue = 'online' | 'away' | 'busy' | 'offline';
type AvatarProps = Omit<ComponentProps<typeof Avatar$1>, 'children'> & {
  /** Image URL; leave it out to show only the fallback. */
  src?: string;
  /** Alt text of the image and the accessible name (required). */
  alt: string;
  /** Shown while the image loads or when it fails, usually initials. */
  fallback: ReactNode;
  /** Diameter: sm 24, md 32, lg 40. */
  size?: AvatarSize;
  /** Presence dot at the bottom right. */
  status?: AvatarStatusValue;
  /** Spoken name of the presence dot (required when status is set). */
  statusLabel?: string;
};
export declare function Avatar({ src, alt, fallback, size, status, statusLabel, className, ...props }: AvatarProps): import("react").JSX.Element;
type AvatarGroupProps = {
  /** The avatars. */
  children: ReactNode;
  /** What screen readers call the group (required). */
  label: string;
  /** Show at most this many, then a +N chip. */
  max?: number;
  /** Size for every avatar inside. */
  size?: AvatarSize;
  /** Spoken name of the +N chip, e.g. count 3 becomes "3 more" (required when max is set). */
  overflowLabel?: (count: number) => string;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function AvatarGroup({ children, label, max, size, overflowLabel, className }: AvatarGroupProps): import("react").JSX.Element;
/** Size of the nearest avatar, for custom parts placed inside one. */
export declare const useAvatarSize: () => AvatarSize;
type UserMenuUser = {
  /** Display name; its first character stands in for a missing photo. */
  name: string;
  /** Second line: an email, an account number, a broker. */
  detail?: string;
  /** Small tag after the name, such as a plan or "paper". */
  badge?: string;
  /** Photo URL. */
  avatarSrc?: string;
  /** Presence dot on the photo; say it in labels.trigger too. */
  status?: AvatarStatusValue;
};
type UserMenuItem = {
  /** Stable key. */
  id: string;
  /** Text of the row. */
  label: string;
  /** Icon before the text. */
  icon?: ReactNode;
  /** Shortcut hint at the end of the row; the package does not bind it. */
  shortcut?: string;
  /** Called when the row is chosen; the menu closes. */
  onSelect: () => void;
};
/** An inline switch in the menu (theme, presence): choosing keeps the menu open. */
type UserMenuSwitch = {
  /** Stable key. */
  id: string;
  /** Name of the switch, written on the left. */
  label: string;
  /** Icon before the name. */
  icon?: ReactNode;
  /** The chosen option. */
  value: string;
  /** Two to four options, each drawn as its icon; label is its accessible name and tooltip. */
  options: readonly {
    value: string;
    label: string;
    icon: ReactNode;
  }[];
  /** Called with the newly chosen value. */
  onValueChange: (value: string) => void;
};
type UserMenuSignOut = {
  /** Text of the row. */
  label: string;
  /** Text while the returned promise is running, shown with the spinner after 300ms. */
  pendingLabel?: string;
  /** Shortcut hint. */
  shortcut?: string;
  /** Return a promise to keep the menu open with progress until it settles; report a failure yourself. */
  onSelect: () => void | Promise<unknown>;
};
type UserMenuProps = {
  /** Who is signed in. */
  user: UserMenuUser;
  /** Account destinations; keep it to three or four. */
  items?: readonly UserMenuItem[];
  /** Inline switches, such as theme and presence. */
  switches?: readonly UserMenuSwitch[];
  /** The sign-out row; leave it out to hide the row. */
  signOut?: UserMenuSignOut;
  /** Accessible names: trigger (include the name and the presence) and menu. */
  labels: {
    trigger: string;
    menu: string;
  };
  /** avatar (default) shows only the photo; name adds the name and a chevron. */
  variant?: 'avatar' | 'name';
  /** Whether the menu is open (controlled). */
  open?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
};
/** The account menu behind a photo in the top bar: identity, destinations, inline switches, sign out. */
export declare function UserMenu({ user, items, switches, signOut, labels, variant, open: openProp, onOpenChange }: UserMenuProps): import("react").JSX.Element;
/** Texts of InlineEdit (the package ships no text). */
type InlineEditLabels = {
  /** Read after the value on the text, for example "Activate to edit". */
  editHint: string;
  /** Accessible name of the save button shown while editing. */
  save: string;
  /** Accessible name of the cancel button shown while editing. */
  cancel: string;
  /** Announced while the save runs. */
  saving?: string;
  /** Announced once the save lands. */
  saved?: string;
  /** Message under the text after a failed save, given the value that could not be saved. */
  failed: (attempted: string) => string;
  /** Text of the button that reopens the failed value for another try. */
  retry: string;
};
type InlineEditProps = {
  /** The saved value; a new value from outside replaces the text while it is not being edited or saved. */
  value: string;
  /** Persists the new value; return a promise to show the saving state, reject it to roll back. */
  onSave: (next: string) => void | Promise<unknown>;
  /** Accessible name of the field, for example "Watchlist name". */
  label: string;
  /** Return a message when the draft cannot be saved; editing stays open and the message shows below. */
  validate?: (next: string) => string | null | undefined;
  /** Shown when the value is empty. */
  placeholder?: string;
  /** Element that holds the text, so a title can stay a heading. */
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4';
  /** Show the text without letting it be edited. */
  disabled?: boolean;
  /** Texts: editHint, save, cancel, failed and retry are required. */
  labels: InlineEditLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** Click-to-edit text for short names: the text turns into a field in place, Enter saves, Escape rolls back. */
export declare function InlineEdit({ value, onSave, label, validate, placeholder, as: Tag, disabled, labels, className }: InlineEditProps): import("react").JSX.Element;
/** Visual style of SearchField: standalone box or flush first row of a list. */
type SearchFieldVariant = 'outline' | 'ghost';
/** Height of SearchField: sm is 26px, md is 30px (default), lg is 36px. */
type SearchFieldSize = 'sm' | 'md' | 'lg';
type SearchFieldLabels = {
  /** Accessible name of the clear button; without a non-empty string no button is drawn. */
  clear?: string;
};
type SearchFieldProps = Omit<ComponentProps<'input'>, 'type' | 'size' | 'value' | 'onChange' | 'onSubmit' | 'children'> & {
  /** Accessible name of the field; also the placeholder unless one is given. */
  label: string;
  /** The query (controlled). */
  value?: string;
  /** Called with the new query while typing and when it is cleared. */
  onValueChange?: (value: string) => void;
  /** Called on Enter with the current query; ignored during IME composition or when disabled/readOnly. */
  onSubmit?: (value: string) => void;
  /** Look: outline is a standalone field box (default); ghost is a flush first row over a hairline border. */
  variant?: SearchFieldVariant;
  /** Height: sm is 26px, md is 30px (the default), lg is 36px. */
  size?: SearchFieldSize;
  /** Texts: clear. */
  labels?: SearchFieldLabels;
  /** Content before the clear button, such as a match count. */
  trailing?: ReactNode;
};
/** Search box with outline/ghost looks, three heights, clear button, Escape to clear, Enter submit, and Arrow keys into the list below. */
export declare function SearchField({ label, value, defaultValue, onValueChange, onSubmit, variant, size, labels, trailing, className, onKeyDown, ref, ...props }: SearchFieldProps): import("react").JSX.Element;
type TimeRange = {
  /** Earliest time, HH:mm. */
  min?: string;
  /** Latest time, HH:mm; earlier than min means the range runs past midnight. */
  max?: string;
  /** Minutes between the listed times; 15 by default. */
  step?: number;
};
type TimePickerLabels = {
  /** Accessible name of the clock button. */
  pick: string;
  /** Accessible name of the list of times. */
  list: string;
};
type TimePickerProps = Omit<ComponentProps<'span'>, 'defaultValue' | 'onChange' | 'children'> & Pick<ComponentProps<'button'>, 'disabled'> & {
  /** Accessible name of the field. */
  label: string;
  /** The time as HH:mm, or an empty string while incomplete (controlled). */
  value?: string;
  /** Starting time (uncontrolled). */
  defaultValue?: string;
  /** Called with the new time, or an empty string when a segment is cleared. */
  onValueChange?: (value: string) => void;
  /** Bounds and spacing of the listed times; typed times outside the bounds are marked invalid. */
  range?: TimeRange;
  /** Height: md is 30px (the default), sm is 26px. */
  size?: 'sm' | 'md';
  /** Texts: pick and list (required). */
  labels: TimePickerLabels;
  /** Locale for the segments: zh-CN or en-CA. */
  locale: string;
};
/** 24-hour time field typed segment by segment, with a list of times at a fixed step. */
export declare function TimePicker({ label, value, defaultValue, onValueChange, range, size, labels, locale, disabled, className, onKeyDown, ...props }: TimePickerProps): import("react").JSX.Element;
type ContrastGrade = 'AAA' | 'AA' | 'large' | 'fail';
type ColorPickerLabels = {
  /** Accessible name of the area thumb. */
  area: string;
  /** Value read on the area thumb, both in percent. */
  areaValue: (saturation: number, brightness: number) => string;
  hue: string;
  alpha: string;
  /** Accessible name of the text field. */
  input: string;
  /** Accessible name of the button that switches the notation. */
  format: (name: string) => string;
  eyeDropper: string;
  /** Accessible name of the row of saved colors. */
  swatches: string;
  /** Accessible name of the button that saves the current color. */
  save: string;
  /** Words for the contrast readout: a caption and one word per grade; needed with background. */
  contrast?: {
    caption: string;
  } & Record<ContrastGrade, string>;
};
type ColorPickerProps = Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'type'> & {
  /** Name of the setting, such as "MA20 line". */
  label: string;
  /** Any CSS color (controlled). */
  value?: string;
  /** Starting color (uncontrolled). */
  defaultValue?: string;
  /** Called with a lowercase hex color, eight digits when it is translucent. */
  onValueChange?: (hex: string) => void;
  /** The color it will sit on; with it the panel shows the contrast ratio. */
  background?: string;
  /** Saved or preset colors under the sliders. */
  swatches?: readonly string[];
  /** Called with the new list after saving, removing or reordering; without it the row is a fixed set of presets. */
  onSwatchesChange?: (swatches: string[]) => void;
  /** Texts of the panel (required). */
  labels: ColorPickerLabels;
};
/** Color button that opens a panel: area, hue and opacity sliders, a text field in four notations, contrast and saved colors. */
export declare function ColorPicker({ label, value, defaultValue, // design-ok: 没给初值时的中性灰，是数据不是皮肤
  onValueChange, background, swatches: given, onSwatchesChange, labels, disabled, className, children, ...props }: ColorPickerProps): import("react").JSX.Element;
type MentionItem = {
  /** What the mention stands for, such as a symbol code or a strategy id. */
  id: string;
  /** The text shown in the list and in the field. */
  label: string;
  /** Secondary text at the right end of the row; also searched. */
  description?: string;
  /** Decorative node before the label. */
  prefix?: ReactNode;
  /** Extra words that match without showing, such as pinyin. */
  keywords?: readonly string[];
};
type MentionSource = {
  /** Kind of mention, such as symbol or strategy. ASCII letters, digits, _ and - only: the text form cannot be read back otherwise. */
  type: string;
  /** Name of the kind; heads the group and is read with each mention. */
  label: string;
  /** Character that opens the list; @ by default. */
  trigger?: string;
  /** The candidates, or a search function for long lists (its results are shown as they come). */
  items: readonly MentionItem[] | ((query: string, options: {
    signal: AbortSignal;
  }) => Promise<readonly MentionItem[]>);
};
type MentionInputLabels = {
  /** Announced as the list narrows, such as "3 matches, up and down to choose". */
  count: (count: number) => string;
  /** Announced while a search function is running. */
  loading?: string;
  /** Shown when nothing matches; without it the list closes instead. */
  empty?: string;
};
type MentionInputProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'onSubmit' | 'children'> & Pick<ComponentProps<'textarea'>, 'disabled' | 'placeholder' | 'name'> & {
  /** Accessible name of the field. */
  label: string;
  /** Text and mentions in order (controlled). */
  value?: TokenInputValue;
  /** Starting text and mentions (uncontrolled). */
  defaultValue?: TokenInputValue;
  /** Called with the new value after typing, inserting or deleting. */
  onValueChange?: (value: TokenInputValue) => void;
  /** Called on Enter; Shift+Enter starts a line. Without it Enter starts a line, or submits the form around the field. */
  onSubmit?: (value: TokenInputValue) => void;
  /** What can be mentioned, by kind. */
  sources: readonly MentionSource[];
  /** Texts: count (required), loading and empty. */
  labels: MentionInputLabels;
  /** field draws the input box; bare leaves the box to the container, such as AiPromptInput. */
  variant?: 'field' | 'bare';
};
/** Multi-line text field where typing @ inserts symbols, strategies and other references as whole pieces. */
export declare function MentionInput({ label, value, defaultValue, onValueChange, onSubmit, sources, labels, variant, disabled, placeholder, name, className, ...props }: MentionInputProps): import("react").JSX.Element;
type NotificationBellProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  /** Unread count; a non-finite number counts as 0. */
  count?: number;
  /**
   * Highest number the badge shows; above it writes "<max>+".
   * 角标显示到几；超过写「<max>+」。
   */
  max?: number;
  /**
   * count draws the number, dot draws only a dot.
   * count 画数字，dot 只画一个点（不要数的场合）。
   */
  variant?: 'count' | 'dot';
  /**
   * Accessible name (required); include the unread count, for example "Alerts, 3 unread", and change the string when the count changes.
   * 读屏名（必填），要带上未读数，如「提醒，3 条未读」：数变了就换这个字符串。
   */
  label: string;
};
export declare function NotificationBell({ count, max, variant, label, className, ...props }: NotificationBellProps): import("react").JSX.Element;
/** Tone of a status icon: a Severity, info (blue, an explanation) or pending (a spinning arc). */
type StatusIconTone = Severity | 'info' | 'pending';
/**

 * Old name kept for one release.

 * @deprecated Use StatusIconTone: success → ok, error → danger, warning → warn.

 */
type StatusIconStatus = 'success' | 'error' | 'warning' | 'info' | 'pending';
export declare function StatusIcon({ tone, status, label, className }: {
  /**
   * Tone: ok, warn, danger, neutral, info, or pending (a spinning arc). Required unless the deprecated status is given.
   * 语气：ok、warn、danger、neutral（说明字形、中性色）、info（说明、蓝）、pending（转圈）。
   */
  tone?: StatusIconTone;
  /**
   * Old name kept for one release.
   * @deprecated Use tone (success → ok, error → danger, warning → warn).
   */
  status?: StatusIconStatus;
  /**
   * Accessible name (required): color and shape alone are not enough. Pass an empty string when text next to it states the status, and the icon becomes decorative.
   * 读屏名（必填）：只靠颜色与形状不够，读屏要听到状态。旁边已经有文字写明了状态时传空串，图标就当装饰、对读屏隐藏。
   */
  label: string;
  /** Extra class name on the icon. */
  className?: string;
}): import("react").JSX.Element;
/** What the agent is doing: the first three are in progress, done and error are final. */
type AiStatusValue = 'thinking' | 'searching' | 'writing' | 'done' | 'error';
/** @deprecated Use AiStatusValue. */
type AiStatusState = AiStatusValue;
type AiStatusProps = {
  /**
   * What the agent is doing (a state machine, so it is status, not tone); the first three are in progress. Required unless the deprecated state is given.
   * 状态机（G3 起叫 status，体检 §4：状态机用 status）：thinking、searching、writing 进行中，done、error 结束。
   */
  status?: AiStatusValue;
  /**
   * Old name kept for one release.
   * @deprecated Use status.
   */
  state?: AiStatusState;
  /**
   * Status text (required, in the UI language); change the string when the state changes.
   * 状态文字（必填，由调用方按界面语言给），状态变了就换这个字符串。
   */
  label: string;
  /**
   * Gray detail after the text, such as which source is being read.
   * 文字后面的灰色细节，如正在读哪个来源。
   */
  detail?: string;
  /**
   * Elapsed seconds; shown only for in-progress states, written like "12s" or "1m 05s".
   * 已进行的秒数；只在进行中的状态显示。
   */
  elapsed?: number;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiStatus({ status: given, state: legacy, label, detail, elapsed, className }: AiStatusProps): import("react").JSX.Element;
type OrbState = 'idle' | 'listening' | 'thinking' | 'streaming' | 'done' | 'error';
type MatrixOrbProps = {
  /**
   * What the agent is doing (a state machine, so status); when it changes the weights of the patterns interpolate, with no jump.
   * 状态机（G3 起叫 status，体检 §4）：换状态时各图案的权重插值过去，不跳。默认 idle。
   */
  status?: OrbState;
  /**
   * Old name kept for one release.
   * @deprecated Use status.
   */
  state?: OrbState;
  /**
   * Volume of the listening state from 0 to 1; a simulated envelope is used when omitted.
   * 聆听态的音量，0 到 1；不给就用模拟包络。
   */
  level?: number;
  /**
   * Dots per side; the pitch is 6px, so 16 is 96px square.
   * 一边几个点（圆盘直径），默认 16，即 96px 见方。
   */
  cells?: number;
  /**
   * Accessible name (required).
   * 读屏名（必填）：球本身不带字，状态用文字另外读出。
   */
  label: string;
  /**
   * Color of the dots, a CSS color or a CSS variable reference; defaults to the theme accent (green when done, red on error).
   * 点的颜色，默认是主题的强调色（完成绿、出错红）；传 CSS 颜色，或写成 var(token 名)。
   */
  color?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function MatrixOrb({ status, state: legacy, level, cells, label, color, className }: MatrixOrbProps): import("react").JSX.Element;
export declare function DotField(props: DotFieldProps$1): import("react").JSX.Element;
export declare function DotAgent(props: DotAgentProps$1): import("react").JSX.Element;
export declare function DotNumber(props: DotNumberProps$1): import("react").JSX.Element;
export declare function DotIdenticon(props: DotIdenticonProps$1): import("react").JSX.Element;
export declare function DotCountdown(props: DotCountdownProps$1): import("react").JSX.Element;
/** 在一块 canvas 上起一个点阵场（经组件库调时接上动效驱动层的统一时钟）。 */
export declare const createDotField: typeof createDotField$1;
/** Height of the button and the bar: sm is 24px, md 32px. */
type StepPlayerSize = 'sm' | 'md';
type StepPlayerStep = {
  /** 这一步放多久（毫秒）；不写用整体的 duration。 */
  duration?: number;
  /** 可跳时这一步圆点的读屏名；不写用 labels.step。 */
  label?: string;
};
type StepPlayerLabels = {
  play: string;
  pause: string;
  replay: string;
  /** 整条的读屏名，如「第 2 步，共 4 步」。 */
  group: (index: number, count: number) => string;
  /** 可跳时每个圆点的读屏名（步上没写 label 时用）。 */
  step: (index: number, count: number) => string;
};
type StepPlayerProps = {
  /**
   * Number of steps, or a description of each step (which may carry its own duration).
   * 步数，或每一步的描述；默认 4 步。
   */
  steps?: number | readonly StepPlayerStep[];
  /** Current step (0-based). */
  value?: number;
  /** Initial step when uncontrolled. */
  defaultValue?: number;
  /** Called with the new step index. */
  onValueChange?: (index: number) => void;
  /** Whether it is playing. */
  playing?: boolean;
  /** Initial playing state when uncontrolled. */
  defaultPlaying?: boolean;
  /** Called when the playing state changes. */
  onPlayingChange?: (playing: boolean) => void;
  /**
   * Default duration of each step in milliseconds.
   * 每步默认放多久（毫秒）。
   */
  duration?: number;
  /** Go back to the first step after the last one finishes and keep playing. */
  loop?: boolean;
  /**
   * Called once when the last step finishes (also when looping).
   * 最后一步放完时触发一次（循环时也触发）。
   */
  onComplete?: () => void;
  /**
   * Height of the button and the bar: sm 24px, md 32px (default). A number of px still works but is deprecated.
   * 钮与条的高：sm 24、md 32（默认）；直接写像素数的旧写法留一个版本作兼容。
   */
  size?: StepPlayerSize | number;
  /**
   * Click a dot to jump to that step; the hit area is at least 44px high.
   * 点圆点直接去那一步。
   */
  seekable?: boolean;
  /** Texts for the buttons and announcements: play, pause, replay, group and step (required). */
  labels: StepPlayerLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function StepPlayer({ steps, value, defaultValue, onValueChange, playing, defaultPlaying, onPlayingChange, duration, loop, onComplete, size: sizeProp, seekable, labels, className }: StepPlayerProps): import("react").JSX.Element;
/** 缩略里用到的六个颜色（任何 CSS 颜色写法）。 */
type ThemePalette = {
  /** 整块的底，也是侧栏的底。 */
  rail: string;
  /** 面板的底。 */
  panel: string;
  /** 面板的描边。 */
  line: string;
  /** 最亮的内容色：标题条、强调。 */
  strong: string;
  /** 次要的内容色：文字条、点。 */
  muted: string;
  /** 卡片的底。 */
  tile: string;
};
type ThemeOption = {
  value: string;
  /** 名字（调用方按界面语言给）：读屏名，也是缩略下面的字。 */
  label: string;
  colors: ThemePalette;
};
type ThemeSelectorProps = {
  /** The themes to choose from, each with value, label and preview colors (required). */
  themes: readonly ThemeOption[];
  /** The current theme; null means controlled but nothing selected. */
  value?: string | null;
  /** Initial theme when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen theme value. */
  onValueChange?: (value: string) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onChange?: (value: string) => void;
  /**
   * Accessible name of the whole group (required).
   * 整组的读屏名（必填）。
   */
  label: string;
  /**
   * Whether to write the name under each thumbnail (accessible names are not affected).
   * 缩略下面是否写名字。
   */
  showLabels?: boolean;
  /** Disable the whole group. */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
/** Theme picker: one live thumbnail per theme in a radiogroup; the ring slides to the selected one. */
export declare function ThemeSelector({ themes, value, defaultValue, onValueChange, onChange, label, showLabels, disabled, className }: ThemeSelectorProps): import("react").JSX.Element;
/** Accessible names of the copy button (the package ships no text). */
type CodeBlockLabels = {
  /** The copy button. */
  copy: string;
  /** The copy button right after a successful copy. */
  copied: string;
};
type CodeBlockProps = {
  /** The source code (required). */
  code: string;
  /**
   * Language: ts, tsx, js, json, py, sh, css and so on; unknown ones are plain text.
   * 语言：ts tsx js json py sh css 等；认不得的当纯文本。
   */
  language?: string;
  /**
   * Accent color, any CSS color; the whole palette is mixed from it.
   * 强调色，任何 CSS 颜色；整套配色从它混出来。默认主题的强调色（--accent）。
   */
  accent?: string;
  /**
   * Name written in the header; the language is written when omitted.
   * 头里写的名字；不给写语言。
   */
  filename?: string;
  /**
   * Whether to draw the header; without it the copy button floats at the top right.
   * 要不要头（文件名与复制钮）；关了复制钮浮在右上角。
   */
  showHeader?: boolean;
  /** Whether to draw line numbers. */
  showLineNumbers?: boolean;
  /** Whether to draw the copy button. */
  showCopyButton?: boolean;
  /**
   * Lines to highlight (1-based).
   * 要高亮的行（1 起）。
   */
  highlightLines?: readonly number[];
  /**
   * Accessible names of the copy button, before and right after copying (required unless the deprecated copyLabel / copiedLabel are given).
   * 复制钮的读屏名与复制成功后的读屏名（调用方按界面语言给）。
   */
  labels?: CodeBlockLabels;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.copy.
   */
  copyLabel?: string;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.copied.
   */
  copiedLabel?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function CodeBlock({ code, language, accent, filename, showHeader, showLineNumbers, showCopyButton, highlightLines, labels: given, copyLabel, copiedLabel, className }: CodeBlockProps): import("react").JSX.Element;
type JsonViewerLabels = {
  /** 查找框的读屏名与占位。 */
  search: string;
  /** 命中数：「3 处命中」「没有命中」。 */
  matches: (count: number) => string;
  /** 被截掉的子项：「还有 120 项」。 */
  more: (count: number) => string;
};
type JsonViewerProps = {
  /** 要看的值（通常是 JSON.parse 的结果）；不是 JSON 的值（undefined、日期、循环引用）也不会抛错。 */
  value: unknown;
  /** 整棵树的读屏名。 */
  label: string;
  labels: JsonViewerLabels;
  /** 一开始展开几层：1 只开根（默认），2 连根的子容器。 */
  defaultExpandDepth?: number;
  /** 一个容器最多画多少个子项，多出的折成一行「还有 N 项」。 */
  maxChildren?: number;
  className?: string;
};
export declare function JsonViewer({ value, label, labels, defaultExpandDepth, maxChildren, className }: JsonViewerProps): import("react").JSX.Element;
type WebSource = {
  id: string;
  /** 站名，如 Reuters。 */
  site: string;
  title: string;
  snippet?: string;
};
type WebSearchStatus = 'searching' | 'done';
/** Texts of the overflow cards (the package ships no text). */
type WebSearchLabels = {
  /** The card that stands for the hidden sources, for example "3 more". */
  more: (count: number) => string;
  /** The card that folds them back. */
  less: string;
};
type WebSearchProps = {
  /** The sources, each with id, site, title and an optional snippet (required). */
  sources: readonly WebSource[];
  /** Searching shows a shimmer and a progress ring, with empty skeletons where results have not arrived. */
  status?: WebSearchStatus;
  /**
   * Status text inside the pill (required), for example "Searching" or "Searched 3 sites"; the text slides when the string changes.
   * 药丸里的状态文字（必填），如「检索中」「已检索 3 个站点」；状态或数量变了就换这个字符串。
   */
  label: string;
  /**
   * Progress ring from 0 to 1; computed from the number of sources when omitted.
   * 进度环（0 到 1）；不给按来源条数算。
   */
  progress?: number;
  /**
   * Texts of the "N more" and "collapse" cards (required unless the deprecated moreLabel / lessLabel are given).
   * 「还有 N 条」卡片的文字与「收起」卡片的文字。
   */
  labels?: WebSearchLabels;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.more.
   */
  moreLabel?: (count: number) => string;
  /**
   * Old name kept for one release.
   * @deprecated Use labels.less.
   */
  lessLabel?: string;
  /** Whether the source area is expanded. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the source area expands or collapses. */
  onOpenChange?: (open: boolean) => void;
  /**
   * When given, source cards become clickable and call it.
   * 给了，来源卡片才可点。
   */
  onOpen?: (source: WebSource) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function WebSearch({ sources, status, label, progress, labels: given, moreLabel, lessLabel, open, defaultOpen, onOpenChange, onOpen, className }: WebSearchProps): import("react").JSX.Element;
type WebSearchCitationProps = {
  /** The source this citation points to. */
  source: WebSource;
  /**
   * Inline number (1-based); nothing is written when omitted.
   * 行内的序号（1 起）。
   */
  index?: number;
  /** Extra class name on the root. */
  className?: string;
};
/** 回答正文里的行内引用：小标加站名；悬停停一会儿或键盘聚焦弹出预览（站名、标题、摘要）。 */
export declare function WebSearchCitation({ source, index, className }: WebSearchCitationProps): import("react").JSX.Element;
/** One task: id, label and whether it is done. */
type Task = {
  id: string;
  label: string;
  done?: boolean;
};
type TaskListLabels = {
  /** 勾上后读屏播报，如「<label> 已完成」。 */
  completed: (label: string) => string;
  /** 取消勾后读屏播报。 */
  reopened: (label: string) => string;
};
type TaskListProps = {
  /** The tasks, each with id, label and optional done; controlled. */
  value?: readonly Task[];
  /** Initial tasks when uncontrolled. */
  defaultValue?: readonly Task[];
  /** Called with the new task list after a row is checked or unchecked. */
  onValueChange?: (tasks: Task[]) => void;
  /** Old name of value, kept for one release. @deprecated Use value. */
  tasks?: readonly Task[];
  /** Old name of defaultValue, kept for one release. @deprecated Use defaultValue. */
  defaultTasks?: readonly Task[];
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onTasksChange?: (tasks: Task[]) => void;
  /** Announcement texts: completed(label) and reopened(label) (required). */
  labels: TaskListLabels;
  /**
   * Accessible name of the list.
   * 清单的读屏名。
   */
  label?: string;
  /** Extra class name on the root. */
  className?: string;
};
/** Checklist: check a row and it strikes through, then sinks to the bottom; uncheck to bring it back. */
export declare function TaskList({ value, defaultValue, onValueChange, tasks: legacyTasks, defaultTasks, onTasksChange, labels, label, className }: TaskListProps): import("react").JSX.Element;
type DurationValue = {
  hours: number;
  minutes: number;
};
type DurationPickerLabels = {
  hours: string;
  minutes: string;
  /** 笔钮（进入编辑）的读屏名。 */
  edit: string;
  /** 对勾钮（确认）的读屏名。 */
  save: string;
  /** 两个数字框的读屏名。 */
  hoursInput: string;
  minutesInput: string;
};
type DurationPickerProps = {
  /** The current duration; typing calls back immediately, already clamped. */
  value?: DurationValue;
  /** Initial duration when uncontrolled. */
  defaultValue?: DurationValue;
  /** Called with the new duration (already clamped) while typing, stepping or cancelling. */
  onValueChange?: (value: DurationValue) => void;
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onChange?: (value: DurationValue) => void;
  /**
   * Called with the confirmed value when the check mark is clicked or Enter is pressed.
   * 点对勾或按 Enter 确认时触发，参数是确认的值。
   */
  onConfirm?: (value: DurationValue) => void;
  /** Called when the editing state changes. */
  onEditingChange?: (editing: boolean) => void;
  /** Start in the editing state. */
  defaultEditing?: boolean;
  /** Upper bound for hours; larger input is clamped. */
  maxHours?: number;
  /** Upper bound for minutes; larger input is clamped. */
  maxMinutes?: number;
  /** Texts for the controls: hours, minutes, edit, save, hoursInput and minutesInput (required). */
  labels: DurationPickerLabels;
  /** Disable the picker. */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
/** Hours-and-minutes duration pill; the pen button switches it into editing, the check mark confirms. */
export declare function DurationPicker({ value, defaultValue, onValueChange, onChange, onConfirm, onEditingChange, defaultEditing, maxHours, maxMinutes, labels, disabled, className }: DurationPickerProps): import("react").JSX.Element;
type RefreshOption = {
  /** Interval in milliseconds; 0 means off. */
  value: number;
  /** Segment text (10s, 1m, Off). */
  label: string;
};
type RefreshControlLabels = {
  /** 间隔分段的读屏名（「自动刷新」）。 */
  interval: string;
  /** 立即刷新钮的读屏名与提示。 */
  refresh: string;
  /** 「上次」「下次」两段的前缀。 */
  last: string;
  next: string;
  /** 还没刷过时上次那段写什么（「—」）。 */
  never?: string;
};
/** 倒计时的字：60 秒以内写「12s」，以上写「1:05」。 */
export declare function formatRemaining(ms: number): string;
/** 本地时刻 HH:MM:SS。 */
export declare const formatRefreshClock: (time: number) => string;
type UseAutoRefreshOptions = {
  /** Interval in milliseconds; 0 or less is off. */
  interval: number;
  /** When the data was last refreshed (epoch ms); null before the first refresh (counts from mount). */
  lastRefreshed: number | null;
  onRefresh: () => void;
  /** A refresh is in flight: the countdown waits. */
  refreshing?: boolean;
  /** Stop while the tab is hidden; default true. */
  pauseWhenHidden?: boolean;
};
/** 自动刷新的计时：返回离下次刷新还有多少毫秒（关着或在刷时是 null）。到点调 onRefresh。 */
export declare function useAutoRefresh({ interval, lastRefreshed, onRefresh, refreshing, pauseWhenHidden }: UseAutoRefreshOptions): number | null;
type RefreshControlProps = {
  /** Segments to pick from; each value is milliseconds, 0 is off. */
  options: readonly RefreshOption[];
  /** Current interval in milliseconds (controlled); 0 is off. */
  interval: number;
  /** Called with the picked interval in milliseconds. */
  onIntervalChange: (interval: number) => void;
  /** When the data was last refreshed (epoch ms); null before the first refresh. */
  lastRefreshed: number | null;
  /** Refresh now (the button, and each time the countdown runs out). */
  onRefresh: () => void;
  /** A refresh is in flight: the icon spins and the countdown waits. */
  refreshing?: boolean;
  /** All text: interval group name, refresh button name, the last / next prefixes. 文字全由调用方给。 */
  labels: RefreshControlLabels;
  /** Writes the last-refresh time; default local HH:MM:SS. */
  formatTime?: (time: number) => string;
  /** Stop counting while the tab is hidden; default true. */
  pauseWhenHidden?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
/** 自动刷新：间隔分段 + 立即刷新 + 上次时刻 + 下次倒计时（受控）。 */
export declare function RefreshControl({ options, interval, onIntervalChange, lastRefreshed, onRefresh, refreshing, labels, formatTime, pauseWhenHidden, className }: RefreshControlProps): import("react").JSX.Element;
export declare function useHoverIntent(openDelay?: number, closeDelay?: number): {
  active: boolean;
  set: (next: boolean, delay: number) => void;
  /** 挂在触发处与弹层上。触屏没有悬停，不处理。 */
  hover: {
    onPointerEnter: (event: {
      pointerType: string;
    }) => void;
    onPointerLeave: (event: {
      pointerType: string;
    }) => void;
  };
};
type ScrubMode = 'point' | 'band';
type UseScrubberOptions = {
  /** 一共几格。 */
  count: number;
  mode?: ScrubMode;
  /** 受控：给了就以它为准（几张图共用一个选中格时，上层持有）。 */
  index?: number | null;
  onIndexChange?: (index: number | null) => void;
  /** 给了就多认 ↑↓ 与 PageUp / PageDown，一页走这么多格；不给时这几个键照旧留给页面滚动。 */
  page?: number;
};
export declare function useScrubber({ count, mode, index: controlled, onIndexChange, page }: UseScrubberOptions): {
  index: number | null;
  set: (next: number | null) => void;
  pointer: {
    onPointerMove: (event: PointerEvent$1<Element>) => void;
    onPointerLeave: () => void;
  };
  keys: {
    tabIndex: number;
    onKeyDown: (event: KeyboardEvent$1<Element>) => void;
    onBlur: () => void;
  };
  props: {
    onPointerMove: (event: PointerEvent$1<Element>) => void;
    onPointerLeave: () => void;
    tabIndex: number;
    onKeyDown: (event: KeyboardEvent$1<Element>) => void;
    onBlur: () => void;
  };
};
type SavedView<T> = {
  id: string;
  name: string;
  value: T;
};
type UseSavedViewsOptions = {
  key: string;
  version: number;
  storage?: StorageLike;
  /** 「最近」留几个，默认 5。 */
  recentLimit?: number;
};
export declare function useSavedViews<T>({ key, version, storage, recentLimit }: UseSavedViewsOptions): {
  views: SavedView<T>[];
  defaultView: SavedView<T> | undefined;
  defaultId: string | null;
  recent: SavedView<T>[];
  saveAs: (name: string, value: T) => string;
  save: (id: string, value: T, name?: string) => void;
  remove: (id: string) => void;
  setDefault: (id: string | null) => void;
  use: (id: string) => T | undefined;
  exportJson: () => string;
  importJson: (text: string) => number | null;
};
type TypeToSearchOptions = {
  /** Called with the typed character; open the search and put the character in its input. */
  onOpen: (initial: string) => void;
  /** Turn the listener off (for example while the search is already open). Defaults to true. */
  enabled?: boolean;
  /** Extra filter after the built-in checks: return false to leave a key alone (digits that open an interval box, say). */
  accept?: (key: string, event: KeyboardEvent) => boolean;
};
/** 这个按键该不该打开搜索：该就返回打出的字，不该返回 null（纯函数，单测用）。 */
export declare function typeToSearchKey(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'defaultPrevented' | 'target' | 'repeat'> & {
  /** Legacy key code; 229 means an input method is still composing (Safari sends it on the commit keystroke). */
  keyCode?: number;
}): string | null;
/** 在 ref 指的容器上听键盘：容器要能拿焦点（tabIndex={0}，或里面有可聚焦的东西）。 */
export declare function useTypeToSearch(ref: RefObject<HTMLElement | null>, options: TypeToSearchOptions): void;
type SplitterProps = {
  /** 分的是哪个方向：row = 左右两块（竖线，拖 X），column = 上下两块（横线，拖 Y）。 */
  axis: 'row' | 'column';
  /** 第一块占可用长度的比例，0 到 1。 */
  ratio: number;
  /** 双击与 Enter 回到的比例。 */
  defaultRatio?: number;
  /** 两边最小尺寸（px）；比例会被夹在它们之间。 */
  minFirst?: number;
  minSecond?: number;
  /** 吸附点（比例）。默认 1/3、1/2、2/3；传空数组关掉吸附。 */
  snapPoints?: readonly number[];
  /** 吸附半径（px）：离吸附点这么近就落上去。默认 6，0 关掉。 */
  snapThresholdPx?: number;
  /** 方向键一步（px）与 Shift 加速的一步。默认 8 与 32。 */
  keyStepPx?: number;
  fastStepPx?: number;
  /** 拖动中每次移动调用：宿主据此改布局（直接写样式，不要 setState）；Splitter 自己同步 aria 与线的位置。 */
  onPreview?: (ratio: number) => void;
  /** 提交：松手、方向键、双击、Enter。 */
  onChange: (ratio: number) => void;
  /** 开始 / 结束拖动。 */
  onDraggingChange?: (dragging: boolean) => void;
  /** 线的名字（读屏念）。 */
  label: string;
  /** 读屏念的值（aria-valuetext）：只念「50」不知道是哪一边，说明第一块占几成。 */
  valueText?: (ratio: number) => string;
  className?: string;
  /** 中央小把手的类名（宿主要挂自己的旧类名时用）。 */
  gripClassName?: string;
  style?: CSSProperties;
};
export declare function Splitter({ axis, ratio: requested, defaultRatio, minFirst, minSecond, snapPoints, snapThresholdPx, keyStepPx, fastStepPx, onPreview, onChange, onDraggingChange, label, valueText, className, gripClassName, style }: SplitterProps): import("react").JSX.Element;
/** 默认吸附点：1/3、1/2、2/3（组件卡 Splitter：靠近这几处 6px 内吸附）。 */
export declare const DEFAULT_SNAP_POINTS: readonly number[];
/** 比例离某个吸附点不超过 thresholdPx（按 span 折成像素）就落到那个点上；阈值为 0 或没有吸附点就原样返回。 */
export declare function snapSplitRatio(ratio: number, span: number, thresholdPx: number, points?: readonly number[]): number;
/**
 * 把分隔比例夹在两边最小尺寸（px）之间。两边的最小尺寸加起来都放不下时，按两边最小尺寸的比例分（两边一样就是对半）：
 * 一律对半的话，向一边嵌套的树（9 列 = 1 列 | 剩下 8 列）会一层层减半，最后几块几乎看不见。
 */
export declare function clampSplitRatio(ratio: number, span: number, firstMinimum: number, secondMinimum: number): number;
/** 键盘：返回新比例，不是这个方向就返回 null。方向键按 stepPx 挪（Shift 用 fastStepPx），Home / End 到两端，Enter 回默认。 */
export declare function splitKeyRatio(key: string, options: {
  axis: 'row' | 'column';
  ratio: number;
  span: number;
  shift: boolean;
  stepPx: number;
  fastStepPx: number;
  defaultRatio: number;
}): number | null;
/** Texts of RangeHistogramSlider (the package ships no text). */
type RangeHistogramSliderLabels = {
  /** Accessible name of the lower thumb (a full phrase, such as "Market cap minimum"). 下限把手的读屏名。 */
  low: string;
  /** Accessible name of the upper thumb. 上限把手的读屏名。 */
  high: string;
};
type RangeHistogramSliderProps = {
  /** 每一箱的个数，等宽分箱铺满 [min, max]；用 histogramBins 算。 */
  counts: readonly number[];
  min: number;
  max: number;
  /** 步长；不给用一箱的宽（(max - min) / 箱数）。 */
  step?: number;
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  onValueChange?: (value: [number, number]) => void;
  /** 数值怎么写（读数行、读屏的 aria-valuetext 都用它）。 */
  formatValue?: (value: number) => string;
  /** Thumb names: low and high (required). 两个把手的读屏名。 */
  labels: RangeHistogramSliderLabels;
  /** 整条的读屏名。 */
  label: string;
  /** 读数行：给了就写它的结果，不给写「下限 – 上限」。 */
  describe?: (range: readonly [number, number]) => ReactNode;
  className?: string;
};
/** Range filter drawn over the distribution histogram: two APG multi-thumb sliders; bars inside the range light up. */
export declare function RangeHistogramSlider({ counts, min, max, step, value, defaultValue, onValueChange, formatValue, labels, label, describe, className }: RangeHistogramSliderProps): import("react").JSX.Element;
/** 把一列数分进 bins 个等宽的箱（[min, max]，最后一箱含 max）；不是有限数或在范围外的丢掉。 */
export declare function histogramBins(values: readonly number[], min: number, max: number, bins: number): number[];
type MarginalReduce = 'sum' | 'mean' | 'max';
type MarginalView = 'raster' | 'contour';
type MarginalSize = 'default' | 'small' | 'large';
type MarginalData = {
  /** 行主序：z[行][列]；行是 y，列是 x。行长不齐时短的补缺值。 */
  z: readonly (readonly number[])[];
  x?: readonly number[];
  y?: readonly number[];
};
type MarginalPlotLabels = {
  /** Accessible name of the plot. 主图的读屏名。 */
  plot: string;
  /** Axis names. 横轴、纵轴的名字。 */
  x: string;
  y: string;
  /** Name of the cell value. 格值的名字。 */
  value: string;
  /** Names of the top (along x) and left (along y) projections. 顶部、左侧投影的名字。 */
  xProjection: string;
  yProjection: string;
  /** View toggle: group name and the two items. 视图切换：组的读屏名与两个钮的字。 */
  view: string;
  raster: string;
  contour: string;
  /** Text for a missing value. 缺值写什么。 */
  missing: string;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  formatValue?: (value: number) => string;
};
type MarginalPlotProps = {
  /** Row-major grid z[row][col] with optional axis ticks; NaN marks a missing cell. 行主序的格与可选的轴刻度；NaN 是缺值。 */
  data: MarginalData;
  /** Initial view: raster cells or contour lines; the toggle switches it in place. 起始视图：格子或等高线，件里的开关就地切换。 */
  view?: MarginalView;
  /** How the projections aggregate along each axis. 投影沿轴怎么聚合。 */
  reduce?: MarginalReduce;
  /** Plot height and strip thickness. 主图高与投影厚三档。 */
  size?: MarginalSize;
  /** Contour levels: a count spread evenly, or explicit values. 等高线：条数（均匀分布）或具体的值。 */
  levels?: number | readonly number[];
  /** All text and number formatting. 文字与格式化。 */
  labels: MarginalPlotLabels;
  /** Loading, empty and error states of the chart contract. 图表契约的三种状态。 */
  status?: ChartStatusProps;
  /** Extra class name on the root. */
  className?: string;
};
export declare function MarginalPlot({ data, view: initialView, reduce, size, levels, labels, status, className }: MarginalPlotProps): import("react").JSX.Element;
type StaggerOrder = 'forward' | 'center' | 'edges';
type TextRevealBy = 'all' | 'line' | 'word' | 'char';
/** 文字从哪一侧来：bottom 是从下方升上来，top 是从上方落下来；none 原地不动只淡入。 */
type TextRevealFrom = 'bottom' | 'top' | 'left' | 'right' | 'none';
type TextRevealOrder = StaggerOrder;
/** 三次贝塞尔缓动的四个数。 */
type TextRevealEase = readonly [number, number, number, number];
/** 原件的缓动曲线（来源：SmoothUI 各原件的 EASE 常量）。 */
export declare const TEXT_REVEAL_EASES: {
  /** 通用的快出慢收，blur-out-up、soft-blur-in 等多数原件用它。 */
  readonly out: readonly [0.22, 1, 0.36, 1];
  /** 更陡的快出，bottom-up-letters、top-down-letters。 */
  readonly steep: readonly [0.18, 1, 0.32, 1];
  /** per-character-rise 的 tvOS 式缓出。 */
  readonly tv: readonly [0.2, 0.8, 0.2, 1];
  /** per-word-crossfade 的从容缓出。 */
  readonly calm: readonly [0.16, 1, 0.3, 1];
  /** micro-scale-fade 的轻缓出。 */
  readonly soft: readonly [0.32, 0.72, 0, 1];
  /** spring-scale-in 的过冲（超过 1 再回来）。 */
  readonly overshoot: readonly [0.34, 1.56, 0.64, 1];
};
/**
 * 17 个原件的参数，键就是原件名（短横线小写）。
 * 数值全部来自 SmoothUI 原件（时长毫秒、位移像素、模糊像素），我们没有调。
 */
export declare const TEXT_REVEAL_PRESETS: {
  readonly 'blur-out-up': {
    readonly by: 'word';
    readonly from: 'bottom';
    readonly distance: 10;
    readonly blur: 6;
    readonly stagger: 28;
    readonly duration: 560;
  };
  readonly 'bottom-up-letters': {
    readonly by: 'char';
    readonly from: 'bottom';
    readonly distance: 46;
    readonly stagger: 88;
    readonly duration: 400;
    readonly ease: readonly [0.18, 1, 0.32, 1];
  };
  readonly 'top-down-letters': {
    readonly by: 'char';
    readonly from: 'top';
    readonly distance: 46;
    readonly stagger: 88;
    readonly duration: 400;
    readonly ease: readonly [0.18, 1, 0.32, 1];
  };
  readonly 'per-character-rise': {
    readonly by: 'char';
    readonly from: 'bottom';
    readonly distance: 32;
    readonly stagger: 24;
    readonly duration: 700;
    readonly ease: readonly [0.2, 0.8, 0.2, 1];
  };
  readonly 'soft-blur-in': {
    readonly by: 'char';
    readonly from: 'bottom';
    readonly distance: 16;
    readonly blur: 12;
    readonly stagger: 25;
    readonly duration: 900;
  };
  readonly 'per-word-crossfade': {
    readonly by: 'word';
    readonly from: 'bottom';
    readonly distance: 8;
    readonly stagger: 70;
    readonly duration: 700;
    readonly ease: readonly [0.16, 1, 0.3, 1];
  };
  readonly 'depth-parallax-words': {
    readonly by: 'word';
    readonly from: 'bottom';
    readonly distance: 18;
    readonly blur: 3;
    readonly scale: 0.92;
    readonly stagger: 70;
    readonly duration: 700;
  };
  readonly 'spring-scale-in': {
    readonly by: 'word';
    readonly from: 'none';
    readonly scale: 0.7;
    readonly stagger: 95;
    readonly duration: 360;
    readonly ease: readonly [0.34, 1.56, 0.64, 1];
  };
  readonly 'stagger-from-center': {
    readonly by: 'char';
    readonly from: 'bottom';
    readonly distance: 12;
    readonly blur: 3;
    readonly order: 'center';
    readonly stagger: 22;
    readonly duration: 620;
  };
  readonly 'stagger-from-edges': {
    readonly by: 'char';
    readonly from: 'bottom';
    readonly distance: 12;
    readonly blur: 3;
    readonly order: 'edges';
    readonly stagger: 22;
    readonly duration: 620;
  };
  readonly 'reveal-text': {
    readonly by: 'all';
    readonly from: 'bottom';
    readonly distance: 24;
    readonly duration: 250;
  };
  readonly 'micro-scale-fade': {
    readonly by: 'all';
    readonly from: 'none';
    readonly scale: 0.96;
    readonly duration: 600;
    readonly ease: readonly [0.32, 0.72, 0, 1];
  };
  readonly 'scale-down-fade': {
    readonly by: 'all';
    readonly from: 'bottom';
    readonly distance: 8;
    readonly scale: 1.04;
    readonly duration: 520;
  };
  readonly 'focus-blur-resolve': {
    readonly by: 'all';
    readonly from: 'bottom';
    readonly distance: 14;
    readonly blur: 14;
    readonly scale: 1.01;
    readonly duration: 760;
  };
  readonly 'shimmer-sweep': {
    readonly by: 'all';
    readonly from: 'left';
    readonly distance: 22;
    readonly blur: 8;
    readonly duration: 850;
  };
  readonly 'line-by-line-slide': {
    readonly by: 'line';
    readonly from: 'left';
    readonly distance: 48;
    readonly stagger: 120;
    readonly duration: 900;
  };
  readonly 'mask-reveal-up': {
    readonly by: 'line';
    readonly from: 'bottom';
    readonly distance: 30;
    readonly blur: 6;
    readonly mask: true;
    readonly stagger: 90;
    readonly duration: 760;
  };
};
type TextRevealPreset = keyof typeof TEXT_REVEAL_PRESETS;
type TextRevealProps = {
  /** The text to reveal; for `by="line"` separate lines with a newline or pass `lines`. */
  children?: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Delay before the first piece starts, in milliseconds. */
  delay?: number;
  /** Overrides the preset's travel distance, in pixels. */
  distance?: number;
  /** Overrides the preset's duration of one piece, in milliseconds. */
  duration?: number;
  /** Overrides the preset's easing, as a cubic-bezier of four numbers. */
  ease?: TextRevealEase;
  /** Which side the text arrives from. */
  from?: TextRevealFrom;
  /** Explicit lines for `by="line"`; takes precedence over children. */
  lines?: readonly string[];
  /** Clips each piece to its own box so it rises out from behind an edge. */
  mask?: boolean;
  /** Starting blur in pixels; 0 means no blur filter at all. */
  blur?: number;
  /** Which pieces start first: in reading order, from the middle outwards, or from both ends inwards. */
  order?: TextRevealOrder;
  /** A named starting point; every SmoothUI original is one of these, and any other prop overrides it. */
  preset?: TextRevealPreset;
  /** Changing this value plays the reveal again from the start. */
  replayKey?: string | number;
  /** Starting scale; below 1 grows in, above 1 settles down. */
  scale?: number;
  /** Delay between one piece and the next, in milliseconds. */
  stagger?: number;
  /** Splits into the whole text, lines, words or characters. */
  by?: TextRevealBy;
  /** Waits until the text scrolls into view before playing. */
  triggerOnView?: boolean;
};
/**
 * Text that arrives piece by piece: whole, per line, per word or per character, from a chosen side, with optional blur and scale.
 * Pass `preset` to start from any of the SmoothUI originals (see `TEXT_REVEAL_PRESETS`).
 */
export declare function TextReveal(props: TextRevealProps): import("react").JSX.Element;
type TextSwapVariant = 'fade-through' | 'axis-x' | 'axis-z' | 'word-cut' | 'slide-right';
type TextSwapProps = {
  /** Extra class names for the root element. */
  className?: string;
  /** The shown phrase when you drive it yourself; leave it out to let `interval` cycle. */
  index?: number;
  /** Milliseconds between automatic swaps; 0 turns cycling off. */
  interval?: number;
  /** Called with the next index whenever the component cycles by itself. */
  onIndexChange?: (index: number) => void;
  /** The phrases to swap between. */
  phrases: readonly string[];
  /** fade-through (Material fade), axis-x (slide left), axis-z (scale and depth), word-cut (hard-cut word staircase) or slide-right (glide in, words fade in turn). */
  variant?: TextSwapVariant;
};
/**
 * Swaps one phrase for the next with an exit and an enter: news headlines, rotating notices, a label that follows the active view.
 * Cycles by itself every `interval` ms, or follows `index` when you pass one.
 */
export declare function TextSwap({ className, index, interval, onIndexChange, phrases, variant }: TextSwapProps): import("react").JSX.Element;
type WordBuildFrom = 'right' | 'top';
type WordBuildProps = {
  /** Extra class names for the root element. */
  className?: string;
  /** Which way new words arrive: from the right and push one centred line, or from above and stack into a column. */
  from?: WordBuildFrom;
  /** How long a finished phrase stays before it leaves, in milliseconds. */
  hold?: number;
  /** The phrases to build one after another. */
  phrases: readonly string[];
  /** Overrides the delay between one word and the next, in milliseconds. */
  wordInterval?: number;
};
/**
 * Builds a phrase word by word, holds it, clears it and moves to the next: an AI headline or a one-line market summary writing itself.
 */
export declare function WordBuild({ className, from, hold, phrases, wordInterval }: WordBuildProps): import("react").JSX.Element;
type TypewriterTextProps = {
  /** Shows a blinking caret after the text. */
  caret?: boolean;
  /** The full text to type out; if it grows from what is already shown, typing continues instead of restarting. */
  children: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Types the text over and over, with a short pause between rounds. */
  loop?: boolean;
  /** Called once when the whole text has been typed (not in loop mode). */
  onComplete?: () => void;
  /** Milliseconds per character. */
  speed?: number;
};
/** Types text out one character at a time: an AI reply or a trading suggestion written as it is produced. */
export declare function TypewriterText({ caret, children, className, loop, onComplete, speed }: TypewriterTextProps): import("react").JSX.Element;
type ScrambleTrigger = 'hover' | 'change';
type ScrambleSettle = 'together' | 'left-to-right';
type ScrambleTextProps = {
  /** The real text; this is what is shown at rest and what assistive technology reads. */
  children: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Total scramble time in milliseconds. */
  duration?: number;
  /** Characters to draw from instead of matching digits with digits and letters with letters. */
  glyphs?: string;
  /** together: everything resolves at the end; left-to-right: one character after another. */
  settle?: ScrambleSettle;
  /** Milliseconds between two scrambled frames. */
  speed?: number;
  /** hover scrambles on pointer hover or keyboard focus inside; change scrambles whenever the text changes. */
  trigger?: ScrambleTrigger;
};
/** 一帧乱码：按已经过去的比例决定前几位已定下（left-to-right）。纯函数除了随机数，传 progress 与 settle 即可测。 */
export declare function scrambleFrame(original: string, progress: number, settle: ScrambleSettle, glyphs?: string): string;
/** Text that scrambles into place: on hover for a link or label, or on every change for a price, code or ticker. */
export declare function ScrambleText({ children, className, duration, glyphs, settle, speed, trigger }: ScrambleTextProps): import("react").JSX.Element;
type SegmentMode = 7 | 14;
type SegmentShape = {
  /** Digit width / H. */
  width: number;
  /** Vertical segment thickness / H. */
  stem: number;
  /** Horizontal segment thickness / H. */
  bar: number;
  /** Gap between neighbouring segments / H. */
  gap: number;
  /** tan of the lean, positive leans right. */
  slant: number;
  /** Ink gap between glyphs / H. */
  space: number;
  /** Side of a colon or point dot / H. */
  dot: number;
};
type SegmentTransition = 'cut' | 'sequential';
type SegmentCounterProps = {
  /** The value shown; numbers are drawn with String(value). Characters without a glyph stay blank. */
  value: string | number;
  /** 7 draws digits, minus, underscore, colon and point; 14 adds A–Z and + / *. */
  segments?: SegmentMode;
  /** Digit height in px. */
  height?: number;
  /** cut switches every changed segment in one frame; sequential switches them one after another, one --stagger apart. */
  transition?: SegmentTransition;
  /** Opacity of the unlit segments, 0–1; 0 hides them. */
  ghost?: number;
  /** Horizontal louvre slats across the digit height; 0 is none. */
  slats?: number;
  /** Glyph shape overrides (shares of the digit height); slant is tan of the lean. */
  shape?: Partial<SegmentShape>;
  /** Announce changes to screen readers: polite or assertive; off (default) keeps quiet. */
  live?: 'off' | 'polite' | 'assertive';
  /** Extra class names for the root. The segments are painted in currentColor. */
  className?: string;
};
export declare function SegmentCounter({ value, segments, height, transition, ghost, slats, shape, live, className }: SegmentCounterProps): import("react").JSX.Element;
type ChamferMode = 'all' | 'diag' | 'none';
type GeometricTitleReveal = 'stroke' | 'char' | 'none';
type GeometricTitleProps = {
  /** Title text: A–Z (lower case drawn as upper case), digits, space and the lettering punctuation. */
  text: string;
  /** Cap height in px. */
  height?: number;
  /** stroke cuts in one stroke at a time, char one glyph at a time, none shows it at once. */
  reveal?: GeometricTitleReveal;
  /** Change this to play the entrance again (the text changing also replays it). */
  replayKey?: string | number;
  /** Stroke width as a share of the cap height, 0.05–0.5. */
  stroke?: number;
  /** Base glyph width as a share of the cap height, 0.25–1.2. */
  glyphWidth?: number;
  /** Corner cut as a share of the cap height, 0–0.3. */
  chamfer?: number;
  /** Which corners get the cut. */
  chamferMode?: ChamferMode;
  /** Stencil gap as a share of the cap height, 0–0.2; 0 is off. */
  stencil?: number;
  /** Extra advance in 1/1000 em, −200–1200. */
  tracking?: number;
  /** Horizontal shear, tan(angle), −0.4–0.4. */
  slant?: number;
  /** Extra class names; the letters are painted in currentColor. */
  className?: string;
};
export declare function GeometricTitle({ text, height, reveal, replayKey, stroke, glyphWidth, chamfer, chamferMode, stencil, tracking, slant, className }: GeometricTitleProps): import("react").JSX.Element | null;
type TextMorphMode = 'characters' | 'words';
type TextMorphAlign = 'start' | 'center' | 'end';
type TextMorphTag = 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4';
type TextMorphProps = {
  /** Justifies the token row when the wrapper is wider than the text. */
  align?: TextMorphAlign;
  /** Element rendered for the wrapper. */
  as?: TextMorphTag;
  /** Extra class names for the root element. */
  className?: string;
  /** Deprecated and ignored: each token now springs on the snappy token (#356). Kept so existing callers still compile. */
  duration?: number;
  /** Splits the diff on graphemes or whole words. */
  mode?: TextMorphMode;
  /** Per-token stagger, in milliseconds; capped so long strings stay snappy. */
  stagger?: number;
  /** The current string; changing it triggers the morph. */
  text: string;
};
type Token = {
  key: string;
  value: string;
};
/** 切成片并给 key：同一个字第二次出现是「字-1」，对比时才能一一对上。 */
export declare function morphTokens(text: string, mode: TextMorphMode): Token[];
/**
 * Morphs one string into another by diffing characters or words: shared ones slide to their new place, removed ones shrink out, new ones pop in.
 * Good for a price, a status word or a label that changes in place.
 */
export declare function TextMorph({ align, as, className, mode, stagger, text }: TextMorphProps): import("react").JSX.Element;
type ShineTextProps = {
  /** Text color away from the highlight; any CSS color, defaults to the quiet ink token. */
  baseColor?: string;
  /** The text to show. */
  children: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Duration of one sweep, in seconds. */
  duration?: number;
  /** Pause between sweeps, in seconds. */
  repeatDelay?: number;
  /** Color of the sweeping highlight band; defaults to the strong ink token. */
  shineColor?: string;
};
/** Text with a light band that sweeps across it on a loop, for work that is still in progress. */
export declare function ShineText({ baseColor, children, className, duration, repeatDelay, shineColor }: ShineTextProps): import("react").JSX.Element;
type WaveTextProps = {
  /** How far a character rises above its baseline, in pixels. */
  amplitude?: number;
  /** The text to show. */
  children: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Duration of one wave cycle for a character, in seconds. */
  duration?: number;
  /** Delay between one character and the next, in seconds. */
  staggerDelay?: number;
};
/** Characters bob up and down in turn so a wave travels through the text; a quiet "live" cue for a word or label. */
export declare function WaveText({ amplitude, children, className, duration, staggerDelay }: WaveTextProps): import("react").JSX.Element;
type UseScrollOptions$1 = NonNullable<Parameters<typeof useScroll>[0]>;
type ScrollRevealParagraphProps = {
  /** Extra class names for the root element. */
  className?: string;
  /** Scrollable ancestor whose progress drives the reveal; the page itself when omitted. */
  container?: RefObject<HTMLElement | null>;
  /** Which part of the scroll range reveals the paragraph, in motion's scroll offset notation. */
  offset?: UseScrollOptions$1['offset'];
  /** The paragraph to reveal word by word. */
  paragraph: string;
};
/** A paragraph that lights up word by word as it scrolls into view: a market note read at the pace of the scroll. */
export declare function ScrollRevealParagraph({ className, container, offset, paragraph }: ScrollRevealParagraphProps): import("react").JSX.Element;
type KineticTypeScrollAlign = 'start' | 'center' | 'end';
type UseScrollOptions = NonNullable<Parameters<typeof useScroll>[0]>;
type ScrollOffsetTuple = UseScrollOptions['offset'];
type Range = readonly [number, number];
type KineticTypeScrollProps = {
  /** Horizontal alignment of the wrapped words. */
  align?: KineticTypeScrollAlign;
  /** Extra class names for the root element. */
  className?: string;
  /** Scrollable ancestor whose progress drives the effect; the page itself when omitted. */
  container?: RefObject<HTMLElement | null>;
  /** Opacity at rest and at each word's peak. */
  dimRange?: Range;
  /** Vertical offset in pixels at rest and at each word's peak. */
  liftRange?: Range;
  /** Motion scroll offset notation, forwarded to useScroll. */
  offset?: ScrollOffsetTuple;
  /** Scale at rest and at each word's peak. */
  scaleRange?: Range;
  /** Fractional gap between the peaks of two neighbouring words, from 0 to 1. */
  stagger?: number;
  /** Letter spacing in pixels at rest and at each word's peak. */
  trackingRange?: Range;
  /** Variable-font weight at rest and at each word's peak; leave out when the font is not variable. */
  weightRange?: Range;
  /** The words to animate, in order. */
  words: readonly string[];
};
/** Editorial type driven by scroll: a wave of emphasis travels through the words as the section scrolls, like a headline being read aloud. */
export declare function KineticTypeScroll({ align, className, container, dimRange, liftRange, offset, scaleRange, stagger, trackingRange, weightRange, words }: KineticTypeScrollProps): import("react").JSX.Element;
type PerspectiveTextDriver = 'scroll' | 'pointer' | 'static';
type PerspectiveTextSplit = 'lines' | 'words';
type PerspectiveText3DProps = {
  /** The text, as an alternative to `text`. */
  children?: string;
  /** Extra class names for the root element. */
  className?: string;
  /** Scrollable ancestor observed when `driver` is scroll; the page itself when omitted. */
  container?: RefObject<HTMLElement | null>;
  /** Z-axis separation between neighbouring lines or words, in pixels. */
  depth?: number;
  /** What tilts the plane: scroll progress, the pointer position, or nothing (a fixed tilt). */
  driver?: PerspectiveTextDriver;
  /** CSS perspective distance, in pixels. */
  perspective?: number;
  /** Maximum rotation around the X axis, in degrees. */
  rotateX?: number;
  /** Maximum rotation around the Y axis, in degrees. */
  rotateY?: number;
  /** Separate depth per line (split on newline) or per word. */
  split?: PerspectiveTextSplit;
  /** The text to lay out in depth. */
  text?: string;
};
/** 切成要错开深度的段：按词，或按换行（没有换行就是整段一块）。 */
export declare function splitDepthSegments(content: string, split: PerspectiveTextSplit): string[];
/** Text on a tilting 3D plane with its words or lines pushed apart in depth; the plane follows scroll or the pointer. */
export declare function PerspectiveText3D({ children, className, container, depth, driver, perspective, rotateX, rotateY, split, text }: PerspectiveText3DProps): import("react").JSX.Element;
type GravityLettersTrigger = 'click' | 'hover' | 'inView' | 'manual';
type GravityLettersProps = {
  /** Fraction of vertical speed kept after hitting the floor or a wall, from 0 to 1. */
  bounce?: number;
  /** Extra class names for the root element. */
  className?: string;
  /** Controls whether the letters have fallen; leave out to let `trigger` decide. */
  collapsed?: boolean;
  /** Fraction of horizontal speed lost on each floor hit, from 0 to 1. */
  friction?: number;
  /** Downward acceleration in pixels per second squared. */
  gravity?: number;
  /** Called when the letters fall or return. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Largest sideways speed a letter is thrown with, in pixels per second. */
  spread?: number;
  /** Milliseconds between one letter being released and the next. */
  stagger?: number;
  /** The text to drop. */
  text: string;
  /** hover or click drops and restores the letters, inView drops them once on entering the view, manual leaves it to `collapsed`. */
  trigger?: GravityLettersTrigger;
};
/** Letters that fall to the bottom of their box, bounce and rest, then spring back: a playful empty state or a "market dropped" headline. */
export declare function GravityLetters({ bounce, className, collapsed: collapsedProp, friction, gravity, onCollapsedChange, spread, stagger, text, trigger }: GravityLettersProps): import("react").JSX.Element;
type RansomNoteAnimate = 'none' | 'assemble' | 'jitter';
type RansomNoteProps = {
  /** How the scraps behave: fly in and assemble, wobble in place, or stay still. */
  animate?: RansomNoteAnimate;
  /** Extra class names for the root element. */
  className?: string;
  /** Font-family values to pick from for each character; defaults to the font tokens. */
  fonts?: readonly string[];
  /** How wild the per-character variation gets, from 0 (subtle) to 1 (chaotic). */
  intensity?: number;
  /** Background colors for the paper scraps; defaults to the panel background tokens. */
  palette?: readonly string[];
  /** Maximum rotation of any scrap, in degrees. */
  rotation?: number;
  /** Seed of the layout: the same seed and text always give the same scraps. */
  seed?: number;
  /** Delay between one scrap's entrance or wobble and the next, in seconds. */
  stagger?: number;
  /** The text to cut into scraps. */
  text: string;
};
type Scrap = {
  backgroundColor?: string;
  char: string;
  entranceOffsetX: number;
  entranceOffsetY: number;
  entranceRotation: number;
  fontFamily: string;
  fontScale: number;
  isWhitespace: boolean;
  jitterDuration: number;
  jitterRotation: number;
  rotation: number;
  skew: number;
};
/** mulberry32：同一个种子永远同一串数，排布稳定，服务端渲染也安全。 */
export declare function createSeededRandom(seed: number): () => number;
/** 按种子算每一张纸片的字体、底色、倾斜、大小与进场的偏移（纯函数，给单测用）。 */
export declare function ransomScraps(text: string, seed: number, intensity: number, rotation: number, fonts: readonly string[], palette: readonly string[]): Scrap[];
/** Text cut into mismatched paper scraps that fly in or wobble: decoration for empty states and brand pages, not for data. */
export declare function RansomNote({ animate, className, fonts, intensity, palette, rotation, seed, stagger, text }: RansomNoteProps): import("react").JSX.Element;
/** 多行文本框：与 Input 同一套皮肤，竖向可拖；rows 决定初始高度，下单备注、策略说明这类几行的文字用它。 */
declare function Textarea({ className, size: sizeProp, rows, ...props }: Omit<ComponentProps<'textarea'>, 'size'> & {
  /** Font size: sm uses the data type size, md (default) the body size; `'default'` is the deprecated name of md. */
  size?: InputSize | 'default';
}): import("react").JSX.Element;
/** 单选组：竖排（默认）或横排；方向键在选项间移动并选中（UI SDK 的 roving focus）。 */
declare function RadioGroup({ className, orientation, onValueChange, ...props }: Omit<ComponentProps<typeof RadioGroup$1>, 'onValueChange' | 'value' | 'defaultValue'> & {
  /** Selected value (controlled). */
  value?: string;
  /** Selected value at first (uncontrolled). */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Layout direction: vertical (default) or horizontal; also written to aria-orientation. */
  orientation?: 'horizontal' | 'vertical';
}): import("react").JSX.Element;
declare function RadioGroupItem({ className, value, ...props }: ComponentProps<typeof Radio>): import("react").JSX.Element;
/**
 * 单个开关按钮：按下是「开」（aria-pressed），再按是「关」；工具条里的「显示均线」「跟随最新」这类。
 * 外形是 Button，开的时候用分段选中的底与字（--seg-on-bg / --seg-on-ink），对容器底 ≥ 3:1。
 */
declare function Toggle({ className, size: sizeProp, ...props }: ComponentProps<typeof Toggle$1> & {
  /** Height: md (default) is 30px, sm is 26px, icon is a 28px square; `'default'` is the deprecated name of md. */
  size?: ButtonSize | 'default';
}): import("react").JSX.Element;
/**
 * 一组勾选：值是被选中的项的数组。受控传 value + onValueChange，不受控传 defaultValue。
 * 要「全选」父项，必须把所有子项的值传给 allValues（组本身不扫描 children）。读屏名用 aria-label 或 aria-labelledby。
 */
declare function CheckboxGroup({ value: valueProp, defaultValue, onValueChange, allValues, disabled, className, ...props }: Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** The selected item values (controlled). */
  value?: readonly string[];
  /** The initially selected item values (uncontrolled). */
  defaultValue?: readonly string[];
  /** Called with the new list of selected values. */
  onValueChange?: (value: string[]) => void;
  /** Every child value; required when the group has a parent (select all) item. */
  allValues?: readonly string[];
  /** Disables the whole group. */
  disabled?: boolean;
}): import("react").JSX.Element;
/** 组里的一项：左边勾选框、右边文字（children，点文字也能勾）；parent 为真时它是「全选」，部分选中显示半选。 */
declare function CheckboxGroupItem({ value, parent, disabled, children, className, indicator }: {
  /** The value of this item; omit it on the parent item. */
  value?: string;
  /** Makes this the select-all item. */
  parent?: boolean;
  /** Disables this item. */
  disabled?: boolean;
  /** The label next to the box (required, it is the accessible name). */
  children: ReactNode;
  /** Extra class name on the row. */
  className?: string;
  /** Mark inside the box, see Checkbox. */
  indicator?: ComponentProps<typeof Checkbox>['indicator'];
}): import("react").JSX.Element;
declare function InputGroup({ className, ...props }: ComponentProps<'div'>): import("react").JSX.Element;
/** 前后附件：放图标、单位或按钮；align 决定它在输入框前（start）还是后（end）。 */
declare function InputGroupAddon({ align, className, ...props }: ComponentProps<'div'> & {
  /** Put the addon before the input (start) or after it (end). */
  align?: 'start' | 'end';
}): import("react").JSX.Element;
/** 附件里的一段字：币种、单位、前缀这类，不可选中。 */
declare function InputGroupText({ className, ...props }: ComponentProps<'span'>): import("react").JSX.Element;
declare const PATTERNS: {
  readonly digits: RegExp;
  readonly alphanumeric: RegExp;
};
/**
 * 一次性验证码输入（交易二次验证、登录短信码）：每格一个字，输入时当前格的外框用弹簧滑到下一格，字翻进来。
 * 一个真 input 接键盘：只能在末尾输入与退格，整串粘贴与手机的短信自动填充（autocomplete=one-time-code）都能用；不支持方向键在格间移动，错了退格重来。
 * 读屏名必须传 aria-label；格子是画面，对读屏隐藏。填满时调 onComplete。
 */
declare function OtpField({ length, value: valueProp, defaultValue, onValueChange, onComplete, mask, groupSize, pattern, invalid, disabled, autoFocus, name, className, ...props }: Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'maxLength' | 'pattern' | 'size'> & {
  /** Number of cells. */
  length?: number;
  /** The code typed so far (controlled). */
  value?: string;
  /** The initial code (uncontrolled). */
  defaultValue?: string;
  /** Called with the filtered code on every change. */
  onValueChange?: (value: string) => void;
  /** Called once when every cell is filled. */
  onComplete?: (value: string) => void;
  /** Show a dot instead of each character (shared screens). */
  mask?: boolean;
  /** Insert a gap after every this many cells, for example 3 for 123 456. */
  groupSize?: number;
  /** Which characters are accepted: digits only, or letters and digits. */
  pattern?: keyof typeof PATTERNS;
  /** Show the danger border and set aria-invalid. */
  invalid?: boolean;
  /** Dim the cells and ignore the keyboard. */
  disabled?: boolean;
  /** Focus the field on mount. */
  autoFocus?: boolean;
  /** Form field name of the real input. */
  name?: string;
  /** Accessible name (required). */
  'aria-label': string;
}): import("react").JSX.Element;
declare const SIZES: {
  readonly md: {
    readonly track: 'w-[34px] h-[18px]';
    readonly thumb: 14;
    readonly travel: 16;
    readonly inset: 2;
    readonly box: 'w-10';
  };
  readonly lg: {
    readonly track: 'w-[44px] h-[24px]';
    readonly thumb: 20;
    readonly travel: 20;
    readonly inset: 2;
    readonly box: 'w-[50px]';
  };
};
/**
 * 开关的动效版：variant=morph 圆钮滑动时方块变圆，icon 在圆钮里放两个图标（开、关各一个）转着换。
 * 要一个普通开关用 Switch；这个件是给「有仪式感」的单个开关（主题、静音、实盘模式）。读屏名必须传 aria-label。
 */
declare function MorphToggle({ className, variant, size, icons, checked: checkedProp, defaultChecked, onCheckedChange, onKeyDown, ...props }: Omit<ComponentProps<typeof Switch$1>, 'children' | 'onCheckedChange'> & {
  /** Called with the new state when the user flips it. */
  onCheckedChange?: (checked: boolean) => void;
  /** Thumb motion: morph changes the thumb shape while it slides, icon swaps the icons inside it, plain only slides. */
  variant?: 'plain' | 'morph' | 'icon';
  /** md (default) matches Switch; lg is bigger so an icon fits in the thumb. `'default'` is the deprecated name of md. */
  size?: keyof typeof SIZES | 'default';
  /** Icons shown in the thumb for the on and off states (icon variant). */
  icons?: {
    on: ReactNode;
    off: ReactNode;
  };
  /** Accessible name (required). */
  'aria-label': string;
}): import("react").JSX.Element;
export declare const MORPH_ICON_VARIANTS: readonly ['sidebar', 'list', 'grid', 'compact', 'menu', 'search', 'play', 'check'];
type MorphIconVariant = (typeof MORPH_ICON_VARIANTS)[number];
/**
 * 会变形的图标：active 为假是一个形状，为真是另一个形状，线条与路径补间过去（不是淡入淡出）。
 * 装饰用时 aria-hidden；单独成为内容时传 label（读屏名，没有可见文字的按钮上的图标，名字放在按钮上，不要传）。
 */
export declare function MorphIcon({ variant, active, size, strokeWidth, color, label, className }: {
  /** Which glyph: sidebar, list, grid, compact, menu, search, play or check. */
  variant: MorphIconVariant;
  /** false draws the first shape, true the second (menu to close, play to stop, list to grid). */
  active?: boolean;
  /** Side length in px. */
  size?: number;
  /** Line width in the 24 x 24 view box. */
  strokeWidth?: number;
  /** Stroke color; any CSS color, defaults to the text color. */
  color?: string;
  /** Deprecated and ignored: the shapes now move on the snappy token (#356). Kept so existing callers still compile. */
  duration?: number;
  /** Accessible name; leave it out when the icon is decoration. */
  label?: string;
  /** Extra class name on the svg. */
  className?: string;
}): import("react").JSX.Element;
/** 六种状态：待命、聆听、思考、流式输出、完成、出错。 */
type AiState = OrbState;
type AiReasoningLabels = {
  /** 流式中的摘要，如「思考中」。 */
  thinking: string;
  /** 没有耗时可报时的摘要，如「推理过程」。 */
  reasoning: string;
  /** 结束后的摘要，如「思考了 3.2 秒」。 */
  thought: (seconds: number) => string;
};
type AiReasoningProps = {
  /** The reasoning trace. */
  children: ReactNode;
  /** Summary texts in the UI language (required). */
  labels: AiReasoningLabels;
  /** Whether the model is still reasoning; the summary shimmers only while true. */
  isStreaming?: boolean;
  /** Collapse itself once streaming ends, unless the reader has toggled it by hand. */
  collapseWhenDone?: boolean;
  /** Start expanded; defaults to the value of `isStreaming`. */
  defaultOpen?: boolean;
  /** Seconds the model spent; the component times it itself when omitted. */
  duration?: number;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiReasoning({ children, labels, isStreaming, collapseWhenDone, defaultOpen, duration, className }: AiReasoningProps): import("react").JSX.Element;
type AiToolCallStatus = 'pending' | 'running' | 'success' | 'error';
type AiToolCallLabels = {
  /** 各状态的读屏词，如「排队」「运行中」「完成」「失败」。 */
  status: Readonly<Record<AiToolCallStatus, string>>;
  /** 展开区「参数」小标题。 */
  args: string;
  /** 展开区「结果」小标题。 */
  result: string;
};
type AiToolCallProps = {
  /** Tool name, e.g. `search_news`; shown in the mono font. */
  name: string;
  /** Texts in the UI language (required). */
  labels: AiToolCallLabels;
  /** Lifecycle state of the call. */
  status?: AiToolCallStatus;
  /** Arguments the tool was called with, rendered as given. */
  args?: ReactNode;
  /** What the tool returned, rendered as given. */
  result?: ReactNode;
  /** Short right-aligned note such as "3 hits" or "1.2s". */
  summary?: string;
  /** Start expanded. */
  defaultOpen?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiToolCall({ name, labels, status, args, result, summary, defaultOpen, className }: AiToolCallProps): import("react").JSX.Element;
type AiDiffLineKind = 'added' | 'removed' | 'context';
type AiDiffLine = {
  /** The text of the line. */
  content: string;
  /** Whether the line was added, removed, or is unchanged context. */
  kind: AiDiffLineKind;
  /** Line number in the file; omit it for tabular data (such as parameters) instead of code. */
  number?: number;
};
type AiDiffLabels = {
  accept: string;
  reject: string;
  /** 接受后的状态词，如「已接受」。 */
  accepted: string;
  /** 拒绝后的状态词，如「已拒绝」。 */
  rejected: string;
  /** 读屏用的行性质：新增、删除、未变。 */
  added: string;
  removed: string;
  context: string;
};
type AiDiffProps = {
  /** The lines of the change. */
  lines: readonly AiDiffLine[];
  /** Texts in the UI language (required). */
  labels: AiDiffLabels;
  /** What is changing, such as a file path or "Strategy parameters". */
  title?: string;
  /** Called when the reader accepts; the accept button is shown only when this is given. */
  onAccept?: () => void;
  /** Called when the reader rejects; the reject button is shown only when this is given. */
  onReject?: () => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiDiff({ lines, labels, title, onAccept, onReject, className }: AiDiffProps): import("react").JSX.Element;
type AiApprovalFact = {
  label: string;
  value: ReactNode;
  /** 数值的语气：买入类动作用 up、卖出类用 down（读 --pnl-up / --pnl-down，跟着涨跌习惯互换）；不给是中性。 */
  tone?: 'up' | 'down';
};
type AiApprovalOption = {
  id: string;
  label: string;
  /** 标签下面或右侧的小注。 */
  detail?: string;
  /** 破坏性的那一项（红）。 */
  destructive?: boolean;
  /** 主选项（实心）。 */
  primary?: boolean;
  /** 要按住才批：给了它，这一项画成 HoldToConfirm；hint 是读屏与悬停提示，如「按住 2 秒确认」。 */
  hold?: {
    hint: string;
    confirmedLabel?: string;
  };
};
type AiApprovalProps = {
  /** What the agent needs a human to settle. */
  question: string;
  /** The options; the first is shown first. */
  options: readonly AiApprovalOption[];
  /** Key facts of the action, shown as a label / value table (symbol, side, quantity …). */
  facts?: readonly AiApprovalFact[];
  /** Extra context under the question, such as the model's reason. */
  children?: ReactNode;
  /** Called once with the chosen option. */
  onDecide?: (option: AiApprovalOption) => void;
  /** Render already resolved, e.g. when replaying a transcript. */
  resolvedId?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiApproval({ question, options, facts, children, onDecide, resolvedId, className }: AiApprovalProps): import("react").JSX.Element;
type AiContextBreakdownItem = {
  label: string;
  tokens: number;
};
type AiContextMeterProps = {
  /** Tokens currently used. */
  used: number;
  /** Total size of the context window in tokens. */
  limit: number;
  /**
   * Accessible name (required), such as "Context 62% used, 79k of 128k tokens".
   * 读屏名（必填），如「上下文已用 62%，79k / 128k」。
   */
  label: string;
  /** Optional split of what is filling the window; makes the meter open a popover. */
  breakdown?: readonly AiContextBreakdownItem[];
  /** Fraction at which the ring turns amber. */
  warningAt?: number;
  /** Fraction at which the ring turns red. */
  dangerAt?: number;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiContextMeter({ used, limit, label, breakdown, warningAt, dangerAt, className }: AiContextMeterProps): import("react").JSX.Element;
type AiMessageAuthor = 'user' | 'assistant';
type AiMessageLabels = {
  copy?: string;
  copied?: string;
  retry?: string;
  good?: string;
  bad?: string;
};
type AiMessageProps = {
  /** The message body. */
  children: ReactNode;
  /**
   * Who wrote it; named `from` rather than `role` because `role` is an ARIA attribute.
   * 谁写的；不叫 role，那是 ARIA 属性。
   */
  from?: AiMessageAuthor;
  /** Draw the tinted bubble; turn it off for assistant turns that carry their own surfaces (reasoning, tool calls, diffs). */
  bubble?: boolean;
  /** Rendered beside the bubble, such as an avatar or an orb. */
  avatar?: ReactNode;
  /** Preformatted timestamp, such as "14:32". */
  timestamp?: string;
  /** Plain text for the clipboard; the copy action needs this and `labels.copy`. */
  copyText?: string;
  /** Called by the retry action (needs `labels.retry`). */
  onRetry?: () => void;
  /** Called by the vote actions on assistant messages (need `labels.good` and `labels.bad`). */
  onVote?: (vote: 'up' | 'down') => void;
  /** Action names in the UI language; an action is drawn only when its name is given. */
  labels?: AiMessageLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiMessage({ children, from, bubble, avatar, timestamp, copyText, onRetry, onVote, labels, className }: AiMessageProps): import("react").JSX.Element;
type AiResponseCitation = {
  /** The number in the `[n]` marker of the text. */
  index: number;
  /** The source the marker points to. */
  source: WebSource;
};
type AiResponseProps = {
  /** The response so far; re-render it as it grows. */
  text: string;
  /** Sources referenced by `[n]` markers in the text; unknown markers stay plain text. */
  citations?: readonly AiResponseCitation[];
  /** Shows a caret after the last word. */
  isStreaming?: boolean;
  /** BCP 47 locale for word segmentation, such as "zh-CN"; defaults to the page language. */
  locale?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiResponse({ text, citations, isStreaming, locale, className }: AiResponseProps): import("react").JSX.Element;
/** One step of a plan. */
type PlanStep = {
  /** Stable key. */
  id: string;
  /** Step name. */
  name: string;
  /** Planned start. */
  plannedStart: number;
  /** Planned end. */
  plannedEnd: number;
  /** Actual start; omit while not started. */
  actualStart?: number;
  /** Actual end; omit or null while running. */
  actualEnd?: number | null;
};
/** State of a step against its plan. */
type StepState = 'pending' | 'running' | 'late' | 'done' | 'overrun';
/** One step with its projection. */
type StepProjection = {
  step: PlanStep;
  state: StepState;
  /** Projected start and end (actual where known). */
  start: number;
  end: number;
  /** Time past the planned duration (0 when on time or early). */
  overrun: number;
};
/** 逐步推算：返回每步的状态、推算的起止与超时。 */
export declare function projectPlan(steps: readonly PlanStep[], now: number): StepProjection[];
/** 计划完成、推算完成与推移（推算 − 计划，正是晚了）。没有步时都是 0。 */
export declare function planShift(steps: readonly PlanStep[], now: number): {
  planned: number;
  projected: number;
  shift: number;
};
/** 时间轴的范围：所有计划与推算的起止，再把 now 包进去。 */
export declare function planDomain(steps: readonly PlanStep[], now: number): [number, number];
/** Texts of PlanVsActual (the package ships no text). */
type PlanVsActualLabels = {
  /** State words. */
  state: Record<StepState, string>;
  /** Header field names. */
  planned: string;
  projected: string;
  /** Shift text (「晚 12 分」「早 3 分」「按时」), built by the caller from the signed shift. */
  shift: (shift: number) => string;
  /** Accessible name of the step list. */
  steps: string;
  /** Duration pair in a row (「计划 10 分 · 实际 14 分」). */
  durations: (planned: string, actual: string | null) => string;
  /** Text when there are no steps. */
  empty: string;
};
type PlanVsActualProps = {
  /** Steps in plan order. */
  steps: readonly PlanStep[];
  /** Current time, in the same unit as the steps. */
  now: number;
  /** Heading. */
  title: ReactNode;
  /** How a time is written. */
  formatTime: (time: number) => string;
  /** How a duration is written. */
  formatDuration: (duration: number) => string;
  /** Texts. */
  labels: PlanVsActualLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PlanVsActual({ steps, now, title, formatTime, formatDuration, labels, className }: PlanVsActualProps): import("react").JSX.Element;
/** Kind of a recap item: waiting on a person, failed, or done. */
type RecapKind = 'needs' | 'failed' | 'done';
/** One thing an agent did or asked for while the person was away. */
type RecapEvent = {
  /** Stable key. */
  id: string;
  /** When it happened, in milliseconds. */
  time: number;
  /** Needs you, failed or done. */
  kind: RecapKind;
  /** What happened. */
  title: string;
  /** Muted second line. */
  detail?: string;
  /** A count shown on the card (「12 个品种」), written by the caller. */
  count?: string;
  /** Label of the main action; null hides it; omit for the kind's default. */
  action?: string | null;
  /** Tag shown after the main action is done (「已批准」). */
  doneLabel?: string;
};
/** 按类分开，每类新的在前。 */
export declare function recapLanes(events: readonly RecapEvent[]): Record<RecapKind, RecapEvent[]>;
/** 各类的个数（含超出显示上限的）。 */
export declare function recapCounts(events: readonly RecapEvent[]): Record<RecapKind, number>;
/** 一张清单的次序：要人的在前、失败其次、做完的最后；同类新的在前。 */
export declare function recapOrder(events: readonly RecapEvent[]): RecapEvent[];
/** since 到 until 等分 buckets 段，每段发生了几件（离开期间的分布图用）；范围外的不算。 */
export declare function recapBuckets(events: readonly RecapEvent[], since: number, until: number, buckets?: number): number[];
/** Texts of AgentRecap (the package ships no text). */
type AgentRecapLabels = {
  /** Lane heads. */
  lanes: Record<RecapKind, string>;
  /** Text of an empty lane. */
  empty: Record<RecapKind, string>;
  /** State tag on each card. */
  tag: Record<RecapKind, string>;
  /** Default main action of a needs-you card and of a failed card. */
  action: Record<'needs' | 'failed', string>;
  review: string;
  undo: string;
  redo: string;
  /**
   * No longer shown: a busy button keeps its text and shows Button's pending spinner (#353). Kept so existing labels still type-check.
   * @deprecated 忙碌改用 Button 的 pending（字不换），这条不再显示，留一个版本。
   */
  working?: string;
  /** Tag after the main action, unless the event has its own; and after an undo. */
  acted: string;
  undone: string;
  /** Lane footer when items are hidden (「还有 4 件」). */
  more: (count: number) => string;
  /** Accessible name of an action button, built from the verb and the item title. */
  named: (verb: string, title: string) => string;
  /** Live announcement after an action is done. */
  announce: (verb: string, title: string) => string;
};
/** Which action a card button runs. */
type RecapAction = 'primary' | 'review';
type AgentRecapProps = {
  /** Everything that happened, in any order. */
  events: readonly RecapEvent[];
  /** When the person left, in milliseconds. */
  since: number;
  /** End of the strip (usually now), in milliseconds. */
  until: number;
  /** Runs the main action or Review; may return a promise. */
  onAction?: (event: RecapEvent, action: RecapAction) => unknown;
  /** Shows Undo on acted-on and done cards; may return a promise. */
  onUndo?: (event: RecapEvent) => unknown;
  /** Shows Redo after an undo; may return a promise. */
  onRedo?: (event: RecapEvent) => unknown;
  /** Most cards per lane. */
  limit?: number;
  /** Heading. */
  title: ReactNode;
  /** How a time is written on a card. */
  formatTime: (time: number) => string;
  /** Texts. */
  labels: AgentRecapLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentRecap({ events, since, until, onAction, onUndo, onRedo, limit, title, formatTime, labels, className }: AgentRecapProps): import("react").JSX.Element;
/** Texts of AwaySummary (the package ships no text). */
type AwaySummaryLabels = {
  /** Heading from the time the person left and now (「你离开了 2 小时 14 分」「9:40 以来」). */
  heading: (since: number, now: number) => string;
  /** Count line (「2 件要你 · 1 件失败 · 5 件做完」). */
  counts: (counts: Record<RecapKind, number>) => string;
  /** Status word per kind, written on each row. */
  mark: Record<RecapKind, string>;
  /** Default action per kind. */
  action: Record<RecapKind, string>;
  /**
   * No longer shown: a busy button keeps its text and shows Button's pending spinner (#353). Kept so existing labels still type-check.
   * @deprecated 忙碌改用 Button 的 pending（字不换），这条不再显示，留一个版本。
   */
  working?: string;
  /** Accessible name of an action button, from the verb and the item title. */
  named: (verb: string, title: string) => string;
  /** Show more and show less. */
  more: (count: number) => string;
  less: string;
  /** Dismiss button, and the text of the folded divider. */
  gotIt: string;
  divider: (since: number, now: number) => string;
};
type AwaySummaryProps = {
  /** When the person left, in milliseconds. */
  since: number;
  /** Current time, in milliseconds; the component does not tick on its own. */
  now: number;
  /** What happened, in any order. */
  items: readonly RecapEvent[];
  /** Runs a row's action; may return a promise. */
  onAction?: (item: RecapEvent) => unknown;
  /** Called by Got it, so the caller can record that the card was seen. */
  onDismiss?: () => void;
  /** Controlled folded state. */
  collapsed?: boolean;
  /** Folded state when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Called when the card folds or opens. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Rows shown before Show more. */
  limit?: number;
  /** Texts. */
  labels: AwaySummaryLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AwaySummary({ since, now, items, onAction, onDismiss, collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, limit, labels, className }: AwaySummaryProps): import("react").JSX.Element;
/** State of a live task. */
type RunningTaskState = 'running' | 'paused' | 'needs' | 'done';
/** One live background task. */
type RunningTask = {
  /** Stable key. */
  id: string;
  /** Task name. */
  title: string;
  /** Current step text. */
  step?: string;
  /** Steps done. */
  done: number;
  /** Steps in all. */
  total: number;
  /** Running, paused, waiting on a person, or done. */
  state: RunningTaskState;
};
/** Texts of RunningNow (the package ships no text). */
type RunningNowLabels = {
  /** Full summary on the pill and its accessible name (「3 个在跑 · 2 个要你」); the caller handles plurals. */
  summary: (counts: Record<RunningTaskState, number>) => string;
  /** Numbers-only summary for very narrow pills. */
  short: (counts: Record<RunningTaskState, number>) => string;
  /** Accessible name of the list. */
  list: string;
  /** State words read on each row. */
  state: Record<RunningTaskState, string>;
  /** Step count (「4 / 9」). */
  steps: (done: number, total: number) => string;
  /** Icon button names, built with the task title. */
  pause: (title: string) => string;
  resume: (title: string) => string;
  open: (title: string) => string;
  /** Footer link. */
  openAll: string;
  /** Live announcement of tasks that need you or finished. */
  live: (counts: Record<RunningTaskState, number>) => string;
};
type RunningNowProps = {
  /** Live tasks, in a stable order. */
  tasks: readonly RunningTask[];
  /** Pauses a running task. */
  onPause?: (task: RunningTask) => void;
  /** Resumes a paused task. */
  onResume?: (task: RunningTask) => void;
  /** Opens a task (row click, or the button of a task that needs you). */
  onOpen?: (task: RunningTask) => void;
  /** Shows the footer link. */
  onOpenAll?: () => void;
  /** Whether the list starts open when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Which edge of the pill the list lines up with. */
  align?: 'start' | 'end';
  /** Texts. */
  labels: RunningNowLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** 各状态的个数。 */
export declare function runningCounts(tasks: readonly RunningTask[]): Record<RunningTaskState, number>;
export declare function RunningNow({ tasks, onPause, onResume, onOpen, onOpenAll, defaultOpen, open: openProp, onOpenChange, align, labels, className }: RunningNowProps): import("react").JSX.Element;
/** One agent lane. */
type LaneAgent = {
  /** Stable key, referenced by tasks. */
  id: string;
  /** Agent name. */
  name: string;
  /** Model or role, muted under the name. */
  model?: string;
  /** Initials on the avatar; defaults to the first character of the name. */
  initials?: string;
};
/** State of one task block. */
type LaneTaskStatus = 'done' | 'running' | 'waiting' | 'failed';
/** One task on a lane. */
type LaneTask = {
  /** Stable key. */
  id: string;
  /** Lane (agent id). */
  agent: string;
  /** Task name. */
  title: string;
  /** Done, running, waiting on a person, or failed. */
  status: LaneTaskStatus;
  /** Start, in milliseconds. */
  start: number;
  /** End, in milliseconds; omit while it runs or waits. */
  end?: number;
  /** Agent id that takes over when this task ends. */
  handoff?: string;
  /** Question for the person on a waiting task. */
  ask?: string;
  /** What the task did, shown on open. */
  summary?: string;
  /** Tools it used. */
  tools?: readonly string[];
};
/** 块在窗口里的位置（0..1）；完全在窗口外是 null。没有结束的长到 now。 */
export declare function blockSpan(task: LaneTask, from: number, to: number, now: number): {
  left: number;
  width: number;
} | null;
/** 泳道的标签：有等人的是 needs；有在跑的是 busy；否则 idle。 */
export declare function agentTag(agent: string, tasks: readonly LaneTask[]): 'needs' | 'busy' | 'idle';
/** 交接线：交出那一块的结束处（窗口内才画），从它的泳道到接手的泳道。泳道序号按 agents 的次序。 */
export declare function handoffLinks(tasks: readonly LaneTask[], agents: readonly LaneAgent[], from: number, to: number, now: number): {
  id: string;
  from: number;
  to: number;
  x: number;
}[];
/** Texts of AgentLanes (the package ships no text). */
type AgentLanesLabels = {
  /** Block status words. */
  status: Record<LaneTaskStatus, string>;
  /** Lane tags. */
  tag: Record<'needs' | 'busy' | 'idle', string>;
  /** Live attention line (「2 个块等你」); empty string when none. */
  attention: (count: number) => string;
  /** Decision buttons and the open link. */
  approve: string;
  reject: string;
  open: string;
  /** Field name of the tools list. */
  tools: string;
  /** Hand-off text in a block's details (「交给 审查员」). */
  handoff: (agent: string) => string;
};
type AgentLanesProps = {
  /** Lanes, top to bottom. */
  agents: readonly LaneAgent[];
  /** Task blocks on all lanes. */
  tasks: readonly LaneTask[];
  /** Clock in milliseconds; the component does not tick on its own. */
  now: number;
  /** Visible window in milliseconds, ending at now. */
  span?: number;
  /** Approves a waiting block; without it the block goes on running. */
  onApprove?: (task: LaneTask) => void;
  /** Rejects a waiting block; without it the block fails. */
  onReject?: (task: LaneTask) => void;
  /** Shows Open on non-waiting blocks. */
  onOpen?: (task: LaneTask) => void;
  /** Heading. */
  title: ReactNode;
  /** How a time is written (axis and block names). */
  formatTime: (time: number) => string;
  /** Texts. */
  labels: AgentLanesLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AgentLanes({ agents, tasks: tasksProp, now, span, onApprove, onReject, onOpen, title, formatTime, labels, className }: AgentLanesProps): import("react").JSX.Element;
/** State of one sub-task. */
type FanTaskStatus = 'queued' | 'running' | 'retrying' | 'done' | 'failed';
/** One sub-task of a fan-out job. */
type FanTask = {
  /** Stable key. */
  id: string;
  /** Short name (the symbol, the file). */
  label: string;
  /** Queued, running, retrying, done or failed. */
  status: FanTaskStatus;
  /** Worker that ran it. */
  worker?: string;
  /** Start in milliseconds. */
  start?: number;
  /** End in milliseconds. */
  end?: number;
  /** Cost of the sub-task. */
  cost?: number;
  /** Attempts so far. */
  attempts?: number;
  /** Result text. */
  result?: string;
  /** Error text. */
  error?: string;
};
/** 各状态的个数。 */
export declare function fanCounts(tasks: readonly FanTask[]): Record<FanTaskStatus, number>;
/** 进度：跑完（成功或失败）的占比，没有任务是 0。 */
export declare function fanProgress(tasks: readonly FanTask[]): number;
/** 剩余时间（毫秒）：都跑完是 0；还没有跑完且有耗时的任务就是 null（估不出来）。 */
export declare function fanEta(tasks: readonly FanTask[], workers?: number): number | null;
/** Texts of FanOutGrid (the package ships no text). */
type FanOutGridLabels = {
  /** Status words. */
  status: Record<FanTaskStatus, string>;
  /** Accessible name of the grid. */
  grid: string;
  /** Progress line (「已完成 120 / 240」), and the live line every tenth (「完成 50%」). */
  progress: (finished: number, total: number) => string;
  live: (percent: number) => string;
  /** Time left; null when it cannot be estimated yet. */
  eta: (text: string | null) => string;
  /** Cost total. */
  cost: (text: string) => string;
  /** Detail field names. */
  worker: string;
  took: string;
  attempts: string;
  result: string;
  error: string;
  /** Accessible name of the status filter group, and the retry button. */
  filter: string;
  retry: (count: number) => string;
  /** Text of the details line when no cell is focused. */
  hint: string;
};
type FanOutGridProps = {
  /** Sub-tasks in the order to show them. */
  tasks: readonly FanTask[];
  /** Heading. */
  title: ReactNode;
  /** What the whole job is, such as the number of symbols to fill. */
  job?: string;
  /** Concurrent workers, for the time-left estimate. */
  workers?: number;
  /** Called with the failed ids by Retry failed. */
  onRetry?: (ids: readonly string[]) => void;
  /** Called when a cell is pinned, or with null when released. */
  onSelect?: (task: FanTask | null) => void;
  /** How a cost is written. */
  formatCost: (cost: number) => string;
  /** How a duration in milliseconds is written. */
  formatDuration: (ms: number) => string;
  /** Texts. */
  labels: FanOutGridLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function FanOutGrid({ tasks, title, job, workers, onRetry, onSelect, formatCost, formatDuration, labels, className }: FanOutGridProps): import("react").JSX.Element;
/** One option; the first in the list is the recommended one. */
type RecommendationOption = {
  /** Stable key. */
  id: string;
  /** What to do. */
  label: string;
  /** Why. */
  reason?: string;
  /** Confidence from 0 to 3. */
  signal: 0 | 1 | 2 | 3;
  /** Where the suggestion came from (the model, the rule, the data). */
  source?: string;
};
/** Texts of SmartRecommendation (the package ships no text). */
type SmartRecommendationLabels = {
  /** Confidence in words, per level (「把握不大」…「很有把握」). */
  signal: (signal: 0 | 1 | 2 | 3) => string;
  /** Tag on the recommended option. */
  recommended: string;
  /** Alternatives menu button. */
  alternatives: string;
  /** Accept and undo buttons, and the accepted line. */
  accept: string;
  undo: string;
  accepted: (label: string) => string;
};
type SmartRecommendationProps = {
  /** Options; the first one is recommended. */
  options: readonly RecommendationOption[];
  /** Called when the person accepts an option. */
  onAccept?: (option: RecommendationOption) => void;
  /** Called when an accept is undone. */
  onUndo?: (option: RecommendationOption) => void;
  /** Whether the card starts open. */
  defaultOpen?: boolean;
  /** Heading (also the fold button). */
  title: ReactNode;
  /** Texts. */
  labels: SmartRecommendationLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** 置信度夹到 0–3 的整数（调用方给了别的数也不画出格）。 */
export declare const clampSignal: (signal: number) => 0 | 1 | 2 | 3;
export declare function SmartRecommendation({ options, onAccept, onUndo, defaultOpen, title, labels, className }: SmartRecommendationProps): import("react").JSX.Element | null;
/** A consequence line: plain text, or flagged with a note and an optional source. */
type DecisionEffect = string | {
  text: string;
  note: string;
  source?: string;
};
/** One branch of a decision. */
type DecisionOption = {
  /** Stable key. */
  id: string;
  /** What the branch does. */
  label: string;
  /** Consequences, one line each. */
  effects?: readonly DecisionEffect[];
  /** The agent's preferred branch. */
  pick?: boolean;
};
/** One pending decision. */
type Decision = {
  /** Stable key. */
  id: string;
  /** The question. */
  question: string;
  /** Background under the question. */
  context?: string;
  /** Agent that asks. */
  agent: string;
  /** Model label after the agent name. */
  model?: string;
  /** Risk tag shown for high and medium. */
  risk?: 'high' | 'medium' | 'low';
  /** Two to four branches. */
  options: readonly DecisionOption[];
};
/** What the person chose. */
type DecisionChoice = {
  option: DecisionOption;
} | {
  other: string;
};
/** Texts of DecisionTree (the package ships no text). */
type DecisionTreeLabels = {
  /** Tag on the agent's pick. */
  agentPick: string;
  /** Risk tags. */
  risk: Record<'high' | 'medium', string>;
  /** The Other branch, its field name, and the send button. */
  other: string;
  otherField: string;
  send: string;
  /** Position among pending decisions (「1 / 3」), and the two step buttons. */
  position: (index: number, count: number) => string;
  previous: string;
  next: string;
  /** Live announcements. */
  chose: (question: string, choice: string) => string;
  sent: (question: string) => string;
  /** Text when nothing is pending. */
  empty: string;
};
type DecisionTreeProps = {
  /** Pending decisions; new ones go at the end. */
  decisions: readonly Decision[];
  /** Called with a branch pick or a written instruction; for an instruction it may return (a promise of) the agent's short reply. */
  onChoose?: (decision: Decision, choice: DecisionChoice) => unknown;
  /** Shows the Other branch. */
  allowOther?: boolean;
  /** Heading. */
  title: ReactNode;
  /** Texts. */
  labels: DecisionTreeLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function DecisionTree({ decisions, onChoose, allowOther, title, labels, className }: DecisionTreeProps): import("react").JSX.Element;
type MarkdownLabels = {
  /** Placeholder text written in place of an image; `alt` is empty when the image has none. Escaped before use. */
  image: (alt: string) => string;
};
/** One annotation span in a block's plain text (UTF-16 half-open range `[start, end)` plus reason/label). */
type MarkdownMark = {
  start: number;
  end: number;
  label: string;
};
/** One rendered slice of a `MarkdownMark`; only the first slice across inline formatting has `head: true`. */
type MarkdownMarkPiece = {
  text: string;
  label: string;
  head: boolean;
};
/** One piece produced by `splitByMarks`: either unmarked text or one slice of an annotation. */
type MarkdownSplitPiece = {
  text: string;
  mark?: {
    index: number;
    label: string;
    head: boolean;
  };
};
/** Inline plain-text annotation finder and renderer for non-document `Markdown`. */
type MarkdownAnnotations = {
  /** Finds non-overlapping, start-sorted annotation spans within each block's plain text. */
  find: (plain: string) => readonly MarkdownMark[];
  /** Renders each marked text slice into its portal slot. */
  render: (piece: MarkdownMarkPiece) => ReactNode;
};
/** The placeholder that marks where `slots[index]` goes in the text. */
export declare const markdownSlot: (index: number) => string;
/**
 * Splits a text run starting at `offset` within a block's plain text according to start-sorted,
 * non-overlapping `marks`. A mark spanning multiple inline nodes emits `head: true` only on its first slice.
 */
export declare function splitByMarks(text: string, marks: readonly MarkdownMark[], offset?: number): MarkdownSplitPiece[];
/** Renders untrusted Markdown (model output) to an HTML string; `slots` is how many slot placeholders are live. */
export declare const renderMarkdown: (text: string, slots?: number, labels?: MarkdownLabels) => string;
/**
 * Collects every annotation `find` produces across all inline blocks of `text` using the exact same plain-text
 * extraction as `<Markdown annotations>`, without rendering HTML (useful for summary counters).
 */
export declare function markdownMarks(text: string, find: (plain: string) => readonly MarkdownMark[]): MarkdownMark[];
/**
 * Renders a help document to an HTML string. `resolveLink` gets each relative link as written (percent-encoded by
 * markdown-it) and returns the target handed to `onOpenLink`; `null` means the link points somewhere not bundled, so
 * only its text is kept.
 */
export declare const renderDoc: (text: string, resolveLink: (href: string) => string | null, labels?: MarkdownLabels) => string;
type MarkdownHeading = {
  level: number;
  text: string;
  anchor: string;
};
/** The headings of a document and their anchors (the same `data-anchor` values `renderDoc` writes). */
export declare function docHeadings(text: string): MarkdownHeading[];
type MarkdownProps = {
  /** The Markdown source. HTML in it is written out as text; images become a placeholder. */
  text: string;
  /** Nodes drawn where the text has `markdownSlot(i)` placeholders (by index), such as citation marks. */
  slots?: readonly ReactNode[];
  /**
   * Inline plain-text annotations for non-document Markdown: `find` locates spans in each block's plain text and
   * `render` draws each marked slice into a portal slot. Keep `find` stable; a new reference re-parses.
   */
  annotations?: MarkdownAnnotations;
  /**
   * Turns on document mode: headings get anchors and relative links go through this (see `renderDoc`). Keep the
   * reference stable; a new function re-renders.
   */
  resolveLink?: (href: string) => string | null;
  /** Called with the target `resolveLink` returned when the reader clicks such a link (the page does not navigate). */
  onOpenLink?: (target: string) => void;
  /** Text for the image placeholder; defaults to Chinese. Keep the reference stable. */
  labels?: MarkdownLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function Markdown({ text, slots, annotations, resolveLink, onOpenLink, labels, className }: MarkdownProps): import("react").JSX.Element;
type AiConversationProps = {
  /** The messages. */
  children: ReactNode;
  /**
   * Accessible name of the log region (required).
   * 对话区的读屏名（必填）。
   */
  label: string;
  /** Text of the "jump to latest" pill (required). */
  jumpLabel: string;
  /** Changes whenever content grows (message count, or streamed text length); decides when to follow the bottom. */
  contentKey?: string | number;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiConversation({ children, label, jumpLabel, contentKey, className }: AiConversationProps): import("react").JSX.Element;
type AiPromptAttachment = {
  id: string;
  name: string;
  /** Size in bytes; written as "12 KB" when present. */
  size?: number;
};
type AiPromptInputLabels = {
  /** 发送钮的读屏名。 */
  send: string;
  /** 流式中发送钮变成的停止钮的读屏名。 */
  stop: string;
  /** 附件钮的读屏名；给了 onAttach 才画。 */
  attach?: string;
  /** 移除某个附件钮的读屏名，如「移除 报告.pdf」。 */
  removeAttachment?: (name: string) => string;
};
type AiPromptMentions = {
  /** What can be mentioned with @, by kind. */
  sources: readonly MentionSource[];
  /** Texts of the suggestion list. */
  labels: MentionInputLabels;
};
type AiPromptInputProps = Pick<ComponentProps<'div'>, 'className'> & {
  /**
   * Accessible name of the text field (required).
   * 输入框的读屏名（必填）。
   */
  label: string;
  /** Names of the send / stop / attach buttons (required). */
  labels: AiPromptInputLabels;
  /** Placeholder text in the UI language. */
  placeholder?: string;
  /** Shared AI state; `streaming` turns send into stop, `error` and `done` draw a semantic ring. */
  state?: AiState;
  /** Called with the trimmed draft on Enter or send. */
  onSubmit?: (value: string) => void;
  /** Called when the stop button is pressed while `state` is `streaming`. */
  onStop?: () => void;
  /** Controlled draft; leave undefined to let the component own it. */
  value?: string;
  /** Called with the new draft on every change. */
  onValueChange?: (value: string) => void;
  /** Files already attached to the draft. */
  attachments?: readonly AiPromptAttachment[];
  /** Shows the attach button when given. */
  onAttach?: () => void;
  /** Shows a remove button on every attachment when given. */
  onRemoveAttachment?: (id: string) => void;
  /** Shows a counter once the draft passes 80% of the limit; past it the counter turns red. */
  maxLength?: number;
  /** Disables the field and its buttons. */
  disabled?: boolean;
  /** Extra controls on the left of the toolbar, such as a model picker. */
  children?: ReactNode;
  /**
   * Turns on @ mentions. A mention is written into the draft as `[@label](type:id)`; read it back with mentionsFromText.
   * 打开 @ 提及：草稿字串里一个提及写成 `[@名字](类别:id)`，用 mentionsFromText 读回结构。
   */
  mentions?: AiPromptMentions;
};
export declare function AiPromptInput({ label, labels, placeholder, state, onSubmit, onStop, value, onValueChange, attachments, onAttach, onRemoveAttachment, maxLength, disabled, children, mentions, className }: AiPromptInputProps): import("react").JSX.Element;
type AiSuggestion = {
  id: string;
  label: string;
};
type AiSuggestionsProps = {
  /** The chips. */
  suggestions: readonly AiSuggestion[];
  /** Called with the chosen suggestion. */
  onSelect?: (suggestion: AiSuggestion) => void;
  /** Optional heading, such as "Follow-ups". */
  label?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiSuggestions({ suggestions, onSelect, label, className }: AiSuggestionsProps): import("react").JSX.Element;
type AiArtifactPane = 'preview' | 'code';
type AiArtifactLabels = {
  preview: string;
  code: string;
  /** 页签组的读屏名。 */
  views: string;
  /** 复制钮；给了 copyText 才画。 */
  copy?: string;
  copied?: string;
};
type AiArtifactProps = {
  /** Name of the artifact, so it can be referred to in conversation. */
  title: string;
  /** Texts in the UI language (required). */
  labels: AiArtifactLabels;
  /** The rendered form. */
  preview?: ReactNode;
  /** The raw form (source, JSON, markup), shown in a monospace block. */
  code?: ReactNode;
  /** Which pane to start on. */
  defaultPane?: AiArtifactPane;
  /** Plain text for the clipboard; the copy button needs this and `labels.copy`. */
  copyText?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiArtifact({ title, labels, preview, code, defaultPane, copyText, className }: AiArtifactProps): import("react").JSX.Element;
type AiBranchProps = HTMLAttributes<HTMLDivElement> & {
  /** Index of the branch shown first. */
  defaultBranch?: number;
  /** Called with the new index whenever the reader changes branch. */
  onBranchChange?: (index: number) => void;
};
export declare function AiBranch({ defaultBranch, onBranchChange, className, ...props }: AiBranchProps): import("react").JSX.Element;
type AiBranchMessagesProps = {
  /** One child per branch. */
  children: ReactNode;
};
export declare function AiBranchMessages({ children }: AiBranchMessagesProps): import("react").JSX.Element;
type AiBranchSelectorProps = HTMLAttributes<HTMLDivElement> & {
  /** Which side the bar sits on, matching the message it belongs to. */
  from: 'user' | 'assistant';
};
export declare function AiBranchSelector({ from, className, ...props }: AiBranchSelectorProps): import("react").JSX.Element | null;
type StepProps = {
  /** Accessible name of the button (required). */
  label: string;
  /** Replaces the default chevron. */
  children?: ReactNode;
  /** Extra class name. */
  className?: string;
};
export declare function AiBranchPrevious({ label, children, className }: StepProps): import("react").JSX.Element;
export declare function AiBranchNext({ label, children, className }: StepProps): import("react").JSX.Element;
type AiBranchPageProps = {
  /** Writes the page text from the 1-based position and the total, such as `(n, total) => \`${n} / ${total}\``. */
  format: (position: number, total: number) => string;
  /** Extra class name. */
  className?: string;
};
export declare function AiBranchPage({ format, className }: AiBranchPageProps): import("react").JSX.Element;
type AiTaskStatus = 'pending' | 'running' | 'done' | 'failed';
type AiTask = {
  id: string;
  label: string;
  status: AiTaskStatus;
  /** Short right-aligned note such as "12/12" or "3 hits". */
  note?: string;
  /** Sub-steps, one level deep. */
  children?: readonly AiTask[];
};
type AiTaskListProps = {
  /** The plan; sub-steps go in `children` of a task, one level deep. */
  tasks: readonly AiTask[];
  /** Heading of the plan, such as "Plan" (required). */
  label: string;
  /** Screen-reader words for each status (required). */
  statusLabels: Readonly<Record<AiTaskStatus, string>>;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AiTaskList({ tasks, label, statusLabels, className }: AiTaskListProps): import("react").JSX.Element;
type AgentAvatarProps = {
  /** String seed; the same seed always draws the same avatar. */
  seed: string;
  /** Accessible name (required), such as "Risk agent". */
  label: string;
  /** Diameter in px. */
  size?: number;
  /** Run the ambient pixel animation; a still frame is drawn when false. */
  animated?: boolean;
  /** Extra class name on the canvas. */
  className?: string;
};
export declare function AgentAvatar({ seed, label, size, animated, className }: AgentAvatarProps): import("react").JSX.Element;
type BreadcrumbItem = {
  /** What is shown for this step. */
  label: ReactNode;
  /** Where it links to; leave it out for the current page (the last step). */
  href?: string;
};
type BreadcrumbProps = {
  /** Steps from the root to the current page; the last one is the current page. */
  items: readonly BreadcrumbItem[];
  /** What screen readers call this navigation (required). */
  label: string;
  /** Replaces the chevron between steps. */
  separator?: ReactNode;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function Breadcrumb({ items, label, separator, className }: BreadcrumbProps): import("react").JSX.Element;
declare function Collapsible({ as, slot, ...props }: Omit<ComponentProps<typeof Collapsible$1>, 'slot'> & {
  /** Element the root renders (default div; li inside a tree). */
  as?: ElementType;
  /** data-slot of the root (default collapsible). */
  slot?: string;
}): import("react").JSX.Element;
declare function CollapsibleTrigger({ className, children, onKeyDown, onPointerDown, bare, slot, ...props }: Omit<ComponentProps<typeof CollapsibleTrigger$1>, 'children' | 'slot'> & {
  /** The heading's content. */
  children?: ReactNode;
  /** No styles and no chevron of its own: the caller draws the trigger (keeps aria and keyboard-instant). 不带样子与箭头，调用方自己画。 */
  bare?: boolean;
  /** data-slot of a bare trigger (default collapsible-trigger); lets a component keep its own slot name. */
  slot?: string;
}): import("react").JSX.Element;
declare function CollapsibleContent({ className, children, bare, as, ...props }: Omit<ComponentProps<typeof CollapsiblePanel>, 'children'> & {
  /** The panel's content. */
  children?: ReactNode;
  /**
   * No type style, padding or inner wrapper: className goes on the panel itself and children sit right inside it.
   * 不带字号、内边距与里层包裹：className 落在面板本身，子元素直接放进去（每个子元素晚 40ms 淡入，theme/motion.css）。
   */
  bare?: boolean;
  /** Element the panel renders (default div; ul for a tree group). */
  as?: ElementType;
}): import("react").JSX.Element;
declare function Menubar({ className, value: valueProp, defaultValue, onValueChange, ref, ...props }: ComponentProps<typeof Menubar$1.Root>): import("react").JSX.Element;
declare function MenubarMenu({ ...props }: ComponentProps<typeof Menubar$1.Menu>): import("react").JSX.Element;
declare function MenubarTrigger({ className, ...props }: ComponentProps<typeof Menubar$1.Trigger>): import("react").JSX.Element;
declare function MenubarContent({ className, sideOffset, align, ref, ...props }: ComponentProps<typeof Menubar$1.Content>): import("react").JSX.Element;
declare function MenubarItem({ className, ...props }: ComponentProps<typeof Menubar$1.Item>): import("react").JSX.Element;
declare function MenubarSeparator({ className, ...props }: ComponentProps<typeof Menubar$1.Separator>): import("react").JSX.Element;
declare function NavigationMenu({ className, children, ...props }: ComponentProps<typeof NavigationMenu$1.Root>): import("react").JSX.Element;
declare function NavigationMenuList({ className, ...props }: ComponentProps<typeof NavigationMenu$1.List>): import("react").JSX.Element;
declare function NavigationMenuItem({ ...props }: ComponentProps<typeof NavigationMenu$1.Item>): import("react").JSX.Element;
declare const triggerClass: string;
declare function NavigationMenuTrigger({ className, children, ...props }: ComponentProps<typeof NavigationMenu$1.Trigger>): import("react").JSX.Element;
declare function NavigationMenuContent({ className, ...props }: ComponentProps<typeof NavigationMenu$1.Content>): import("react").JSX.Element;
declare function NavigationMenuLink({ className, ...props }: ComponentProps<typeof NavigationMenu$1.Link>): import("react").JSX.Element;
declare const ELLIPSIS: 'ellipsis';
type PageItem = number | typeof ELLIPSIS;
/** 页码列表：总页数不多就全列；否则首尾页常驻，当前页两侧各留 siblings 页，隔开的地方放省略号。导出给单测与自定义渲染。 */
export declare function buildPageRange(page: number, totalPages: number, siblings: number): PageItem[];
type PaginationLabels = {
  /** What screen readers call this navigation. */
  nav: string;
  /** Visible text of the previous button (also its accessible name). */
  previous: string;
  /** Visible text of the next button (also its accessible name). */
  next: string;
  /** Accessible name of a page button, e.g. page 3 becomes "Go to page 3". */
  page: (page: number) => string;
};
type PaginationProps = {
  /** Current page, counting from 1. */
  page: number;
  /** How many pages there are. */
  totalPages: number;
  /** Called with the page the user picked. */
  onPageChange: (page: number) => void;
  /** How many neighbours to keep on each side of the current page. */
  siblings?: number;
  /** All visible and spoken text (required). */
  labels: PaginationLabels;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function Pagination({ page, totalPages, onPageChange, siblings, labels, className }: PaginationProps): import("react").JSX.Element;
type SequenceNavLabels = {
  /** What screen readers call the navigation, e.g. 'Switch symbols in "Watchlist"'. */
  nav: string;
  /** Accessible name of the previous button. */
  previous: string;
  /** Accessible name of the next button. */
  next: string;
  /** The visible count; position is null when the current item is not in the sequence (or the sequence is empty). */
  count: (position: number | null, total: number) => string;
  /** Tooltip of the previous button, e.g. "Previous ([)"; defaults to `previous`. */
  previousHint?: string;
  /** Tooltip of the next button; defaults to `next`. */
  nextHint?: string;
};
type SequenceNavProps = {
  /** Current position, counting from 1; null (or anything outside 1..total) means the current item is not in the sequence. */
  position: number | null;
  /** How many items the sequence has. */
  total: number;
  /** Called with the position the user moved to (always within 1..total). */
  onChange: (position: number) => void;
  /** Name of the sequence shown on the left (the list name); truncated with a tooltip when it does not fit. */
  name?: string;
  /** All visible and spoken text (required). */
  labels: SequenceNavLabels;
  /** Extra classes for the root element. */
  className?: string;
};
/** Where position sits in 1..total, or null when it is outside (including an empty sequence). */
export declare function sequenceAt(position: number | null, total: number): number | null;
/** "List name ‹ n / N ›": steps through an ordered sequence and stops at both ends (no wrap-around). */
export declare function SequenceNav({ position, total, onChange, name, labels, className }: SequenceNavProps): import("react").JSX.Element;
type FileUploadLabels = {
  /** Accessible name of the whole drop zone. */
  zone: string;
  /** Text shown while idle. */
  idle: string;
  /** Text shown while a file is dragged over. */
  dragging: string;
  /** Name of the list of chosen files. */
  list: string;
  /** Name of a remove button. */
  remove: (fileName: string) => string;
  /** Message when files were dropped for being too big. */
  tooLarge: (count: number, limit: string) => string;
};
type AnimatedFileUploadProps = {
  /** Called with the whole list of chosen files after each change (not called when `list` is false: there is no list to report). */
  onFilesSelected?: (files: File[]) => void;
  /** Called with only the files that were just added (after the size check), once per pick or drop. */
  onFilesAdded?: (files: File[]) => void;
  /** Show the component's own list of chosen files (default true); false when the caller keeps the list, as FileImport does. */
  list?: boolean;
  /** All visible and spoken text (required). */
  labels: FileUploadLabels;
  /** Comma-separated types for the picker, e.g. ".csv,.parquet". */
  accept?: string;
  /** Allow more than one file. */
  multiple?: boolean;
  /** Largest allowed file in bytes. */
  maxSize?: number;
  /** Ignore clicks and drops. */
  disabled?: boolean;
  /** Extra classes for the root element. */
  className?: string;
};
/** 字节数写成 B / KB / MB（单位不是文案）。 */
export declare function formatBytes(bytes: number): string;
export declare function AnimatedFileUpload({ onFilesSelected, onFilesAdded, list, labels, accept, multiple, maxSize, disabled, className }: AnimatedFileUploadProps): import("react").JSX.Element;
type DockItem = {
  id: string;
  /** Name shown as the tooltip label and spoken (required). */
  label: string;
  icon: ReactNode;
  /** Draws a small dot under the tile: this one is open / running. */
  active?: boolean;
  onSelect?: () => void;
};
type DockProps = {
  /** The entries to show. */
  items: readonly DockItem[];
  /** What screen readers call this toolbar (required). */
  label: string;
  /** Resting edge length of every tile in px. */
  baseSize?: number;
  /** Space between tiles in px. */
  gap?: number;
  /** Scale of the tile right under the pointer. */
  magnification?: number;
  /** Radius of the pointer's influence in px; about three tile pitches reads best. */
  distance?: number;
  /** Lay the tiles out in a row or a column. */
  orientation?: 'horizontal' | 'vertical';
  /** Extra classes for the root element. */
  className?: string;
};
/** 升余弦衰减：指针正下是 1，影响半径处是 0，中间平滑过渡；线性衰减会让只有被悬停的那个在动。 */
export declare const falloff: (delta: number, distance: number) => number;
export declare function Dock({ items, label, baseSize, gap, magnification, distance, orientation, className }: DockProps): import("react").JSX.Element;
type ExpandableCard = {
  id: string;
  /** Name on the card face; it is the button that opens the card. */
  title: string;
  /** The rest of the narrow face, under the title. */
  face?: ReactNode;
  /** The right-hand column shown when the card is open. */
  detail: ReactNode;
};
type ExpandableCardsProps = {
  /** The cards, in order. */
  cards: readonly ExpandableCard[];
  /** What screen readers call the row of cards (required). */
  label: string;
  /** Id of the open card (controlled); null means none. */
  selected?: string | null;
  /** Called with the id of the opened card, or null when closed. */
  onSelect?: (id: string | null) => void;
  /** Width of a closed card in px. */
  collapsedWidth?: number;
  /** Width of the open card in px. */
  expandedWidth?: number;
  /** Height of every card in px. */
  height?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function ExpandableCards({ cards, label, selected, onSelect, collapsedWidth, expandedWidth, height, className }: ExpandableCardsProps): import("react").JSX.Element;
type ExpandableNavbarItem = {
  id: string;
  label: string;
  /** What the panel shows under the bar. */
  panel: ReactNode;
};
type ExpandableNavbarProps = {
  /** The entries to show. */
  items: readonly ExpandableNavbarItem[];
  /** What screen readers call this navigation (required). */
  label: string;
  /** Id of the open panel (controlled); null means closed. */
  openId?: string | null;
  /** Called with the id of the open panel, or null when closed. */
  onOpenChange?: (id: string | null) => void;
  /** Open on hover as well as click. */
  openOnHover?: boolean;
  /** Wait this long in ms after the pointer leaves before closing. */
  closeDelay?: number;
  /** Width in px, or any CSS width. */
  width?: number | string;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function ExpandableNavbar({ items, label, openId: controlled, onOpenChange, openOnHover, closeDelay, width, className }: ExpandableNavbarProps): import("react").JSX.Element;
type FileTreeItem = {
  id: string;
  /** Shown name; also the typed-ahead text. */
  name: string;
  type: 'file' | 'folder';
  /** Only folders have children. */
  children?: readonly FileTreeItem[];
  /** Replaces the default folder / file icon. */
  icon?: ReactNode;
  /** Shown at the end of the row, e.g. a change mark or a size. */
  badge?: ReactNode;
};
type FileTreeProps = {
  /** The entries to show. */
  items: readonly FileTreeItem[];
  /** What screen readers call this tree (required). */
  label: string;
  /** Folder ids expanded at first (uncontrolled). */
  defaultExpanded?: readonly string[];
  /** Folder ids expanded now (controlled). */
  expanded?: readonly string[];
  /** Called with the expanded folder ids when they change. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Selected item id (controlled). */
  selected?: string;
  /** Called with the id of the row the user picked. */
  onSelectedChange?: (id: string) => void;
  /** Indent per level in px. */
  indent?: number;
  /** Draw a vertical guide line for each nested level. */
  showLines?: boolean;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function FileTree({ items, label, defaultExpanded, expanded, onExpandedChange, selected, onSelectedChange, indent, showLines, className }: FileTreeProps): import("react").JSX.Element;
type FloatingNavbarItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  onSelect?: () => void;
};
type FloatingNavbarProps = {
  /** The entries to show. */
  items: readonly FloatingNavbarItem[];
  /** What screen readers call this navigation (required). */
  label: string;
  /** Id of the active item (controlled). */
  activeId?: string;
  /** Called with the id the user picked. */
  onActiveChange?: (id: string) => void;
  /** Content at the left end. */
  logo?: ReactNode;
  /** Content at the right end. */
  actions?: ReactNode;
  /** Slide away while scrolling down. */
  hideOnScroll?: boolean;
  /** Where the bar sits. */
  position?: 'top' | 'bottom';
  /** The scrolling element; leave it out for the window. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function FloatingNavbar({ items, label, activeId: controlled, onActiveChange, logo, actions, hideOnScroll, position, containerRef, className }: FloatingNavbarProps): import("react").JSX.Element;
type RichPopoverProps = {
  /** The element that opens the popover (rendered as the trigger itself). */
  trigger: ReactNode;
  /** Heading of the card. */
  title: string;
  /** Makes the title an external link. */
  href?: string;
  /** Spoken name of the external-link mark (required with href). */
  hrefLabel?: string;
  /** Icon in front of the title. */
  icon?: ReactNode;
  /** The paragraph under the heading. */
  description?: ReactNode;
  /** A small chip at the bottom left, e.g. a time or a size. */
  meta?: ReactNode;
  /** Label of the primary action; leave it out for no action. */
  actionLabel?: string;
  /** Icon in front of the action label. */
  actionIcon?: ReactNode;
  /** Called when the primary action is pressed. */
  onAction?: () => void;
  /** Which side of the trigger it opens on. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** How it aligns to the trigger. */
  align?: 'start' | 'center' | 'end';
  /** Extra classes for the root element. */
  className?: string;
};
export declare function RichPopover({ trigger, title, href, hrefLabel, icon, description, meta, actionLabel, actionIcon, onAction, side, align, className }: RichPopoverProps): import("react").JSX.Element;
type TimeMachineStackItem = {
  id: string;
  content: ReactNode;
};
type TimeMachineStackProps = {
  /** The panels, front first. */
  items: readonly TimeMachineStackItem[];
  /** What screen readers call the stack (required). */
  label: string;
  /** Spoken position, e.g. "3 of 12" (required). */
  status: (index: number, total: number) => string;
  /** Index of the front item (controlled). */
  index?: number;
  /** Called with the new front index. */
  onIndexChange?: (index: number) => void;
  /** How far each receding panel is pushed back, px. */
  depth?: number;
  /** How far each receding panel moves up, px. */
  offsetY?: number;
  /** How much each receding panel shrinks, 0 to 1. */
  scaleStep?: number;
  /** How many panels show at once; the rest stay unmounted. */
  visibleCount?: number;
  /** CSS perspective of the stack, px. */
  perspective?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function TimeMachineStack({ items, label, status, index, onIndexChange, depth, offsetY, scaleStep, visibleCount, perspective, className }: TimeMachineStackProps): import("react").JSX.Element;
type TerminalLineType = 'command' | 'output' | 'error' | 'success' | 'comment';
type TerminalLine = {
  id: string;
  text: string;
  type: TerminalLineType;
  /** Wait this many ms before the line appears or starts typing. */
  delay?: number;
};
type MacTerminalLabels = {
  /** Accessible name of the window (required). */
  window: string;
  /** Hint shown before it starts, when autoPlay is off. */
  start?: string;
  /** Name of the close light (required with onClose). */
  close?: string;
  /** Name of the minimize light (required with onMinimize). */
  minimize?: string;
};
type MacTerminalProps = {
  /** The script to replay. */
  lines: readonly TerminalLine[];
  /** Window title in the bar. */
  title: string;
  /** Spoken names and hint text (required). */
  labels: MacTerminalLabels;
  /** Start playing as soon as it is on screen; off waits for a click or Enter. */
  autoPlay?: boolean;
  /** Play again after the last line. */
  loop?: boolean;
  /** Prompt text in front of a command. */
  prompt?: string;
  /** Characters typed per second. */
  typingSpeed?: number;
  /** Tallest the output area gets before it scrolls. */
  maxHeight?: number | string;
  /** Draw the three coloured lights in the title bar. */
  showTrafficLights?: boolean;
  /** Makes the red light a button that calls this. */
  onClose?: () => void;
  /** Makes the amber light a button that calls this. */
  onMinimize?: () => void;
  /** Called after the last line has played. */
  onComplete?: () => void;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function MacTerminal({ lines, title, labels, autoPlay, loop, prompt, typingSpeed, maxHeight, showTrafficLights, onClose, onMinimize, onComplete, className }: MacTerminalProps): import("react").JSX.Element;
type FolderTone = 'neutral' | 'accent' | 'up' | 'down' | 'warn';
type FolderRevealItem = {
  id: string;
  content: ReactNode;
};
type FolderRevealProps = {
  /** The cards inside, back to front. */
  items: readonly FolderRevealItem[];
  /** Text on the tab and the spoken name of the folder (required). */
  label: string;
  /** Hue of the folder. */
  tone?: FolderTone;
  /** Open on hover or on click; touch devices always use click. */
  trigger?: 'hover' | 'click';
  /** Whether the folder is open (controlled). */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Fan angle per card, degrees. */
  rotation?: number;
  /** Fan spread per card, px. */
  spread?: number;
  /** Width of the folder, px. */
  size?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function FolderReveal({ items, label, tone, trigger, open: openProp, onOpenChange, rotation, spread, size, className }: FolderRevealProps): import("react").JSX.Element;
type GlassCardProps = {
  /** What goes inside. */
  children: ReactNode;
  /** Backdrop blur in px. */
  blur?: number;
  /** Corner radius in px. */
  radius?: number;
  /** Frosted tint, any CSS colour; a token such as var(--alpha-white-6) works. */
  tint?: string;
  /** Follow the pointer with a highlight and lift on hover. */
  interactive?: boolean;
  /** Draw the coloured dispersion at the edges. */
  dispersion?: boolean;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function GlassCard({ children, blur, radius, tint, interactive, dispersion, className }: GlassCardProps): import("react").JSX.Element;
type GlowHoverCardProps = {
  /** What goes inside. */
  children: ReactNode;
  /** Glow colour, any CSS colour; defaults to the accent token. */
  color?: string;
  /** Strength of the glow, 0 to 1. */
  intensity?: number;
  /** Diameter of the light spot in px. */
  size?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function GlowHoverCard({ children, color, intensity, size, className }: GlowHoverCardProps): import("react").JSX.Element;
type GooeyPopoverProps = {
  /** The panel's content. */
  children: ReactNode;
  /** Icon in the round trigger. */
  trigger: ReactNode;
  /** Spoken name of the trigger (required). */
  triggerLabel: string;
  /** Whether the panel is open (controlled). */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Open above or below the trigger. */
  side?: 'top' | 'bottom';
  /** Gap between trigger and panel in px. */
  sideOffset?: number;
  /** Panel width in px. */
  contentWidth?: number;
  /** Diameter of the trigger in px. */
  triggerSize?: number;
  /** Base for the content fade-in and the close delay, in seconds. The morph itself runs on the snappy / exit tokens (#356). */
  speed?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function GooeyPopover({ children, trigger, triggerLabel, open: openProp, onOpenChange, side, sideOffset, contentWidth, triggerSize, speed, className }: GooeyPopoverProps): import("react").JSX.Element;
type MorphSurfaceProps = {
  /** What the closed pill shows (an icon and a word). */
  pill: ReactNode;
  /** Spoken name of the button that opens the panel (required). */
  openLabel: string;
  /** The open panel's content. */
  children: ReactNode;
  /** Whether the panel is open (controlled). */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Open panel width in px. */
  width?: number;
  /** Open panel height in px. */
  height?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function MorphSurface({ pill, openLabel, children, open: openProp, onOpenChange, width, height, className }: MorphSurfaceProps): import("react").JSX.Element;
type TiltCardProps = {
  /** What goes inside. */
  children: ReactNode;
  /** Draw a highlight that follows the pointer. */
  glare?: boolean;
  /** Peak opacity of the highlight, 0 to 1. */
  glareOpacity?: number;
  /** Tilt at the card edge, degrees. */
  maxTilt?: number;
  /** Shift children marked data-tilt-depth by their depth. */
  parallax?: boolean;
  /** CSS perspective, px. */
  perspective?: number;
  /** Scale while tilted. */
  scale?: number;
  /** Extra classes for the root element. */
  className?: string;
};
export declare function TiltCard({ children, glare, glareOpacity, maxTilt, parallax, perspective, scale, className }: TiltCardProps): import("react").JSX.Element;
type AnimatedListItem = {
  /** Stable id; a new id enters with the spring, a removed one fades out. */
  id: string;
  /** What the row shows. */
  content: ReactNode;
  /** Accessible name of the row button; required when the list has onItemClick. */
  label?: string;
};
type AnimatedListProps = {
  /** Rows from top to bottom; the list animates whatever changes between renders. */
  items: readonly AnimatedListItem[];
  /** Accessible name of the whole list. */
  label: string;
  /** Show at most this many rows; the rest are dropped from the bottom (default: all). */
  maxVisible?: number;
  /** Where new rows come from: top slides down, bottom slides up. */
  enterFrom?: 'top' | 'bottom';
  /** Older rows get smaller and fainter the further down they are. */
  recede?: boolean;
  /** Delay between rows that arrive in the same frame, in seconds. */
  stagger?: number;
  /** Flash the left accent on rows that arrived after the first render. */
  highlightNew?: boolean;
  /** Hold back new rows while the pointer is over the list; they enter when it leaves. */
  pauseOnHover?: boolean;
  /** Text of the "n waiting" chip shown while rows are held back; no chip when omitted. */
  pendingLabel?: (count: number) => string;
  /** Makes every row a button. */
  onItemClick?: (id: string) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AnimatedList({ items, label, maxVisible, enterFrom, recede, stagger, highlightNew, pauseOnHover, pendingLabel, onItemClick, className }: AnimatedListProps): import("react").JSX.Element;
type InfiniteSliderProps = {
  /** One copy of the content; the slider repeats it. */
  children: ReactNode;
  /** Accessible name of the strip, for example "Index quotes". */
  label: string;
  /** Scroll axis. */
  direction?: 'horizontal' | 'vertical';
  /** Speed in pixels per second. */
  speed?: number;
  /** Speed while the pointer is over the strip; stops it when 0, omitted keeps the speed. */
  speedOnHover?: number;
  /** Scroll the other way (left to right, or top to bottom). */
  reverse?: boolean;
  /** Hold still; the strip slows to a stop and resumes from the same spot. */
  paused?: boolean;
  /** Extra class name on the clipping box; give it the height for the vertical direction. */
  className?: string;
};
export declare function InfiniteSlider({ children, label, direction, speed, speedOnHover, reverse, paused, className }: InfiniteSliderProps): import("react").JSX.Element;
type DynamicIslandProps = {
  /** Key of the content on show; when it changes the island morphs to the new content. */
  view: string;
  /** The content of the current view. */
  children: ReactNode;
  /** Accessible name of the island; its content is announced politely when the view changes. */
  label: string;
  /** Deprecated and ignored: the morph runs on the snappy token curve (#415). Kept so existing callers still compile. */
  bounce?: number;
  /** Extra class name on the outer row. */
  className?: string;
};
export declare function DynamicIsland({ view, children, label, className }: DynamicIslandProps): import("react").JSX.Element;
type PinnedListItem = {
  id: string;
  /** Main text of the row. */
  title: string;
  /** Second line, for example the latest price. */
  meta?: string;
  icon?: ReactNode;
  /** Starts pinned (uncontrolled use). */
  pinned?: boolean;
};
type PinnedListLabels = {
  /** Accessible name of the list. */
  list: string;
  /** Name of a row that can be pinned, for example "Pin Moutai". */
  pin: (title: string) => string;
  /** Name of a pinned row, for example "Unpin Moutai". */
  unpin: (title: string) => string;
  /** Shown in the pinned area while nothing is pinned. */
  emptyPinned: string;
};
type PinnedListProps = {
  /** Every row, pinned or not; the list puts the pinned ones first. */
  items: readonly PinnedListItem[];
  /** All the text the list needs; the package ships none. */
  labels: PinnedListLabels;
  /** Pinned ids (controlled); omit to let the list keep its own. */
  pinnedIds?: readonly string[];
  /** Called with the new pinned ids after a pin or unpin. */
  onPinnedChange?: (ids: string[]) => void;
  /** How many rows can be pinned; the others stay disabled once reached. */
  maxPinned?: number;
  /** Draw a hairline between the pinned and the other rows. */
  showDivider?: boolean;
  /** Draw a row yourself; the pin button and the accent rail stay. */
  renderItem?: (item: PinnedListItem, pinned: boolean) => ReactNode;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PinnedList({ items, labels, pinnedIds, onPinnedChange, maxPinned, showDivider, renderItem, className }: PinnedListProps): import("react").JSX.Element;
type AnimatedAvatarGroupItem = {
  /** Symbol code, also the letters when there is no image. */
  code: string;
  /** Name read by screen readers and shown as the tooltip. */
  name: string;
  /** Image address; letters are drawn when it is missing. */
  src?: string;
};
type AnimatedAvatarGroupProps = {
  /** The symbols to stack, in order from front to back. */
  items: readonly AnimatedAvatarGroupItem[];
  /** Accessible name of the group, for example "Top holdings". */
  label: string;
  /** How many marks to draw before folding the rest into "+n". */
  maxVisible?: number;
  /** Diameter of one mark in pixels. */
  size?: number;
  /** Fraction of the diameter that neighbours overlap. */
  overlap?: number;
  /** Spread the marks out while the pointer is over the group. */
  expandOnHover?: boolean;
  /** Extra class name on the group. */
  className?: string;
};
export declare function AnimatedAvatarGroup({ items, label, maxVisible, size, overlap, expandOnHover, className }: AnimatedAvatarGroupProps): import("react").JSX.Element;
type HoverExpandItem = {
  id: string;
  /** Heading; stays visible when the panel is collapsed (rotated in a row). */
  title: string;
  /** What shows when the panel is open. */
  children?: ReactNode;
};
type HoverExpandProps = {
  /** The panels in order; each has an id, a title and the content shown when open. */
  items: readonly HoverExpandItem[];
  /** Accessible name of the group. */
  label: string;
  /** Whether the panels sit side by side or one under another. */
  orientation?: 'horizontal' | 'vertical';
  /** Active index (controlled); omit to let the component keep it. */
  activeIndex?: number;
  /** Called with the index of the panel that just opened. */
  onActiveIndexChange?: (index: number) => void;
  /** Flex-grow of the open panel and of the others. */
  expandedFlex?: number;
  /** Flex-grow of the closed panels. */
  collapsedFlex?: number;
  /** Extra class name on the group. */
  className?: string;
};
export declare function HoverExpand({ items, label, orientation, activeIndex: controlled, onActiveIndexChange, expandedFlex, collapsedFlex, className }: HoverExpandProps): import("react").JSX.Element;
export declare const DITHER_CHART_VARIANTS: readonly ['line', 'bar', 'stacked', 'donut', 'gauge', 'funnel', 'heatmap'];
type DitherChartVariant = (typeof DITHER_CHART_VARIANTS)[number];
type DitherChartMatrixOrder = 2 | 4 | 8;
type DitherChartPoint = {
  /** Numeric value of the point. */
  value: number;
};
type DitherChartSeries = {
  /** Overrides the palette colour of this series. */
  color?: string;
  points: readonly DitherChartPoint[];
};
type DitherChartProps = {
  /**
   * One series each; donut, gauge and funnel read the first, heatmap draws one row per series, the others draw every series.
   * 每个序列一组点；环、仪表、漏斗只读第一个序列，热力图一个序列一行。
   */
  data: readonly DitherChartSeries[];
  /** What the chart says, in a sentence, for screen readers. */
  description: string;
  /** Which chart to draw. */
  variant?: DitherChartVariant;
  /** Width in CSS pixels. */
  width?: number;
  /** Height in CSS pixels. */
  height?: number;
  /** Side of one dither pixel in CSS pixels. */
  pixelSize?: number;
  /** Bayer matrix order; a larger one gives finer gradations. */
  matrix?: DitherChartMatrixOrder;
  /** Any CSS colours, cycled per series (per slice for donut). */
  palette?: readonly string[];
  /** Draw the chart in when it scrolls into view. */
  animate?: boolean;
  /** Extra class name on the figure. */
  className?: string;
};
export declare function DitherChart({ data, description, variant, width, height, pixelSize, matrix, palette, animate, className }: DitherChartProps): import("react").JSX.Element;
type CountBadgeStatus = 'online' | 'offline' | 'busy' | 'away' | 'neutral';
type CountBadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
type CountBadgeProps = {
  /** The thing the badge sits on; omit to draw the badge alone. */
  children?: ReactNode;
  /** dot is a plain dot, count shows the number on a corner, status shows a coloured dot, inline shows the number in neutral flow (after text, not on a corner). */
  variant?: 'dot' | 'count' | 'status' | 'inline';
  /** The number for the count variant; 0 hides the badge unless showZero. */
  count?: number;
  /** Highest number written in full; above it the badge reads "<max>+". */
  max?: number;
  /** Keep the badge on screen when the count is 0. */
  showZero?: boolean;
  /** Which colour the badge uses: the status variant's dot colour, or the inline variant's tint (neutral is the muted grey; anything else is the accent). */
  status?: CountBadgeStatus;
  /** Send an expanding ring out of the badge to draw the eye. */
  ping?: boolean;
  /** Which corner of the children the badge sits on (not used by inline). */
  position?: CountBadgePosition;
  /**
   * Accessible name of the badge, for example "3 unread alerts"; required when the badge carries meaning.
   * 读屏名，要带数字（「3 条未读提醒」）；变了会播报。不给就是纯装饰：只画数，aria-hidden、不播报，数字由调用方写进别处的读屏名里。
   */
  label?: string;
  /** Extra class name on the badge. */
  className?: string;
};
export declare function CountBadge({ children, variant, count, max, showZero, status, ping, position, label, className }: CountBadgeProps): import("react").JSX.Element;
type SwitchboardLight = 'off' | 'medium' | 'high';
/** 把 0/1 图案（一维或二维）转成亮灯的序号。 */
export declare function litIndexes(lit: readonly number[] | readonly (readonly number[])[], columns: number, rows: number): number[];
type SwitchboardCardProps = {
  /** Heading of the card; also its accessible name when it is a button. */
  title: string;
  /** One line under the heading. */
  subtitle?: ReactNode;
  /** Lights per row. */
  columns?: number;
  /** Number of rows of lights. */
  rows?: number;
  /** Lights that stay on: a flat array of columns × rows or a matrix of rows, 1 is on. */
  lit?: readonly number[] | readonly (readonly number[])[];
  /** Let lights come and go by themselves instead (ignored when lit is given). */
  random?: boolean;
  /** Seed of the random lights; the same seed gives the same sequence. */
  seed?: number;
  /** Freeze the random lights where they are. */
  paused?: boolean;
  /** Makes the whole card a button. */
  onClick?: () => void;
  /** Extra class name on the card. */
  className?: string;
};
export declare function SwitchboardCard({ title, subtitle, columns, rows, lit, random, seed, paused, onClick, className }: SwitchboardCardProps): import("react").JSX.Element;
type AnimatedTagsLabels = {
  /** Caption of the chosen area. */
  selected: string;
  /** Caption of the area with the tags still to pick. */
  available: string;
  /** Shown in the chosen area while it is empty. */
  empty: string;
  /** Name of the button that removes a chosen tag, for example "Remove AI". */
  remove: (tag: string) => string;
  /** Name of the button that adds a tag, for example "Add AI". */
  add: (tag: string) => string;
};
type AnimatedTagsProps = {
  /** Every tag that can be picked. */
  tags: readonly string[];
  /** Chosen tags (controlled); omit to let the component keep them. */
  selected?: readonly string[];
  /** Chosen tags at first render when uncontrolled. */
  defaultSelected?: readonly string[];
  /** Called with the chosen tags after every add or remove. */
  onChange?: (selected: string[]) => void;
  /** All the text the picker needs; the package ships none. */
  labels: AnimatedTagsLabels;
  /** Extra class name on the root. */
  className?: string;
};
export declare function AnimatedTags({ tags, selected, defaultSelected, onChange, labels, className }: AnimatedTagsProps): import("react").JSX.Element;
type ExposureSliderProps = {
  /** Accessible name of the dial, for example "Net exposure". */
  label: string;
  /** Lowest value, at the left end of the ruler. */
  min?: number;
  /** Highest value, at the right end of the ruler. */
  max?: number;
  /** Distance between two notches. */
  step?: number;
  /** Value (controlled). */
  value?: number;
  /** Value at first render when uncontrolled. */
  defaultValue?: number;
  /** Called with the new value whenever the notch under the line changes. */
  onValueChange?: (value: number) => void;
  /** Turn the number into text; the default prints it with a sign. */
  format?: (value: number) => string;
  /** pnl paints positive values with the gain colour and negative ones with the loss colour; accent paints both with the accent. */
  tone?: 'accent' | 'pnl';
  /** Draw the ring and the number above the ruler. */
  showIndicator?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ExposureSlider({ label, min, max, step, value, defaultValue, onValueChange, format, tone, showIndicator, className }: ExposureSliderProps): import("react").JSX.Element;
type RulerSliderProps = {
  /** Accessible name of the ruler, for example "Position size". */
  label: string;
  /** Lowest value, at the left end of the ruler; the lit notches start here. */
  min?: number;
  /** Highest value, at the right end of the ruler. */
  max?: number;
  /** Distance between two notches. */
  step?: number;
  /** Notches in one large step: values on a multiple of it get a number, and PageUp / PageDown or Shift with an arrow move this far. */
  majorEvery?: number;
  /** Value (controlled). */
  value?: number;
  /** Value at first render when uncontrolled; defaults to min. */
  defaultValue?: number;
  /** Called with the new value whenever the notch under the line changes. */
  onValueChange?: (value: number) => void;
  /** Turn the number into text for the readout, the numbered notches and the spoken value. */
  format?: (value: number) => string;
  /** Draw the ring and the number above the ruler. */
  showIndicator?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RulerSlider({ label, min, max, step, majorEvery, value, defaultValue, onValueChange, format, showIndicator, className }: RulerSliderProps): import("react").JSX.Element;
type SheetFrameVariant = 'default' | 'double' | 'bare';
type SheetFrameSize = 'default' | 'small' | 'large';
type SheetFrameField = {
  /** 字段名（调用方的字，如「图号」）。 */
  label: string;
  /** 字段值；数字按等宽 tabular 排。 */
  value: ReactNode;
};
type SheetFrameProps = {
  /** Sheet title; also the accessible name of the sheet. 标题（也是整张图纸的读屏名）。 */
  title: ReactNode;
  /** Line under the title (scale, units). 标题下的一行（比例、单位）。 */
  subtitle?: ReactNode;
  /** Fields on the right of the title block, one cell each, in display order. 标题栏右侧的字段，一格一项，次序即显示次序。 */
  fields?: readonly SheetFrameField[];
  /** Look: default one hairline border, double an extra inner line, bare no border. default 一道细边；double 外边内再一道（内缩 4px）；bare 不画边，只留对位标记与标题栏的分隔线。 */
  variant?: SheetFrameVariant;
  /** Padding and mark size: small, default or large. 内距与标记大小：small 12px、default 16px、large 24px。 */
  size?: SheetFrameSize;
  /** Body of the sheet. 正文。 */
  children?: ReactNode;
  /** Extra class name on the root. */
  className?: string;
};
/** 页码「02 / 03」：补零到总页数的位数（至少两位）。不是正整数时原样写。 */
export declare function sheetNumber(index: number, total: number): string;
export declare function SheetFrame({ title, subtitle, fields, variant, size, children, className }: SheetFrameProps): import("react").JSX.Element;
type DimensionStop = 'tick' | 'arrow' | 'slash';
type DimensionProps = {
  /** First measured point, in the user units of the parent SVG. 被量的第一个点（用户坐标）。 */
  from: readonly [number, number];
  /** Second measured point. 被量的第二个点。 */
  to: readonly [number, number];
  /** Measure the horizontal or the vertical distance. 量横向距离还是竖向距离。默认 horizontal。 */
  orientation?: 'horizontal' | 'vertical';
  /** Distance of the dimension line from the points; negative is above (horizontal) or left (vertical). 尺寸线离被量的点多远：横向时负数在上、正数在下；竖向时负数在左、正数在右。不为 0 时画两条界线。默认 0。 */
  offset?: number;
  /** The reading, formatted by the caller (number and unit); null draws a dash. 读数（调用方格式化好的数与单位）；null 画「—」。 */
  label: string | null;
  /** End stops: tick, arrow or slash. 两端的止挡：tick 垂直短线、arrow 实心箭头、slash 45° 斜线。默认 tick。 */
  stop?: DimensionStop;
  /** Accessible name; defaults to the label. 读屏名；省略用 label。 */
  'aria-label'?: string;
  /** Extra class name on the group. */
  className?: string;
};
export declare function Dimension({ from, to, orientation, offset, label, stop, 'aria-label': ariaLabel, className }: DimensionProps): import("react").JSX.Element | null;
type LeaderSide = 'left' | 'right';
type LeaderItem = {
  /** 稳定且唯一的键。 */
  id: string;
  anchor: readonly [number, number];
  /** 标签框的宽高（调用方量好的）。 */
  width: number;
  height: number;
  /** 省略或 'auto'：锚点在 bounds 左半边放左侧，右半边放右侧。 */
  side?: LeaderSide | 'auto';
};
type LeaderBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};
type LeaderPlacement = {
  id: string;
  /** 标签框左上角。hidden 时无意义。 */
  x: number;
  y: number;
  width: number;
  height: number;
  side: LeaderSide;
  /** 放不下（比 bounds 宽，或这一列已经排满）。 */
  hidden: boolean;
};
type LeaderLayoutOptions = {
  /** 标签框与锚点列之间、相邻标签框之间的空隙（px）。默认 8 与 4。 */
  gap?: number;
  spacing?: number;
};
export declare function layoutLeaders(items: readonly LeaderItem[], bounds: LeaderBounds, { gap, spacing }?: LeaderLayoutOptions): LeaderPlacement[];
type LeaderProps = {
  /** Anchor point (a small filled dot). 锚点（实心小圆点）。 */
  anchor: readonly [number, number];
  /** Label end of the line; the label is written outward from here. 标签那一端：引线停在这一点，标签从这里往外写（at 在锚点右边就往右写，否则往左）。 */
  at: readonly [number, number];
  /** Label text; null draws a dash. 标签文字；null 画「—」。 */
  label: string | null;
  /** Accessible name; defaults to the label. 读屏名；省略用 label。 */
  'aria-label'?: string;
  /** Extra class name on the group. */
  className?: string;
};
export declare function Leader({ anchor, at, label, 'aria-label': ariaLabel, className }: LeaderProps): import("react").JSX.Element | null;
type LeadersItem = {
  /** 稳定且唯一的键。 */
  id: string;
  anchor: readonly [number, number];
  label: string | null;
  /** 标签放哪一侧；省略按锚点在 bounds 的左半边还是右半边。 */
  side?: LeaderSide | 'auto';
  'aria-label'?: string;
};
type LeadersProps = {
  /** The leaders; ids must be unique. 引线，id 要唯一。 */
  items: readonly LeadersItem[];
  /** Labels are kept inside this rectangle. 标签框只能放在这个矩形里（一般是绘图区或图纸正文）。 */
  bounds: LeaderBounds;
  /** Accessible name of the group. 这一组的读屏名。 */
  'aria-label': string;
  /** Gap to the anchors and spacing between labels. 标签与锚点列的空隙、标签之间的竖向间隔（px）；默认 12 与 4。 */
  layout?: LeaderLayoutOptions;
  /** Extra class name on the group. */
  className?: string;
};
export declare function Leaders({ items, bounds, 'aria-label': ariaLabel, layout, className }: LeadersProps): import("react").JSX.Element;
type ScaleBarProps = {
  /** Left edge of the bar, in user units. 条左上角 x（用户坐标）。 */
  x: number;
  /** Top edge of the bar. 条左上角 y。 */
  y: number;
  /** User units per unit of length. 每单位多少像素（用户坐标单位）。 */
  pxPerUnit: number;
  /** How many units the whole bar stands for. 条代表多少单位。 */
  length: number;
  /** The ticks: `segments` alternating segments (4 by default), `unit` written after the last value (the caller's word, e.g. "mm"), `format` how a tick value is written (default at most 6 significant digits, no thousands separator). 分段、单位与刻度数格式。 */
  ticks?: {
    segments?: number;
    unit?: string;
    format?: (value: number) => string;
  };
  /** Accessible name, e.g. the range and unit. 读屏名（如「比例尺 0 到 40 mm」），由调用方写。 */
  'aria-label': string;
  /** Extra class name on the group. */
  className?: string;
};
export declare function ScaleBar({ x, y, pxPerUnit, length, ticks, 'aria-label': ariaLabel, className }: ScaleBarProps): import("react").JSX.Element | null;
type HatchFillProps = {
  /** Shapes to fill; give them no fill of their own. 要填的形状；不要给它们写 fill。 */
  children: ReactNode;
  /** Line angle in degrees from horizontal: 45, -45, 0 or 90. 线与水平方向的夹角（度，逆时针）：45 是「/」同 --hatch，-45 是「\」给相邻的第二种剖面，0 横线，90 竖线。默认 45。 */
  angle?: 45 | -45 | 0 | 90;
  /** Extra class name on the group. */
  className?: string;
};
export declare function HatchFill({ children, angle, className }: HatchFillProps): import("react").JSX.Element;
type PowerOffSlideProps = {
  /** Text on the track, for example "Slide to close all". */
  label: string;
  /** Called once the knob reaches the end (or Enter is pressed on it). */
  onConfirm: () => void;
  /** Shown on the track while busy (the track keeps its height), for example "Closing positions…". */
  busyLabel: string;
  /** Icon on the knob. */
  icon: ReactNode;
  /** How long the busy text stays before the knob returns, in milliseconds. */
  duration?: number;
  /** Stop the knob from being dragged or confirmed. */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PowerOffSlide({ label, onConfirm, busyLabel, icon, duration, disabled, className }: PowerOffSlideProps): import("react").JSX.Element;
type AnimatedStepperStep = {
  label: string;
  description?: string;
  icon?: ReactNode;
  /** What shows under the bar while this step is current. */
  content?: ReactNode;
};
type AnimatedStepperLabels = {
  /** Accessible name of the whole bar. */
  steps: string;
  /** Name of one step button, for example "Step 2: Parameters". */
  step: (index: number, label: string) => string;
  completed: string;
  current: string;
};
type AnimatedStepperProps = {
  /** The steps in order; each has a label and optional description, icon and content. */
  steps: readonly AnimatedStepperStep[];
  /** All the text read by screen readers; the package ships none. */
  labels: AnimatedStepperLabels;
  /** Current step (controlled); omit to let the component keep it. */
  currentStep?: number;
  /** Step shown first when uncontrolled. */
  defaultStep?: number;
  /** Called with the new step index when the user moves. */
  onStepChange?: (step: number) => void;
  /** Let the user click or arrow to any step; off means the steps only move from outside. */
  allowClickNavigation?: boolean;
  /** Whether the steps run across or down. */
  orientation?: 'horizontal' | 'vertical';
  /** Extra class name on the root. */
  className?: string;
};
export declare function AnimatedStepper({ steps, labels, currentStep, defaultStep, onStepChange, allowClickNavigation, orientation, className }: AnimatedStepperProps): import("react").JSX.Element;
/** 给 `clip-path: path(...)` 用的 SVG 路径：四个角沿超椭圆走的圆角矩形。 */
export declare function squirclePath(width: number, height: number, radius?: number, smoothing?: number): string;
type SquircleProps = {
  /** Element to render, a div by default. */
  as?: ElementType;
  /** What goes inside the shape. */
  children?: ReactNode;
  /** Corner radius in pixels. */
  radius?: number;
  /** 0 is a plain round corner, 1 pushes the curve far into the edges. */
  smoothing?: number;
  /** Draw a hairline along the curve; a CSS border would be clipped. */
  border?: boolean;
  /** Extra class name on the element. */
  className?: string;
  /** Inline style on the element; size and background go here. */
  style?: CSSProperties;
};
export declare function Squircle({ as, children, radius, smoothing, border, className, style: own }: SquircleProps): import("react").JSX.Element;
type GridMatrix = readonly (readonly (0 | 1)[])[];
/** 常用图案：x 亮、. 灭。 */
export declare const GRID_LOADER_PATTERNS: {
  readonly border: GridMatrix;
  readonly L: GridMatrix;
  readonly center: GridMatrix;
  readonly corners: GridMatrix;
  readonly cross: GridMatrix;
  readonly 'x-shape': GridMatrix;
  readonly diamond: GridMatrix;
  readonly T: GridMatrix;
  readonly 'line-h': GridMatrix;
  readonly 'line-v': GridMatrix;
  readonly 'diag-1': GridMatrix;
  readonly 'diag-2': GridMatrix;
  readonly 'stripes-h': GridMatrix;
  readonly 'stripes-v': GridMatrix;
  readonly full: GridMatrix;
};
type GridLoaderPattern = keyof typeof GRID_LOADER_PATTERNS;
declare const SPEEDS: {
  readonly slow: 1500;
  readonly normal: 800;
  readonly fast: 400;
};
type GridLoaderProps = {
  /** Accessible name, for example "Loading quotes". */
  label: string;
  /** A preset name or your own 3×3 matrix of 0 and 1. */
  pattern?: GridLoaderPattern | GridMatrix;
  /** pulse breathes every lit cell, stagger lights them one after another, sequence swaps the whole pattern each beat. */
  mode?: 'pulse' | 'stagger' | 'sequence';
  /** Patterns the sequence mode steps through. */
  sequence?: readonly (GridLoaderPattern | GridMatrix)[];
  /** Length of one beat: slow 1500ms, normal 800ms, fast 400ms. */
  speed?: keyof typeof SPEEDS;
  /** Side of the grid in pixels. */
  size?: number;
  /** Gap between cells in pixels. */
  gap?: number;
  /** Any CSS colour, tokens included; defaults to the current text colour. */
  color?: string;
  /** Round cells instead of square ones. */
  rounded?: boolean;
  /** Draw the pattern once, without animation. */
  still?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function GridLoader({ label, pattern, mode, sequence, speed, size, gap, color, rounded, still, className }: GridLoaderProps): import("react").JSX.Element;
export declare const MOTION_LOADER_VARIANTS: readonly ['orbit', 'comet', 'radar', 'wave-bars', 'dot-ring', 'breathing-glow', 'square-snake', 'morph-ring'];
type MotionLoaderVariant = (typeof MOTION_LOADER_VARIANTS)[number];
type MotionLoaderProps = {
  /** Accessible name, for example "Syncing positions". */
  label: string;
  /** Which animation to draw. */
  variant?: MotionLoaderVariant;
  /** Side of the square in pixels; every variant scales from it. */
  size?: number;
  /** Speed multiplier; 2 runs twice as fast. */
  speed?: number;
  /** Any CSS colour, tokens included; defaults to the current text colour. */
  color?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function MotionLoader({ label, variant, size, speed, color, className }: MotionLoaderProps): import("react").JSX.Element;
export declare const PAGE_PRELOADER_VARIANTS: readonly ['curtain', 'stairs', 'pixel', 'words'];
type PagePreloaderVariant = (typeof PAGE_PRELOADER_VARIANTS)[number];
/** 揭开这一下要多久（毫秒）：父级据此在揭开完成后摘掉遮罩。 */
export declare function preloaderExitMs(variant: PagePreloaderVariant, columns: number): number;
type PagePreloaderProps = {
  /** Accessible name announced while the cover is up, for example "Loading workspace". */
  label: string;
  /** How the cover is lifted. */
  variant?: PagePreloaderVariant;
  /** Cover shown (controlled); setting it false plays the reveal. Omit to hold for `duration` then reveal by itself. */
  active?: boolean;
  /** Whether the cover starts up when uncontrolled. */
  defaultActive?: boolean;
  /** How long the uncontrolled cover holds before it reveals, in milliseconds. */
  duration?: number;
  /** Columns of the stairs variant, and rows and columns of the pixel variant. */
  columns?: number;
  /** Words cycled by the words variant while holding. */
  words?: readonly string[];
  /** Any CSS colour of the cover pieces. */
  background?: string;
  /** Cover the whole window instead of the parent box. */
  fullScreen?: boolean;
  /** Called once the reveal has finished and the cover is gone. */
  onComplete?: () => void;
  /** Extra class name on the cover. */
  className?: string;
};
export declare function PagePreloader({ label, variant, active, defaultActive, duration, columns, words, background, fullScreen, onComplete, className }: PagePreloaderProps): import("react").JSX.Element | null;
type ScrollProgressProps = {
  /** Accessible name, for example "Reading progress". */
  label: string;
  /** How the progress is drawn. */
  variant?: 'bar' | 'ring' | 'number' | 'segments';
  /** Scroll container to follow; the window when omitted. */
  container?: RefObject<HTMLElement | null>;
  /** sticky pins it to the top or bottom edge of its scroll container; inline leaves it where you put it. */
  position?: 'top' | 'bottom' | 'inline';
  /** Bar height, ring and segment stroke, in pixels. */
  thickness?: number;
  /** Any CSS colour; defaults to the accent. */
  color?: string;
  /** Diameter of the ring in pixels. */
  size?: number;
  /** Number of pills in the segments variant. */
  segments?: number;
  /** Print the percentage next to or inside the indicator. */
  showValue?: boolean;
  /** Spring-smooth the value. */
  smooth?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ScrollProgress({ label, variant, container, position, thickness, color, size, segments, showValue, smooth, className }: ScrollProgressProps): import("react").JSX.Element;
/** motion 的 useScroll 的 offset 元组类型，滚动驱动的特效件共用。 */
type ScrollOffset = NonNullable<Parameters<typeof import('motion/react').useScroll>[0]>['offset'];
/** 一种着色器过场的固定参数：着色器源码、进度缓动、换内容的时刻、收尾淡出的毫秒。 */
type TransitionSpec = {
  fragment: string;
  ease: (t: number) => number;
  /** 进度过了这个比例就把新内容换进来（遮住的那一刻）。 */
  midpoint?: number;
  /** 播完后画布淡出的毫秒。 */
  fadeMs: number;
  /** 默认总时长（毫秒）。 */
  duration: number;
};
type ShaderTransitionStageProps = {
  /** Content shown after the transition; swapped at the midpoint of the playback. */
  children: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Total length in milliseconds; defaults to the preset of the transition. */
  duration?: number;
  /** Called once the transition has finished and the new content is in place. */
  onRest?: () => void;
  /** When this value changes, the transition plays and `children` replaces the old content. */
  transitionKey: string | number;
  /** Shader preset: fragment source, easing, midpoint and fade-out. */
  spec: TransitionSpec;
  /** Which variant inside the shader (the `uVariant` uniform). */
  variantIndex?: number;
  /** Up to four colors (CSS colors or var(--token)); read when each transition starts. */
  colors?: readonly string[];
};
type ShaderRevealVariant = 'noise' | 'zoom' | 'circle' | 'wipe' | 'luma' | 'planetary' | 'stripes' | 'push';
type ShaderRevealProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & {
  /** Which shader effect plays between the two contents. */
  variant?: ShaderRevealVariant;
};
export declare function ShaderReveal({ variant, ...props }: ShaderRevealProps): import("react").JSX.Element;
type SdfBlobVariant = 'circle' | 'warped' | 'merge' | 'radial' | 'final';
type SdfBlobTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'> & {
  /** Shape of the blobs: one circle, a warped ring, two merging blobs, a radial cluster, or all of them. */
  variant?: SdfBlobVariant;
};
export declare function SdfBlobTransition({ variant, ...props }: SdfBlobTransitionProps): import("react").JSX.Element;
type ApertureBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>;
export declare function ApertureBlurTransition(props: ApertureBlurTransitionProps): import("react").JSX.Element;
type BlinkyEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function BlinkyEffect({ className, style }: BlinkyEffectProps): import("react").JSX.Element;
type GlitchEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function GlitchEffect({ className, style }: GlitchEffectProps): import("react").JSX.Element;
type TrailEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function TrailEffect({ className, style }: TrailEffectProps): import("react").JSX.Element;
type StrokeNFillEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function StrokeNFillEffect({ className, style }: StrokeNFillEffectProps): import("react").JSX.Element;
type ShuffleEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function ShuffleEffect({ className, style }: ShuffleEffectProps): import("react").JSX.Element;
type CrashNBlinkEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function CrashNBlinkEffect({ className, style }: CrashNBlinkEffectProps): import("react").JSX.Element;
type SlideNBlinkEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function SlideNBlinkEffect({ className, style }: SlideNBlinkEffectProps): import("react").JSX.Element;
type ColorFlashEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function ColorFlashEffect({ className, style }: ColorFlashEffectProps): import("react").JSX.Element;
type BuildOnEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function BuildOnEffect({ className, style }: BuildOnEffectProps): import("react").JSX.Element;
type ScaleNBlinkEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function ScaleNBlinkEffect({ className, style }: ScaleNBlinkEffectProps): import("react").JSX.Element;
type StrokeNFadeEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function StrokeNFadeEffect({ className, style }: StrokeNFadeEffectProps): import("react").JSX.Element;
type ScannerEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function ScannerEffect({ className, style }: ScannerEffectProps): import("react").JSX.Element;
type TotalRecallEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function TotalRecallEffect({ className, style }: TotalRecallEffectProps): import("react").JSX.Element;
type SliceInEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function SliceInEffect({ className, style }: SliceInEffectProps): import("react").JSX.Element;
type VoltronEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function VoltronEffect({ className, style }: VoltronEffectProps): import("react").JSX.Element;
type PortalEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function PortalEffect({ className, style }: PortalEffectProps): import("react").JSX.Element;
type ChromaWipeEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function ChromaWipeEffect({ className, style }: ChromaWipeEffectProps): import("react").JSX.Element;
type BlippityOnEffectProps = {
  className?: string;
  style?: CSSProperties;
};
declare function BlippityOnEffect({ className, style }: BlippityOnEffectProps): import("react").JSX.Element;
declare const signalEffects: {
  blinky: typeof BlinkyEffect;
  glitch: typeof GlitchEffect;
  trail: typeof TrailEffect;
  'stroke-n-fill': typeof StrokeNFillEffect;
  shuffle: typeof ShuffleEffect;
  'crash-n-blink': typeof CrashNBlinkEffect;
  'slide-n-blink': typeof SlideNBlinkEffect;
  'color-flash': typeof ColorFlashEffect;
  'build-on': typeof BuildOnEffect;
  'scale-n-blink': typeof ScaleNBlinkEffect;
  'stroke-n-fade': typeof StrokeNFadeEffect;
  scanner: typeof ScannerEffect;
  'total-recall': typeof TotalRecallEffect;
  'slice-in': typeof SliceInEffect;
  voltron: typeof VoltronEffect;
  portal: typeof PortalEffect;
  'chroma-wipe': typeof ChromaWipeEffect;
  'blippity-on': typeof BlippityOnEffect;
};
type SignalMotionProps = {
  /** Signal sequence to play once on mount or change. */
  variant?: keyof typeof signalEffects;
  /** Class applied to the outer frame. */
  className?: string;
};
/** Decorative signal that resolves to a solid square. Change the React key to replay. */
export declare function SignalMotion({ variant, className }: SignalMotionProps): import("react").JSX.Element;
type ChromaBlurTransitionProps = Omit<ShaderTransitionStageProps, 'spec' | 'variantIndex'>;
export declare function ChromaBlurTransition(props: ChromaBlurTransitionProps): import("react").JSX.Element;
type SlashDirection = 'right' | 'left';
type SlashPhase = 'in' | 'out';
type SlashWipeProps = {
  /** Content after the transition; swapped when the bands fully cover the box. */
  children: ReactNode;
  /** When this value changes, the wipe plays and children replaces the old content. */
  transitionKey: string | number;
  /** Number of 45° bands, 1–24. */
  bands?: number;
  /** right sweeps from the top-left corner to the bottom-right; left the other way. */
  direction?: SlashDirection;
  /** Band colour: any CSS colour or var(--token). */
  color?: string;
  /** Called once the new content is in place and the bands are gone. */
  onRest?: () => void;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Draw one fixed frame (phase and progress 0–1) instead of playing: for docs and screenshots. */
  still?: {
    phase: SlashPhase;
    progress: number;
  };
};
export declare function SlashWipe({ children, transitionKey, bands, direction, color, onRest, className, still }: SlashWipeProps): import("react").JSX.Element;
type AuroraDirection = 'up' | 'down';
interface AuroraCurtainProps {
  /** Number of aurora ribbons rendered behind the content. Clamped to 1-8. */
  bands?: number;
  /** Softness of every ribbon edge, from 0 (crisp) to 1 (very diffuse). */
  blur?: number;
  /** Foreground content, always painted above the decorative curtain. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper element. */
  className?: string;
  /**
   * Ribbon colours. Accepts any CSS colour, a `var(--token)` expression, or a
   * bare custom property name such as `--accent`.
   */
  colors?: string[];
  /** Direction the light flows towards. */
  direction?: AuroraDirection;
  /** Overall brightness multiplier, from 0 to 1. */
  intensity?: number;
  /**
   * Film-grain strength from `0` (clean) to `1` (heavily filmic). The grain is
   * re-seeded every frame and covers the whole surface, not only the ribbons,
   * so it reads as moving film stock rather than dust on the glass.
   * `true` is accepted as a shorthand for `0.6`, `false` for `0`.
   */
  noise?: number | boolean;
  /** Freezes the animation on the current frame. */
  paused?: boolean;
  /** Drift speed multiplier. 1 is the calibrated default. */
  speed?: number;
}
export declare const AuroraCurtain: ({ bands, blur, children, className, colors, direction, intensity, noise, paused, speed }: AuroraCurtainProps) => import("react").JSX.Element;
interface GravityStarsProps {
  /** Foreground content, always painted above the decorative starfield. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper element. */
  className?: string;
  /**
   * Base star colour. Accepts any CSS colour, a `var(--token)` expression, or a
   * bare custom property name such as `--ink-100`.
   */
  color?: string;
  /** Draws thin, distance-faded links between stars that are close together. */
  connect?: boolean;
  /** Maximum distance in CSS pixels at which two stars are linked. */
  connectDistance?: number;
  /** Number of stars in the pool. Reduced automatically on narrow viewports. */
  count?: number;
  /** Velocity damping per frame, from 0 (frictionless) to 1 (frozen). */
  drag?: number;
  /** Halo radius multiplier for the glow sprite. 1 is a bare dot, 8 is a bloom. */
  glow?: number;
  /** Strength of the pointer gravity well. */
  gravity?: number;
  /** Freezes the animation on the current frame. */
  paused?: boolean;
  /** Ambient drift speed multiplier. 1 is the calibrated default. */
  speed?: number;
  /** Base star radius in CSS pixels, before the depth multiplier. */
  starSize?: number;
  /**
   * How far individual stars are tinted away from `color` towards a cool
   * blue-white and a warm amber, from 0 (one flat colour) to 1 (full spread).
   * A small amount is what makes the field read as a sky rather than grey dots.
   */
  tint?: number;
  /** Brightness oscillation amount, from 0 (steady) to 1 (strong). */
  twinkle?: number;
}
export declare const GravityStars: ({ children, className, color, connect, connectDistance, count, drag, glow, gravity, paused, speed, starSize, tint, twinkle }: GravityStarsProps) => import("react").JSX.Element;
type LiquidMetalVariant = 'chrome' | 'gold' | 'mercury' | 'oil';
interface LiquidMetalProps {
  /** Content rendered above the metal surface, or clipped to it when `maskText` is on. */
  children?: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Strength of the domain warp. `0` is an almost flat sheet, `2` is molten. */
  distortion?: number;
  /** Clip the material to the shape of the text instead of filling the box. */
  maskText?: boolean;
  /** Freeze the surface on its current frame. */
  paused?: boolean;
  /** Let the pointer push the flow field around. */
  pointerInfluence?: boolean;
  /** Time multiplier for the flow. */
  speed?: number;
  /** Material preset: chrome, gold, mercury or oil. */
  variant?: LiquidMetalVariant;
}
export declare const LiquidMetal: ({ children, className, distortion, maskText, paused, pointerInfluence, speed, variant }: LiquidMetalProps) => import("react").JSX.Element;
/**
 * A configurable WebGL2 orb: a lit sphere with colour marbling inside it.
 *
 * Two ideas carry the whole thing.
 *
 * The loop is seamless by construction, not by crossfade. Every point walks a
 * circle in a flow field whose angle advances by exactly one turn per loop, so
 * the displacement returns to where it started. Neighbouring points begin at
 * different angles, and that is what reads as swirling — offset the whole
 * domain by one shared vector instead and you get a pulse.
 *
 * Colour is mixed in OkLab. The midpoint between two stops stays clean instead
 * of going muddy through sRGB, each picked colour reproduces exactly at its own
 * stop, and the hue ripple is a real rotation in the a/b plane.
 *
 * Everything else is lighting on a sphere impostor: the normal is derived per
 * pixel from the distance to the centre, which is what lets a rim, a highlight
 * and a shaded side exist at all. A radial gradient has no surface, and that is
 * the entire difference between this and a coloured circle.
 *
 * Contains two public-domain pieces of prior art, marked at their definitions:
 * the MurmurHash3 finalizer (Austin Appleby) and the OkLab transform matrices
 * (Björn Ottosson).
 */
interface OrbProps {
  /**
   * Rim dispersion. Splits the palette lookup per channel toward the edge, the
   * way a lens fringes.
   */
  aberration?: number;
  /** Which colour dominates. `0.5` is even; below favours the first stop. */
  balance?: number;
  /** Interior cell size. Small is busy, large is one slow swell. */
  blobScale?: number;
  /** Hue ripple through the palette. */
  chroma?: number;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Two to four stops. Two read as a material, four as iridescent. */
  colors?: string[];
  /** Lightness contrast around the midpoint. */
  contrast?: number;
  /** Seconds for one full, seamless loop. */
  duration?: number;
  /** How far the flow field carries the field over a loop. */
  flow?: number;
  /** A halo cast outside the silhouette. `0` is none. */
  glow?: number;
  /** Film grain. Also hides the banding large soft gradients show. */
  grain?: number;
  /** Internal scatter, offset away from the highlight. Fake subsurface. */
  inner?: number;
  /** Fresnel-driven hue rotation — thin-film sheen. */
  iridescence?: number;
  /** Light direction, x. */
  lightX?: number;
  /** Light direction, y. */
  lightY?: number;
  /** Freeze on the current frame. */
  paused?: boolean;
  /** Bends the noise lookup by the surface normal. */
  refraction?: number;
  /** Fresnel edge brightness. This is what reads as glass. */
  rim?: number;
  /** Blends the palette toward plain diffuse shading. */
  shading?: number;
  /** Rotates the palette. */
  shift?: number;
  /** Rendered size. Numbers are pixels. */
  size?: number | string;
  /** Edge feather. `0` still resolves to about 1.5 device pixels. */
  softness?: number;
  /** Specular highlight strength. */
  specular?: number;
  /** Strength of the second, nested warp — marbling rather than blobs. */
  turbulence?: number;
  /** Silhouette deformation, so the orb is a drop rather than a ball. */
  wobble?: number;
}
export declare function Orb({ className, size, ...rest }: OrbProps): import("react").JSX.Element;
type PixelFlowFieldShape = 'square' | 'circle' | 'cross';
interface PixelFlowFieldProps {
  /** Cell size in CSS pixels. Smaller cells read the source more sharply. */
  cellSize?: number;
  /** Foreground content, always painted above the decorative field. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper element. */
  className?: string;
  /**
   * Three ramp stops, dim to bright: `[field, accent, ink]`. Cells the source
   * does not cover sit on the first stop; fully covered cells sit on the last.
   * Accepts any CSS colour, a `var(--token)` expression, or a bare custom
   * property name such as `--accent`.
   */
  colors?: string[];
  /** Gap between cells in CSS pixels. */
  gap?: number;
  /** Freezes the field on its current frame. */
  paused?: boolean;
  /** Radius in CSS pixels within which the pointer disturbs cells. */
  pointerRadius?: number;
  /** How hard the pointer shoves cells, from 0 to 1. */
  pointerStrength?: number;
  /**
   * Increment this to blow the field apart and let it re-form. Any change to
   * the number re-scatters with a fresh deterministic seed; the value itself
   * carries no meaning.
   */
  scatter?: number;
  /** Shape drawn for every cell. */
  shape?: PixelFlowFieldShape;
  /** Flow speed multiplier. 1 is the calibrated default. */
  speed?: number;
  /**
   * Image URL sampled instead of `text`. Needs to be CORS-readable; if the
   * pixels cannot be read the component falls back to `text`.
   */
  src?: string;
  /** Word sampled into the grid (required; also repeat it in real text, the canvas is decorative). Short words read best. */
  text: string;
  /** Font weight used when rasterising `text`. Heavy weights survive better. */
  weight?: number;
}
export declare const PixelFlowField: ({ cellSize, children, className, colors, gap, paused, pointerRadius, pointerStrength, scatter, shape, speed, src, text, weight }: PixelFlowFieldProps) => import("react").JSX.Element;
interface ContourFieldProps {
  /** Index of the one level drawn in the accent colour (0 = lowest); leave out for none. */
  accentLevel?: number;
  /** Foreground content, painted above the field. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper. */
  className?: string;
  /** Draw the thin square grid above the lines (pitch 0.29 of the short side). */
  grid?: boolean;
  /** Number of contour levels across the field's range, 2–60. */
  levels?: number;
  /** Freezes the drift on the current frame. */
  paused?: boolean;
  /** Feature size as a share of the short side, 0.1–2; smaller is busier. */
  scale?: number;
  /** Terrain seed: the same seed always draws the same land. */
  seed?: number;
  /** Drift speed multiplier; 1 moves the levels by one level spacing every 40 seconds. */
  speed?: number;
}
export declare const ContourField: ({ accentLevel, children, className, grid, levels, paused, scale, seed, speed }: ContourFieldProps) => import("react").JSX.Element;
interface ChartGroundProps {
  /** Foreground content, painted above the ground. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper. */
  className?: string;
  /** Lens angle over the short side in degrees, 0–110; 0 is an orthographic view. */
  fov?: number;
  /** Freezes the drift on the current frame. */
  paused?: boolean;
  /** Major grid pitch as a share of the short side, 0.08–1. */
  pitch?: number;
  /** Drift speed multiplier; 1 moves the ground one major pitch every 20 seconds. */
  speed?: number;
  /** Minor cells per major cell, 1–10. */
  subdivisions?: number;
  /** How far the ground leans back in degrees, 0–80; 0 looks straight down. */
  tilt?: number;
}
export declare const ChartGround: ({ children, className, fov, paused, pitch, speed, subdivisions, tilt }: ChartGroundProps) => import("react").JSX.Element;
type Vec = readonly [number, number];
interface Vortex {
  /** 中心。 */
  center: Vec;
  /** 环量符号与大小：正为屏幕上顺时针（y 向下），负为逆时针。 */
  circulation: number;
  /** 核半径：核内速度随半径线性增长，中心为 0。 */
  core: number;
  /** 下洗外流强度：核边缘处的径向速度。 */
  outflow: number;
}
interface Flight {
  /** 地面上的投影点（旋翼对中点）。 */
  mid: Vec;
  /** 航向单位向量。 */
  heading: Vec;
  /** 0 在地面，1 在巡航高度。 */
  altitude: number;
  /** 旋翼转速 0..1。 */
  strength: number;
  /** 发动机舱前倾 0（悬停）..1（巡航）。 */
  tilt: number;
  /** 拆层 0..1。 */
  explode: number;
}
interface WindFrame {
  time: number;
  width: number;
  height: number;
  flight: Flight;
  /** Distance between the two rotor hubs, px. */
  rotorSpan: number;
  vortices: readonly Vortex[];
}
interface WindFieldProps {
  /** Foreground content, painted above the field. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper. */
  className?: string;
  /**
   * Colours as CSS colours or custom property names: strand root, strand tip, water.
   * Defaults to the chart grid line colour, the tertiary foreground and the sunken surface.
   * An optional fourth colour paints the flower heads (see `flowers`).
   */
  colors?: readonly [string, string, string] | readonly [string, string, string, string];
  /**
   * The scene: `density` strands per 100 px² (total capped at 100,000), `length` strand length in px before the
   * depth taper, `seed` layout seed (same seed and size plant the same strands), `speed` time multiplier
   * (1 runs one full loop every 16 seconds), `wind` ambient wind speed in px/s blowing left to right with
   * travelling gusts.
   */
  scene?: {
    density?: number;
    length?: number;
    seed?: number;
    speed?: number;
    wind?: number;
  };
  /**
   * What's drawn over the strands: `flowers` share of strands (0–1) that carry a flower head in the fourth
   * colour, `rotors` the counter-rotating rotor pair sweeping a figure eight, `stream` a winding stream cut
   * through the field (the rotors raise ripples on it).
   */
  features?: {
    flowers?: number;
    rotors?: boolean;
    stream?: boolean;
  };
  /** Called after every drawn frame with the flight and rotor state, to sync an overlay such as the aircraft. */
  onFrame?: (frame: WindFrame) => void;
  /** Freezes the wind on the current frame. */
  paused?: boolean;
  /** Draw the frame at this time (seconds) instead of running: for docs and screenshots. */
  still?: {
    time: number;
  };
}
export declare const WindField: ({ children, className, colors, features, onFrame, paused, scene, still }: WindFieldProps) => import("react").JSX.Element;
/** 一层：字符行，`.` 和空格透明，其余字符是调色板的键。 */
type SliceLayer = readonly string[];
interface SlicePose {
  /** 朝向（弧度，0 朝右）。 */
  angle: number;
  /** 每个像素多少 CSS px。 */
  scale: number;
  /** 合拢时相邻两层在屏幕上的间距（px）。默认等于 scale。 */
  spacing?: number;
  /** 拆层 0..1。 */
  explode?: number;
  /** 拆满时每层额外拉开的距离（px）。默认 4 × scale。 */
  explodeGap?: number;
  /** 整体抬高（px），影子不跟着抬。 */
  lift?: number;
  /** 拆层时不动的那一层（其余层以它为中心上下拉开）。默认 0：只往上拉。 */
  explodePivot?: number;
}
/** 第 i 层（0 在最下）相对落点的屏幕位移（只在 y 上，向上为负）。 */
export declare function sliceLayerOffset(i: number, pose: SlicePose): number;
/** 局部像素格坐标（以外接框中心为原点）在落点 at 处、按姿态转到屏幕上第 i 层的位置。 */
export declare function sliceToScreen(local: readonly [number, number], i: number, pose: SlicePose, at: readonly [number, number]): readonly [number, number];
interface PreparedSlices {
  layers: HTMLCanvasElement[];
  /** 每层的轮廓（外缘一圈像素），拆层时叠上去，让每一片看得出是一片。 */
  outlines: HTMLCanvasElement[];
  /** 所有层叠在一起的剪影（黑），画影子用。 */
  silhouette: HTMLCanvasElement;
  width: number;
  height: number;
}
/** 按调色板（CSS 颜色或自定义属性名）把切片画成离屏画布；颜色从 host 上解析。 */
export declare function prepareSlices(layers: readonly SliceLayer[], palette: Readonly<Record<string, string>>, host?: HTMLElement, outline?: string): PreparedSlices;
/** 在 at（落点，CSS px）画整叠：从下往上，每层画 fillCopies 份填缝。 */
export declare function drawSliceStack(ctx: CanvasRenderingContext2D, prepared: PreparedSlices, pose: SlicePose, at: readonly [number, number]): void;
/** 在落点画剪影影子（不随 lift 抬高），透明度 alpha。 */
export declare function drawSliceShadow(ctx: CanvasRenderingContext2D, prepared: PreparedSlices, pose: SlicePose, at: readonly [number, number], alpha: number): void;
interface SliceStackProps {
  /** Slices from bottom to top; each is rows of characters, `.` or space is empty. */
  layers: readonly SliceLayer[];
  /** Character → CSS colour or custom property name. */
  palette: Readonly<Record<string, string>>;
  /** The pose: `angle` facing in radians (0 points right), `scale` CSS px per pixel, `explode` 0 stacked to 1 fully pulled apart, `explodeGap` extra px between layers when fully exploded (defaults to 4 × scale). */
  pose?: {
    angle?: number;
    scale?: number;
    explode?: number;
    explodeGap?: number;
  };
  /** `shadow` (default) draws a soft silhouette shadow under the stack; `flat` does not. */
  variant?: 'shadow' | 'flat';
  /** Extra classes for the canvas. */
  className?: string;
  /** Inline styles merged over the computed canvas size. */
  style?: CSSProperties;
  /** Accessible name; without it the drawing is decorative. */
  label?: string;
}
export declare const SliceStack: ({ className, label, layers, palette, pose, variant, style }: SliceStackProps) => import("react").JSX.Element;
type FluidToken = `--${string}`;
/** 调色预设：只用表面色和一个强调色；涨跌、告警这些状态色有含义，不拿来当装饰。 */
export declare const FLUID_PRESETS: {
  readonly graphite: readonly ["--k-surface-sunken-background", "--k-surface-raised-background", "--k-content-tertiary-foreground"];
  readonly ember: readonly ["--k-surface-sunken-background", "--k-surface-raised-background", "--accent"];
};
type FluidPreset = keyof typeof FLUID_PRESETS;
type FluidGradientProps = {
  /** A preset name, or 2–4 semantic colour tokens (custom property names) from low to high. */
  palette?: FluidPreset | readonly FluidToken[];
  /** Field seed: the same seed and time always draw the same frame. */
  seed?: number;
  /** Warp strength, 0–4; 0 is plain noise, higher curls more. */
  warp?: number;
  /** Noise periods across the short side, 0.3–4; higher is busier. */
  scale?: number;
  /** Flow speed multiplier. */
  speed?: number;
  /** Freezes the flow on the current frame. */
  paused?: boolean;
  /** Foreground content, painted above the field. */
  children?: ReactNode;
  /** Extra classes for the positioned wrapper. */
  className?: string;
  /** Draw the frame at this field time instead of flowing: for docs and screenshots. */
  still?: {
    time: number;
  };
};
export declare function FluidGradient({ palette, seed, warp, scale, speed, paused, children, className, still }: FluidGradientProps): import("react").JSX.Element;
type ShockwaveRingProps = {
  /** Content the waves play over. */
  children?: ReactNode;
  /** Rings per wave, 1–4; later rings start later and carry less energy. */
  rings?: number;
  /** Starting thickness in px (the ring is born as a dot of this radius). */
  thickness?: number;
  /** Final radius in px; defaults to the distance from the origin to the farthest corner. */
  maxRadius?: number;
  /** Ring colour: any CSS colour or var(--token). */
  color?: string;
  /** Distort the content under the wave (SVG displacement map). */
  refract?: boolean;
  /** Fire a wave from a pointer press on the area. */
  clickable?: boolean;
  /** When this value changes, a wave fires from origin. */
  trigger?: string | number;
  /** Where trigger waves start, as fractions of the box (0–1). */
  origin?: [number, number];
  /** Called when a wave starts. */
  onWave?: () => void;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Draw one fixed frame (overall progress 0–1) instead of playing: for docs and screenshots. */
  still?: {
    progress: number;
    origin?: [number, number];
  };
};
export declare function ShockwaveRing({ children, rings, thickness, maxRadius, color, refract, clickable, trigger, origin, onWave, className, still }: ShockwaveRingProps): import("react").JSX.Element;
type TargetLockProps = {
  /** The element to lock on. */
  children: ReactNode;
  /** Controlled: lock while true. Leave out to lock on hover and keyboard focus inside. */
  active?: boolean;
  /** Changing this replays the lock while active. */
  replayKey?: string | number;
  /** Frames the brackets take to close in. */
  bracketSteps?: number;
  /** Frames the scan beam takes to rise. */
  beamSteps?: number;
  /** Bracket distance from the box at frame 0, px. */
  startGap?: number;
  /** Pixel grid, px: bracket positions, beam rows and glitch blocks snap to it. */
  pixel?: number;
  /** Occasional pixel blocks and hairlines once locked. */
  glitch?: boolean;
  /** Seed for the beam edge and the glitches. */
  seed?: number;
  /** Bracket and beam colour: any CSS colour or var(--token). */
  color?: string;
  /** Small tag shown above the top-left bracket once locked. */
  tag?: ReactNode;
  /** Called once the lock completes. */
  onLock?: () => void;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Draw this frame instead of playing: for docs and screenshots. */
  still?: {
    frame: number;
  };
};
export declare function TargetLock({ children, active, replayKey, bracketSteps, beamSteps, startGap, pixel, glitch, seed, color, tag, onLock, className, still }: TargetLockProps): import("react").JSX.Element;
type ScrollCardsMode = 'stack' | 'fan' | 'depth' | 'carousel' | 'parallax';
type ScrollCardsProps = {
  /** The cards, in order. */
  children: ReactNode;
  /** How scroll progress maps to the cards: stack, fan, depth, carousel or parallax. */
  mode?: ScrollCardsMode;
  /** Height of the scrolling box (px). */
  height?: number;
  /** Card width (px). */
  cardWidth?: number;
  /** Accessible name of the scroll region (it is focusable so arrow keys scroll it). */
  label: string;
  /** Pin the scroll progress (0–1) instead of following the scroll: for docs and screenshots. */
  still?: number;
  /** Extra class on the scroll container. */
  className?: string;
};
export declare function ScrollCards({ children, mode, height, cardWidth, label, still, className }: ScrollCardsProps): import("react").JSX.Element;
type RevealOrder = 'dark-first' | 'bright-first';
type DotRevealStill = {
  phase: 'wait';
  time: number;
} | {
  phase: 'reveal';
  progress: number;
};
type DotRevealProps = {
  /** The finished picture (same-origin or data: URL, so its pixels can be read). */
  src: string;
  /** Accessible description of the picture. */
  alt: string;
  /** waiting: the dot field breathes; done: develop the picture dot by dot. */
  status: 'waiting' | 'done';
  /** dark-first (default): shadows develop first and highlights last; bright-first: the other way. */
  order?: RevealOrder;
  /** Dot pitch in CSS px (default 8). */
  pitch?: number;
  /** Called once the picture is fully developed. */
  onRevealed?: () => void;
  /** Draw one fixed frame instead of playing: for docs and screenshots. */
  still?: DotRevealStill;
  /** Extra class on the frame. */
  className?: string;
};
export declare function DotReveal({ src, alt, status, order, pitch, onRevealed, still, className }: DotRevealProps): import("react").JSX.Element;
type GrowFrom = 'bottom' | 'top' | 'left' | 'right' | 'center';
type PixelGrowProps = {
  /** The picture as rows of characters; '.' and space are empty, every other character is a colour key. */
  art: readonly string[];
  /** Colour for each character: any CSS colour, preferably a token such as var(--accent). */
  palette: Readonly<Record<string, string>>;
  /** Accessible description of the picture. */
  label: string;
  /** Where growth starts: the cell nearest that edge, or the centre (default bottom). */
  from?: GrowFrom;
  /** Cell size in CSS px (default 12). */
  cell?: number;
  /** Multiplier on the --stagger token between two cells (default 1). */
  pace?: number;
  /** Print each cell's place in the order on it, blueprint style. */
  showOrder?: boolean;
  /** Draw the background grid. */
  grid?: boolean;
  /** Play a short note per cell, pitch rising with the step (default off). */
  sound?: boolean;
  /** Show the first fraction (0–1) of cells, fixed: for docs and screenshots. */
  still?: number;
  /** Called once the last cell has appeared. */
  onGrown?: () => void;
  /** Extra class on the frame. */
  className?: string;
};
export declare function PixelGrow({ art, palette, label, from, cell, pace, showOrder, grid, sound, still, onGrown, className }: PixelGrowProps): import("react").JSX.Element;
type ContinuousCornersRender = 'auto' | 'path';
type ContinuousCornersProps = HTMLAttributes<HTMLDivElement> & {
  /** Corner radius in px; inside another ContinuousCorners it defaults to the parent's radius minus its padding (default 16 at top level). */
  radius?: number;
  /** Superellipse exponent n in |x|^n + |y|^n = 1: 2 is a plain rounded rectangle, 4 a squircle (default 2^1.25, close to iOS). */
  n?: number;
  /** Inner padding in px; nested ContinuousCorners use it to work out their own radius. */
  padding?: number;
  /** Border width in px, drawn as a stroke along the same curve (default 0, no border). */
  stroke?: number;
  /** 'auto' uses native corner-shape where supported; 'path' always clips with a measured clip-path. */
  render?: ContinuousCornersRender;
};
export declare function ContinuousCorners({ radius, n, padding, stroke, render, className, style, children, ...rest }: ContinuousCornersProps): import("react").JSX.Element;
type LiquidGlassLens = 'auto' | 'off';
type LiquidGlassProps = HTMLAttributes<HTMLDivElement> & {
  /** Corner radius in px (default 24). */
  radius?: number;
  /** Superellipse exponent of the corners, shared by the CSS corner and the refraction map (default 2^1.25). */
  n?: number;
  /** Inner padding in px (default 16). */
  padding?: number;
  /** Width of the refracting rim in px (default min(44, short side / 3.5), at least 4). */
  bezel?: number;
  /** Largest refraction shift in px, reached at the outer edge (default 0.75 × bezel). */
  refraction?: number;
  /** Index of refraction of the glass (default 1.5). */
  ior?: number;
  /** Backdrop blur in px under the lens (default 2; the plain-glass fallback adds 12). */
  blur?: number;
  /** Minimum text contrast the tint layer guarantees on any backdrop (default 4.5; 0 turns the tint off). */
  legibility?: number;
  /** 'auto' refracts where the browser can; 'off' always draws plain frosted glass. */
  lens?: LiquidGlassLens;
};
export declare function LiquidGlass({ radius, n, padding, bezel, refraction, ior, blur, legibility, lens, className, style, children, ...rest }: LiquidGlassProps): import("react").JSX.Element;
type DepthRingFacing = 'ring' | 'camera';
type DepthRingProps = {
  /** One child per card. */
  children: ReactNode;
  /** Accessible name of the carousel. */
  'aria-label': string;
  /** Card width in px; the ring radius follows from it. */
  cardWidth?: number;
  /** Card height in px. */
  cardHeight?: number;
  /** Gap between neighbouring card centres beyond one card width, px. */
  gap?: number;
  /** ring: cards turn with the ring; camera: cards always face the viewer. */
  facing?: DepthRingFacing;
  /** Blur of the card straight behind, px; scales linearly with depth. */
  maxBlur?: number;
  /** Darkening of the card straight behind, 0–1; scales linearly with depth. */
  maxDim?: number;
  /** Tilt the ring towards the viewer, degrees. */
  tilt?: number;
  /** CSS perspective, px. */
  perspective?: number;
  /** Controlled front card. */
  index?: number;
  /** Front card on first render. */
  defaultIndex?: number;
  /** Called after the ring snaps to a new front card. */
  onIndexChange?: (index: number) => void;
  /** Extra classes for the root. */
  className?: string;
  /** Freeze the ring at a fractional position (in cards): for docs and screenshots. */
  still?: {
    position: number;
  };
};
export declare function DepthRing({ children, 'aria-label': ariaLabel, cardWidth, cardHeight, gap, facing, maxBlur, maxDim, tilt, perspective, index, defaultIndex, onIndexChange, className, still }: DepthRingProps): import("react").JSX.Element;
type BookCardHinge = 'left' | 'right' | 'top';
type BookCardProps = {
  /** Front of the cover. */
  cover: ReactNode;
  /** Inside page: shown when the cover opens. */
  children: ReactNode;
  /** Inside of the cover, seen once it turns past 90°. */
  back?: ReactNode;
  /** Accessible name of the cover button. */
  label: string;
  /** Which edge the spine is on. */
  hinge?: BookCardHinge;
  /** How far the cover opens, degrees (0–180). */
  openAngle?: number;
  /** hover opens on pointer hover (fine pointers only) as well as on press; press opens on press only. */
  trigger?: 'hover' | 'press';
  /** Controlled open state. */
  open?: boolean;
  /** Open state on first render. */
  defaultOpen?: boolean;
  /** Called when a press or hover asks to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Shift the whole card while it opens so the spread book stays centred on its original box. */
  center?: boolean;
  /** CSS perspective, px. */
  perspective?: number;
  /** Extra classes for the root (set the size here). */
  className?: string;
  /** Freeze the cover at this angle, degrees: for docs and screenshots. */
  still?: {
    angle: number;
  };
};
export declare function BookCard({ cover, children, back, label, hinge, openAngle, trigger, open, defaultOpen, onOpenChange, center, perspective, className, still }: BookCardProps): import("react").JSX.Element;
type BubbleSide = 'start' | 'end';
type BubblePosition = 'single' | 'first' | 'middle' | 'last';
type MessageBubbleMaterial = 'solid' | 'glass' | 'outline';
type MessageBubbleProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The message content: text, links, emoji or any inline node. */
  children: ReactNode;
  /** start: the other party (tail bottom-left); end: you (tail bottom-right). */
  side?: BubbleSide;
  /** solid fill, frosted glass, or a hairline outline. */
  material?: MessageBubbleMaterial;
  /** Place inside a run of consecutive messages; joined corners shrink and only the last one has a tail. */
  position?: BubblePosition;
  /** Draw the tail on single / last bubbles (default true). */
  tail?: boolean;
  /** Pop in from the tail tip on mount (default true). Remount (change key) to replay. */
  appear?: boolean;
  /** Stagger step inside a group: the pop starts index × --stagger later. */
  index?: number;
  /** Draw one fixed frame of the pop (0–1) instead of playing: for docs and screenshots. */
  still?: number;
};
export declare function MessageBubble({ children, side, material, position, tail, appear, index, still, className, style, ...rest }: MessageBubbleProps): import("react").JSX.Element;
type TactileVariant = 'raised' | 'keycap' | 'soft';
type TactilePressProps = {
  /** The clickable element(s) inside, e.g. a Button. */
  children: ReactNode;
  /** raised: soft drop shadow; keycap: a hard extruded side; soft: neumorphic, pressing turns it into an inset. */
  variant?: TactileVariant;
  /** Where the light comes from, degrees clockwise from straight up (default 330, top-left). */
  light?: number;
  /** Show the pressed state without pressing: for docs and screenshots. */
  pressed?: boolean;
  /** Corner radius of the shell; defaults to the control radius. */
  radius?: string;
  /** Extra class on the outer wrapper. */
  className?: string;
};
export declare function TactilePress({ children, variant, light, pressed, radius, className }: TactilePressProps): import("react").JSX.Element;
type IconMotionCardVariant = 'outline' | 'solid' | 'ghost';
type IconMotionCardDraw = 'mount' | 'hover' | 'both' | 'none';
type IconMotionCardProps = {
  /** A stroked SVG icon (e.g. a lucide icon). Its paths, lines, circles… are drawn in. */
  icon: ReactNode;
  /** Card title. */
  label: ReactNode;
  /** One line under the title. */
  description?: ReactNode;
  /** Card surface: outline, solid or ghost. */
  variant?: IconMotionCardVariant;
  /** When to draw the icon in. */
  draw?: IconMotionCardDraw;
  /** Controlled selected state. */
  selected?: boolean;
  /** Initial selection when uncontrolled. */
  defaultSelected?: boolean;
  /** Called with the new selection when the card is clicked. */
  onSelectedChange?: (selected: boolean) => void;
  /** Hold the draw-in at a fixed progress (0–1): for docs and screenshots. */
  still?: number;
  /** Extra class on the card. */
  className?: string;
};
export declare function IconMotionCard({ icon, label, description, variant, draw, selected, defaultSelected, onSelectedChange, still, className }: IconMotionCardProps): import("react").JSX.Element;
type CardExitVariant = 'shrink' | 'slide' | 'collapse' | 'shatter';
type CardExitProps = {
  /** Keyed cards; remove one from the array to play its exit. */
  children: ReactNode;
  /** How a removed card leaves: shrink, slide, collapse or shatter into dots. */
  variant?: CardExitVariant;
  /** Vertical gap between cards (px). */
  gap?: number;
  /** Called after a removed card has left and its neighbours closed the gap. */
  onExited?: (key: string) => void;
  /** Hold one card at a fixed exit progress (0–1) instead of playing: for docs and screenshots. */
  still?: {
    itemKey: string;
    progress: number;
  };
  /** Extra class on the list. */
  className?: string;
};
export declare function CardExit({ children, variant, gap, onExited, still, className }: CardExitProps): import("react").JSX.Element;
/** Corner geometry: a pixel radius, or an Apple-style continuous squircle. */
type BorderBeamRadius = number | 'squircle';
interface BorderBeamProps {
  /** Keep the beams travelling. Set to `false` to freeze and hide them. */
  active?: boolean;
  /** How many beams ride the border, evenly phase-offset around the loop. */
  beams?: number;
  /** Thickness of the border ring in pixels. */
  borderWidth?: number;
  /** Content wrapped by the beam border. */
  children?: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Trailing colour of the beam gradient. Use a light, saturated colour. */
  colorFrom?: string;
  /** Leading colour of the beam gradient. Use a light, saturated colour. */
  colorTo?: string;
  /** Seconds to wait before the first lap. */
  delay?: number;
  /** Seconds for one full lap of the border. */
  duration?: number;
  /** Pause the beams while a fine pointer hovers the element. */
  pauseOnHover?: boolean;
  /** Corner geometry of both the ring and the travel path. */
  radius?: BorderBeamRadius;
  /** Travel counter-clockwise. */
  reverse?: boolean;
  /** Arc length of each beam, in pixels measured along the border. */
  size?: number;
}
export declare const BorderBeam: ({ active, beams, borderWidth, children, className, colorFrom, colorTo, delay, duration, pauseOnHover, radius, reverse, size }: BorderBeamProps) => import("react").JSX.Element;
interface CursorTrailImage {
  /** Alt text of the image (the trail itself is decorative and hidden from readers). */
  alt: string;
  src: string;
}
interface CursorImageTrailProps {
  /** Content the trail is laid over; it receives the pointer. */
  children: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Pointer travel in pixels between two spawned images. */
  distance?: number;
  /** Side of each square image in pixels. */
  imageSize?: number;
  /** Images cycled through in order; every image needs its own `alt`. */
  images: CursorTrailImage[];
  /** How long one image lives in milliseconds; fast strokes live longer. */
  lifetime?: number;
  /** Maximum images alive at once. */
  poolSize?: number;
  /** Maximum random tilt in degrees, either direction. */
  rotate?: number;
  /** How strongly pointer speed enlarges and prolongs an image. */
  velocityScale?: number;
}
export declare const CursorImageTrail: ({ children, className, distance, imageSize, images, lifetime, poolSize, rotate, velocityScale }: CursorImageTrailProps) => import("react").JSX.Element;
type DrawingCursorHandle = {
  /** Erase every stroke at once. */
  clear: () => void;
  /** Export the current canvas as a data URL. */
  toDataURL: (type?: string, quality?: number) => string;
};
type DrawingCursorProps = {
  /** Canvas composite operation used for the strokes. */
  blend?: GlobalCompositeOperation;
  /** Content drawn over; the canvas sits above it and never blocks the pointer. */
  children?: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Erase all strokes when the pointer leaves the area. */
  clearOnLeave?: boolean;
  /** Stroke color: any CSS color or a var(--token). */
  color?: string;
  /** Milliseconds for a stroke to fade out; 0 keeps strokes forever. */
  decay?: number;
  /** Stroke width in pixels at rest. */
  lineWidth?: number;
  /** Stop drawing and fading; existing strokes freeze. */
  paused?: boolean;
  /** Imperative handle with `clear` and `toDataURL`. */
  ref?: Ref<DrawingCursorHandle>;
  /** Curve smoothing, 0 (polyline) to 1 (round). */
  smoothing?: number;
  /** Thin the stroke as the pointer speeds up. */
  taper?: boolean;
};
export declare const DrawingCursor: ({ blend, children, className, clearOnLeave, color, decay, lineWidth, paused, ref, smoothing, taper }: DrawingCursorProps) => import("react").JSX.Element;
type EmbossSurfaceVariant = 'emboss' | 'deboss' | 'plaster' | 'metal-stamp';
interface EmbossSurfaceProps {
  /** Element or component rendered as the material surface. Defaults to `div`. */
  as?: ElementType;
  /** Content that receives the relief. */
  children: ReactNode;
  /** Extra classes for the surface. */
  className?: string;
  /** Base material colour. Any CSS colour; defaults to `var(--bg-200)`. */
  color?: string;
  /** Relief depth in pixels. */
  depth?: number;
  /** Let the light angle follow the pointer on hover-capable devices. */
  interactive?: boolean;
  /** Direction the light comes from, in degrees. `0` is right, `90` is up. */
  lightAngle?: number;
  /** Shadow diffusion, `0` (hard) to `1` (soft). */
  softness?: number;
  /** Material recipe used to build the relief. */
  variant?: EmbossSurfaceVariant;
}
export declare const EmbossSurface: ({ as, children, className, color, depth, interactive, lightAngle, softness, variant }: EmbossSurfaceProps) => import("react").JSX.Element;
type HolographicFoilPattern = 'aurora' | 'gold' | 'oil' | 'prism';
interface HolographicFoilProps {
  /** Card content. It renders above the foil, so give text a solid backing. */
  children: ReactNode;
  /** Extra classes for the card surface. */
  className?: string;
  /**
   * Lay the foil over the content instead of printing it underneath.
   *
   * The default suits a card you assemble here — bare stock and translucent
   * artwork let the print show through from below. Turn this on when the child
   * is one opaque image of a finished card face, which would otherwise hide the
   * foil completely.
   */
  foilOver?: boolean;
  /** Strength of the highlight that passes over the content, `0` to `1`. */
  glare?: number;
  /** Foil strength, `0` (barely there) to `1` (full holo). */
  intensity?: number;
  /** Which foil material the card is printed with. */
  pattern?: HolographicFoilPattern;
  /** Speed multiplier for the idle sheen sweep. `1` is the default cadence. */
  sheenSpeed?: number;
  /** Couple the foil to a subtle 3D card tilt. */
  tilt?: boolean;
  /** Opt into device tilt on touch devices. Permission is requested on demand. */
  useDeviceOrientation?: boolean;
  /** Label of the button that asks for device-tilt permission (iOS); without it no button is shown. */
  orientationLabel?: string;
}
export declare const HolographicFoil: ({ children, className, foilOver, glare, intensity, pattern, sheenSpeed, tilt, useDeviceOrientation, orientationLabel }: HolographicFoilProps) => import("react").JSX.Element;
type MagneticFieldMode = 'attract' | 'repel' | 'orbit';
type MagneticFieldItem = {
  element: ReactElement;
  id: string;
};
type MagneticFieldProps = {
  /** Extra content rendered inside the field. */
  children?: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Spring damping of the followers; higher settles faster. */
  damping?: number;
  /** Elements pulled by the pointer, each with an id and content. */
  items?: MagneticFieldItem[];
  /** How elements react to the pointer: attract, repel or orbit. */
  mode?: MagneticFieldMode;
  /** Freezes the field in place while true. */
  paused?: boolean;
  /** Pointer influence radius in pixels. */
  radius?: number;
  /** Whether elements also rotate toward the pointer. */
  rotate?: boolean;
  /** Spring stiffness of the followers; higher snaps faster. */
  stiffness?: number;
  /** How strongly the pointer pulls or pushes, from 0 to 1. */
  strength?: number;
};
export declare const MagneticField: ({ children, className, damping, items, mode, paused, radius, rotate, stiffness, strength }: MagneticFieldProps) => import("react").JSX.Element;
type ParallaxDirection = 'vertical' | 'horizontal' | 'both';
interface ParallaxLayer {
  /** Optional blur, in pixels, applied to this layer for extra depth. */
  blur?: number;
  content: ReactNode;
  /** 0 (no movement) to 1 (maximum movement). */
  depth: number;
  id: string;
  opacity?: number;
}
interface ParallaxLayersProps {
  /** Extra classes for the wrapper. */
  className?: string;
  /** Ref to a scrollable ancestor that drives progress instead of the window. */
  container?: RefObject<HTMLElement | null>;
  /** Axis the layers shift along while scrolling. */
  direction?: ParallaxDirection;
  /** Layers from back to front, each with its own depth speed and content. */
  layers: ParallaxLayer[];
  /** Also react to pointer position on hover-capable devices. */
  pointerParallax?: boolean;
  /** Maximum travel, in pixels, at depth 1. */
  range?: number;
}
export declare function ParallaxLayers({ layers, direction, range, pointerParallax, container, className }: ParallaxLayersProps): import("react").JSX.Element;
/** Where the blur ramps *towards*. `radial` ramps outward from the centre. */
type ProgressiveBlurDirection = 'top' | 'bottom' | 'left' | 'right' | 'radial';
interface ProgressiveBlurProps {
  /** Peak blur radius in pixels, reached by the last layer. */
  blur?: number;
  /**
   * Optional content rendered above the blur stack. Unlike the stack itself it
   * stays interactive and visible to assistive technologies.
   */
  children?: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Edge the blur grows from. */
  direction?: ProgressiveBlurDirection;
  /** Fade the stack in on mount. */
  fadeIn?: boolean;
  /** Opacity applied to every layer, `0` to `1`. Lower means a softer veil. */
  intensity?: number;
  /** Number of stacked layers. More layers means a smoother ramp. */
  layers?: number;
}
export declare const ProgressiveBlur: ({ blur, children, className, direction, fadeIn, intensity, layers }: ProgressiveBlurProps) => import("react").JSX.Element;
type ScrollImageRevealMask = 'wipe' | 'curtain' | 'circle' | 'blinds' | 'scale';
type ScrollImageRevealDirection = 'left' | 'right' | 'up' | 'down';
interface ScrollImageRevealProps {
  /** Accessible description of the image. Required. */
  alt: string;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Ref to a scrollable ancestor that drives progress instead of the window. */
  container?: RefObject<HTMLElement | null>;
  /** Reveal direction. Only left/right apply to "wipe" and "blinds"; only up/down apply to "curtain". */
  direction?: ScrollImageRevealDirection;
  /** How the image is uncovered while scrolling. */
  mask?: ScrollImageRevealMask;
  /** Motion `useScroll` offset tuple, e.g. ["start end", "end start"]. */
  offset?: ScrollOffset;
  /** Freeze the reveal once fully open instead of re-hiding on scroll-up. */
  once?: boolean;
  /** Counter-parallax travel of the image, in pixels. */
  parallax?: number;
  /** Tailwind rounded-* class applied to the frame; defaults to the token radius. */
  rounded?: string;
  /** Image URL. */
  src: string;
}
export declare function ScrollImageReveal({ src, alt, mask, direction, parallax, offset, container, once, rounded, className }: ScrollImageRevealProps): import("react").JSX.Element;
type SvgClipMaskShape = 'blob' | 'arch' | 'diamond' | 'wave' | 'custom';
type SvgClipMaskAnimate = 'none' | 'morph' | 'scroll' | 'hover';
interface SvgClipMaskProps {
  /**
   * "morph" cycles through morphPaths forever, "scroll" steps through them as
   * the container scrolls, "hover" swaps to morphPaths[0] on hover.
   */
  animate?: SvgClipMaskAnimate;
  /** Content clipped by the shape. */
  children: ReactNode;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Ref to a scrollable ancestor that drives "scroll" mode instead of the window. */
  container?: RefObject<HTMLElement | null>;
  /** Seconds for one full "morph" loop. */
  duration?: number;
  /**
   * Paths to cycle between for "morph"/"scroll"/"hover". They must all share
   * the same command structure (same sequence of M/L/C/Z and point counts) —
   * browsers interpolate matching parameters positionally, so mismatched
   * structures snap instead of morphing smoothly.
   */
  morphPaths?: string[];
  /** Custom path data, in objectBoundingBox (0..1) coordinates. Required when shape is "custom". */
  path?: string;
  /** Named shape or a custom path in 0 to 1 coordinates. */
  shape?: SvgClipMaskShape;
}
export declare function SvgClipMask({ children, shape, path, animate, morphPaths, duration, container, className }: SvgClipMaskProps): import("react").JSX.Element;
interface SvgDrawOnScrollProps {
  /** Extra classes for the wrapper. */
  className?: string;
  /** Ref to a scrollable ancestor that drives progress instead of the window. */
  container?: RefObject<HTMLElement | null>;
  /** Rides the tip of the drawn stroke, positioned from the path's own geometry. */
  marker?: ReactNode;
  /** Motion `useScroll` offset tuple, e.g. ["start 0.9", "end 0.3"]. */
  offset?: ScrollOffset;
  /** Freeze fully drawn once complete instead of undrawing on scroll-up. */
  once?: boolean;
  /** Single path's `d`. Ignored if `paths` is also provided. */
  path?: string;
  /** Multiple paths, drawn one after another across the scroll range. */
  paths?: string[];
  /** Stroke color; CSS color or var(--token). */
  stroke?: string;
  /** Stroke width in viewBox units. */
  strokeWidth?: number;
  /** SVG viewBox of the path data. */
  viewBox?: string;
}
export declare function SvgDrawOnScroll({ path, paths, viewBox, strokeWidth, stroke, marker, offset, container, once, className }: SvgDrawOnScrollProps): import("react").JSX.Element;
type AsciiColorMode = 'mono' | 'source';
interface AsciiRenderSource {
  /** URL of the image or video to sample. Must allow cross-origin reads. */
  src: string;
  /** Kind of media behind `src`. */
  type: 'image' | 'video';
}
interface AsciiRenderProps {
  /** Description of the media. Exposed to assistive technology. */
  alt: string;
  /** Character ramp ordered dense to sparse. */
  charset?: string;
  /** Extra classes for the wrapper. */
  className?: string;
  /** `mono` paints one theme colour, `source` tints the glyphs with the frame. */
  color?: AsciiColorMode;
  /** Number of character columns sampled across the frame. */
  columns?: number;
  /** Glyph size in pixels. */
  fontSize?: number;
  /** Frames per second for video sources. */
  fps?: number;
  /** Flip the luminance-to-character mapping. */
  invert?: boolean;
  /** Hold the current frame without tearing down the renderer. */
  paused?: boolean;
  /** Media descriptor. */
  source: AsciiRenderSource;
}
export declare const AsciiRender: ({ alt, charset, className, color, columns, fontSize, fps, invert, paused, source }: AsciiRenderProps) => import("react").JSX.Element;
type DitherAlgorithm = 'bayer' | 'atkinson' | 'floyd-steinberg' | 'threshold';
interface DitherImageProps {
  /** Dithering kernel used to quantise the image. */
  algorithm?: DitherAlgorithm;
  /** Alternative text. Always required — it is the accessible name of the result. */
  alt: string;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Rendered height in CSS pixels. */
  height?: number;
  /** Number of tones in the ramp, clamped to `2`–`8`. */
  levels?: number;
  /** Colour ramp, dark to light. Defaults to a monochrome ramp from --ink-100 and --bg-000. */
  palette?: string[];
  /** Size of one dithered block in CSS pixels. */
  pixelSize?: number;
  /** Wipe the dithered pass in when the image scrolls into view. */
  progressive?: boolean;
  /** Image URL. Must allow cross-origin reads to be dithered. */
  src: string;
  /** Rendered width in CSS pixels. */
  width?: number;
}
export declare const DitherImage: ({ algorithm, alt, className, height, levels, palette, pixelSize, progressive, src, width }: DitherImageProps) => import("react").JSX.Element;
type PixelBrushCanvasBrush = 'pencil' | 'eraser' | 'fill' | 'line' | 'rect';
interface PixelBrushCanvasHandle {
  /** Erases every pixel back to the empty state. */
  clear: () => void;
  /** Returns a copy of the raw pixel buffer (palette indices, 0 = empty). */
  getPixels: () => Uint8Array;
  /** Exports the current drawing as a PNG data URL. */
  toDataURL: () => string;
  /** Reverts the last committed stroke, fill, line, rect or clear. */
  undo: () => void;
}
/** All text the component shows or announces; the caller supplies it so the component carries no language of its own. */
interface PixelBrushCanvasLabels {
  /** Announcement when a line or rectangle anchor is set (columns and rows start at 1). */
  anchor: (column: number, row: number) => string;
  /** Visible name of each brush tool. */
  brushes: Record<PixelBrushCanvasBrush, string>;
  /** Accessible name of the drawing grid. */
  canvas: string;
  /** Announcement when the cursor lands on a cell; `colorIndex` is null for an empty cell. */
  cell: (column: number, row: number, colorIndex: number | null) => string;
  /** Accessible name of one color swatch (index starts at 0). */
  color: (index: number) => string;
  /** Accessible name of the color palette group. */
  palette: string;
  /** Accessible name of the brush tool group. */
  tools: string;
}
interface PixelBrushCanvasProps {
  /** Currently active brush tool. Uncontrolled if omitted. */
  brush?: PixelBrushCanvasBrush;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Index into `palette` for the active paint color. Uncontrolled if omitted. */
  color?: number;
  /** Show gridlines between pixel cells. */
  grid?: boolean;
  /** Height of the art grid, in pixel cells (not CSS px). */
  height?: number;
  /** Optional initial artwork as a 2D array (rows of `height`, cols of `width`) of palette indices. Negative values mean empty. */
  initial?: number[][];
  /** All visible and announced text (required). */
  labels: PixelBrushCanvasLabels;
  /** Called when the active brush changes. */
  onBrushChange?: (brush: PixelBrushCanvasBrush) => void;
  /** Fires with a snapshot of the pixel buffer on every mutation. */
  onChange?: (pixels: Uint8Array) => void;
  /** Called when the active color changes. */
  onColorChange?: (color: number) => void;
  /** Available paint colors, as CSS color strings. */
  palette?: string[];
  /** Size of a single pixel cell, in CSS px. */
  pixelSize?: number;
  /** Imperative handle: clear, undo and export the canvas. */
  ref?: Ref<PixelBrushCanvasHandle>;
  /** Render the built-in color/brush palette below the canvas. */
  showTools?: boolean;
  /** Width of the art grid, in pixel cells (not CSS px). */
  width?: number;
}
export declare const PixelBrushCanvas: ({ brush, className, color, grid, height, initial, labels, onBrushChange, onChange, onColorChange, palette, pixelSize, ref, showTools, width }: PixelBrushCanvasProps) => import("react").JSX.Element;
type DragRippleOrientation = 'vertical' | 'horizontal';
type DragRippleLabels = {
  /** How to reorder with the keyboard, read when an item gets focus. */
  instructions: string;
  /** Announced when an item is picked up. */
  lifted: (item: string, position: number, total: number) => string;
  /** Announced while a picked-up item moves. */
  moved: (item: string, position: number, total: number) => string;
  /** Announced when an item is dropped. */
  dropped: (item: string, position: number, total: number) => string;
  /** Announced when a move is cancelled. */
  cancelled: (item: string, position: number, total: number) => string;
  /**
   * Accessible name of an item's drag handle. When given, every item gets a handle: only it starts a drag (touch too),
   * and on it the arrow keys move the item one place at once, Home and End to either end.
   */
  handle?: (item: string, position: number, total: number) => string;
};
type DragRippleProps<T> = {
  /** The items in order (controlled). */
  value?: readonly T[];
  /** Initial items when uncontrolled. */
  defaultValue?: readonly T[];
  /** Called with the new order after a drop. */
  onValueChange?: (next: T[]) => void;
  /** Stable key of an item. */
  getKey: (item: T) => string;
  /** Draws one item. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Name of an item read in announcements (default its key). */
  getLabel?: (item: T) => string;
  /** Accessible name of the list. */
  label: string;
  /** Lay items out in a column (default) or a row. */
  orientation?: DragRippleOrientation;
  /** Gap between items in px (default 8). */
  gap?: number;
  /** How far the item next to the drop line leans away, in px (default 8; about 10 suits icons). */
  amplitude?: number;
  /** Hold a picked-up frame (item from, drop slot to) instead of waiting for input: for docs and screenshots. */
  still?: {
    from: number;
    to: number;
  };
  /** Announcement and instruction texts. */
  labels?: Partial<DragRippleLabels>;
  /** Extra class on the list. */
  className?: string;
};
export declare function DragRipple<T>({ value, defaultValue, onValueChange, getKey, renderItem, getLabel, label, orientation, gap, amplitude, still, labels, className }: DragRippleProps<T>): import("react").JSX.Element;
export declare const LOADING_PATTERNS: readonly ['ripple', 'fbm', 'helix', 'grain', 'spiral', 'warp', 'plasma', 'band', 'snow'];
type LoadingPattern = (typeof LOADING_PATTERNS)[number];
/** 一种图案的可调数（024 第 9 节的默认值加各图案的覆盖）。 */
type PatternSettings = {
  /** 呼吸速度倍数（1 = 100%）。 */
  breathing: number;
  /** 显影时长（ms），组件按 --dur-enter 折算。 */
  revealMs: number;
  /** 点距 px。 */
  pitch: number;
  /** 点最大半径占点距的比例。 */
  dotSize: number;
  /** 噪声尺度 px。 */
  scale: number;
  /** 出图时放大多少（0.1 = 10%）。 */
  zoom: number;
};
export declare const PATTERN_SETTINGS: Readonly<Record<LoadingPattern, PatternSettings>>;
type ImageLoadingStill = {
  phase: 'wait';
  time: number;
} | {
  phase: 'reveal';
  progress: number;
};
type ImageLoadingProps = {
  /** The generated picture (same-origin or data: URL, so its pixels can be read). */
  src: string;
  /** Accessible description of the picture. */
  alt: string;
  /** waiting: the dots breathe; done: develop the picture once decoded; error: stop the dots where they are. */
  status: 'waiting' | 'done' | 'error';
  /** Which of the nine breathing patterns the dots follow (default fbm). */
  pattern?: LoadingPattern;
  /** Overrides on the pattern's own defaults (pitch, dot size, noise scale, breathing, reveal time, zoom). */
  settings?: Partial<PatternSettings>;
  /** Seconds after which the pattern repeats exactly, at 100% breathing (default 20). */
  period?: number;
  /** Which dots swell first in the halftone: dark-first (default) or bright-first. */
  order?: RevealOrder;
  /** Called once the picture is fully in. */
  onRevealed?: () => void;
  /** Draw one fixed frame instead of playing: for docs and screenshots. */
  still?: ImageLoadingStill;
  /** Extra class on the frame. */
  className?: string;
};
export declare function ImageLoading({ src, alt, status, pattern, settings, period, order, onRevealed, still, className }: ImageLoadingProps): import("react").JSX.Element;
/** 行的种类：决定回车做什么。object 回车变成输入框里的作用域标签，command 直接运行，page 直接打开。 */
type OmniboxKind = 'object' | 'command' | 'page';
type OmniboxItem = {
  /** Stable id (recent list and highlight key on it). */
  id: string;
  /** Category id (a tab); items of scope actions need none. */
  category?: string;
  /** Main text of the row. */
  label: string;
  /** Second, quieter text on the same row (exchange, path, type). */
  description?: string;
  /** What Enter does: `object` becomes a scope tag, `command` runs, `page` opens. Defaults to `command`. */
  kind?: OmniboxKind;
  /** Leading icon or mark. */
  icon?: ReactNode;
  /** Quiet text at the end of the row; replaced by the Enter hint while the row is highlighted. */
  meta?: ReactNode;
  /** Preview card shown beside the panel while the row is highlighted (render the node yourself; screen readers do not read it). */
  preview?: ReactNode;
  /** Overrides the Enter hint text of the row. */
  hint?: string;
  /** For `object` rows: set to false to act directly instead of becoming a scope tag. */
  scope?: boolean;
  /** Caller's own type tag (`symbol`, `strategy`) for choosing which actions a scope offers. */
  type?: string;
  disabled?: boolean;
};
type OmniboxCategory = {
  id: string;
  label: string;
};
type IntentOptions = {
  /** Text at least this long (characters) reads as a question. Defaults to 24. */
  minLength?: number;
  /** Text with at least this many space-separated words reads as a question. Defaults to 6. */
  minWords?: number;
};
/** 像问句吗（强弱都算）。纯函数。 */
export declare const detectIntent: (text: string, options?: IntentOptions) => boolean;
/** 做一个带阈值的判定函数，返回 true（强）、'weak'（弱，搜索没有结果才算问句）或 false。传给组件的 detectIntent 属性。 */
export declare const createIntentDetector: (options?: IntentOptions) => (text: string) => boolean | 'weak';
/** Text shown by the omnibox; the package ships no language. Optional ones are simply not drawn when missing. */
type OmniboxLabels = {
  /** Accessible name of the omnibox (and the dialog title, read by screen readers only). */
  title: string;
  /** Input placeholder; also what shows after the example carousel has run. */
  placeholder?: string;
  /** Input placeholder while a scope tag is set. */
  scopedPlaceholder?: string;
  /** Accessible name of the category tabs. */
  categories?: string;
  /** Heading of the recent group. */
  recent?: string;
  /** Button at the end of the recent heading that clears the list; drawn only when this is given. */
  clearRecent?: string;
  /** Shown when nothing matches. */
  empty?: string;
  /** Shown while onQuery is pending and no older rows can stay. */
  loading?: string;
  /** Shown when onQuery threw or rejected. */
  error?: string;
  /** Text of the "show all" row at the end of a category in the all tab. */
  showAll?: (count: number, categoryLabel: string) => string;
  /** Heading above the scope's actions (for example `name => \`${name}: actions\``). */
  scopeHeading?: (scopeLabel: string) => string;
  /** Accessible name of the button that removes the scope tag. */
  removeScope?: (scopeLabel: string) => string;
  /** Enter hint at the end of the highlighted command row. */
  hintRun?: string;
  /** Enter hint at the end of the highlighted page row. */
  hintOpen?: string;
  /** Enter hint at the end of the highlighted object row (Enter makes it a scope tag). */
  hintViewOptions?: string;
  /** Enter hint while Ctrl or Command is held (the row opens in a new tab). */
  hintNewTab?: string;
  /** Text next to the Enter key on the right of the input when the text reads as a question. Without it questions are not detected. */
  ask?: string;
  /** Footer key hints; the footer is drawn only when this is given. */
  footer?: {
    navigate: string;
    select: string;
    newTab: string;
    close: string;
  };
  /** Text of the button (next to the "ask" hint) that turns a question back into a search when it also found results; ↓ does the same. Drawn only when given. */
  searchInstead?: string;
  /** Line under the empty text that says Enter will ask the typed text (when `onAsk` is given and nothing matched). */
  askInstead?: (text: string) => string;
  /** Announcement when the category changes (tabs are switched with the keyboard from the input, so the focus never moves). */
  categorySet?: (categoryLabel: string, count: number) => string;
  /** Announcement for screen readers after results settle (the count is the rows drawn). */
  resultCount?: (count: number) => string;
  /** Announcement when a scope tag is set. */
  scopeSet?: (scopeLabel: string) => string;
  /** Announcement when the scope tag is removed. */
  scopeCleared?: string;
};
type OmniboxQuery = (query: string, scope: OmniboxItem | null, signal: AbortSignal) => readonly OmniboxItem[] | Promise<readonly OmniboxItem[]>;
type OmniboxSelectInfo = {
  /** True when chosen with Ctrl or Command held (open in a new tab; the caller does it). */
  newTab: boolean;
  /** The scope tag that was set when the row was chosen (an action of that object), or null. */
  scope: OmniboxItem | null;
};
type OmniboxProps = {
  /** Search: return the matching items of every category (or, with a scope, that object's actions); may be async. The previous call's signal aborts when the query changes. */
  onQuery: OmniboxQuery;
  /** Called when a command or page is chosen (Enter or click), or any row with Ctrl or Command held. */
  onSelect: (item: OmniboxItem, info: OmniboxSelectInfo) => void;
  /** Called with the text and the scope when the text reads as a question and Enter is pressed. Without it questions are not detected. */
  onAsk?: (text: string, scope: OmniboxItem | null) => void;
  /** Categories in order; the first is the "all" tab. Items match them by `category`. */
  categories: readonly OmniboxCategory[];
  /** Controlled category id. */
  category?: string;
  /** Initial category id when uncontrolled. Defaults to the first one. */
  defaultCategory?: string;
  /** Called when the category changes. */
  onCategoryChange?: (category: string) => void;
  /** Controlled scope (the object turned into a tag), or null for none. */
  scope?: OmniboxItem | null;
  /** Initial scope when uncontrolled. */
  defaultScope?: OmniboxItem | null;
  /** Called when a scope tag is set or removed. */
  onScopeChange?: (scope: OmniboxItem | null) => void;
  /** Controlled recent items, newest first. */
  recent?: readonly OmniboxItem[];
  /** Called with the new recent list after a choice or after clearing. Uncontrolled keeps them in memory only. */
  onRecentChange?: (recent: OmniboxItem[]) => void;
  /** Most recent items kept. Defaults to 5. */
  recentLimit?: number;
  /** Rows per category in the all tab before the "show all" row. Defaults to 4. */
  perCategory?: number;
  /** Example queries that rotate as the placeholder while the box is empty. They stop on hover and after `placeholderCycles` rounds. */
  placeholders?: readonly string[];
  /** Milliseconds each example stays. Defaults to 2800. */
  placeholderInterval?: number;
  /** How many rounds through the examples before it settles on `labels.placeholder`. Defaults to 1. */
  placeholderCycles?: number;
  /** Decides whether the text reads as a question: true always asks, `'weak'` asks only when the search found nothing (long product names reach the length threshold), false never. Defaults to a function built on `intentStrength` (question mark, question word, long text). */
  detectIntent?: (text: string) => boolean | 'weak';
  /** Initial text in the input. */
  defaultQuery?: string;
  /** Delay before onQuery runs after typing, in ms. Defaults to 80. */
  debounceMs?: number;
  /** Text. */
  labels: OmniboxLabels;
  /** Extra class name on the root. */
  className?: string;
};
/** 万能框面板：可以直接摆进页里，也可以经 OmniboxDialog 弹出。 */
export declare function Omnibox({ onQuery, onSelect, onAsk, categories, category: categoryProp, defaultCategory, onCategoryChange, scope: scopeProp, defaultScope, onScopeChange, recent: recentProp, onRecentChange, recentLimit, perCategory, placeholders, placeholderInterval, placeholderCycles, detectIntent, defaultQuery, debounceMs, labels, className }: OmniboxProps): import("react").JSX.Element;
type OmniboxDialogProps = OmniboxProps & {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called to open or close (Esc, click outside, after a choice or a question). */
  onOpenChange: (open: boolean) => void;
  /** Keep the dialog open after a choice. Defaults to false. */
  keepOpen?: boolean;
};
/**
 * 弹出的万能框：Dialog 的 bare 皮，顶部 12dvh、宽 min(640px, 100vw−24px)。选中命令、页面与提问后默认关上（keepOpen 留着）；对象变成标签时不关。
 * 每次打开重新挂载面板（作用域、查询、页签都从头来）。组字中按 Esc 不关（那是输入法在取消组字）。
 */
export declare function OmniboxDialog({ open, onOpenChange, keepOpen, onSelect, onAsk, ...props }: OmniboxDialogProps): import("react").JSX.Element;
type ProximityRect = {
  top: number;
  bottom: number;
};
type NearestRowOptions = {
  /** Index of the row picked last time; kept while the pointer stays within `hysteresis` of its edges. */
  current?: number | null;
  /** Pixels past the current row's edges in which it is kept. Defaults to 2. */
  hysteresis?: number;
  /** Farthest distance in pixels from a row at which it is still picked. Defaults to 12. */
  reach?: number;
};
/**
 * 指针 y 落在哪一行（纯函数，单测用）：y 在行里就是它；在行间缝里或容器内边里取最近的一行，离得超过 reach 算没有。
 * current 是上一次选中的行：y 离它的上下沿不超过 hysteresis 时继续选它，在相邻两行的交界处来回抖动时不换。
 */
export declare function nearestRow(rects: readonly ProximityRect[], y: number, { current, hysteresis, reach }?: NearestRowOptions): number | null;
type ProximityHighlightOptions = {
  /** CSS selector of the rows inside the container (for example `[cmdk-item]`). */
  itemSelector: string;
  /** CSS selector of the current row when the pointer is away (keyboard highlight), for example `[cmdk-item][aria-selected="true"]`. */
  activeSelector?: string;
  /** Turn the highlight off (rows keep their own background). Defaults to true. */
  enabled?: boolean;
  /** Pixels past a row's edge in which the pointer still counts as on it, so the highlight does not flip back and forth at the seam. Defaults to 2. */
  hysteresis?: number;
  /** Farthest distance in pixels from a row at which the pointer still picks it (the gap and padding around rows). Defaults to 12; ignored (0) when `activeSelector` is set, so the pointer row is always the row under the pointer. */
  reach?: number;
};
/**
 * Slides one highlight element between rows following the pointer (nearest row, with hysteresis) or the active row.
 * Put the element returned as `highlightRef` inside the container (first child, `aria-hidden`), and make the container `position: relative`.
 * It writes `translate` and `height` straight to the element, and `data-visible` / `data-instant` for the stylesheet.
 */
export declare function useProximityHighlight<C extends HTMLElement = HTMLElement>(containerRef: RefObject<C | null>, { itemSelector, activeSelector, enabled, hysteresis, reach }: ProximityHighlightOptions): {
  highlightRef: RefObject<HTMLDivElement | null>;
};
/** 一个文件在导入里的状态：排队、上传中、完成、失败。 */
type ImportStatus = 'queued' | 'uploading' | 'done' | 'failed';
/** 导入清单里的一行。 */
type ImportItem = {
  /** 稳定的键，回调（重试、移除）带它回来。 */
  id: string;
  /** 显示的名字，粘贴的文字或链接也给个名字。 */
  name: string;
  /** 字节数；不知道（链接、粘贴）就不给。 */
  size?: number;
  status: ImportStatus;
  /** 上传进度 0–100，只在 uploading 时看；不给是「不知道多少」，进度条走不确定态。 */
  progress?: number;
  /** 失败的原因（一句话），写在名字下面。 */
  error?: string;
};
/** The three ways to bring material in. */
type ImportSource = 'upload' | 'paste' | 'link';
/** Texts of FileImport (the package ships no text). */
type FileImportLabels = {
  /** Accessible name of the source tabs. */
  sources: string;
  /** Tab text of each source. */
  source: Readonly<Record<ImportSource, string>>;
  /** Drop zone texts (zone, idle, dragging, tooLarge). */
  upload: Pick<FileUploadLabels, 'zone' | 'idle' | 'dragging' | 'tooLarge'>;
  /** Name of the list of material. */
  list: string;
  /** Heading over the list, for example "3 documents added" (put the plural rule in the function). */
  count: (total: number) => string;
  /** Status text of a row; uploading gets the percent, or null while the caller does not know it. */
  status: {
    queued: string;
    uploading: (percent: number | null) => string;
    done: string;
    failed: string;
  };
  /** Accessible name of a row's retry button. */
  retry: (name: string) => string;
  /** Accessible name of a row's remove button. */
  remove: (name: string) => string;
  /** The paste tab. */
  paste: {
    label: string;
    placeholder: string;
    submit: string;
  };
  /** The link tab; invalid is the message under the field for a text that is not an http(s) link. */
  link: {
    label: string;
    placeholder: string;
    submit: string;
    invalid: string;
  };
};
type FileImportProps = {
  /** The list as the caller tracks it: one row per file, link or pasted text. */
  items: readonly ImportItem[];
  /** Called with the files just picked or dropped (after the size check); the caller starts the uploads and adds the rows. */
  onFiles: (files: File[]) => void;
  /** Called with the row id when the retry button of a failed row is pressed. */
  onRetry: (id: string) => void;
  /** Called with the row id when its remove button is pressed (it also cancels an upload in progress). */
  onRemove: (id: string) => void;
  /** Called with the pasted text (trimmed); give it to show the paste tab. */
  onPaste?: (text: string) => void;
  /** Called with a valid http(s) link; give it to show the link tab. */
  onLink?: (url: string) => void;
  /** Texts. */
  labels: FileImportLabels;
  /** Comma-separated types for the picker, for example ".pdf,.csv,.parquet". */
  accept?: string;
  /** Largest allowed file in bytes. */
  maxSize?: number;
  /** Ignore all input. */
  disabled?: boolean;
  /** Extra class names on the root. */
  className?: string;
};
/** Source tabs (upload, paste, link) over a list of material with progress, status, retry and remove; see the file comment. */
export declare function FileImport({ items, onFiles, onRetry, onRemove, onPaste, onLink, labels, accept, maxSize, disabled, className }: FileImportProps): import("react").JSX.Element;
/** 一个模板（策略模板、提示词模板、回测配置）；children 是它的变体，一层。 */
type TemplateEntry = {
  /** 全树唯一（分组 id 也算在内）。 */
  id: string;
  title: string;
  /** 正文，纯文本，多行。 */
  body: string;
  /** 详情里的元信息，一行一项，例如 { label: '创建人', value: 'Wang · 2026-10-09 06:05' }；文字与时间格式由调用方给。 */
  meta?: readonly {
    label: string;
    value: string;
  }[];
  /** 行尾的小字，例如「使用中」。 */
  badge?: string;
  /** 变体：挂在这个模板下面的几份。 */
  children?: readonly TemplateEntry[];
};
/** 一个分组：「我的」「内置」；readOnly 的分组里模板不能改。 */
type TemplateGroup = {
  id: string;
  title: string;
  templates: readonly TemplateEntry[];
  /** 内置模板这类：标题与正文不能就地改，只能复制或使用。 */
  readOnly?: boolean;
};
/** Texts of TemplateLibrary (the package ships no text). */
type TemplateLibraryLabels = {
  /** Accessible name of the whole library. */
  library: string;
  /** Accessible name and placeholder of the search field. */
  search: string;
  /** Accessible name of the tree. */
  tree: string;
  /** Read out under the search while a query is typed, for example "3 templates match". */
  results: (count: number) => string;
  /** Shown in the tree when the query matches nothing. */
  noMatch: string;
  /** Shown in the detail pane while nothing is selected. */
  empty: string;
  /** Accessible name of the title field (the template's name). */
  titleField: string;
  /** Accessible name of the body field. */
  bodyField: string;
  /** Message under the title field when it is emptied. */
  titleEmpty: string;
  /** Read after the body text, for example "Activate to edit". */
  editHint: string;
  /** Texts for the title's inline editor. */
  title: InlineEditLabels;
  /** Accessible name of the body editor's save and cancel buttons. */
  save: string;
  cancel: string;
  /** Message under the body after a save was rejected; the body is back to the last saved text. */
  bodyFailed: string;
  /** Meta list heading (accessible name of the list of created by, updated at). */
  meta: string;
  /** Copy-text button, and the text it shows for a moment after copying. */
  copy: string;
  copied: string;
  /** The text the copy button shows for a moment when the clipboard refused (permission, insecure page); announced politely. */
  copyFailed: string;
  /** Duplicate button (shown when onDuplicate is given). */
  duplicate: string;
  /** The primary button, "Use template". */
  use: string;
  /** Shown in place of the body when a read-only template has no text. */
  readOnly: string;
};
type TemplateLibraryProps = {
  /** Groups of templates, for example mine and built-in. */
  groups: readonly TemplateGroup[];
  /** The selected template id (controlled); null for none. */
  value?: string | null;
  /** The selected template id at first (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the id of the template that was picked in the tree. */
  onValueChange?: (id: string) => void;
  /** Persist an edit: the field and the new text (title is trimmed). Return a promise to roll back by rejecting it. */
  onSave?: (id: string, patch: {
    title: string;
  } | {
    body: string;
  }) => void | Promise<unknown>;
  /** Called with the id when "Use template" is pressed. */
  onUse: (id: string) => void;
  /** Called with the id after the text was copied to the clipboard. */
  onCopy?: (id: string) => void;
  /** Called with the id and the error when the clipboard refused; the button also says labels.copyFailed. */
  onCopyError?: (id: string, error: unknown) => void;
  /**
   * Called when onSave threw or its promise rejected (the field has already rolled back to the last saved text).
   * Also called when the template was switched away before the save settled, when the field is gone and cannot show anything: tell the user here (toast).
   */
  onSaveError?: (id: string, patch: {
    title: string;
  } | {
    body: string;
  }, error: unknown) => void;
  /** Called with the id to make an editable copy (give it to show the duplicate button). */
  onDuplicate?: (id: string) => void;
  /** Texts. */
  labels: TemplateLibraryLabels;
  /** Extra class names on the root. */
  className?: string;
};
/** Searchable grouped template tree with a detail pane; see the file comment. */
export declare function TemplateLibrary({ groups, value, defaultValue, onValueChange, onSave, onUse, onCopy, onCopyError, onSaveError, onDuplicate, labels, className }: TemplateLibraryProps): import("react").JSX.Element;
declare const frequencies: readonly ['fy', 'q', 'ttm'];
type FiscalFrequency = (typeof frequencies)[number];
type FiscalRange = {
  frequency: FiscalFrequency;
  start: string;
  end: string;
};
type PeriodPickerProps = {
  /** Available reporting periods by frequency, oldest first with unique nonempty IDs. */
  periods: Record<FiscalFrequency, readonly {
    id: string;
    label: string;
  }[]>;
  /** Controlled inclusive range. */
  value: FiscalRange;
  /** Emits both endpoints together. Switching frequency selects its full range. */
  onValueChange: (range: FiscalRange) => void;
  /** Localized frequency names, control labels and empty message. */
  labels: Record<FiscalFrequency | 'frequency' | 'start' | 'end' | 'empty', string>;
};
export declare function PeriodPicker({ periods, value, onValueChange, labels }: PeriodPickerProps): import("react").JSX.Element;
/** Tone of an operation status line: idle, busy (running), ok (done), warn, danger (failed). */
type OpStatusTone = 'idle' | 'busy' | 'ok' | 'warn' | 'danger';
type OpStatusProps = {
  /** Where the operation is: idle, busy, ok, warn or danger. Drives the text color; the words carry the meaning. */
  tone: OpStatusTone;
  /**
   * One sentence: how far it got, the result, or why it failed. May be omitted when idle; the line keeps its height either way.
   * A long sentence is cut with an ellipsis and the full text shows on hover (title) only when it is actually cut.
   */
  text?: string;
  /** Steps done and total. A thin bar is drawn under the text when tone is busy and total is above 0. */
  progress?: {
    done: number;
    total: number;
  };
  /** Accessible name of the progress bar. */
  label: string;
  /** Extra class on the root. */
  className?: string;
};
/**
 * The in-place status line of one operation: a sentence saying how far it got, the result, or why it failed,
 * with a 2px progress bar under it while it runs and the total is known. The line has the same height in every tone,
 * so buttons and content around it never move when a status appears or clears.
 * 操作的就地状态行：一句话写进行到哪、结果或失败原因；进行中且知道总数时下面一条 2px 细进度条。五种语气下高度相同（字一行加进度条一行，进度条不在时也留着），旁边的按钮与下面的内容不跳。
 */
declare function OpStatus({ tone, text, progress, label, className }: OpStatusProps): import("react").JSX.Element;
type InlineConfirmProps = {
  /** What the block says: `title` is one sentence naming what will happen (also the accessible name of the block), `items` what it affects, one per line, `note` a closing sentence, usually whether it can be undone. */
  content: {
    title: ReactNode;
    items: readonly ReactNode[];
    note?: ReactNode;
  };
  /** Text of the two buttons: `confirmLabel` the destructive action, `cancelLabel` the one that takes focus when the block opens. */
  labels: {
    confirmLabel: string;
    cancelLabel: string;
  };
  /** Called when the confirm button is pressed. */
  onConfirm: () => void;
  /** Called when the cancel button is pressed or Escape is pressed inside the block. */
  onCancel: () => void;
  /**
   * Whether the block is shown (default true). Keep the component mounted and toggle this to get the measured
   * height expand and collapse; mounting it already open shows it without animation.
   */
  open?: boolean;
  /**
   * Move focus to Cancel when the block opens, and give it back when it closes (default true).
   * Turn off only for a block shown open without a user action, such as a documentation page.
   */
  focusOnOpen?: boolean;
  /** Extra class on the block. */
  className?: string;
};
/**
 * An in-place second confirmation: instead of a dialog, a block expands under the button with a title,
 * the affected items one per line and a closing note, then Cancel and Confirm. Focus lands on Cancel so a stray
 * Enter does nothing; Escape cancels; when it closes, focus goes back to where it was before it opened.
 * 就地的二次确认：不开对话框，在按钮下面展开一块，标题、逐条影响、末尾一句，最后「取消」「确认」。展开时焦点落在取消上，Esc 等于取消，关上后焦点还回打开前的地方。
 */
declare function InlineConfirm({ content: { title, items, note }, labels: { confirmLabel, cancelLabel }, onConfirm, onCancel, open, focusOnOpen, className }: InlineConfirmProps): import("react").JSX.Element;
type BatchProgressProps = {
  /** What the batch does, one short line. The bar shrinks to its minimum first; only then is the title cut with an ellipsis. */
  title: ReactNode;
  /** Items finished so far. Clamped to 0..total. */
  done: number;
  /** Items in the batch. Negative or not a number counts as 0. */
  total: number;
  /** Fill color of the bar (default neutral). Say good or bad in the summary text too, not only by color. */
  tone?: Severity;
  /** Extra lines in the row: `summary` is one line under the bar (how many succeeded and failed, written by you), `actions` are the buttons at the end of the row (pause, cancel, retry). */
  slots?: {
    summary?: ReactNode;
    actions?: ReactNode;
  };
  /** Accessible name of the group and of the progress bar. */
  progressLabel: string;
  /** Writes a count (done and total), e.g. with a thousands separator. Default is the plain number. */
  formatCount?: (value: number) => string;
  /** Extra class on the root. */
  className?: string;
};
/**
 * A batch operation with progress: title and "done / total" on the left, a thin bar in the middle, buttons on the right,
 * and a summary line under it. The count reserves room for the widest number, so the bar and buttons never move as it counts up.
 * 带进度的批量操作条：左边标题与「第几条 / 共几条」，中间细进度条，右边按钮；下面一行小结。计数按总数的位数占位，数字变宽时后面不挪。
 */
declare function BatchProgress({ title, done, total, tone, slots, progressLabel, formatCount, className }: BatchProgressProps): import("react").JSX.Element;
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AgentAvatarProps, type AgentLanesLabels, type AgentLanesProps, type AgentRecapLabels, type AgentRecapProps, type AiApprovalFact, type AiApprovalOption, type AiApprovalProps, type AiArtifactLabels, type AiArtifactPane, type AiArtifactProps, type AiBranchMessagesProps, type AiBranchPageProps, type AiBranchProps, type AiBranchSelectorProps, type AiContextBreakdownItem, type AiContextMeterProps, type AiConversationProps, type AiDiffLabels, type AiDiffLine, type AiDiffLineKind, type AiDiffProps, AiInsightCard, type AiInsightCardProps, type AiMessageAuthor, type AiMessageLabels, type AiMessageProps, type AiPromptAttachment, type AiPromptInputLabels, type AiPromptInputProps, type AiPromptMentions, type AiReasoningLabels, type AiReasoningProps, type AiResponseCitation, type AiResponseProps, type AiState, type AiStatusProps, type AiStatusState, type AiStatusValue, type AiSuggestion, type AiSuggestionsProps, type AiTask, type AiTaskListProps, type AiTaskStatus, type AiToolCallLabels, type AiToolCallProps, type AiToolCallStatus, Alert, AlertDescription, AlertDialog, AlertDialogAction, AlertDialogBody, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger, AlertTitle, type AnimatedAvatarGroupItem, type AnimatedAvatarGroupProps, type AnimatedFileUploadProps, type AnimatedListItem, type AnimatedListProps, type AnimatedStepperLabels, type AnimatedStepperProps, type AnimatedStepperStep, type AnimatedTagsLabels, type AnimatedTagsProps, type ApertureBlurTransitionProps, type ArcadePixelAnimate, type ArcadePixelProps, type AsciiColorMode, type AsciiRenderProps, type AsciiRenderSource, type AuroraCurtainProps, type AuroraDirection, type AvatarGroupProps, type AvatarProps, type AvatarSize, type AvatarStatusValue, type AwaySummaryLabels, type AwaySummaryProps, type BadgeItem, BatchProgress, type BatchProgressProps, type BookCardHinge, type BookCardProps, type BorderBeamProps, type BorderBeamRadius, type BreadcrumbItem, type BreadcrumbProps, type BubblePosition, type BubbleSide, Button, type ButtonSize, type CalendarDayEvent, type CalendarEventProps, type CalendarEventSource, type CalendarInsight, type CalendarLabels, type CalendarProps, Card, CardAction, CardContent, CardDescription, type CardExitProps, type CardExitVariant, CardFooter, CardHeader, CardTitle, type ChartGroundProps, Checkbox, CheckboxGroup, CheckboxGroupItem, type ChipGroupLabels, type ChipGroupProps, type ChipItem, type ChromaBlurTransitionProps, type ClusterProps, type CodeBlockLabels, type CodeBlockProps, CodeChip, CodeName, type CodeProps, type CodeVariant, Collapsible, CollapsibleContent, CollapsibleTrigger, type ColorPickerLabels, type ColorPickerProps, Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, type CommandPaletteLabels, type CommandPaletteProps, CommandSeparator, CommandShortcut, type CommandStepsLabels, CompactValue, CompareBar, type CompareBarProps, type CompareBarSide, ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel, ContextMenuPortal, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger, type ContinuousCornersProps, type ContinuousCornersRender, type ContourFieldProps, type ContrastGrade, type CopyButtonLabels, type CopyButtonProps, type CopyFailReason, type CopyImageOptions, type CopyResult, type CopyToastItem, type CopyToastLabels, type CopyToastProps, type CountBadgePosition, type CountBadgeProps, type CountBadgeStatus, type CursorImageTrailProps, type CursorTrailImage, DOT_AGENT_STATES, DOT_AGENT_STATUSES, DOT_FIELD_PRESETS, DOT_FIELD_PRESET_NAMES, DOT_LAYOUTS, DOT_LOOKS, DOT_LOOK_NAMES, DOT_MORPHS, DOT_PATTERNS, DOT_PATTERN_NAMES, DOT_SHAPES, DOT_TONE_COLOR, type DataFields, type DataLinkConfig, type DataPoint, type DataSelection, type DateRange, type DateRangeApplyLabels, type DateRangeLabels, type DateRangePickerProps, type DateTimeInputProps, type DateTimeLabels, type Decision, type DecisionChoice, type DecisionEffect, type DecisionOption, type DecisionTreeLabels, type DecisionTreeProps, type DeleteButtonLabels, type DeleteButtonProps, type DepthRingFacing, type DepthRingProps, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, type DimensionProps, type DimensionStop, type DitherAlgorithm, type DitherChartMatrixOrder, type DitherChartPoint, type DitherChartProps, type DitherChartSeries, type DitherChartVariant, type DitherImageProps, type DockItem, type DockProps, type DotAgentProps, type DotAgentSpec, type DotAgentStatus, type DotAgentStep, type DotCell, type DotCountdownProps, type DotFieldConfig, type DotFieldController, type DotFieldOptions, type DotFieldPreset, type DotFieldProps, type DotIdenticonProps, type DotLattice, type DotLayout, type DotLookName, type DotLookSpec, type DotMorph, type DotNumberProps, type DotPattern, type DotPreset, type DotRevealProps, type DotRevealStill, type DotShape, type DotStatus, type DotStatusItem, type DotStep, type DotTone, type DragRippleLabels, type DragRippleOrientation, type DragRippleProps, type DrawingCursorHandle, type DrawingCursorProps, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, type DurationPickerLabels, type DurationPickerProps, type DurationValue, type DynamicIslandProps, type EmbossSurfaceProps, type EmbossSurfaceVariant, type Emphasis, type EmphasisProviderProps, type ExpandableCard, type ExpandableCardsProps, type ExpandableNavbarItem, type ExpandableNavbarProps, type ExposureSliderProps, type FactItem, FactList, type FactListProps, type FanOutGridLabels, type FanOutGridProps, type FanTask, type FanTaskStatus, Field, FieldContent, FieldDescription, FieldError, FieldGroup, type FieldInput, FieldLabel, FieldLegend, FieldSeparator, FieldSet, type FileImportLabels, type FileImportProps, type FileTreeItem, type FileTreeProps, type FileUploadLabels, type FilterBarLabels, type FilterBarProps, type FilterCondition, type FilterField, type FilterOperator, type FilterPreset, type FiscalFrequency, type FiscalRange, type FlagDef, type FlagFilterProps, type FlagGlyphProps, type FlagMap, type FlagMarkProps, type FlagMenuItem, type Flags, type FlashDirection, type Flight, type FloatingNavbarItem, type FloatingNavbarProps, type FluidGradientProps, type FluidPreset, type FolderRevealItem, type FolderRevealProps, type FolderTone, type FontChoice, type FontKind, type FontOption, type FontRole, type FormatPrice, type FreshnessBadgeProps, type FreshnessDetail, type FreshnessState, GaugeBar, type GaugeBarClasses, type GaugeBarProps, type GaugeSegment, type GaugeTone, type GeometricTitleProps, type GeometricTitleReveal, type GlassCardProps, type GlowHoverCardProps, type GooeyPopoverProps, type GravityLettersProps, type GravityLettersTrigger, type GravityStarsProps, type GridLoaderPattern, type GridLoaderProps, type GridMatrix, type GridProps, type GrowFrom, HEAT_LEVELS, type HatchFillProps, HeatStrip, type HeatStripProps, type HoldToConfirmLabels, type HoldToConfirmProps, type HolographicFoilPattern, type HolographicFoilProps, type HotkeyBinding, type HotkeyConflict, type HotkeyEntry, type HotkeyPlatform, type HotkeyRegistry, HoverCard, HoverCardContent, HoverCardTrigger, type HoverExpandItem, type HoverExpandProps, type IconMotionCardDraw, type IconMotionCardProps, type IconMotionCardVariant, type ImageLoadingProps, type ImageLoadingStill, type ImageToGridOptions, type ImportItem, type ImportSource, type ImportStatus, type InfiniteSliderProps, InlineConfirm, type InlineConfirmProps, type InlineEditLabels, type InlineEditProps, Input, InputGroup, InputGroupAddon, InputGroupText, type InputSize, type InsightDriver, type InsightMetric, type IntentOptions, type JsonViewerLabels, type JsonViewerProps, type KineticTypeScrollAlign, type KineticTypeScrollProps, LINK_FIELDS, LINK_GROUPS, Label, type LaneAgent, type LaneTask, type LaneTaskStatus, type LayoutTag, type LcdTone, type LeaderBounds, type LeaderItem, type LeaderPlacement, type LeaderProps, type LeadersItem, type LeadersProps, Led, type LedState, type LegacyQuoteRow, type LinkField, type LinkGroup, type LinkGroupPickerLabels, type LinkGroupPickerProps, LinkGroupProvider, type LinkGroupState, type LinkHub, type LinkProps, type LiquidGlassLens, type LiquidGlassProps, type LiquidMetalProps, type LiquidMetalVariant, type ListBoxGroup, type ListBoxOption, type ListBoxProps, type LoadingLabels, type LoadingPattern, type LoadingPhase, type LoadingProps, type LoadingTexts, type MacTerminalLabels, type MacTerminalProps, type MagneticFieldItem, type MagneticFieldMode, type MagneticFieldProps, type MarginalData, type MarginalPlotLabels, type MarginalPlotProps, type MarginalReduce, type MarginalSize, type MarginalView, type MarkdownAnnotations, type MarkdownHeading, type MarkdownLabels, type MarkdownMark, type MarkdownMarkPiece, type MarkdownProps, type MarkdownSplitPiece, MarketBrowser, type MarketBrowserLabels, type MarketBrowserProps, type MarketCategory, type MarketRow, type MarketSort, type MatrixOrbProps, type MeasuredSkeletonDataProps, type MeasuredSkeletonPlainProps, type MeasuredSkeletonProps, type Mention, type MentionInputLabels, type MentionInputProps, type MentionItem, type MentionSource, type MentionValue, Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger, type MessageBubbleMaterial, type MessageBubbleProps, type MetricInsight, MiniChart, type MiniChartProps, type MorphIconVariant, type MorphSurfaceProps, MorphToggle, type MotionLoaderProps, type MotionLoaderVariant, type MotionPreferenceProps, type MotionPreferenceValue, NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, type NearestRowOptions, type NotificationBellProps, type NumberInputProps, type OmniboxCategory, type OmniboxDialogProps, type OmniboxItem, type OmniboxKind, type OmniboxLabels, type OmniboxProps, type OmniboxQuery, type OmniboxSelectInfo, OpStatus, type OpStatusProps, type OpStatusTone, type OrbProps, type OrbState, OtpField, type OverlayMaterial, type PagePreloaderProps, type PagePreloaderVariant, type PaginationLabels, type PaginationProps, type PaletteChecklistStep, type PaletteCommand, type PaletteCustomStep, type PaletteOption, type PaletteStep, type PanelProps, type ParallaxDirection, type ParallaxLayer, type ParallaxLayersProps, type ParsedSymbolList, type PasswordInputLabels, type PasswordInputProps, type PatternDef, type PatternSettings, type PeriodPickerProps, PeriodStrip, type PeriodStripCell, type PeriodStripProps, type PeriodStripVariant, type PersistedStateOptions, type PerspectiveText3DProps, type PerspectiveTextDriver, type PerspectiveTextSplit, type PillProps, type PillSize, type PinnedListItem, type PinnedListLabels, type PinnedListProps, type PixelBrushCanvasBrush, type PixelBrushCanvasHandle, type PixelBrushCanvasLabels, type PixelBrushCanvasProps, type PixelFlowFieldProps, type PixelFlowFieldShape, type PixelGrowProps, type PlanStep, type PlanVsActualLabels, type PlanVsActualProps, Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger, type PortfolioRunFormat, PortfolioRunGrid, type PortfolioRunGridProps, type PortfolioRunLabels, type PortfolioRunRow, type PortfolioRunSummary, type PowerOffSlideProps, type PreparedSlices, PriceTag, type PriceTagProps, Progress, type ProgressiveBlurDirection, type ProgressiveBlurProps, type ProximityHighlightOptions, type ProximityRect, QuoteCard, type QuoteCardLabels, type QuoteCardProps, type QuoteGroup, type QuoteRow, QuoteStrip, type QuoteStripProps, QuoteTable, type QuoteTableLabels, type QuoteTableProps, type QuoteTableRow, type QuoteTone, RadioGroup, RadioGroupItem, RangeBar, type RangeBarProps, type RangeHistogramSliderLabels, type RangeHistogramSliderProps, type RangePreset, type RansomNoteAnimate, type RansomNoteProps, RatingGauge, type RatingGaugeProps, RatingPanel, type RatingPanelGauge, type RatingPanelLabels, type RatingPanelProps, type RatingPanelTimeframe, type RatingPanelVerdict, type RecapAction, type RecapEvent, type RecapKind, type RecommendationOption, type ReelProps, type RefreshControlLabels, type RefreshControlProps, type RefreshOption, type RenderingSettingsLabels, type RenderingSettingsProps, type RenderingSettingsValue, ReplayTransport, type ReplayTransportLabels, type ReplayTransportProps, type RichPopoverProps, type RowAction, RowActionMenuItems, RowActions, type RowActionsProps, RowContextMenu, type RowContextMenuProps, type RuleTipProps, type RulerSliderProps, type RunMode, RunModeBadge, type RunModeBadgeProps, type RunStatus, type RunningNowLabels, type RunningNowProps, type RunningTask, type RunningTaskState, type SavedView, type ScaleBarProps, type ScrambleSettle, type ScrambleTextProps, type ScrambleTrigger, ScrollArea, ScrollBar, type ScrollCardsMode, type ScrollCardsProps, type ScrollImageRevealDirection, type ScrollImageRevealMask, type ScrollImageRevealProps, type ScrollOffsetTuple, type ScrollProgressProps, type ScrollRevealParagraphProps, type ScrubberProps, type SdfBlobTransitionProps, type SdfBlobVariant, type SearchFieldLabels, type SearchFieldProps, type SearchFieldSize, type SearchFieldVariant, type SegmentCounterProps, type SegmentTransition, Select, SelectArrow, SelectContent, SelectItem, SelectTrigger, SelectValue, Separator, type SequenceNavLabels, type SequenceNavProps, type Severity, type SeverityExt, type ShaderRevealProps, type ShaderRevealVariant, Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, type SheetFrameField, type SheetFrameProps, SheetHeader, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger, type ShineTextProps, type ShockwaveRingProps, type ShortcutRecorderLabels, type ShortcutRecorderProps, type ShortcutSheetLabels, type ShortcutSheetProps, type SideNavGroup, type SideNavItem, type SideNavLabels, type SideNavProps, type SidebarProps, type SignalMotionProps, type SkeletonShape, type SlashWipeProps, type SliceLayer, type SlicePose, type SliceStackProps, Slider, type SmartRecommendationLabels, type SmartRecommendationProps, type SourcedNumberCardProps, type SourcedNumberRow, type SpaceStep, type SparkAxis, Sparkline, type SparklineProps, type SparklineVariant, type SplitButtonAction, type SplitButtonLabels, type SplitButtonProps, type SplitterProps, type SquircleProps, type StackProps, type StatusDotMark, type StatusDotProps, type StatusDotShape, type StatusDotStatus, type StatusIconStatus, type StatusIconTone, type StepPlayerLabels, type StepPlayerProps, type StepPlayerSize, type StepPlayerStep, type StepProjection, type StepSelections, type StepState, type StorageLike, type SvgClipMaskAnimate, type SvgClipMaskProps, type SvgClipMaskShape, type SvgDrawOnScrollProps, Switch, type SwitchboardCardProps, type SwitchboardLight, type SwitcherProps, type SymbolListEntry, SymbolMark, type SymbolMarkProps, type SymbolMenuInput, SymbolNote, type SymbolNoteLabels, type SymbolNoteProps, type SystemStatusProps, type SystemStatusTone, TREEMAP_H, TREEMAP_W, Tabs, TabsContent, TabsList, TabsTrigger, type TactilePressProps, type TactileVariant, type TagComboboxLabels, type TagComboboxOption, type TagComboboxProps, type TagInputLabels, type TagInputProps, type TagProps, type TagSize, type TagTone, type TargetLockProps, type Task, type TaskListLabels, type TaskListProps, type TemplateEntry, type TemplateGroup, type TemplateLibraryLabels, type TemplateLibraryProps, type TerminalLine, type TerminalLineType, type TextMorphAlign, type TextMorphMode, type TextMorphProps, type TextMorphTag, type TextRevealBy, type TextRevealEase, type TextRevealFrom, type TextRevealOrder, type TextRevealPreset, type TextRevealProps, type TextSwapProps, type TextSwapVariant, Textarea, type ThemeOption, type ThemePalette, type ThemeSelectorProps, type TickerItem, TickerTape, type TickerTapeLabels, type TickerTapeProps, type TierMarkProps, type TiltCardProps, type TimeMachineStackItem, type TimeMachineStackProps, type TimePickerLabels, type TimePickerProps, type TimeRange, Toast, ToastAction, ToastClear, ToastClose, ToastContent, ToastCountdown, ToastDescription, ToastIcon, type ToastPhase, type ToastPosition, type ToastStackAction, type ToastStackHandle, type ToastStackItem, type ToastStackLabels, type ToastStackProps, type ToastStackResult, ToastText, ToastTitle, ToastViewport, Toggle, ToggleGroup, ToggleGroupItem, type ToggleGroupSize, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, type TreeNode, type TreeViewProps, Treemap, type TreemapBlock, type TreemapCell, type TreemapClasses, type TreemapItem, type TreemapLayoutOptions, type TreemapProps, type TypeToSearchOptions, type TypewriterTextProps, type UndoEntry, type UndoHotkeysOptions, type UndoPushOptions, type UndoStack, type UndoStackOptions, type UndoState, UnitValue, UptimeBars, type UptimeBarsProps, type UptimeCell, type UptimeStatus, type UseAutoRefreshOptions, type UseFlagsOptions, type UseSavedViewsOptions, type UseScrubberOptions, type UserMenuItem, type UserMenuProps, type UserMenuSignOut, type UserMenuSwitch, type UserMenuUser, type ValueFlash, type ViewOption, ViewSwitcher, type ViewSwitcherLabels, type ViewSwitcherProps, type Vortex, type WaveTextProps, type WebSearchCitationProps, type WebSearchLabels, type WebSearchProps, type WebSearchStatus, type WebSource, type WeekStart, type WindFieldProps, type WindFrame, type WordBuildFrom, type WordBuildProps, alertVariants, bindData, buildLattice, buttonVariants, cardVariants, colorStep, createLinkHub, dataField, dataPoint, definePattern, ditherGrid, filterMarketRows, formatSymbolList, formatTimeLeft, fromPresetJson, heatLevel, heatMax, imageToGrid, inputVariants, layoutTreemap, linkedRows, mentionsFromText, mentionsToText, triggerClass as navigationMenuTriggerClass, nextDataSelection, parseSymbolList, pixelsToGray, plainPrice, quoteTone, rangeShare, ratingAngle, ratingZone, readPersisted, resampleSeries, rowTone, sampleField, selectItemClass, selectTriggerVariants, sheetVariants, sparkPoints, sparkTone, symbolMarkLetters, symbolMenu, tabsListVariants, toPresetJson, toggleGroupVariants, toggleItemVariants, tooltipContentClass, uptimeShare, useDataLink, useDotSequence, useFieldControl, useLinkGroup, useLinkHub, usePersistedState };
