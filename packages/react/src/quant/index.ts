// SPDX-License-Identifier: MIT
// @katana-ui/react/quant 的出口：量化领域的展示件与格式化函数（#1862）。只依赖包里下层（lib、primitives、patterns），不依赖行情、图表包与应用；
// 品种、价格精度、小数位、单位由调用方传最小的普通类型。纯函数另有 `@katana-ui/react/quant/format` 出口（不带 React，画布与 Worker 里用）。
// ChangeText、PnlText、RatingText、TechnicalRating、MetricCard、SparkTile、业绩条、同业卡、关键数据、自选列表 2026-11-18 搬到 src/quotes/（出口 @katana-ui/react/quotes），这里照旧再导出。
export { ChangeText } from '../quotes/change-text.tsx'
export { DecimalField, type DecimalFieldLabels, type DecimalFieldProps } from './decimal-field.tsx'
export { PnlText } from '../quotes/pnl-text.tsx'
export {
  EventCalendar,
  type CalendarItem,
  type EarningsLink,
  type EventCalendarLabels,
  type EventCalendarProps,
} from './event-calendar.tsx'
export type {
  CalendarCategory,
  DividendEvent,
  EarningsEvent,
  EarningsSession,
  EconomicEvent,
  EconomicImportance,
  EconomicCategory,
  IpoEvent,
} from './event-calendar-model.ts'
export {
  LimitLadder,
  type LadderHistory,
  type LadderDirection,
  type DownLadderLabels,
  type LadderItem,
  type LadderLevel,
  type LadderStatus,
  type LimitLadderLabels,
  type LimitLadderProps,
} from './limit-ladder.tsx'
// 两边对着排的名次表（流出 / 流入、卖 / 买）。
export {
  TwoWayRank,
  twoWayMax,
  twoWayShare,
  type TwoWayRankItem,
  type TwoWayRankProps,
  type TwoWayRankSide,
} from './two-way-rank.tsx'
// 题材热度矩阵（#11，开盘啦对照）：分档与 CalendarHeatmap 的换手视图同一条，颜色是中性浓度（不用品牌橙）。
export {
  ThemeHeatMatrix,
  type ThemeHeatCell,
  type ThemeHeatMatrixLabels,
  type ThemeHeatMatrixProps,
  type ThemeHeatPos,
  type ThemeHeatRow,
} from './theme-heat-matrix.tsx'
// 矩阵热力（#260）：行 × 列按值着色、格内写数、悬停出值与原因、行列可排序；ThemeHeatMatrix 的一般形。
export {
  MatrixHeat,
  defaultMatrixLabels,
  type MatrixHeatCell,
  type MatrixHeatColumn,
  type MatrixHeatLabels,
  type MatrixHeatProps,
  type MatrixHeatRow,
  type MatrixHeatScale,
  type MatrixHeatSort,
} from './matrix-heat.tsx'
export { matrixShade, nextMatrixSort, sortColumnsByRow, sortRowsByColumn } from './matrix-heat-model.ts'
// 热力地形（#554）：行 × 列的计数，平面热力图与能转的立体柱子两种看法，同一个镜头。
export {
  HeatTerrain,
  defaultTerrainLabels,
  type HeatTerrainLabels,
  type HeatTerrainProps,
  type HeatTerrainSelection,
  type TerrainView,
} from './heat-terrain.tsx'
// 分位带（#260，原名 ValuationBand，跟投研件的 ValuationBand 区分开改名）：一条序列叠上它自己的历史分位带，当前点标分位。
export {
  PercentileBand,
  defaultPercentileBandLabels,
  type PercentileBandLabels,
  type PercentileBandProps,
  type PercentilePoint,
} from './percentile-band.tsx'
export { percentileLevels, percentileRank } from './percentile-band-model.ts'
export {
  MarketHeatmap,
  type HeatmapColorBy,
  type HeatmapDisplayLabels,
  type HeatmapTitleMode,
  type HeatmapValueMode,
  type HeatmapItem,
  type HeatmapScheme,
  type HeatmapSizeBy,
  type MarketHeatmapLabels,
  type MarketHeatmapProps,
} from './market-heatmap.tsx'
export { RatingText, type RatingLevel, type RatingTextProps } from '../quotes/rating-text.tsx'
export {
  TechnicalRating,
  type PivotRow,
  type PivotTable,
  type RatingGroup,
  type RatingRow,
  type RatingVerdict,
  type TechnicalRatingLabels,
  type TechnicalRatingProps,
  type TechnicalRatingTimeframe,
} from '../quotes/technical-rating.tsx'
export * from '../lib/chart/format/index.ts'

