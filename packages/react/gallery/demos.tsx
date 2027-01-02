// SPDX-License-Identifier: MIT
import { SignalMotionUsage } from './usage/SignalMotionUsage.tsx'
import {
  DepthMarkersContract,
  GaugeBarContract,
  LimitLadderContract,
  MiniChartContract,
  RangeBarContract,
  RatingGaugeContract,
  SparklineContract,
  SparkTileContract,
  TreemapContract,
  WalkForwardContract,
} from './pages/chart-adopt-qt'
import type { ComponentType } from 'react'
import { NewsReaderDemo, ScreenerDemo } from './pages/screener.tsx'
import { CommandPaletteDemo, HotkeysDemo, ShortcutSheetDemo } from './pages/hotkeys.tsx'
import {
  BoardStrengthRankDemo,
  NetBuyBarDemo,
  TwoWayRankDemo,
  ReasonGroupListDemo,
  SentimentCycleDemo,
  ThemeHeatMatrixDemo,
  FormulaPanelDemo,
} from './pages/cn-pack.tsx'
import { LadderTileUsage } from './usage/TwoWayRankUsage.tsx'
import { FlagMarkDemo } from './pages/watchlist-order.tsx'
import { FileImportDemo, TemplateLibraryDemo } from './pages/research-calendar.tsx'
import { InlineEditDemo, SplitButtonDemo, TagInputDemo } from './pages/arc-inputs.tsx'
import { RulerSliderDemo } from './pages/ruler-slider.tsx'
import { DepthChartDemo, OrderBookDemo, TradeTapeDemo } from './pages/market-depth.tsx'
import {
  AgentAvatarDemo,
  AiApprovalDemo,
  AiArtifactDemo,
  AiBranchDemo,
  AiContextMeterDemo,
  AiConversationDemo,
  AiDiffDemo,
  AiMessageDemo,
  AiPromptInputDemo,
  AiReasoningDemo,
  AiResponseDemo,
  AiSuggestionsDemo,
  AiTaskListDemo,
  AiToolCallDemo,
  MarkdownDemo,
} from './pages/ai.tsx'
import {
  ApertureBlurTransitionDemo,
  AsciiRenderDemo,
  AuroraCurtainDemo,
  BorderBeamDemo,
  ChartGroundDemo,
  ContourFieldDemo,
  WindFieldDemo,
  SliceStackDemo,
  GeometricTitleDemo,
  SegmentCounterDemo,
  SlashWipeDemo,
  ChromaBlurTransitionDemo,
  CursorImageTrailDemo,
  DitherImageDemo,
  DrawingCursorDemo,
  EmbossSurfaceDemo,
  GravityStarsDemo,
  HolographicFoilDemo,
  LiquidMetalDemo,
  MagneticFieldDemo,
  OrbDemo,
  ParallaxLayersDemo,
  PixelBrushCanvasDemo,
  PixelFlowFieldDemo,
  ProgressiveBlurDemo,
  ScrollImageRevealDemo,
  SdfBlobTransitionDemo,
  ShaderRevealDemo,
  SvgClipMaskDemo,
  SvgDrawOnScrollDemo,
} from './pages/motion-effects.tsx'
import { RenderingSettingsDemo } from './rendering.tsx'
import { GridSummaryRowDemo, RefreshControlDemo, TickerTapeDemo } from './pages/ticker-refresh.tsx'
import { CopyToastDemo, UseUndoStackDemo } from './pages/undo-copy.tsx'
import { LinkGroupDemo } from './pages/link-group.tsx'
import { CodeUsage } from './usage/CodeUsage.tsx'
import { SideNavUsage } from './usage/SideNavUsage.tsx'
import { LiveUsage } from './usage/LiveUsage.tsx'
import { TextMeasureUsage } from './usage/TextMeasureUsage.tsx'
import { MeasuredSkeletonUsage } from './usage/MeasuredSkeletonUsage.tsx'
import { DateTimeInputDemo, LoadingDemo, NumberInputDemo, SkeletonDemo } from './pages/fields.tsx'
import {
  BoardMarkDemo,
  CnBasicsDemo,
  LimitStatusDemo,
  LimitUpTimelineDemo,
  MarketPulseDemo,
  SentimentGaugeDemo,
  StreakBadgeDemo,
  ThemeCardDemo,
} from './pages/cn.tsx'
import {
  BadgeDemo,
  DotMatrixDemo,
  KbdDemo,
  LcdDemo,
  LedDemo,
  RollingTextDemo,
  SymbolMarkDemo,
  TagDemo,
} from './pages/readouts.tsx'
import {
  AlertDialogOpen,
  ContextMenuOpen,
  DialogOpen,
  DropdownMenuOpen,
  PopoverOpen,
  SelectOpen,
  TooltipOpen,
} from './pages/open.tsx'
import {
  ChangeTextDemo,
  ConsensusBlockDemo,
  DecimalFieldDemo,
  FlowGaugesDemo,
  EventCalendarDemo,
  LimitLadderDemo,
  MarketHeatmapDemo,
  DistributionBarsDemo,
  MetricCardDemo,
  MeterDemo,
  PnlTextDemo,
  QuantFormatDemo,
  RatingTextDemo,
  RegimeStripDemo,
  SparkTileDemo,
  TechnicalRatingDemo,
} from './pages/quant.tsx'
import { FlowSankeyDemo, VintageSeriesDemo } from './pages/flows.tsx'
import { MarketBrowserDemo } from './pages/market-browser.tsx'
import { StrategyLauncherDemo } from './pages/strategy-launcher.tsx'
import { FloatingWindowDemo } from './pages/floating-window.tsx'
import { MotionPreferenceDemo } from './pages/motion-preference.tsx'
import { HeatStripDemo } from './pages/heat-strip.tsx'
import { KeyStatsDemo, PeerCardsDemo, PerformanceStripDemo, RangeBarTvDemo, WatchlistDemo } from './pages/overview.tsx'
import { FactListDemo, PeriodStripDemo } from './pages/period-strip.tsx'
import {
  CompanyProfileDemo,
  CrossRatesDemo,
  SeasonalChartDemo,
  SymbolInfoDemo,
  SymbolOverviewDemo,
} from './pages/tv-widgets.tsx'
import { ParamScatterDemo, StrategyReportDemo } from './pages/strategy.tsx'
import { PortfolioRunGridDemo, ReplayTransportDemo, RunModeBadgeDemo } from './pages/forward-replay.tsx'
import { TransmissionChainDemo } from './pages/research.tsx'
import {
  MaeMfeScatterDemo,
  ParamSurfaceHeatmapDemo,
  PeriodReturnsTableDemo,
  RobustnessGateDemo,
  UnderwaterChartDemo,
  WalkForwardMatrixDemo,
} from './pages/research-report.tsx'
import { CompsTableDemo, DocReaderDemo, StatementTableDemo, ValuationBandDemo } from './pages/fundamentals.tsx'
import { WhiteboardDemo } from './pages/whiteboard.tsx'
import { RatingPanelDemo } from './pages/rating-panel.tsx'
import { SymbolNoteDemo } from './pages/symbol-note.tsx'
import {
  DataGridDemo,
  DecisionQueueDemo,
  EmptyStateDemo,
  EstimateBadgeDemo,
  HypothesisLedgerDemo,
  NewsFeedDemo,
  SystemMonitorDemo,
  PanelFrameDemo,
  SplitterDemo,
  StatusBarDemo,
  ToolbarDemo,
  WorkspaceTabsDemo,
} from './pages/blocks.tsx'
import { AlertDemo, ProgressDemo, ToastDemo } from './pages/feedback.tsx'
import { ToastStackDemo } from './pages/toast-stack.tsx'
import { ComboboxDemo, CommandDemo } from './pages/pickers.tsx'
import { TagComboboxDemo } from './pages/tag-combobox.tsx'
import { ColorPickerDemo, MentionInputDemo, SearchFieldDemo, TimePickerDemo } from './pages/arc-pickers.tsx'
import { EventTimelineDemo, JsonViewerDemo } from './pages/arc-controls.tsx'
import {
  ChipGroupDemo,
  DateRangePickerDemo,
  HoldToConfirmDemo,
  ShortcutRecorderDemo,
  TreeViewDemo,
} from './pages/arc-controls.tsx'
import { FieldDemo, HoverCardDemo, ScrollAreaDemo, SeparatorDemo, SheetDemo } from './pages/structure.tsx'
import {
  AiStatusDemo,
  ArcadePixelDemo,
  DeleteButtonDemo,
  MatrixOrbDemo,
  NotificationBellDemo,
  PasswordInputDemo,
  StatusIconDemo,
} from './pages/rare.tsx'
import { DotFieldDemo } from './pages/dot-field.tsx'
import {
  CodeBlockDemo,
  DurationPickerDemo,
  StepPlayerDemo,
  TaskListDemo,
  ThemeSelectorDemo,
  WebSearchDemo,
} from './pages/rare2.tsx'
import {
  BrushChartDemo,
  CalendarHeatmapDemo,
  HorizonChartDemo,
  SeriesExplorerDemo,
  SmallMultiplesDemo,
  UseScrubberDemo,
  AttributionBarsDemo,
  EquityCurveDemo,
} from './pages/series.tsx'
import {
  GaugeBarDemo,
  MiniChartDemo,
  PriceTagDemo,
  QuoteCardDemo,
  QuoteTableDemo,
  RowActionsDemo,
  RangeBarDemo,
  RatingGaugeDemo,
  SparklineDemo,
  TreemapDemo,
} from './pages/quotes.tsx'
import {
  ConnectedScatterDemo,
  SymbolGalaxyDemo,
  RangeHistogramSliderDemo,
  QuantileLayersDemo,
  RidgelineDemo,
  SlopeChartDemo,
  UptimeBarsDemo,
} from './pages/distribution.tsx'
import { BarChartDemo, DonutChartDemo, LineChartDemo } from './pages/arc-charts.tsx'
import { RadarChartDemo } from './pages/radar.tsx'
import {
  CycleStatsDemo,
  GaugePreviousDemo,
  LadderBreadthDemo,
  LevelCalendarDemo,
  LevelTimelineDemo,
  PulsePreviousDemo,
  SentimentRadarDemo,
} from './pages/ashare-sentiment.tsx'
import {
  CheckboxGroupDemo,
  InputGroupDemo,
  MorphIconDemo,
  MorphToggleDemo,
  OtpFieldDemo,
  RadioGroupDemo,
  SwapPanelDemo,
  TextareaDemo,
  ToggleDemo,
} from './pages/smoothui-forms.tsx'
import { OrderTicketDemo } from './pages/order-ticket.tsx'
import { PositionCalculatorUsage } from './usage/PositionCalculatorUsage.tsx'
import { ComponentCatalogDemo } from './pages/component-catalog.tsx'
import { PanelTabsUsage } from './usage/PanelTabsUsage.tsx'
import { AccordionDemo, TabsDemo } from './pages/layout.tsx'
import {
  GravityLettersDemo,
  KineticTypeScrollDemo,
  PerspectiveText3DDemo,
  RansomNoteDemo,
  ScrambleTextDemo,
  ScrollRevealParagraphDemo,
  ShineTextDemo,
  TextMorphDemo,
  TextRevealDemo,
  TextSwapDemo,
  TypewriterTextDemo,
  WaveTextDemo,
  WordBuildDemo,
} from './pages/motion-text.tsx'
import {
  ClusterDemo,
  EmphasisDemo,
  EmphasisGuideDemo,
  GridDemo,
  LayoutRulesDemo,
  ReelDemo,
  SidebarDemo,
  StackDemo,
  SwitcherDemo,
} from './pages/typesetting.tsx'
import {
  AlertDialogDemo,
  ContextMenuDemo,
  DialogDemo,
  DropdownMenuDemo,
  PopoverDemo,
  TooltipDemo,
} from './pages/overlays.tsx'
import {
  ButtonDemo,
  CheckboxDemo,
  InputDemo,
  MultiSelectDemo,
  SelectDemo,
  SliderDemo,
  SwitchDemo,
  ToggleGroupDemo,
} from './pages/forms.tsx'

