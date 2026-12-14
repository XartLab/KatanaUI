// SPDX-License-Identifier: MIT
// @katana-ui/react/quotes 的出口：行情套件（迷你图、报价卡与行情表、自选列表、读数卡、评级与涨跌文字）。
// 2026-11-18 G4 从 katana、quant、patterns 收拢到这里；根出口与 @katana-ui/react/quant 照旧再导出同样的名字（同一份声明）。
export { CodeChip, CodeName, CompactValue, UnitValue } from './cell-type.tsx'
export { ChangeText } from './change-text.tsx'
export {
  CompanyProfile,
  type CompanyProfileFact,
  type CompanyProfileLabels,
  type CompanyProfileProps,
} from './company-profile.tsx'
export type { CrossRateQuote } from './cross-rates-model.ts'
export { CrossRates, type CrossRatesLabels, type CrossRatesProps } from './cross-rates.tsx'
export { GaugeBar, type GaugeBarClasses, type GaugeBarProps } from './gauge-bar.tsx'
export { HEAT_LEVELS, HeatStrip, heatLevel, heatMax, type HeatStripProps } from './heat-strip.tsx'
export { KeyStats, type KeyStatItem, type KeyStatsProps } from './key-stats.tsx'
export { filterMarketRows } from './market-browser-model.ts'
export {
  MarketBrowser,
  type MarketBrowserLabels,
  type MarketBrowserProps,
  type MarketCategory,
  type MarketRow,
  type MarketSort,
} from './market-browser.tsx'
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
} from './metric-card.tsx'
export { MiniChart, type MiniChartProps } from './mini-chart.tsx'
export {
  PeerCards,
  type LegacyPeerItem,
  type PeerCardsLabels,
  type PeerCardsProps,
  type PeerItem,
} from './peer-cards.tsx'
export {
  PerformanceStrip,
  formatPerformance,
  type PerformanceItem,
  type PerformanceStripProps,
} from './performance-strip.tsx'
export { PnlText } from './pnl-text.tsx'
export { PriceTag, type PriceTagProps } from './price-tag.tsx'
export {
  QuoteCard,
  QuoteStrip,
  type QuoteCardLabels,
  type QuoteCardProps,
  type QuoteStripProps,
} from './quote-card.tsx'
export { plainPrice, rowTone, type FormatPrice, type QuoteRow } from './quote-row.ts'
export {
  QuoteTable,
  type LegacyQuoteRow,
  type QuoteGroup,
  type QuoteTableLabels,
  type QuoteTableProps,
  type QuoteTableRow,
} from './quote-table.tsx'
export { quoteTone, type QuoteTone } from './quote-tone.ts'
export {
  CompareBar,
  RangeBar,
  rangeShare,
  type CompareBarProps,
  type CompareBarSide,
  type RangeBarProps,
} from './range-bar.tsx'
export { ratingAngle, ratingZone } from './rating-gauge-model.ts'
export { RatingGauge, type RatingGaugeProps } from './rating-gauge.tsx'
export {
  RatingPanel,
  type RatingPanelGauge,
  type RatingPanelLabels,
  type RatingPanelProps,
  type RatingPanelTimeframe,
  type RatingPanelVerdict,
} from './rating-panel.tsx'
export { RatingText, type RatingLevel, type RatingTextProps } from './rating-text.tsx'
export {
  RowActionMenuItems,
  RowActions,
  RowContextMenu,
  symbolMenu,
  type RowAction,
  type RowActionsProps,
  type RowContextMenuProps,
  type SymbolMenuInput,
} from './row-actions.tsx'
export { SparkTile, type SparkTileProps, type SparkTileState } from './spark-tile.tsx'
export {
  Sparkline,
  sparkPoints,
  sparkTone,
  type SparkAxis,
  type SparklineProps,
  type SparklineVariant,
} from './sparkline.tsx'
// 对照 TradingView 小组件补缺的第二批（KatanaUI #147，KATANAview #1884）：品种报价头、多品种走势卡、交叉汇率矩阵、公司简介。
export { SymbolInfo, type SymbolInfoProps, type SymbolInfoRange, type SymbolInfoStatus } from './symbol-info.tsx'
export { formatSymbolList, parseSymbolList, type ParsedSymbolList, type SymbolListEntry } from './symbol-list.ts'
export { SymbolMark, symbolMarkLetters, type SymbolMarkProps } from './symbol-mark.tsx'
export { SymbolNote, type SymbolNoteLabels, type SymbolNoteProps } from './symbol-note.tsx'
export {
  SymbolOverview,
  type SymbolOverviewItem,
  type SymbolOverviewLabels,
  type SymbolOverviewProps,
  type SymbolOverviewRange,
} from './symbol-overview.tsx'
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
} from './technical-rating.tsx'
// 跑马灯（#77 第 5 条）。
export { TickerTape, type TickerItem, type TickerTapeLabels, type TickerTapeProps } from './ticker-tape.tsx'
export {
  colorStep,
  layoutTreemap,
  TREEMAP_H,
  TREEMAP_W,
  type TreemapBlock,
  type TreemapCell,
  type TreemapItem,
  type TreemapLayoutOptions,
} from './treemap-model.ts'
export { Treemap, type TreemapClasses, type TreemapProps } from './treemap.tsx'
export { changedTail, nextSort, sortRows, type WatchlistSort, type WatchlistSortKey } from './watchlist-model.ts'
export {
  Watchlist,
  type LegacyWatchlistRow,
  type WatchlistLabels,
  type WatchlistProps,
  type WatchlistRow,
} from './watchlist.tsx'