// 时间序列与盈亏的件（#1917）。功能参照 Arc（uiarc.dev，2026-11-14 读），只取功能，实现原创。
export { BrushChart, BrushStrip, type BrushChartProps, type BrushLabels, type BrushStripProps } from './brush-chart.tsx'
export type { BrushWindow } from '../lib/chart/brush-model.ts'
export {
  EquityCurve,
  type EquityCurveInputPoint,
  type EquityCurveLabels,
  type EquityCurvePoint,
  type EquityCurveProps,
} from './equity-curve.tsx'
export {
  CalendarHeatmap,
  type CalendarDay,
  type CalendarEvent,
  type CalendarHeatmapProps,
} from './calendar-heatmap.tsx'
export {
  HorizonChart,
  HorizonLegend,
  type HorizonAxis,
  type HorizonChartProps,
  type HorizonLegendProps,
  type HorizonRow,
} from './horizon-chart.tsx'

// 分布与关系类的图（#1918）：功能参照 Arc（uiarc.dev，2026-11-14 读），实现原创。
export { Ridgeline, type RidgelineProps } from './ridgeline.tsx'
export {
  gaussianKde,
  ridgelines,
  ridgeStats,
  silvermanBandwidth,
  type RidgeGroup,
  type RidgeStats,
} from './ridgeline-model.ts'
export { SlopeChart, type SlopeChartProps } from './slope-chart.tsx'
export { ranks, slopeLayout, spreadLabels, type SlopeItem, type SlopeMode, type SlopeRow } from './slope-model.ts'
export { ladderBreadth, ladderDownSummary, type LadderBreadth, type LadderDownSummary } from './limit-ladder-model.ts'
export { RadarChart, type RadarChartProps, type RadarTone } from './radar-chart.tsx'
export {
  radarHasValue,
  radarLabelAnchor,
  radarAngle,
  radarPoint,
  radarRatio,
  radarShape,
  type RadarAxis,
  type RadarPoint,
  type RadarShape,
} from './radar-model.ts'
export { ConnectedScatter, type ConnectedScatterProps } from './connected-scatter.tsx'
export { scatterLayout, type ScatterPoint, type ScatterSeries } from '../lib/chart/scatter-model.ts'
export {
  QuantileLayers,
  type QuantileLayersLabels,
  type QuantileLayersProps,
  type QuantileStat,
} from './quantile-layers.tsx'
export { isMonotonic, lastFinite, layerLevel, quantileRange, sortLayers, type QuantileLayer } from './quantile-model.ts'
// 第二批（#1929）：KPI 瓦片、仪表、订单流仪表行、状态带、必要条件块。
export { SparkTile, type SparkTileProps, type SparkTileState } from '../quotes/spark-tile.tsx'
// Meter、FlowGauges、RegimeStrip、ConsensusBlock 不是量化专有，G6 挪到 blocks（体检 §2）；这里转出留一个版本，新代码从 blocks 引。
/** @deprecated Moved to `@katana-ui/react/blocks`; kept here for one version. */
export { Meter, type MeterDisplay, type MeterProps, type MeterTone } from '../blocks/meter/meter.tsx'
/** @deprecated Moved to `@katana-ui/react/blocks`; kept here for one version. */
export {
  FlowGauges,
  type FlowCellState,
  type FlowDivergenceGauge,
  type FlowDomGauge,
  type FlowGaugeData,
  type FlowGaugesProps,
  type FlowSignedGauge,
} from '../blocks/flow-gauges/flow-gauges.tsx'
/** @deprecated Moved to `@katana-ui/react/blocks`; kept here for one version. */
export {
  RegimeBand,
  RegimeStrip,
  type RegimeBandProps,
  type RegimeColor,
  type RegimeSegment,
  type RegimeState,
  type RegimeStripProps,
} from '../blocks/regime-strip/regime-strip.tsx'
/** @deprecated Moved to `@katana-ui/react/blocks`; kept here for one version. */
export {
  ConsensusBlock,
  countConsensus,
  type ConsensusBlockProps,
  type ConsensusParty,
  type ConsensusState,
  type ConsensusVerdict,
} from '../blocks/consensus-block/consensus-block.tsx'
export {
  MetricCard,
  MetricCardGrid,
  metricStageIndex,
  metricTrendTone,
  type MetricCardGridProps,
  type MetricCardProps,
  type MetricChange,
  type MetricRange,
  type MetricStage,
  type MetricTrendTone,
} from '../quotes/metric-card.tsx'
export {
  DistributionBars,
  distributionBarHeight,
  distributionTotals,
  type DistributionBarsProps,
  type DistributionBin,
  type DistributionTone,
  type DistributionTotals,
} from './distribution-bars.tsx'
export { ParamScatter, type ParamScatterProps } from './param-scatter.tsx'
export {
  bestIndex,
  moveParam,
  rampColor,
  rampPosition,
  resolveRamp,
  valueRange,
  type ParamPoint,
  type ParamRamp,
} from './param-scatter-model.ts'