import {
  AnimatedFileUploadDemo,
  AvatarDemo,
  BreadcrumbDemo,
  CollapsibleDemo,
  DockDemo,
  ExpandableCardsDemo,
  ExpandableNavbarDemo,
  FileTreeDemo,
  FloatingNavbarDemo,
  FolderRevealDemo,
  GlassCardDemo,
  GlowHoverCardDemo,
  GooeyPopoverDemo,
  MacTerminalDemo,
  MenubarDemo,
  MorphSurfaceDemo,
  NavigationMenuDemo,
  PaginationDemo,
  RichPopoverDemo,
  TiltCardDemo,
  TimeMachineStackDemo,
} from './pages/sui-b.tsx'
import {
  AnimatedAvatarGroupDemo,
  AnimatedListDemo,
  AnimatedStepperDemo,
  AnimatedTagsDemo,
  CountBadgeDemo,
  DitherChartDemo,
  DynamicIslandDemo,
  ExposureSliderDemo,
  GridLoaderDemo,
  HoverExpandDemo,
  InfiniteSliderDemo,
  MotionLoaderDemo,
  PagePreloaderDemo,
  PinnedListDemo,
  PowerOffSlideDemo,
  ScrollProgressDemo,
  SquircleDemo,
  SwitchboardCardDemo,
} from './pages/smoothui-trading.tsx'
import { ScrubberDemo } from './pages/smoothui-scrub.tsx'
import { SymbolSearchDemo } from './pages/symbol-search.tsx'
import { OmniboxDemo } from './pages/omnibox.tsx'
import { ProximityHighlightDemo } from './pages/proximity-highlight.tsx'
import {
  ChangeSummaryDemo,
  ExperimentCardDemo,
  KpiChartDemo,
  ParallelAttemptsDemo,
  RootCauseTreeDemo,
} from './pages/affect-quant.tsx'
import { FallbackChainDemo, PlanVsActualDemo, RateLimitPlannerDemo, TraceWaterfallDemo } from './pages/affect-data.tsx'
import {
  AgentLanesDemo,
  AgentQueueDemo,
  AgentRecapDemo,
  AwaySummaryDemo,
  CostWaterfallDemo,
  DecisionTreeDemo,
  FanOutGridDemo,
  RunningNowDemo,
  ScheduledRunsDemo,
  SmartRecommendationDemo,
} from './pages/affect-agent.tsx'
import { AgentCrewDemo, AgentFleetDemo, AgentTreeDemo, FlowBuilderDemo } from './pages/affect-flow.tsx'
import { AgentRunDetailDemo, AgentRunListDemo } from './pages/agent-run.tsx'
import { AgentDrawerDemo } from './pages/agent-drawer.tsx'
import { DerivativesBoardDemo } from './pages/derivatives.tsx'
import {
  AccountEquityDemo,
  FundingRateDemo,
  OptionsChainDemo,
  OrdersTableDemo,
  PositionsTableDemo,
} from './pages/account.tsx'
import {
  AuctionStepDemo,
  FlowRaceDemo,
  MiniKCardGridDemo,
  MoveFeedDemo,
  SeatTableDemo,
  TradingDatePickerDemo,
} from './pages/cn-batch2.tsx'
import { AuctionBarCellDemo, RangeScrubberDemo, ThresholdGapDemo } from './pages/cn-batch3.tsx'
import { GroupedTableDemo, IntradaySeriesDemo, MatrixHeatDemo, PercentileBandDemo } from './pages/cn-batch4.tsx'
import { HeatTerrainDemo } from './pages/heat-terrain.tsx'
import { CandleChartDemo, IntradayChartDemo } from './pages/cn-preview-charts.tsx'
import {
  AuctionTierFilterDemo,
  BreadthDialDemo,
  LimitUpWaterfallDemo,
  LimitUpSealChartDemo,
  TurnoverForecastDemo,
} from './pages/cn-first-screen.tsx'
import {
  CalendarDemo,
  CardDemo,
  LinkDemo,
  ListBoxDemo,
  PanelDemo,
  PillDemo,
  SystemStatusDemo,
} from './pages/salt-gaps.tsx'
import { FreshnessBadgeDemo, SequenceNavDemo } from './pages/freshness.tsx'
import { RuleTipDemo, TierMarkDemo } from './pages/tier-rule.tsx'
import { SourcedNumberCardDemo } from './pages/sourced-number-card.tsx'
import { FX2A_DEMOS } from './pages/motion-effects-fx2a.tsx'
import { FX2B_DEMOS } from './pages/motion-effects-fx2b.tsx'
import { FX3A_DEMOS } from './pages/motion-effects-fx3a.tsx'
import { FX3B_DEMOS } from './pages/motion-effects-fx3b.tsx'
import { ARC_TOOLS_DEMOS } from './pages/arc-tools.tsx'
import { BreakdownCardDemo, ContributionBarDemo, UpFlatDownBarDemo } from './pages/contribution.tsx'
import { MarginalPlotDemo } from './pages/marginal-plot.tsx'
import { SHEET_DEMOS } from './pages/sheet-primitives.tsx'

