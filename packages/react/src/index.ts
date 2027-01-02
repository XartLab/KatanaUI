// SPDX-License-Identifier: MIT
// @katana-ui/react 的出口：应用只从这里引（dependency-cruiser 的 ui-only-via-entry）。样式走 `@katana-ui/react/tokens.css` 与 `@katana-ui/react/ui.css`，
// 动效参数走 `@katana-ui/react/motion`。

export { cn } from './lib/cn.ts'
export { focusRing, focusRingInset } from './lib/focus.ts'
export { useHoverOpen } from './lib/hover-open.ts'
export { InlineOverlays } from './lib/overlay.tsx'

export { Cluster, type ClusterProps } from './layout/cluster.tsx'
export { EmphasisProvider, useEmphasis, type Emphasis, type EmphasisProviderProps } from './layout/emphasis.tsx'
export { Grid, type GridProps } from './layout/grid.tsx'
export { Reel, type ReelProps } from './layout/reel.tsx'
export { Sidebar, type SidebarProps } from './layout/sidebar.tsx'
export type { LayoutTag, SpaceStep } from './layout/space.ts'
export { Stack, type StackProps } from './layout/stack.tsx'
export { Switcher, type SwitcherProps } from './layout/switcher.tsx'

export { installThemeRestyle, RESTYLE_ATTRIBUTES, RESTYLING } from './lib/theme-restyle.ts'
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './primitives/accordion.tsx'
export { Alert, AlertDescription, AlertTitle, alertVariants } from './primitives/alert.tsx'
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './primitives/alert-dialog.tsx'
export { Button, buttonVariants, type ButtonSize } from './primitives/button.tsx'
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
} from './primitives/card.tsx'
export { Checkbox } from './primitives/checkbox.tsx'
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './primitives/command.tsx'
export { menuContainerClass, menuRowClass, menuSeparatorClass } from './primitives/menu-parts.tsx'
export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './primitives/context-menu.tsx'
export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './primitives/dialog.tsx'
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu.tsx'
export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  useFieldControl,
} from './primitives/field.tsx'
export { HoverCard, HoverCardContent, HoverCardTrigger } from './primitives/hover-card.tsx'
export { Label } from './primitives/label.tsx'
export { useMenuParts } from './primitives/menu-any.tsx'
export { MenuCheckColumn, MenuItemHint, MenuItemIcon, MenuItemLabel } from './primitives/menu-parts.tsx'
export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  type OverlayMaterial,
} from './primitives/popover.tsx'
export { Input, inputVariants, type InputSize } from './primitives/input.tsx'
export { Progress } from './primitives/progress.tsx'
export { ScrollArea, ScrollBar } from './primitives/scroll-area.tsx'
export { Separator } from './primitives/separator.tsx'
export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  sheetVariants,
} from './primitives/sheet.tsx'
export {
  Select,
  SelectArrow,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  selectItemClass,
  selectTriggerVariants,
} from './primitives/select.tsx'
export { Slider } from './primitives/slider.tsx'
export { Switch } from './primitives/switch.tsx'
export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants } from './primitives/tabs.tsx'
export {
  ToggleGroup,
  ToggleGroupItem,
  toggleGroupVariants,
  toggleItemVariants,
  type ToggleGroupSize,
} from './primitives/toggle-group.tsx'
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, tooltipContentClass } from './primitives/tooltip.tsx'
export { MultiSelect } from './patterns/multi-select.tsx'
// 规则提示卡（#537，搬自 KATANAview #2995）：Tooltip 底座上的多行卡。
export { RuleTip, type RuleTipProps } from './patterns/rule-tip.tsx'
export { ChipGroup, type ChipGroupLabels, type ChipGroupProps, type ChipItem } from './patterns/chip-group.tsx'
export { FilterBar, type FilterBarLabels, type FilterBarProps } from './patterns/filter-bar.tsx'
export {
  DEFAULT_RENDERING,
  RENDERING_LABELS_ZH,
  RenderingSettings,
  applyRendering,
  readRendering,
  type RenderingSettingsLabels,
  type RenderingSettingsProps,
  type RenderingSettingsValue,
} from './patterns/rendering-settings.tsx'
export {
  DEFAULT_FONTS,
  FONT_CATALOG,
  fontVariables,
  fontsFor,
  type FontChoice,
  type FontKind,
  type FontOption,
  type FontRole,
} from './patterns/font-catalog.ts'
export {
  SideNav,
  type SideNavGroup,
  type SideNavItem,
  type SideNavLabels,
  type SideNavProps,
} from './patterns/side-nav.tsx'
export {
  fitsWidth,
  fontFor,
  measureText,
  resetTextMeasure,
  textHeight,
  truncateText,
  wrapText,
} from './lib/text-measure.ts'
export { installTruncationTitles } from './lib/truncation-title.ts'
export {
  LIVE_ENTER_MS,
  LIVE_FLASH_GAP_MS,
  LIVE_FLASH_MS,
  LIVE_REORDER_MS,
  useEnterMarks,
  useFlipList,
  useStatusFlash,
  useValueFlash,
  type FlashDirection,
  type ValueFlash,
} from './lib/live.ts'
export {
  MotionPreference,
  isReduced,
  reducedMotionOf,
  useMotionReduced,
  type MotionPreferenceProps,
  type MotionPreferenceValue,
} from './lib/motion-preference.tsx'
export {
  ViewSwitcher,
  type ViewOption,
  type ViewSwitcherLabels,
  type ViewSwitcherProps,
} from './patterns/view-switcher.tsx'
export {
  applyFilters,
  conditionText,
  matchCondition,
  type FilterCondition,
  type FilterField,
  type FilterOperator,
  type FilterPreset,
} from './patterns/filter-bar-model.ts'
export {
  DateRangePicker,
  type DateRangeApplyLabels,
  type DateRangeLabels,
  type DateRangePickerProps,
} from './patterns/date-range-picker.tsx'
export type { DateRange, RangePreset, WeekStart } from './patterns/date-range-model.ts'
export { TreeView, type TreeNode, type TreeViewProps } from './patterns/tree-view.tsx'
// #104 对照 Salt 补的两件：常驻页面的选项列表、单独摆放的月历。
export { ListBox, type ListBoxGroup, type ListBoxOption, type ListBoxProps } from './patterns/list-box.tsx'
export { Calendar, type CalendarLabels, type CalendarProps } from './patterns/calendar.tsx'
export {
  RowActionMenuItems,
  RowActions,
  RowContextMenu,
  symbolMenu,
  type RowAction,
  type RowActionsProps,
  type RowContextMenuProps,
  type SymbolMenuInput,
} from './quotes/row-actions.tsx'
// 自选表的文本导入导出（#22）：逗号分隔、带交易所前缀，###节名是分节。
export { formatSymbolList, parseSymbolList, type ParsedSymbolList, type SymbolListEntry } from './quotes/symbol-list.ts'
export {
  QuoteTable,
  type LegacyQuoteRow,
  type QuoteGroup,
  type QuoteTableLabels,
  type QuoteTableProps,
  type QuoteTableRow,
} from './quotes/quote-table.tsx'
export {
  MarketBrowser,
  type MarketBrowserLabels,
  type MarketBrowserProps,
  type MarketCategory,
  type MarketRow,
  type MarketSort,
} from './quotes/market-browser.tsx'
export { filterMarketRows } from './quotes/market-browser-model.ts'
export { plainPrice, rowTone, type FormatPrice, type QuoteRow } from './quotes/quote-row.ts'
export { CodeChip, CodeName, CompactValue, UnitValue } from './quotes/cell-type.tsx'
export {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from './patterns/combobox.tsx'

// KATANA 自有件（#1860 从 src/ui 搬来）：读数、状态灯、点阵、快捷键方块、徽标、滚动数字、数字框、日期时间框、加载骨架。
export { DotMatrix, DOT_PITCH, DOT_SIZE } from './katana/dot-matrix.tsx'
export { ARCADE_SPRITES, ArcadePixel, type ArcadePixelAnimate, type ArcadePixelProps } from './katana/arcade-pixel.tsx'
export { Lcd, type LcdTone } from './katana/lcd.tsx'
export { Led, LINK_GROUPS, type LedState, type LinkGroup } from './katana/led.tsx'
export {
  FreshnessBadge,
  FRESHNESS_STATES,
  freshnessTone,
  type FreshnessBadgeProps,
  type FreshnessDetail,
  type FreshnessState,
} from './katana/freshness-badge.tsx'
export { NOW_TICK_MS, useNow } from './lib/use-now.ts'
// 分档信号条（#537，搬自 KATANAview #2995）。
export { TierMark, type TierMarkProps } from './katana/tier-mark.tsx'
export { SourcedNumberCard, type SourcedNumberCardProps, type SourcedNumberRow } from './katana/sourced-number-card.tsx'
// 状态语气（G0 定义在 lib/severity.ts，G3 起 Led、StatusIcon、Toast、Tag、Lcd 的 tone 用它）：只导出类型。
export type { Severity, SeverityExt } from './lib/severity.ts'
export { Tag, type TagProps, type TagSize, type TagTone } from './katana/tag.tsx'
// #104 对照 Salt 补的四件：可关的单个胶囊、全站系统消息条、行内文字链接、纯容器面板。
export { Pill, type PillProps, type PillSize } from './katana/pill.tsx'
export { SystemStatus, type SystemStatusProps, type SystemStatusTone } from './katana/system-status.tsx'
export { Link, type LinkProps } from './katana/link.tsx'
export { Panel, type PanelProps } from './katana/panel.tsx'
export { Code, type CodeProps, type CodeVariant } from './katana/code.tsx'
export { Kbd } from './katana/kbd.tsx'
export {
  countFlags,
  FlagFilter,
  FlagGlyph,
  FlagMark,
  setFlagIn,
  useFlags,
  type FlagDef,
  type FlagFilterProps,
  type FlagGlyphProps,
  type FlagMap,
  type FlagMarkProps,
  type FlagMenuItem,
  type Flags,
  type UseFlagsOptions,
} from './katana/flag-mark.tsx'
// 联动组的选组件（#150，照 TradingView 符号联动）：标题栏里选 A–D 或不联动，进组走联动表（lib/link-group 的 useLinkHub）。
export {
  LinkGroupPicker,
  joinLinkGroup,
  type LinkGroupPickerLabels,
  type LinkGroupPickerProps,
} from './katana/link-group-picker.tsx'
export {
  ShortcutRecorder,
  type ShortcutRecorderLabels,
  type ShortcutRecorderProps,
} from './patterns/shortcut-recorder.tsx'
export {
  createHotkeyRegistry,
  HotkeysProvider,
  useHotkeyEntries,
  useHotkeyRegistry,
  useHotkeys,
  type HotkeyBinding,
  type HotkeyRegistry,
} from './patterns/hotkeys.tsx'
export {
  comboKeys,
  comboOfEvent,
  detectPlatform,
  findConflicts,
  GLOBAL_SCOPE,
  isEditableTarget,
  normalizeCombo,
  partLabelFor,
  type HotkeyConflict,
  type HotkeyEntry,
  type HotkeyPlatform,
} from './patterns/hotkeys-model.ts'
export { ShortcutSheet, type ShortcutSheetLabels, type ShortcutSheetProps } from './patterns/shortcut-sheet.tsx'
export { undoHotkeyBindings, useUndoHotkeys, type UndoHotkeysOptions } from './patterns/use-undo-hotkeys.ts'
export {
  CommandPalette,
  pushRecent,
  recentCommands,
  type CommandPaletteLabels,
  type CommandPaletteProps,
  type PaletteCommand,
} from './patterns/command-palette.tsx'
export type {
  CommandStepsLabels,
  PaletteChecklistStep,
  PaletteCustomStep,
  PaletteStep,
} from './patterns/command-steps.tsx'
export type { PaletteOption, StepSelections } from './patterns/command-steps-model.ts'
export { SymbolMark, symbolMarkLetters, type SymbolMarkProps } from './quotes/symbol-mark.tsx'
// 跑马灯（#77 第 5 条）。
export { TickerTape, type TickerItem, type TickerTapeLabels, type TickerTapeProps } from './quotes/ticker-tape.tsx'
export { BadgeGroup, type BadgeItem } from './katana/badge.tsx'
export { RollingText, rollSlots, rollStrip } from './katana/rolling-text.tsx'
export { Scrubber, scrubSnap, scrubValueAt, type ScrubberProps } from './katana/scrubber.tsx'
export { NumberInput, type NumberInputProps } from './patterns/number-input.tsx'
export { DateTimeInput, type DateTimeInputProps, type DateTimeLabels } from './patterns/date-time-input.tsx'
export { Skeleton, type SkeletonShape } from './katana/skeleton.tsx'
export {
  MeasuredSkeleton,
  type MeasuredSkeletonDataProps,
  type MeasuredSkeletonPlainProps,
  type MeasuredSkeletonProps,
} from './katana/measured-skeleton.tsx'
export {
  TOAST_EXIT_MS,
  Toast,
  ToastAction,
  ToastClear,
  ToastClose,
  ToastContent,
  ToastCountdown,
  ToastDescription,
  ToastIcon,
  ToastText,
  ToastTitle,
  ToastViewport,
  type ToastPhase,
  type ToastPosition,
} from './katana/toast.tsx'
// 叠放的弹出提示（#195）：收拢、悬停展开、滑动关、撤销就地变状态；旧的 Toast 零件不变。
export {
  ToastStack,
  type ToastStackAction,
  type ToastStackHandle,
  type ToastStackItem,
  type ToastStackLabels,
  type ToastStackProps,
  type ToastStackResult,
} from './katana/toast-stack.tsx'
// 复制图 / 复制文字与结果提示（#77 第 4 条，#22 G11）。
export {
  CopyToast,
  useCopyFeedback,
  type CopyToastItem,
  type CopyToastLabels,
  type CopyToastProps,
} from './katana/copy-toast.tsx'
export {
  canCopyImage,
  copyImage,
  copyText,
  elementToPng,
  type CopyFailReason,
  type CopyImageOptions,
  type CopyResult,
} from './lib/copy-image.ts'
// 加载态的唯一入口是 Loading（G3）：LoadingBoundary（= 不给 pending）与 LoadingView（= 给 phase）留一个版本作兼容。
export { Loading, LoadingBoundary, type LoadingProps } from './katana/loading.tsx'
export { LoadingView, type LoadingLabels, type LoadingTexts } from './katana/loading-view.tsx'
export { LOADING_TIMEOUT_MS, type LoadingPhase } from './katana/loading-gate.ts'

// 学自 rare-ui 的交互、本仓库重写的件（#1861）：密钥输入、原地确认的危险按钮、带未读数的铃、状态图标、行内 AI 状态、点阵状态球。
export { PasswordInput, type PasswordInputLabels, type PasswordInputProps } from './patterns/password-input.tsx'
export { DeleteButton, type DeleteButtonLabels, type DeleteButtonProps } from './patterns/delete-button.tsx'
export { HoldToConfirm, type HoldToConfirmLabels, type HoldToConfirmProps } from './patterns/hold-to-confirm.tsx'
export {
  SplitButton,
  type SplitButtonAction,
  type SplitButtonLabels,
  type SplitButtonProps,
} from './patterns/split-button.tsx'
export { TagInput, type TagInputLabels, type TagInputProps } from './patterns/tag-input.tsx'
export {
  TagCombobox,
  type TagComboboxLabels,
  type TagComboboxOption,
  type TagComboboxProps,
} from './patterns/tag-combobox.tsx'
// #545 从 Arc（MIT）搬来：复制按钮、状态点、用户菜单（可排序列表是 DragRipple 的抓手，labels.handle）。
export { CopyButton, type CopyButtonLabels, type CopyButtonProps } from './katana/copy-button.tsx'
export {
  STATUS_DOT_MARKS,
  StatusDot,
  type StatusDotMark,
  type StatusDotProps,
  type StatusDotShape,
  type StatusDotStatus,
} from './katana/status-dot.tsx'
export {
  UserMenu,
  type UserMenuItem,
  type UserMenuProps,
  type UserMenuSignOut,
  type UserMenuSwitch,
  type UserMenuUser,
} from './patterns/user-menu.tsx'
export { InlineEdit, type InlineEditLabels, type InlineEditProps } from './patterns/inline-edit.tsx'
export {
  SearchField,
  type SearchFieldLabels,
  type SearchFieldProps,
  type SearchFieldSize,
  type SearchFieldVariant,
} from './primitives/search-field.tsx'
export { TimePicker, type TimePickerLabels, type TimePickerProps } from './patterns/time-picker.tsx'
export type { TimeRange } from './patterns/time-picker-model.ts'
export { ColorPicker, type ColorPickerLabels, type ColorPickerProps } from './patterns/color-picker.tsx'
export type { ContrastGrade } from './patterns/color-picker-model.ts'
export {
  MentionInput,
  mentionsFromText,
  mentionsToText,
  type Mention,
  type MentionInputLabels,
  type MentionInputProps,
  type MentionItem,
  type MentionSource,
  type MentionValue,
} from './patterns/mention-input.tsx'
export { NotificationBell, type NotificationBellProps } from './katana/notification-bell.tsx'
export { StatusIcon, type StatusIconStatus, type StatusIconTone } from './katana/status-icon.tsx'
export { AiStatus, type AiStatusProps, type AiStatusState, type AiStatusValue } from './katana/ai-status.tsx'
export { MatrixOrb, type MatrixOrbProps } from './katana/matrix-orb.tsx'
export {
  DotAgent,
  DotCountdown,
  DotField,
  DotIdenticon,
  DotNumber,
  formatTimeLeft,
  useDotSequence,
  type DotAgentProps,
  type DotAgentStep,
  type DotCountdownProps,
  type DotIdenticonProps,
  type DotNumberProps,
  type DotFieldProps,
  type DotStep,
} from './katana/dot-field.tsx'
export {
  buildLattice,
  createDotField,
  definePattern,
  ditherGrid,
  imageToGrid,
  pixelsToGray,
  resampleSeries,
  fromPresetJson,
  sampleField,
  toPresetJson,
  DOT_FIELD_PRESETS,
  DOT_FIELD_PRESET_NAMES,
  DOT_AGENT_STATES,
  DOT_AGENT_STATUSES,
  DOT_LAYOUTS,
  DOT_MORPHS,
  DOT_LOOK_NAMES,
  DOT_LOOKS,
  DOT_PATTERNS,
  DOT_PATTERN_NAMES,
  DOT_SHAPES,
  DOT_TONE_COLOR,
  type DotCell,
  type DotFieldConfig,
  type DotFieldPreset,
  type DotLattice,
  type DotAgentSpec,
  type DotAgentStatus,
  type DotLayout,
  type DotMorph,
  type DotLookName,
  type DotLookSpec,
  type DotPattern,
  type DotShape,
  type DotStatus,
  type DotStatusItem,
  type ImageToGridOptions,
  type DotTone,
  type DotFieldController,
  type DotFieldOptions,
  type DotPreset,
  type FieldInput,
  type PatternDef,
} from './katana/dot-field-model.ts'
export type { OrbState } from './katana/matrix-orb-model.ts'

// 第二批（#1861）：里程表式数字滚动（升级 RollingText，见上）、分步进度条、主题选择、代码块、联网检索来源、任务清单、时长选择。
export {
  StepPlayer,
  type StepPlayerLabels,
  type StepPlayerProps,
  type StepPlayerSize,
  type StepPlayerStep,
} from './katana/step-player.tsx'
export {
  ThemeSelector,
  type ThemeOption,
  type ThemePalette,
  type ThemeSelectorProps,
} from './patterns/theme-selector.tsx'
export { CodeBlock, type CodeBlockLabels, type CodeBlockProps } from './katana/code-block.tsx'
export { JsonViewer, type JsonViewerLabels, type JsonViewerProps } from './katana/json-viewer.tsx'
export {
  WebSearch,
  WebSearchCitation,
  type WebSearchProps,
  type WebSearchCitationProps,
  type WebSearchLabels,
  type WebSearchStatus,
  type WebSource,
} from './katana/web-search.tsx'
export { TaskList, type Task, type TaskListLabels, type TaskListProps } from './patterns/task-list.tsx'
export {
  DurationPicker,
  type DurationPickerLabels,
  type DurationPickerProps,
  type DurationValue,
} from './patterns/duration-picker.tsx'
// 自动刷新控件（#77 第 5 条，#22 G12）。
export {
  RefreshControl,
  formatRefreshClock,
  formatRemaining,
  useAutoRefresh,
  type RefreshControlLabels,
  type RefreshControlProps,
  type RefreshOption,
  type UseAutoRefreshOptions,
} from './patterns/refresh-control.tsx'
export { useHoverIntent } from './lib/hover-intent.ts'
export { useScrubber, type UseScrubberOptions } from './lib/use-scrubber.ts'
export {
  usePersistedState,
  readPersisted,
  type PersistedStateOptions,
  type StorageLike,
} from './lib/use-persisted-state.ts'
export { useSavedViews, type SavedView, type UseSavedViewsOptions } from './lib/use-saved-views.ts'
// 打字即搜（#77 第 1 条）：焦点在容器里敲字就打开搜索并带上这个字；SymbolSearch 的伴件。
export { useTypeToSearch, typeToSearchKey, type TypeToSearchOptions } from './lib/use-type-to-search.ts'
// 撤销 / 重做栈（#77 第 4 条，#22 G10）。
export {
  useUndoStack,
  undoInit,
  undoPush,
  undoBack,
  undoForward,
  undoKeyOf,
  type UndoEntry,
  type UndoPushOptions,
  type UndoStack,
  type UndoStackOptions,
  type UndoState,
} from './lib/use-undo-stack.ts'

// 联动组（#22 G8）：同组的件共用品种、周期、十字线、可见区间。
export {
  LINK_FIELDS,
  LinkGroupProvider,
  createLinkHub,
  useLinkGroup,
  useLinkHub,
  type LinkField,
  type LinkGroupState,
  type LinkHub,
} from './lib/link-group.tsx'

// 分割线（#1901）：一条 role=separator 的线，键盘、拖动、吸附、双击复位；工作区的格子分割线用它。
export { Splitter, type SplitterProps } from './primitives/splitter.tsx'
export { clampSplitRatio, DEFAULT_SNAP_POINTS, snapSplitRatio, splitKeyRatio } from './primitives/splitter-model.ts'

// 报价与行情类的件（#1884）：迷你图、进度条、矩形树图（后三件从应用的分析视图提来）；行内价格标签、报价卡与一排、区间条、评级仪表是新做的。
// 功能参照 TradingView 小组件，只取「给用户看什么、怎么交互」，不嵌、不抄（用户 2026-11-14 定：我们做自己的）。2026-11-18 起这些件都在 src/quotes/（另有出口 @katana-ui/react/quotes）。
export {
  Sparkline,
  sparkPoints,
  sparkTone,
  type SparkAxis,
  type SparklineProps,
  type SparklineVariant,
} from './quotes/sparkline.tsx'
export { MiniChart, type MiniChartProps } from './quotes/mini-chart.tsx'
// 时段条（#534，搬自 KATANAview #2980）。
export {
  PeriodStrip,
  type PeriodStripCell,
  type PeriodStripProps,
  type PeriodStripVariant,
} from './quotes/period-strip.tsx'
export { FactList, type FactItem, type FactListProps } from './quotes/fact-list.tsx'
export {
  GaugeBar,
  type GaugeBarClasses,
  type GaugeBarProps,
  type GaugeSegment,
  type GaugeTone,
} from './quotes/gauge-bar.tsx'
export { Treemap, type TreemapClasses, type TreemapProps } from './quotes/treemap.tsx'
export {
  colorStep,
  layoutTreemap,
  TREEMAP_H,
  TREEMAP_W,
  type TreemapBlock,
  type TreemapCell,
  type TreemapItem,
  type TreemapLayoutOptions,
} from './quotes/treemap-model.ts'
export { PriceTag, type PriceTagProps } from './quotes/price-tag.tsx'
export {
  QuoteCard,
  QuoteStrip,
  type QuoteCardLabels,
  type QuoteCardProps,
  type QuoteStripProps,
} from './quotes/quote-card.tsx'
export {
  CompareBar,
  RangeBar,
  rangeShare,
  type CompareBarProps,
  type CompareBarSide,
  type RangeBarProps,
} from './quotes/range-bar.tsx'
export { HEAT_LEVELS, HeatStrip, heatLevel, heatMax, type HeatStripProps } from './quotes/heat-strip.tsx'
export { RatingGauge, type RatingGaugeProps } from './quotes/rating-gauge.tsx'
export { ratingAngle, ratingZone } from './quotes/rating-gauge-model.ts'
export {
  RatingPanel,
  type RatingPanelGauge,
  type RatingPanelLabels,
  type RatingPanelProps,
  type RatingPanelTimeframe,
  type RatingPanelVerdict,
} from './quotes/rating-panel.tsx'
export { SymbolNote, type SymbolNoteLabels, type SymbolNoteProps } from './quotes/symbol-note.tsx'
export { quoteTone, type QuoteTone } from './quotes/quote-tone.ts'

// 前向测试与回放的件（#121）。
export {
  PortfolioRunGrid,
  type PortfolioRunFormat,
  type PortfolioRunGridProps,
  type PortfolioRunLabels,
  type PortfolioRunSummary,
} from './blocks/portfolio-run-grid/portfolio-run-grid.tsx'
export { type PortfolioRunRow, type RunStatus } from './blocks/portfolio-run-grid/portfolio-run-model.ts'
export {
  ReplayTransport,
  type ReplayTransportLabels,
  type ReplayTransportProps,
} from './blocks/replay-transport/replay-transport.tsx'
export { RunModeBadge, type RunMode, type RunModeBadgeProps } from './blocks/run-mode-badge/run-mode-badge.tsx'

// 分布与关系类的件（#1918）：功能参照 Arc（uiarc.dev，2026-11-14 读），实现原创。
export { UptimeBars, type UptimeBarsProps } from './blocks/uptime-bars/uptime-bars.tsx'
export { uptimeShare, type UptimeCell, type UptimeStatus } from './blocks/uptime-bars/uptime-bars-model.ts'
export {
  RangeHistogramSlider,
  type RangeHistogramSliderLabels,
  type RangeHistogramSliderProps,
} from './patterns/range-histogram-slider.tsx'
export { histogramBins } from './patterns/range-histogram-model.ts'
export {
  MarginalPlot,
  type MarginalData,
  type MarginalPlotLabels,
  type MarginalPlotProps,
  type MarginalReduce,
  type MarginalSize,
  type MarginalView,
} from './patterns/marginal-plot.tsx'

// 文字动效（改自 SmoothUI，MIT；各文件头写明出处与归并关系）。
export {
  TEXT_REVEAL_EASES,
  TEXT_REVEAL_PRESETS,
  TextReveal,
  type TextRevealBy,
  type TextRevealEase,
  type TextRevealFrom,
  type TextRevealOrder,
  type TextRevealPreset,
  type TextRevealProps,
} from './motion/text/text-reveal.tsx'
export { TextSwap, type TextSwapProps, type TextSwapVariant } from './motion/text/text-swap.tsx'
export { WordBuild, type WordBuildFrom, type WordBuildProps } from './motion/text/word-build.tsx'
export { TypewriterText, type TypewriterTextProps } from './motion/text/typewriter-text.tsx'
export {
  ScrambleText,
  scrambleFrame,
  type ScrambleSettle,
  type ScrambleTextProps,
  type ScrambleTrigger,
} from './motion/text/scramble-text.tsx'
export { SegmentCounter, type SegmentCounterProps, type SegmentTransition } from './motion/text/segment-counter.tsx'
export { GeometricTitle, type GeometricTitleProps, type GeometricTitleReveal } from './motion/text/geometric-title.tsx'
export {
  TextMorph,
  morphTokens,
  type TextMorphAlign,
  type TextMorphMode,
  type TextMorphProps,
  type TextMorphTag,
} from './motion/text/text-morph.tsx'
export { ShineText, type ShineTextProps } from './motion/text/shine-text.tsx'
export { WaveText, type WaveTextProps } from './motion/text/wave-text.tsx'
export { ScrollRevealParagraph, type ScrollRevealParagraphProps } from './motion/text/scroll-reveal-paragraph.tsx'
export {
  KineticTypeScroll,
  type KineticTypeScrollAlign,
  type KineticTypeScrollProps,
  type ScrollOffsetTuple,
} from './motion/text/kinetic-type-scroll.tsx'
export {
  PerspectiveText3D,
  splitDepthSegments,
  type PerspectiveText3DProps,
  type PerspectiveTextDriver,
  type PerspectiveTextSplit,
} from './motion/text/perspective-text-3d.tsx'
export { GravityLetters, type GravityLettersProps, type GravityLettersTrigger } from './motion/text/gravity-letters.tsx'
export {
  RansomNote,
  createSeededRandom,
  ransomScraps,
  type RansomNoteAnimate,
  type RansomNoteProps,
} from './motion/text/ransom-note.tsx'

// 表单与输入补件（改自 SmoothUI，MIT）：多行文本、单选、单个开关按钮、勾选组、输入框附件组、一次性验证码、动效开关与变形图标。
export { Textarea } from './primitives/textarea.tsx'
export { RadioGroup, RadioGroupItem } from './primitives/radio-group.tsx'
export { Toggle } from './primitives/toggle.tsx'
export { CheckboxGroup, CheckboxGroupItem } from './primitives/checkbox-group.tsx'
export { InputGroup, InputGroupAddon, InputGroupText } from './primitives/input-group.tsx'
export { OtpField } from './primitives/otp-field.tsx'
export { MorphToggle } from './primitives/morph-toggle.tsx'
export { MorphIcon, MORPH_ICON_VARIANTS, type MorphIconVariant } from './motion/icon/morph-icon.tsx'
// AI 对话类件（src/ai/，多数改自 SmoothUI，MIT）：推理、工具调用、diff、审批、对话、输入框、计划、分支。
export type { AiState } from './ai/ai-core.ts'
export { AiReasoning, type AiReasoningLabels, type AiReasoningProps } from './ai/ai-reasoning.tsx'
export { AiToolCall, type AiToolCallLabels, type AiToolCallProps, type AiToolCallStatus } from './ai/ai-tool-call.tsx'
export { AiDiff, type AiDiffLabels, type AiDiffLine, type AiDiffLineKind, type AiDiffProps } from './ai/ai-diff.tsx'
export { AiApproval, type AiApprovalFact, type AiApprovalOption, type AiApprovalProps } from './ai/ai-approval.tsx'
export { AiContextMeter, type AiContextBreakdownItem, type AiContextMeterProps } from './ai/ai-context-meter.tsx'
export { AiMessage, type AiMessageAuthor, type AiMessageLabels, type AiMessageProps } from './ai/ai-message.tsx'
export { AiResponse, type AiResponseCitation, type AiResponseProps } from './ai/ai-response.tsx'
// 计划对实际（KATANAview #1908 第三批，功能参照 affectUI 的 Plan vs Actual，实现原创）。
export { PlanVsActual, type PlanVsActualLabels, type PlanVsActualProps } from './ai/plan-vs-actual.tsx'
export {
  planDomain,
  planShift,
  projectPlan,
  type PlanStep,
  type StepProjection,
  type StepState,
} from './ai/plan-actual-model.ts'
// 参照 affectUI 补的第二批 Agent 件（KATANAview #1908，实现原创）：离开期间回顾与摘要、正在跑、多 Agent 泳道、分发网格、建议卡、决策树。
export { AgentRecap, type AgentRecapLabels, type AgentRecapProps, type RecapAction } from './ai/agent-recap.tsx'
export { AwaySummary, type AwaySummaryLabels, type AwaySummaryProps } from './ai/away-summary.tsx'
export { recapBuckets, recapCounts, recapLanes, recapOrder, type RecapEvent, type RecapKind } from './ai/recap-model.ts'
export {
  RunningNow,
  runningCounts,
  type RunningNowLabels,
  type RunningNowProps,
  type RunningTask,
  type RunningTaskState,
} from './ai/running-now.tsx'
export { AgentLanes, type AgentLanesLabels, type AgentLanesProps } from './ai/agent-lanes.tsx'
export {
  agentTag,
  blockSpan,
  handoffLinks,
  type LaneAgent,
  type LaneTask,
  type LaneTaskStatus,
} from './ai/lanes-model.ts'
export { FanOutGrid, type FanOutGridLabels, type FanOutGridProps } from './ai/fan-out-grid.tsx'
export { fanCounts, fanEta, fanProgress, type FanTask, type FanTaskStatus } from './ai/fan-out-model.ts'
export {
  SmartRecommendation,
  clampSignal,
  type RecommendationOption,
  type SmartRecommendationLabels,
  type SmartRecommendationProps,
} from './ai/smart-recommendation.tsx'
export {
  DecisionTree,
  type Decision,
  type DecisionChoice,
  type DecisionEffect,
  type DecisionOption,
  type DecisionTreeLabels,
  type DecisionTreeProps,
} from './ai/decision-tree.tsx'
export {
  Markdown,
  docHeadings,
  markdownMarks,
  markdownSlot,
  renderDoc,
  renderMarkdown,
  splitByMarks,
  type MarkdownAnnotations,
  type MarkdownHeading,
  type MarkdownLabels,
  type MarkdownMark,
  type MarkdownMarkPiece,
  type MarkdownProps,
  type MarkdownSplitPiece,
} from './ai/markdown.tsx'
export { AiConversation, type AiConversationProps } from './ai/ai-conversation.tsx'
export {
  AiPromptInput,
  type AiPromptAttachment,
  type AiPromptInputLabels,
  type AiPromptInputProps,
  type AiPromptMentions,
} from './ai/ai-prompt-input.tsx'
export { AiSuggestions, type AiSuggestion, type AiSuggestionsProps } from './ai/ai-suggestions.tsx'
export { AiArtifact, type AiArtifactLabels, type AiArtifactPane, type AiArtifactProps } from './ai/ai-artifact.tsx'
export {
  AiBranch,
  AiBranchMessages,
  AiBranchNext,
  AiBranchPage,
  AiBranchPrevious,
  AiBranchSelector,
  type AiBranchMessagesProps,
  type AiBranchPageProps,
  type AiBranchProps,
  type AiBranchSelectorProps,
} from './ai/ai-branch.tsx'
export { AiTaskList, type AiTask, type AiTaskListProps, type AiTaskStatus } from './ai/ai-task-list.tsx'
export { AgentAvatar, type AgentAvatarProps } from './ai/agent-avatar.tsx'

// 照 SmoothUI 搬来与并入的「浮层、导航、展示与布局」一批（MIT，出处见 NOTICE）。
export {
  Avatar,
  AvatarGroup,
  useAvatarSize,
  type AvatarGroupProps,
  type AvatarProps,
  type AvatarSize,
  type AvatarStatusValue,
} from './primitives/avatar.tsx'
export { Breadcrumb, type BreadcrumbItem, type BreadcrumbProps } from './primitives/breadcrumb.tsx'
export { Collapsible, CollapsibleContent, CollapsibleTrigger } from './primitives/collapsible.tsx'
export {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from './primitives/menubar.tsx'
export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerClass,
} from './primitives/navigation-menu.tsx'
export { Pagination, buildPageRange, type PaginationLabels, type PaginationProps } from './primitives/pagination.tsx'
export { SequenceNav, sequenceAt, type SequenceNavLabels, type SequenceNavProps } from './primitives/sequence-nav.tsx'
export {
  AnimatedFileUpload,
  formatBytes,
  type AnimatedFileUploadProps,
  type FileUploadLabels,
} from './patterns/animated-file-upload.tsx'
export { Dock, falloff, type DockItem, type DockProps } from './patterns/dock.tsx'
export { ExpandableCards, type ExpandableCard, type ExpandableCardsProps } from './patterns/expandable-cards.tsx'
export {
  ExpandableNavbar,
  type ExpandableNavbarItem,
  type ExpandableNavbarProps,
} from './patterns/expandable-navbar.tsx'
export { FileTree, type FileTreeItem, type FileTreeProps } from './patterns/file-tree.tsx'
export { FloatingNavbar, type FloatingNavbarItem, type FloatingNavbarProps } from './patterns/floating-navbar.tsx'
export { RichPopover, type RichPopoverProps } from './patterns/rich-popover.tsx'
export {
  TimeMachineStack,
  type TimeMachineStackItem,
  type TimeMachineStackProps,
} from './patterns/time-machine-stack.tsx'
export {
  MacTerminal,
  type MacTerminalLabels,
  type MacTerminalProps,
  type TerminalLine,
  type TerminalLineType,
} from './katana/mac-terminal.tsx'
export {
  FolderReveal,
  type FolderRevealItem,
  type FolderRevealProps,
  type FolderTone,
} from './motion/surface/folder-reveal.tsx'
export { GlassCard, type GlassCardProps } from './motion/surface/glass-card.tsx'
export { GlowHoverCard, type GlowHoverCardProps } from './motion/surface/glow-hover-card.tsx'
export { GooeyPopover, type GooeyPopoverProps } from './motion/surface/gooey-popover.tsx'
export { MorphSurface, type MorphSurfaceProps } from './motion/surface/morph-surface.tsx'
export { TiltCard, type TiltCardProps } from './motion/surface/tilt-card.tsx'

// 照 SmoothUI 搬来的「交易工作台最用得上」一批（MIT，出处见 NOTICE）：信息流进场、行情跑马灯、通知岛、自选置顶、点阵图、角标、加载、滚动进度、拨盘与滑动确认。
export { AnimatedList, type AnimatedListItem, type AnimatedListProps } from './katana/animated-list.tsx'
export { InfiniteSlider, type InfiniteSliderProps } from './katana/infinite-slider.tsx'
export { DynamicIsland, type DynamicIslandProps } from './katana/dynamic-island.tsx'
export { PinnedList, type PinnedListItem, type PinnedListLabels, type PinnedListProps } from './katana/pinned-list.tsx'
export {
  AnimatedAvatarGroup,
  type AnimatedAvatarGroupItem,
  type AnimatedAvatarGroupProps,
} from './katana/animated-avatar-group.tsx'
export { HoverExpand, type HoverExpandItem, type HoverExpandProps } from './katana/hover-expand.tsx'
export {
  DitherChart,
  DITHER_CHART_VARIANTS,
  type DitherChartMatrixOrder,
  type DitherChartPoint,
  type DitherChartProps,
  type DitherChartSeries,
  type DitherChartVariant,
} from './katana/dither-chart.tsx'
export {
  CountBadge,
  type CountBadgePosition,
  type CountBadgeProps,
  type CountBadgeStatus,
} from './katana/count-badge.tsx'
export {
  SwitchboardCard,
  litIndexes,
  type SwitchboardCardProps,
  type SwitchboardLight,
} from './katana/switchboard-card.tsx'
export { AnimatedTags, type AnimatedTagsLabels, type AnimatedTagsProps } from './katana/animated-tags.tsx'
export { ExposureSlider, type ExposureSliderProps } from './katana/exposure-slider.tsx'
export { RulerSlider, type RulerSliderProps } from './katana/ruler-slider.tsx'
export { SheetFrame, sheetNumber, type SheetFrameProps, type SheetFrameField } from './katana/sheet-frame.tsx'
export { Dimension, type DimensionProps, type DimensionStop } from './katana/dimension.tsx'
export { Leader, Leaders, type LeaderProps, type LeadersItem, type LeadersProps } from './katana/leader.tsx'
export { layoutLeaders, type LeaderItem, type LeaderPlacement, type LeaderBounds } from './katana/leader-model.ts'
export { ScaleBar, type ScaleBarProps } from './katana/scale-bar.tsx'
export { HatchFill, type HatchFillProps } from './katana/hatch-fill.tsx'
export { PowerOffSlide, type PowerOffSlideProps } from './katana/power-off-slide.tsx'
export {
  AnimatedStepper,
  type AnimatedStepperLabels,
  type AnimatedStepperProps,
  type AnimatedStepperStep,
} from './katana/animated-stepper.tsx'
export { Squircle, squirclePath, type SquircleProps } from './katana/squircle.tsx'
export {
  GridLoader,
  GRID_LOADER_PATTERNS,
  type GridLoaderPattern,
  type GridLoaderProps,
  type GridMatrix,
} from './katana/grid-loader.tsx'
export {
  MotionLoader,
  MOTION_LOADER_VARIANTS,
  type MotionLoaderProps,
  type MotionLoaderVariant,
} from './katana/motion-loader.tsx'
export {
  PagePreloader,
  PAGE_PRELOADER_VARIANTS,
  preloaderExitMs,
  type PagePreloaderProps,
  type PagePreloaderVariant,
} from './katana/page-preloader.tsx'
export { ScrollProgress, type ScrollProgressProps } from './katana/scroll-progress.tsx'

// 动效：过场、背景、特效与媒体（改自 SmoothUI，MIT；出处见 NOTICE）。WebGL 与 canvas 类只在屏内且标签页可见时跑；WebGL 不可用时各自退回 CSS 或淡入淡出。
export {
  ShaderReveal,
  type ShaderRevealProps,
  type ShaderRevealVariant,
} from './motion/transition/shader-reveal/shader-reveal.tsx'
export {
  SdfBlobTransition,
  type SdfBlobTransitionProps,
  type SdfBlobVariant,
} from './motion/transition/sdf-blob-transition.tsx'
export {
  ApertureBlurTransition,
  type ApertureBlurTransitionProps,
} from './motion/transition/aperture-blur-transition.tsx'
export { SignalMotion, type SignalMotionProps } from './motion/effect/signal-motion.tsx'
export { ChromaBlurTransition, type ChromaBlurTransitionProps } from './motion/transition/chroma-blur-transition.tsx'
export { SlashWipe, type SlashWipeProps } from './motion/transition/slash-wipe.tsx'
export { AuroraCurtain, type AuroraCurtainProps, type AuroraDirection } from './motion/background/aurora-curtain.tsx'
export { GravityStars, type GravityStarsProps } from './motion/background/gravity-stars.tsx'
export { LiquidMetal, type LiquidMetalProps, type LiquidMetalVariant } from './motion/background/liquid-metal.tsx'
export { Orb, type OrbProps } from './motion/background/orb.tsx'
export {
  PixelFlowField,
  type PixelFlowFieldProps,
  type PixelFlowFieldShape,
} from './motion/background/pixel-flow-field.tsx'
// 数学质感（#384，数学移植自 XartLab/design-pipeline 的模板库，MIT，NOTICE 第 18 条）。
export { ContourField, type ContourFieldProps } from './motion/background/contour-field.tsx'
export { ChartGround, type ChartGroundProps } from './motion/background/chart-ground.tsx'
// 风场草地（#470）。
export { WindField, type WindFieldProps, type WindFrame } from './motion/background/wind-field.tsx'
export type { Flight, Vortex } from './lib/wind-model.ts'
export {
  SliceStack,
  drawSliceShadow,
  drawSliceStack,
  prepareSlices,
  type PreparedSlices,
  type SliceLayer,
  type SlicePose,
  type SliceStackProps,
} from './motion/effect/slice-stack.tsx'
export { sliceLayerOffset, sliceToScreen } from './lib/slice-model.ts'
// 拓展 fx 第二批（#387）。
export {
  FluidGradient,
  FLUID_PRESETS,
  type FluidGradientProps,
  type FluidPreset,
} from './motion/background/fluid-gradient.tsx'
export { ShockwaveRing, type ShockwaveRingProps } from './motion/effect/shockwave-ring.tsx'
export { TargetLock, type TargetLockProps } from './motion/effect/target-lock.tsx'
export { ScrollCards, type ScrollCardsProps } from './motion/effect/scroll-cards.tsx'
export type { ScrollCardsMode } from './lib/scroll-card-maps.ts'
export { DotReveal, type DotRevealProps, type DotRevealStill } from './motion/effect/dot-reveal.tsx'
export { PixelGrow, type PixelGrowProps } from './motion/effect/pixel-grow.tsx'
export type { GrowFrom } from './lib/pixel-grow-model.ts'
export {
  ContinuousCorners,
  type ContinuousCornersProps,
  type ContinuousCornersRender,
} from './motion/surface/continuous-corners.tsx'
export { LiquidGlass, type LiquidGlassProps, type LiquidGlassLens } from './motion/surface/liquid-glass.tsx'
export { DepthRing, type DepthRingProps, type DepthRingFacing } from './motion/surface/depth-ring.tsx'
export { BookCard, type BookCardProps, type BookCardHinge } from './motion/surface/book-card.tsx'
export { MessageBubble, type MessageBubbleProps, type MessageBubbleMaterial } from './motion/surface/message-bubble.tsx'
export type { BubbleSide, BubblePosition } from './lib/bubble-shape.ts'
export { TactilePress, type TactilePressProps } from './motion/surface/tactile-press.tsx'
export type { TactileVariant } from './lib/tactile-light.ts'
export {
  IconMotionCard,
  type IconMotionCardProps,
  type IconMotionCardVariant,
  type IconMotionCardDraw,
} from './motion/surface/icon-motion-card.tsx'
export { CardExit, type CardExitProps } from './motion/transition/card-exit.tsx'
export type { CardExitVariant } from './lib/card-exit-model.ts'
export { BorderBeam, type BorderBeamProps, type BorderBeamRadius } from './motion/effect/border-beam.tsx'
export {
  CursorImageTrail,
  type CursorImageTrailProps,
  type CursorTrailImage,
} from './motion/effect/cursor-image-trail.tsx'
export { DrawingCursor, type DrawingCursorHandle, type DrawingCursorProps } from './motion/effect/drawing-cursor.tsx'
export { EmbossSurface, type EmbossSurfaceProps, type EmbossSurfaceVariant } from './motion/effect/emboss-surface.tsx'
export {
  HolographicFoil,
  type HolographicFoilPattern,
  type HolographicFoilProps,
} from './motion/effect/holographic-foil.tsx'
export {
  MagneticField,
  type MagneticFieldItem,
  type MagneticFieldMode,
  type MagneticFieldProps,
} from './motion/effect/magnetic-field.tsx'
export {
  ParallaxLayers,
  type ParallaxDirection,
  type ParallaxLayer,
  type ParallaxLayersProps,
} from './motion/effect/parallax-layers.tsx'
export {
  ProgressiveBlur,
  type ProgressiveBlurDirection,
  type ProgressiveBlurProps,
} from './motion/effect/progressive-blur.tsx'
export {
  ScrollImageReveal,
  type ScrollImageRevealDirection,
  type ScrollImageRevealMask,
  type ScrollImageRevealProps,
} from './motion/effect/scroll-image-reveal.tsx'
export {
  SvgClipMask,
  type SvgClipMaskAnimate,
  type SvgClipMaskProps,
  type SvgClipMaskShape,
} from './motion/effect/svg-clip-mask.tsx'
export { SvgDrawOnScroll, type SvgDrawOnScrollProps } from './motion/effect/svg-draw-on-scroll.tsx'
export {
  AsciiRender,
  type AsciiColorMode,
  type AsciiRenderProps,
  type AsciiRenderSource,
} from './motion/media/ascii-render.tsx'
export { DitherImage, type DitherAlgorithm, type DitherImageProps } from './motion/media/dither-image.tsx'
export {
  PixelBrushCanvas,
  type PixelBrushCanvasBrush,
  type PixelBrushCanvasHandle,
  type PixelBrushCanvasLabels,
  type PixelBrushCanvasProps,
} from './motion/media/pixel-brush-canvas.tsx'
// 拓展 fx 第三批 B（#391）。
export {
  DragRipple,
  type DragRippleProps,
  type DragRippleLabels,
  type DragRippleOrientation,
} from './motion/transition/drag-ripple.tsx'
export { ImageLoading, type ImageLoadingProps, type ImageLoadingStill } from './motion/effect/image-loading.tsx'
export {
  LOADING_PATTERNS,
  PATTERN_SETTINGS,
  type LoadingPattern,
  type PatternSettings,
} from './lib/image-loading-model.ts'
// 万能框（#224）：分类页签、作用域标签、意图检测、行尾提示、悬停预览；接近度高亮钩子可给菜单与列表复用。
export {
  Omnibox,
  OmniboxDialog,
  type OmniboxDialogProps,
  type OmniboxLabels,
  type OmniboxProps,
  type OmniboxQuery,
  type OmniboxSelectInfo,
} from './patterns/omnibox/omnibox.tsx'
export {
  createIntentDetector,
  detectIntent,
  type IntentOptions,
  type OmniboxCategory,
  type OmniboxItem,
  type OmniboxKind,
} from './patterns/omnibox/omnibox-model.ts'
export {
  nearestRow,
  useProximityHighlight,
  type NearestRowOptions,
  type ProximityHighlightOptions,
  type ProximityRect,
} from './lib/proximity-highlight.ts'
// 研究资料与日历（#226）：日历的事件点与洞察（四个日历共用的可选 prop 类型）、资料导入、模板库。
export type {
  CalendarDayEvent,
  CalendarEventProps,
  CalendarEventSource,
  CalendarInsight,
} from './patterns/calendar-events.tsx'
export {
  FileImport,
  type FileImportLabels,
  type FileImportProps,
  type ImportItem,
  type ImportSource,
  type ImportStatus,
} from './patterns/file-import.tsx'
export {
  TemplateLibrary,
  type TemplateEntry,
  type TemplateGroup,
  type TemplateLibraryLabels,
  type TemplateLibraryProps,
} from './patterns/template-library.tsx'
export {
  PeriodPicker,
  type PeriodPickerProps,
  type FiscalFrequency,
  type FiscalRange,
} from './patterns/period-picker.tsx'
export {
  bindData,
  dataField,
  dataPoint,
  linkedRows,
  nextDataSelection,
  useDataLink,
  type DataPoint,
  type DataFields,
  type DataLinkConfig,
  type DataSelection,
} from './lib/data-link.ts'
export {
  AiInsightCard,
  type AiInsightCardProps,
  type InsightMetric,
  type InsightDriver,
  type MetricInsight,
} from './ai/ai-insight-card.tsx'
// #485 操作反馈三件（来自 KATANAview 1083262，同一作者）：就地状态行、就地二次确认、带进度的批量操作条。
export { OpStatus, type OpStatusProps, type OpStatusTone } from './patterns/op-status.tsx'
export { InlineConfirm, type InlineConfirmProps } from './patterns/inline-confirm.tsx'
export { BatchProgress, type BatchProgressProps } from './patterns/batch-progress.tsx'