// 研究报告件与优化结果件（#120，参照 MultiCharts 的策略报告、步进优化与优化报告）：件只画，数据由调用方给。
export { MaeMfeScatter, type MaeMfeScatterLabels, type MaeMfeScatterProps } from './mae-mfe-scatter.tsx'
export {
  excursionPoints,
  summarizeExcursions,
  outwardDomain,
  type ExcursionAxis,
  type ExcursionKind,
  type ExcursionPoint,
  type ExcursionSummary,
  type ExcursionTrade,
  type ExcursionUnit,
} from './mae-mfe-model.ts'
export { UnderwaterChart, type UnderwaterChartLabels, type UnderwaterChartProps } from './underwater-chart.tsx'
export { maxDrawdownSegment, underwaterShare, type DrawdownSegment, type UnderwaterPoint } from './underwater-model.ts'
export { PeriodReturnsTable, type PeriodReturnsLabels, type PeriodReturnsTableProps } from './period-returns-table.tsx'
export {
  aggregateReturns,
  compound,
  isoWeek,
  type PeriodCell,
  type PeriodRow,
  type PeriodUnit,
  type ReturnSample,
} from './period-returns-model.ts'
export {
  ParamSurfaceHeatmap,
  type ParamSurfaceHeatmapProps,
  type ParamSurfaceLabels,
  type SurfaceMetric,
  type SurfaceParam,
} from './param-surface-heatmap.tsx'
export {
  bestCell,
  isSpike,
  resolveSlice,
  sliceGrid,
  surfaceNeighborhood,
  type SurfaceGoal,
  type SurfaceGrid,
  type SurfaceNeighborhood,
  type SurfacePoint,
} from './param-surface-model.ts'
export { WalkForwardMatrix, type WalkForwardMatrixLabels, type WalkForwardMatrixProps } from './walk-forward-matrix.tsx'
export {
  annualize,
  summarizeWindows,
  type WalkForwardMode,
  type WalkForwardSummary,
  type WalkForwardWindow,
} from './walk-forward-model.ts'
export {
  RobustnessGate,
  type RobustnessCheck,
  type RobustnessGateLabels,
  type RobustnessGateProps,
} from './robustness-gate.tsx'
export {
  evaluateCheck,
  summarizeGate,
  type GateCheck,
  type GateOp,
  type GateState,
  type GateSummary,
} from './robustness-gate-model.ts'

// 参照 affectUI 补的量化件（KATANAview #1908 第一批）：实验卡、并行尝试、变化摘要、KPI 图。
export { ExperimentCard, type ExperimentCardLabels, type ExperimentCardProps } from './experiment-card.tsx'
export {
  baselineOf,
  changeVerdict,
  leaderOf,
  relativeChange,
  type ChangeVerdict,
  type ExperimentMetric,
  type ExperimentVariant,
} from './experiment-model.ts'
export { ParallelAttempts, type ParallelAttemptsLabels, type ParallelAttemptsProps } from './parallel-attempts.tsx'
export { attemptFill, bestAttempt, countAttempts, type Attempt, type AttemptStatus } from './parallel-attempts-model.ts'
export { ChangeSummary, type ChangeItem, type ChangeSummaryProps } from './change-summary.tsx'
export { KpiChart, type KpiChartProps } from './kpi-chart.tsx'
export { axisIndexes, kpiRange, normalizeValues, type KpiScale, type KpiSeries } from './kpi-chart-model.ts'

