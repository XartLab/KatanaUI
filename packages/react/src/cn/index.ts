// SPDX-License-Identifier: MIT
// @katana-ui/react/cn 的出口：A 股件包（#110）。只放中国市场才有的概念（连板、涨停状态、板块、万亿写法、交易时段），通用件（DataGrid、GaugeBar、DistributionBars…）照常用。
// 包里不带文案语言：文字由调用方传，`cnLabelsZh` 是随包的简体中文默认，可以整份换。不带数据源与交易日历数据。
export { formatCnAmount, type CnAmountSize, type CnAmountUnits } from './format.ts'
export {
  CN_AXIS_MINUTES,
  CN_LATE_FROM,
  CN_SESSIONS,
  cnAxisPosition,
  cnPhaseOf,
  cnTradingMinutesBetween,
  formatClock,
  parseClock,
  type CnPhase,
  type CnSessionKey,
} from './session.ts'
export { cnLabelsZh } from './labels.ts'
export type {
  BoardKind,
  BoardMarkLabels,
  CnLabels,
  LimitStatusKey,
  FormulaPanelLabels,
  LimitUpSealChartLabels,
  LimitStatusLabels,
  PulseLabels,
  SentimentLabels,
  SeatTableLabels,
  AuctionStepLabels,
  AuctionTierLabels,
  BreadthDialLabels,
  LimitUpWaterfallLabels,
  TurnoverForecastLabels,
  TradingDatePickerLabels,
  FlowRaceLabels,
  MiniKCardLabels,
  MoveFeedLabels,
  RangeScrubberLabels,
  AuctionBarLabels,
  ThresholdGapLabels,
  SessionLabels,
  StreakLabels,
  ThemeCardLabels,
  TimelineLabels,
} from './labels.ts'
export { readCnValue, type CnValue } from './value.ts'
export {
  BOARD_LIMIT_PERCENT,
  LIMIT_STATUS_ORDER,
  boardKindOf,
  limitStatusText,
  limitStatusTone,
  normalizeLimitStatus,
  normalizeStreak,
  streakLevel,
  streakSortKey,
  streakText,
  type BoardInput,
  type LimitStatusValue,
  type StreakValue,
} from './badge-model.ts'
export { StreakBadge, type StreakBadgeProps } from './streak-badge.tsx'
export { LimitStatus, type LimitStatusProps } from './limit-status.tsx'
export { BoardMark, type BoardMarkProps } from './board-mark.tsx'
export {
  ThemeCard,
  ThemeCards,
  themeCardFigures,
  amountBarPercent,
  type ThemeCardData,
  type ThemeCardProps,
  type ThemeCardsProps,
  type ThemeCatalyst,
  type ThemeMember,
} from './theme-card.tsx'
export {
  MarketPulse,
  dialArc,
  pulseShare,
  type MarketPulseCounts,
  type MarketPulseProps,
  type MarketPulseReadings,
} from './market-pulse.tsx'
export {
  BREADTH_ORDER,
  breadthArc,
  breadthPercent,
  breadthPoint,
  breadthSegments,
  type BreadthCounts,
  type BreadthKey,
  type BreadthSegment,
  type BreadthShape,
} from './breadth-model.ts'
export { BreadthDial, type BreadthDialProps } from './breadth-dial.tsx'
export {
  limitUpWaterfall,
  nearestBucket,
  waterfallBucketOf,
  waterfallLevelPath,
  type LimitUpEvent,
  type LimitUpEventKind,
  type Waterfall,
  type WaterfallBucket,
} from './limit-up-waterfall-model.ts'
export { LimitUpWaterfall, type LimitUpWaterfallProps } from './limit-up-waterfall.tsx'
export { LimitUpSealChart, type LimitUpSealChartProps, type LimitUpSealRow } from './limit-up-seal-chart.tsx'
export {
  sessionProgress,
  turnoverForecast,
  type ForecastMethod,
  type TurnoverForecastResult,
  type TurnoverForecastInput,
} from './turnover-forecast-model.ts'
export { TurnoverForecast, type TurnoverForecastProps, type TurnoverForecastPoint } from './turnover-forecast.tsx'
export {
  auctionTierCounts,
  auctionTierLevel,
  auctionTierOf,
  filterByTier,
  type AuctionTier,
} from './auction-tier-model.ts'
export { AUCTION_TIER_NONE, AuctionTierFilter, type AuctionTierFilterProps } from './auction-tier-filter.tsx'
export { LimitUpTimeline, type LimitUpTimelineProps } from './limit-up-timeline.tsx'
export {
  filterByTheme,
  groupStations,
  phaseSummary,
  snakeRows,
  themeCounts,
  type SnakeRow,
  type TimelineItem,
  type TimelineOrder,
  type TimelineStation,
} from './timeline-model.ts'
export {
  SENTIMENT_EDGES,
  SENTIMENT_RINGS,
  PERCENTILE_MIN_SAMPLES,
  changeStats,
  deltaText,
  deltaTone,
  levelSegments,
  levelShares,
  historyPercentile,
  sentimentLevelRange,
  sentimentLevelStates,
  sharesOfLevels,
  signedChange,
  wholePercents,
  type LevelShares,
  type SentimentLevel,
} from './sentiment-levels.ts'
export {
  SentimentGauge,
  sentimentLevel,
  type SentimentGaugeProps,
  type SentimentPastDay,
  type SentimentReadout,
  type SentimentStats,
} from './sentiment-gauge.tsx'
export {
  AUCTION_CANCEL_CUTOFF,
  AUCTION_FROM,
  AUCTION_TO,
  auctionSteps,
  auctionSummary,
  auctionX,
  priceDomain,
  sampleSteps,
  stepPath,
  volumeBars,
  type AuctionPoint,
  type AuctionStepPoint,
  type AuctionSummary,
  type VolumeBar,
} from './auction-model.ts'
export { AuctionStep, AuctionStepSpark, type AuctionStepProps, type AuctionStepSparkProps } from './auction-step.tsx'
export {
  amountTone,
  rankSeats,
  SEAT_TAG_KINDS,
  seatKindNet,
  seatNet,
  seatTagKinds,
  seatTagOf,
  seatTotal,
  type Seat,
  type SeatSide,
  type SeatTag,
  type SeatTagKind,
  type SeatTagTable,
} from './seat-model.ts'
export { SeatTable, type SeatTableProps } from './seat-table.tsx'
export {
  latestTradingDayOnOrBefore,
  shiftTradingDay,
  tradingDayTest,
  type TradingCalendar,
  type TradingRange,
} from './trading-date-model.ts'
export { TradingDatePicker, type TradingDatePickerProps } from './trading-date-picker.tsx'
export {
  FLOW_MINUTES,
  FLOW_START,
  flowDomain,
  flowLines,
  flowPath,
  flowX,
  flowY,
  rankLines,
  spreadFlowLabels,
  type FlowLine,
  type FlowPoint,
  type FlowSeries,
} from './flow-race-model.ts'
export { FlowRace, type FlowRaceProps } from './flow-race.tsx'
export {
  candleDomain,
  candleShapes,
  candleTone,
  changeText,
  gridColumns,
  lastChange,
  validCandles,
  type Candle,
  type CandleShape,
} from './mini-k-model.ts'
export {
  MiniKCardGrid,
  MiniKline,
  type MiniKlineProps,
  type MiniKCardGridProps,
  type MiniKItem,
} from './mini-k-card-grid.tsx'
export {
  FormulaPanel,
  FormulaConditions,
  type FormulaCondition,
  type FormulaConditionsProps,
  type FormulaItem,
  type FormulaPanelProps,
} from './formula-panel.tsx'
export {
  MOVE_TYPE_TONES,
  ageOf,
  clockText,
  filterBySymbol,
  filterMoves,
  freshIds,
  mergeMoves,
  moveMain,
  moveMoment,
  movePrice,
  moveSubject,
  moveTone,
  moveValue,
  sortFeed,
  toggleType,
  typeCounts,
  type MoveAge,
  type MoveItem,
  type MoveRow,
  type MoveTone,
  type MoveTypeDef,
} from './move-feed-model.ts'
export { MoveFeed, type MoveFeedProps } from './move-feed.tsx'
export {
  SCRUB_LUNCH,
  SCRUB_TICKS,
  presetRange,
  scrubBars,
  scrubClock,
  scrubIndex,
  scrubNow,
  scrubRange,
  scrubRangeOf,
  shiftRange,
  type ScrubBar,
  type ScrubPoint,
} from './range-scrubber-model.ts'
export { RangeScrubber, type RangeScrubberProps } from './range-scrubber.tsx'
export { auctionBarShares, auctionPending, auctionRatio, type AuctionBarShares } from './auction-bar-model.ts'
export { AuctionBarCell, type AuctionBarCellProps } from './auction-bar-cell.tsx'
export { thresholdGap, thresholdState, type ThresholdGapState } from './threshold-gap-model.ts'
export { ThresholdGap, type ThresholdGapProps } from './threshold-gap.tsx'
export {
  INTRADAY_SEAM,
  intradayPoints,
  intradayRuns,
  intradayTicks,
  intradayX,
  type IntradayPlotPoint,
} from './intraday-series-model.ts'
export {
  IntradaySeries,
  defaultIntradayLabels,
  type IntradayPoint,
  type IntradaySeriesItem,
  type IntradaySeriesLabels,
  type IntradaySeriesProps,
} from './intraday-series.tsx'
// 个股分时与日 K（#536，搬自 KATANAview #2986 的个股预览与 #2981 的自选小图）：两档，default 与表格行内的 compact。
export {
  IntradayChart,
  type IntradayChartFormat,
  type IntradayChartLabels,
  type IntradayChartProps,
  type IntradayLimits,
  type IntradayMinute,
  type IntradayVariant,
} from './intraday-chart.tsx'
export {
  CandleChart,
  type CandleBar,
  type CandleChartFormat,
  type CandleChartLabels,
  type CandleChartProps,
  type CandleVariant,
} from './candle-chart.tsx'
export {
  auctionStepColumn,
  boardColumn,
  limitStatusColumn,
  streakColumn,
  type AuctionStepColumnOptions,
  type AuctionStepInput,
  type BoardColumnOptions,
  type LimitStatusColumnOptions,
  type StreakColumnOptions,
} from './grid-columns.tsx'