import { RuleBuilderDemo } from './pages/rule-builder.tsx'
import { BatchProgressDemo, InlineConfirmDemo, OpStatusDemo } from './pages/operations.tsx'

/** 每一页的实时预览，键是 registry.ts 里的页 id（registry.test.ts 核对两边一一对应）。 */
import { NotificationCenterUsage } from './usage/NotificationCenterUsage.tsx'
import { WorkspaceLibraryUsage } from './usage/WorkspaceLibraryUsage.tsx'
import { PeriodPickerUsage } from './usage/PeriodPickerUsage.tsx'
import { OptionsSurfaceUsage } from './usage/OptionsSurfaceUsage.tsx'
import { LatencyDistributionUsage } from './usage/LatencyDistributionUsage.tsx'
import { AiInsightCardUsage } from './usage/AiInsightCardUsage.tsx'
import { DataLinkUsage } from './usage/DataLinkUsage.tsx'
import { BeeswarmUsage } from './usage/BeeswarmUsage.tsx'
import { AgentHandoffsUsage } from './usage/AgentHandoffsUsage.tsx'
import { BranchGraphUsage } from './usage/BranchGraphUsage.tsx'
import { SortableTableUsage } from './usage/SortableTableUsage.tsx'
import { ComparisonMatrixUsage } from './usage/ComparisonMatrixUsage.tsx'
import { SunburstUsage } from './usage/SunburstUsage.tsx'
import { StreamgraphUsage } from './usage/StreamgraphUsage.tsx'
export const DEMOS: Readonly<Record<string, ComponentType>> = {
  button: ButtonDemo,
  'layout-rules': LayoutRulesDemo,
  stack: StackDemo,
  cluster: ClusterDemo,
  sidebar: SidebarDemo,
  switcher: SwitcherDemo,
  grid: GridDemo,
  reel: ReelDemo,
  emphasis: EmphasisDemo,
  'emphasis-guide': EmphasisGuideDemo,
  input: InputDemo,
  select: SelectDemo,
  'multi-select': MultiSelectDemo,
  'motion-preference': MotionPreferenceDemo,
  'chip-group': ChipGroupDemo,
  checkbox: CheckboxDemo,
  switch: SwitchDemo,
  'toggle-group': ToggleGroupDemo,
  slider: SliderDemo,
  tooltip: TooltipDemo,
  popover: PopoverDemo,
  dialog: DialogDemo,
  'alert-dialog': AlertDialogDemo,
  'dropdown-menu': DropdownMenuDemo,
  'context-menu': ContextMenuDemo,
  tabs: TabsDemo,
  accordion: AccordionDemo,
  'tree-view': TreeViewDemo,
  led: LedDemo,
  lcd: LcdDemo,
  'dot-matrix': DotMatrixDemo,
  'rolling-text': RollingTextDemo,
  'text-reveal': TextRevealDemo,
  'text-swap': TextSwapDemo,
  'word-build': WordBuildDemo,
  'typewriter-text': TypewriterTextDemo,
  'scramble-text': ScrambleTextDemo,
  'text-morph': TextMorphDemo,
  'shine-text': ShineTextDemo,
  'wave-text': WaveTextDemo,
  'scroll-reveal-paragraph': ScrollRevealParagraphDemo,
  'kinetic-type-scroll': KineticTypeScrollDemo,
  'perspective-text-3d': PerspectiveText3DDemo,
  'gravity-letters': GravityLettersDemo,
  'ransom-note': RansomNoteDemo,
  badge: BadgeDemo,
  tag: TagDemo,
  code: CodeUsage,
  kbd: KbdDemo,
  'flag-mark': FlagMarkDemo,
  'shortcut-recorder': ShortcutRecorderDemo,
  hotkeys: HotkeysDemo,
  'shortcut-sheet': ShortcutSheetDemo,
  'command-palette': CommandPaletteDemo,
  'symbol-mark': SymbolMarkDemo,
  'number-input': NumberInputDemo,
  'date-time-input': DateTimeInputDemo,
  'period-picker': PeriodPickerUsage,
  'date-range-picker': DateRangePickerDemo,
  skeleton: SkeletonDemo,
  loading: LoadingDemo,
  'measured-skeleton': MeasuredSkeletonUsage,
  toast: ToastDemo,
  'toast-stack': ToastStackDemo,
  'ticker-tape': TickerTapeDemo,
  'refresh-control': RefreshControlDemo,
  'grid-summary-row': GridSummaryRowDemo,
  'copy-toast': CopyToastDemo,
  'use-undo-stack': UseUndoStackDemo,
  'link-group': LinkGroupDemo,
  alert: AlertDemo,
  progress: ProgressDemo,
  sheet: SheetDemo,
  'hover-card': HoverCardDemo,
  command: CommandDemo,
  combobox: ComboboxDemo,
  'tag-combobox': TagComboboxDemo,
  'search-field': SearchFieldDemo,
  'time-picker': TimePickerDemo,
  'color-picker': ColorPickerDemo,
  'mention-input': MentionInputDemo,
  separator: SeparatorDemo,
  'scroll-area': ScrollAreaDemo,
  field: FieldDemo,
  'change-text': ChangeTextDemo,
  'pnl-text': PnlTextDemo,
  'event-calendar': EventCalendarDemo,
  'limit-ladder': () => (
    <>
      <LimitLadderDemo />
      <LadderBreadthDemo />
      <LadderTileUsage />
      <LimitLadderContract />
    </>
  ),
  'theme-heat-matrix': ThemeHeatMatrixDemo,
  'sentiment-cycle': () => (
    <>
      <SentimentCycleDemo />
      <CycleStatsDemo />
    </>
  ),
  'reason-group-list': ReasonGroupListDemo,
  'board-strength-rank': BoardStrengthRankDemo,
  'net-buy-bar': NetBuyBarDemo,
  'two-way-rank': TwoWayRankDemo,
  'positions-table': PositionsTableDemo,
  'orders-table': OrdersTableDemo,
  'account-equity': AccountEquityDemo,
  'funding-rate': FundingRateDemo,
  'derivatives-board': DerivativesBoardDemo,
  'options-surface': OptionsSurfaceUsage,
  'latency-distribution': LatencyDistributionUsage,
  'ai-insight-card': AiInsightCardUsage,
  'data-link': DataLinkUsage,
  beeswarm: BeeswarmUsage,
  'agent-handoffs': AgentHandoffsUsage,
  'branch-graph': BranchGraphUsage,
  'sortable-table': SortableTableUsage,
  'comparison-matrix': ComparisonMatrixUsage,
  sunburst: SunburstUsage,
  streamgraph: StreamgraphUsage,
  'options-chain': OptionsChainDemo,
  'order-book': OrderBookDemo,
  'depth-chart': () => (
    <>
      <DepthChartDemo />
      <DepthMarkersContract />
    </>
  ),
  'trade-tape': TradeTapeDemo,
  'market-heatmap': MarketHeatmapDemo,
  'rating-text': RatingTextDemo,
  'technical-rating': TechnicalRatingDemo,
  'performance-strip': PerformanceStripDemo,
  // #534 搬自 KATANAview #2980。
  'period-strip': PeriodStripDemo,
  'fact-list': FactListDemo,
  'peer-cards': PeerCardsDemo,
  'key-stats': KeyStatsDemo,
  'symbol-info': SymbolInfoDemo,
  'symbol-overview': SymbolOverviewDemo,
  'cross-rates': CrossRatesDemo,
  'company-profile': CompanyProfileDemo,
  'seasonal-chart': SeasonalChartDemo,
  watchlist: WatchlistDemo,
  'market-browser': MarketBrowserDemo,
  'metric-card': MetricCardDemo,
  'distribution-bars': DistributionBarsDemo,
  'cn-basics': CnBasicsDemo,
  'streak-badge': StreakBadgeDemo,
  'limit-status': LimitStatusDemo,
  'board-mark': BoardMarkDemo,
  'theme-card': ThemeCardDemo,
  'market-pulse': () => (
    <>
      <MarketPulseDemo />
      <PulsePreviousDemo />
    </>
  ),
  'limit-up-timeline': LimitUpTimelineDemo,
  'sentiment-gauge': () => (
    <>
      <SentimentGaugeDemo />
      <GaugePreviousDemo />
    </>
  ),
  'seat-table': SeatTableDemo,
  'auction-step': AuctionStepDemo,
  'trading-date-picker': TradingDatePickerDemo,
  'flow-race': FlowRaceDemo,
  'range-scrubber': RangeScrubberDemo,
  'auction-bar-cell': AuctionBarCellDemo,
  'threshold-gap': ThresholdGapDemo,
  'intraday-series': IntradaySeriesDemo,
  // #536 搬自 KATANAview #2986 / #2981。
  'intraday-chart': IntradayChartDemo,
  'candle-chart': CandleChartDemo,
  'breadth-dial': BreadthDialDemo,
  'limit-up-waterfall': LimitUpWaterfallDemo,
  'limit-up-seal-chart': LimitUpSealChartDemo,
  'turnover-forecast': TurnoverForecastDemo,
  'auction-tier-filter': AuctionTierFilterDemo,
  'grouped-table': GroupedTableDemo,
  'matrix-heat': MatrixHeatDemo,
  'heat-terrain': HeatTerrainDemo,
  'percentile-band': PercentileBandDemo,
  'mini-k-card-grid': MiniKCardGridDemo,
  'formula-panel': FormulaPanelDemo,
  'move-feed': MoveFeedDemo,
  'decimal-field': DecimalFieldDemo,
  'quant-format': QuantFormatDemo,
  'spark-tile': () => (
    <>
      <SparkTileDemo />
      <SparkTileContract />
    </>
  ),
  meter: MeterDemo,
  'flow-gauges': FlowGaugesDemo,
  'regime-strip': RegimeStripDemo,
  'consensus-block': ConsensusBlockDemo,
  'data-grid': DataGridDemo,
  'empty-state': EmptyStateDemo,
  'panel-frame': PanelFrameDemo,
  toolbar: ToolbarDemo,
  'estimate-badge': EstimateBadgeDemo,
  'event-timeline': EventTimelineDemo,
  'news-feed': NewsFeedDemo,
  'doc-reader': DocReaderDemo,
  'filter-bar': ScreenerDemo,
  'rendering-settings': RenderingSettingsDemo,
  'side-nav': SideNavUsage,
  'text-measure': TextMeasureUsage,
  live: LiveUsage,
  'column-set-tabs': ScreenerDemo,
  'news-reader': NewsReaderDemo,
  'strategy-report': StrategyReportDemo,
  'portfolio-run-grid': PortfolioRunGridDemo,
  'replay-transport': ReplayTransportDemo,
  'run-mode-badge': RunModeBadgeDemo,
  'transmission-chain': TransmissionChainDemo,
  whiteboard: WhiteboardDemo,
  'param-scatter': ParamScatterDemo,
  'mae-mfe-scatter': MaeMfeScatterDemo,
  'underwater-chart': UnderwaterChartDemo,
  'period-returns-table': PeriodReturnsTableDemo,
  'statement-table': StatementTableDemo,
  'comps-table': CompsTableDemo,
  'valuation-band': ValuationBandDemo,
  'param-surface-heatmap': ParamSurfaceHeatmapDemo,
  'walk-forward-matrix': () => (
    <>
      <WalkForwardMatrixDemo />
      <WalkForwardContract />
    </>
  ),
  'robustness-gate': RobustnessGateDemo,
  'experiment-card': ExperimentCardDemo,
  'parallel-attempts': ParallelAttemptsDemo,
  'change-summary': ChangeSummaryDemo,
  'kpi-chart': KpiChartDemo,
  'line-chart': LineChartDemo,
  'bar-chart': BarChartDemo,
  'donut-chart': DonutChartDemo,
  'root-cause-tree': RootCauseTreeDemo,
  'trace-waterfall': TraceWaterfallDemo,
  'fallback-chain': FallbackChainDemo,
  'rate-limit-planner': RateLimitPlannerDemo,
  'plan-vs-actual': PlanVsActualDemo,
  'scheduled-runs': ScheduledRunsDemo,
  'agent-queue': AgentQueueDemo,
  'cost-waterfall': CostWaterfallDemo,
  'agent-recap': AgentRecapDemo,
  'away-summary': AwaySummaryDemo,
  'running-now': RunningNowDemo,
  'agent-lanes': AgentLanesDemo,
  'fan-out-grid': FanOutGridDemo,
  'smart-recommendation': SmartRecommendationDemo,
  'decision-tree': DecisionTreeDemo,
  'flow-builder': FlowBuilderDemo,
  'agent-tree': AgentTreeDemo,
  'agent-fleet': AgentFleetDemo,
  'agent-crew': AgentCrewDemo,
  'agent-run-detail': AgentRunDetailDemo,
  'agent-run-list': AgentRunListDemo,
  'flow-sankey': FlowSankeyDemo,
  'vintage-series': VintageSeriesDemo,
  'system-monitor': SystemMonitorDemo,
  'decision-queue': DecisionQueueDemo,
  'hypothesis-ledger': HypothesisLedgerDemo,
  'password-input': PasswordInputDemo,
  'hold-to-confirm': HoldToConfirmDemo,
  'split-button': SplitButtonDemo,
  'tag-input': TagInputDemo,
  'inline-edit': InlineEditDemo,
  'delete-button': DeleteButtonDemo,
  'notification-bell': NotificationBellDemo,
  'status-icon': StatusIconDemo,
  'ai-status': AiStatusDemo,
  'matrix-orb': MatrixOrbDemo,
  'dot-field': DotFieldDemo,
  'arcade-pixel': ArcadePixelDemo,
  'shader-reveal': ShaderRevealDemo,
  'sdf-blob-transition': SdfBlobTransitionDemo,
  'aperture-blur-transition': ApertureBlurTransitionDemo,
  'signal-motion': SignalMotionUsage,
  'chroma-blur-transition': ChromaBlurTransitionDemo,
  'aurora-curtain': AuroraCurtainDemo,
  'gravity-stars': GravityStarsDemo,
  'liquid-metal': LiquidMetalDemo,
  orb: OrbDemo,
  'pixel-flow-field': PixelFlowFieldDemo,
  'border-beam': BorderBeamDemo,
  'contour-field': ContourFieldDemo,
  'wind-field': WindFieldDemo,
  'slice-stack': SliceStackDemo,
  'chart-ground': ChartGroundDemo,
  'segment-counter': SegmentCounterDemo,
  'geometric-title': GeometricTitleDemo,
  'slash-wipe': SlashWipeDemo,
  ...FX2A_DEMOS,
  ...FX2B_DEMOS,
  ...FX3A_DEMOS,
  ...FX3B_DEMOS,
  ...ARC_TOOLS_DEMOS,
  'contribution-bar': ContributionBarDemo,
  'breakdown-card': BreakdownCardDemo,
  'up-flat-down-bar': UpFlatDownBarDemo,
  ...SHEET_DEMOS,
  'cursor-image-trail': CursorImageTrailDemo,
  'drawing-cursor': DrawingCursorDemo,
  'emboss-surface': EmbossSurfaceDemo,
  'holographic-foil': HolographicFoilDemo,
  'magnetic-field': MagneticFieldDemo,
  'parallax-layers': ParallaxLayersDemo,
  'progressive-blur': ProgressiveBlurDemo,
  'scroll-image-reveal': ScrollImageRevealDemo,
  'svg-clip-mask': SvgClipMaskDemo,
  'svg-draw-on-scroll': SvgDrawOnScrollDemo,
  'ascii-render': AsciiRenderDemo,
  'dither-image': DitherImageDemo,
  'pixel-brush-canvas': PixelBrushCanvasDemo,
  'step-player': StepPlayerDemo,
  'theme-selector': ThemeSelectorDemo,
  'code-block': CodeBlockDemo,
  'json-viewer': JsonViewerDemo,
  'web-search': WebSearchDemo,
  'task-list': TaskListDemo,
  'ai-conversation': AiConversationDemo,
  'ai-message': AiMessageDemo,
  'ai-response': AiResponseDemo,
  markdown: MarkdownDemo,
  'ai-reasoning': AiReasoningDemo,
  'ai-tool-call': AiToolCallDemo,
  'ai-diff': AiDiffDemo,
  'ai-approval': AiApprovalDemo,
  'ai-context-meter': AiContextMeterDemo,
  'ai-prompt-input': AiPromptInputDemo,
  'ai-suggestions': AiSuggestionsDemo,
  'ai-artifact': AiArtifactDemo,
  'ai-branch': AiBranchDemo,
  'ai-task-list': AiTaskListDemo,
  'agent-avatar': AgentAvatarDemo,
  'duration-picker': DurationPickerDemo,
  'use-scrubber': UseScrubberDemo,
  'brush-chart': BrushChartDemo,
  'attribution-bars': AttributionBarsDemo,
  'equity-curve': EquityCurveDemo,
  'calendar-heatmap': () => (
    <>
      <CalendarHeatmapDemo />
      <LevelCalendarDemo />
    </>
  ),
  'horizon-chart': HorizonChartDemo,
  'small-multiples': SmallMultiplesDemo,
  'series-explorer': () => (
    <>
      <SeriesExplorerDemo />
      <LevelTimelineDemo />
    </>
  ),
  sparkline: () => (
    <>
      <SparklineDemo />
      <SparklineContract />
    </>
  ),
  'mini-chart': () => (
    <>
      <MiniChartDemo />
      <MiniChartContract />
    </>
  ),
  'gauge-bar': () => (
    <>
      <GaugeBarDemo />
      <GaugeBarContract />
    </>
  ),
  treemap: () => (
    <>
      <TreemapDemo />
      <TreemapContract />
    </>
  ),
  'price-tag': PriceTagDemo,
  'quote-card': QuoteCardDemo,
  'heat-strip': HeatStripDemo,
  'range-bar': () => (
    <>
      <RangeBarDemo />
      <RangeBarTvDemo />
      <RangeBarContract />
    </>
  ),
  'rating-gauge': () => (
    <>
      <RatingGaugeDemo />
      <RatingGaugeContract />
    </>
  ),
  'rating-panel': RatingPanelDemo,
  'symbol-note': SymbolNoteDemo,
  'quote-table': QuoteTableDemo,
  'row-actions': RowActionsDemo,
  'uptime-bars': UptimeBarsDemo,
  'range-histogram-slider': RangeHistogramSliderDemo,
  'marginal-plot': MarginalPlotDemo,
  ridgeline: RidgelineDemo,
  'quantile-layers': QuantileLayersDemo,
  'slope-chart': SlopeChartDemo,
  'radar-chart': () => (
    <>
      <RadarChartDemo />
      <SentimentRadarDemo />
    </>
  ),
  'connected-scatter': ConnectedScatterDemo,
  'symbol-galaxy': SymbolGalaxyDemo,
  'status-bar': StatusBarDemo,
  splitter: SplitterDemo,
  'workspace-tabs': WorkspaceTabsDemo,
  'symbol-search': SymbolSearchDemo,
  omnibox: OmniboxDemo,
  'proximity-highlight': ProximityHighlightDemo,
  textarea: TextareaDemo,
  'radio-group': RadioGroupDemo,
  toggle: ToggleDemo,
  'checkbox-group': CheckboxGroupDemo,
  'input-group': InputGroupDemo,
  'otp-field': OtpFieldDemo,
  'morph-toggle': MorphToggleDemo,
  'morph-icon': MorphIconDemo,
  'swap-panel': SwapPanelDemo,
  'order-ticket': OrderTicketDemo,
  'position-calculator': PositionCalculatorUsage,
  'panel-tabs': PanelTabsUsage,
  'notification-center': NotificationCenterUsage,
  'workspace-library': WorkspaceLibraryUsage,
  'component-catalog': ComponentCatalogDemo,
  'strategy-launcher': StrategyLauncherDemo,
  'floating-window': FloatingWindowDemo,
  avatar: AvatarDemo,
  breadcrumb: BreadcrumbDemo,
  pagination: PaginationDemo,
  collapsible: CollapsibleDemo,
  menubar: MenubarDemo,
  'navigation-menu': NavigationMenuDemo,
  'file-tree': FileTreeDemo,
  dock: DockDemo,
  'rich-popover': RichPopoverDemo,
  'animated-file-upload': AnimatedFileUploadDemo,
  'file-import': FileImportDemo,
  'template-library': TemplateLibraryDemo,
  'expandable-cards': ExpandableCardsDemo,
  'time-machine-stack': TimeMachineStackDemo,
  'floating-navbar': FloatingNavbarDemo,
  'expandable-navbar': ExpandableNavbarDemo,
  'mac-terminal': MacTerminalDemo,
  'folder-reveal': FolderRevealDemo,
  'glass-card': GlassCardDemo,
  'glow-hover-card': GlowHoverCardDemo,
  'gooey-popover': GooeyPopoverDemo,
  'morph-surface': MorphSurfaceDemo,
  'tilt-card': TiltCardDemo,
  'animated-list': AnimatedListDemo,
  'infinite-slider': InfiniteSliderDemo,
  'dynamic-island': DynamicIslandDemo,
  'pinned-list': PinnedListDemo,
  'animated-avatar-group': AnimatedAvatarGroupDemo,
  'hover-expand': HoverExpandDemo,
  'dither-chart': DitherChartDemo,
  'count-badge': CountBadgeDemo,
  'switchboard-card': SwitchboardCardDemo,
  'animated-tags': AnimatedTagsDemo,
  'exposure-slider': ExposureSliderDemo,
  'ruler-slider': RulerSliderDemo,
  scrubber: ScrubberDemo,
  'power-off-slide': PowerOffSlideDemo,
  'animated-stepper': AnimatedStepperDemo,
  squircle: SquircleDemo,
  'grid-loader': GridLoaderDemo,
  'motion-loader': MotionLoaderDemo,
  'page-preloader': PagePreloaderDemo,
  'scroll-progress': ScrollProgressDemo,
  // #104 对照 Salt 补的七件。
  pill: PillDemo,
  'system-status': SystemStatusDemo,
  'freshness-badge': FreshnessBadgeDemo,
  'sourced-number-card': SourcedNumberCardDemo,
  'sequence-nav': SequenceNavDemo,
  // #537 搬自 KATANAview #2995。
  'tier-mark': TierMarkDemo,
  'rule-tip': RuleTipDemo,
  calendar: CalendarDemo,
  'list-box': ListBoxDemo,
  link: LinkDemo,
  card: CardDemo,
  panel: PanelDemo,
  'rule-builder': RuleBuilderDemo,
  // KatanaUI #225：Agent 档案抽屉。
  'agent-drawer': AgentDrawerDemo,
  // #485 操作反馈三件。
  'op-status': OpStatusDemo,
  'inline-confirm': InlineConfirmDemo,
  'batch-progress': BatchProgressDemo,
}

/**
 * 浮层类页的「打开的样子」（设计系统包的预览在页上的预览后面再摆一份）：Radix 的 open 加不进 Portal，高度是摆出来后在浏览器里量的（卡片里留给打开内容的高度）。
 * 页上的实时预览是触发器，打开靠点它；这里只给静态渲染用，所以不在 DEMOS 里（registry.test 的预览对账不看它）。
 */
export const OPEN_DEMOS: Readonly<Record<string, { Demo: ComponentType; height: number }>> = {
  tooltip: { Demo: TooltipOpen, height: 80 },
  popover: { Demo: PopoverOpen, height: 160 },
  dialog: { Demo: DialogOpen, height: 260 },
  'alert-dialog': { Demo: AlertDialogOpen, height: 260 },
  'dropdown-menu': { Demo: DropdownMenuOpen, height: 240 },
  'context-menu': { Demo: ContextMenuOpen, height: 220 },
  select: { Demo: SelectOpen, height: 160 },
}