// 资金流向桑基图与按发布时间画的宏观序列（#45）。
export { FlowSankey, type FlowSankeyLabels, type FlowSankeyProps } from './flow-sankey.tsx'
export {
  layoutFlow,
  linkEnds,
  moveNode,
  neighborhood,
  type FlowKind,
  type FlowLayout,
  type FlowLayoutFailure,
  type FlowLayoutOptions,
  type FlowLink,
  type FlowNode,
  type LaidLink,
  type LaidNode,
} from './flow-sankey-model.ts'
export {
  VintageSeries,
  type VintageMode,
  type VintageSeriesLabels,
  type VintageSeriesProps,
} from './vintage-series.tsx'
export {
  knownAt,
  knownValue,
  normalizeVintages,
  revisionStats,
  vintageExtent,
  type RevisionStats,
  type VintageObservation,
  type VintageRelease,
  type VintageRow,
  type VintageStep,
} from './vintage-series-model.ts'
// 对齐 TradingView 品种页（#53，主会话 2026-11-15 实测，只取布局与功能）：业绩条、同业卡、关键数据、自选列表。
export {
  PerformanceStrip,
  formatPerformance,
  type PerformanceItem,
  type PerformanceStripProps,
} from '../quotes/performance-strip.tsx'
export {
  PeerCards,
  type LegacyPeerItem,
  type PeerCardsLabels,
  type PeerCardsProps,
  type PeerItem,
} from '../quotes/peer-cards.tsx'
export { KeyStats, type KeyStatItem, type KeyStatsProps } from '../quotes/key-stats.tsx'
export {
  Watchlist,
  type LegacyWatchlistRow,
  type WatchlistLabels,
  type WatchlistProps,
  type WatchlistRow,
} from '../quotes/watchlist.tsx'
export {
  changedTail,
  nextSort,
  sortRows,
  type WatchlistSort,
  type WatchlistSortKey,
} from '../quotes/watchlist-model.ts'
// 对照 TradingView 小组件补缺的第二批（KatanaUI #147，KATANAview #1884）：报价类四件在 src/quotes/，这里照旧再导出；季节性图是量化层自己的。
export {
  SymbolInfo,
  type SymbolInfoProps,
  type SymbolInfoRange,
  type SymbolInfoStatus,
} from '../quotes/symbol-info.tsx'
export {
  SymbolOverview,
  type SymbolOverviewItem,
  type SymbolOverviewLabels,
  type SymbolOverviewProps,
  type SymbolOverviewRange,
} from '../quotes/symbol-overview.tsx'
export { CrossRates, type CrossRatesLabels, type CrossRatesProps } from '../quotes/cross-rates.tsx'
export type { CrossRateQuote } from '../quotes/cross-rates-model.ts'
export {
  CompanyProfile,
  type CompanyProfileFact,
  type CompanyProfileLabels,
  type CompanyProfileProps,
} from '../quotes/company-profile.tsx'
export { SeasonalChart, type SeasonalChartLabels, type SeasonalChartProps } from './seasonal-chart.tsx'
export { seasonalSeries, type SeasonalPoint, type SeasonalYear } from './seasonal-model.ts'
// 投研三件之一（KATANAview #2395）：估值带，复用 QuantileLayers 的坐标与读数。财务报表表、同业对比表是 DataGrid 的预设，从 blocks 出（不把表格引擎拖进 quant）。
export { ValuationBand, type ValuationBandLabels, type ValuationBandProps } from './valuation-band.tsx'
export { Streamgraph, type StreamgraphProps } from './streamgraph.tsx'
export {
  Beeswarm,
  type BeeswarmProps,
  type BeeswarmDatum,
  type BeeswarmCategory,
  type BeeswarmMetric,
} from './beeswarm.tsx'
export { BranchGraph, type BranchGraphProps, type BranchGraphNode } from './branch-graph.tsx'
export { AgentHandoffs, type AgentHandoffsProps, type HandoffAgent, type Handoff } from './agent-handoffs.tsx'
// 通用折线、柱状、环形图（#543）：功能照 Arc，绘图区与 KpiChart 共用。
export { LineChart, type LineChartProps } from './line-chart.tsx'
export { BarChart, type BarChartProps } from './bar-chart.tsx'
export type { LinePlotOptions, XyAxis, XyChartProps, XyLegend, XyPlotOptions } from './xy-chart.tsx'
export type { BarSeries, LineSeries } from './xy-model.ts'
export {
  DonutChart,
  type DonutChartProps,
  type DonutLabels,
  type DonutLayout,
  type DonutSelection,
} from './donut-chart.tsx'
export type { DonutItem } from './donut-model.ts'
// 分段贡献条与拆解悬停卡（KatanaUI #484，来自 KATANAview c094a44 的 ContributionBar 与 LeaderCard，同一作者以 MIT 收进来）；分类色跟涨跌色放在一起时的取色顺序。
export { ContributionBar, type ContributionBarProps } from './contribution-bar.tsx'
export {
  defaultContributionBarLabels,
  describeContribution,
  formatContribution,
  layoutContribution,
  type ContributionBarLabels,
  type ContributionLayout,
  type ContributionPart,
  type ContributionSegment,
} from './contribution-model.ts'
export { BreakdownCard, type BreakdownCardProps, type BreakdownRow, type BreakdownValues } from './breakdown-card.tsx'
export { placeBreakdownCard, type BreakdownCardPlacement } from './breakdown-card-model.ts'
export { TONE_SAFE_SERIES, assignToneSafeSeries } from '../lib/chart/chart-kit/series-colors.ts'
export {
  UpFlatDownBar,
  defaultUpFlatDownBarLabels,
  upFlatDownShares,
  type UpFlatDownBarLabels,
  type UpFlatDownBarProps,
  type UpFlatDownCounts,
} from '../quotes/up-flat-down-bar.tsx'
