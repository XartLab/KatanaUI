# @katana-ui/react/quotes 公开 API

由 scripts/api-report.mjs 生成，别手改。152 个导出。

```ts
function ChangeText({ value: number; digits?: number; arrow?: boolean; flash?: boolean; } & Omit<ComponentProps<'span'>, 'children'>) => import("react").JSX.Element
function CodeChip({ children: ReactNode; className?: string; }) => import("react").JSX.Element
function CodeName({ children: ReactNode; className?: string; }) => import("react").JSX.Element
function CompactValue(CompactFormat & { value: number | null | undefined; unit?: string; className?: string; }) => import("react").JSX.Element | "—"
function CompanyProfile(CompanyProfileProps) => import("react").JSX.Element
type CompanyProfileFact = { id: string; label: string; value?: ReactNode; }
type CompanyProfileLabels = { more: string; less: string; empty: string; }
type CompanyProfileProps = { name: string; facts?: readonly CompanyProfileFact[]; description?: string; collapsedLines?: number; defaultExpanded?: boolean; source?: ReactNode; labels: CompanyProfileLabels; className?: string; }
function CompareBar(CompareBarProps) => import("react").JSX.Element
type CompareBarProps = { a: CompareBarSide; b: CompareBarSide; label: string; className?: string; }
type CompareBarSide = { label: string; value: number; text: string; }
type CrossRateQuote = { base: string; quote: string; rate: number; changePct: number; }
function CrossRates(CrossRatesProps) => import("react").JSX.Element
type CrossRatesLabels = { table: string; empty: string; pair?: (base: string, quote: string) => string; }
type CrossRatesProps = { currencies: readonly string[]; quotes: readonly CrossRateQuote[]; mode?: 'rates' | 'heatmap'; formatRate?: (rate: number, base: string, quote: string) => string; limit?: number; names?: Readonly<Record<string, string>>; onSelect?: (quote: CrossRateQuote) => void; labels: CrossRatesLabels; className?: string; }
type FormatPrice = (value: number) => string
function GaugeBar(GaugeBarProps) => import("react").JSX.Element
type GaugeBarClasses = Partial<Record<'root' | 'head' | 'label' | 'value' | 'track' | 'fill' | 'note' | 'segment' | 'legend', string>>
type GaugeBarProps = { label: ReactNode; value: ReactNode; unavailable?: boolean; share?: number | null; segments?: readonly GaugeSegment[]; level?: ReactNode; note?: ReactNode; classes?: GaugeBarClasses; }
const HEAT_LEVELS: 5
function HeatStrip(HeatStripProps) => import("react").JSX.Element
type HeatStripProps = { values: readonly (number | null)[]; label: string; mode?: 'sequential' | 'diverging'; max?: number; log?: boolean; cellTitle?: (value: number | null, index: number) => string; markLast?: boolean; cellWidth?: number; height?: number; className?: string; }
type KeyStatItem = { id?: string; key?: string; label: string; value?: ReactNode; unit?: string; badge?: string; }
function KeyStats(KeyStatsProps) => import("react").JSX.Element
type KeyStatsProps = { title: string; items: readonly KeyStatItem[]; onTitle?: () => void; onSelect?: (item: KeyStatItem) => void; onItem?: (item: KeyStatItem) => void; columns?: number; className?: string; }
type LegacyPeerItem = Omit<PeerItem, 'id' | 'symbol' | 'last' | 'changePct'> & { key: string; code: string; price: string; change: number; }
type LegacyQuoteRow = { id: string; name: string; symbol?: string; price: string; value?: number; percent?: string; tone?: QuoteTone; spark?: readonly number[]; sparkLabel?: string; }
type LegacyWatchlistRow = Omit<WatchlistRow, 'id' | 'symbol'> & { key: string; code: string; }
function MarketBrowser(MarketBrowserProps) => import("react").JSX.Element
type MarketBrowserLabels = { search: string; categories: string; list: string; columns: { symbol: string; last: string; change: string; }; empty: string; noResults: string; favorite: (row: MarketRow) => string; }
type MarketBrowserProps = { categories: readonly MarketCategory[]; labels: MarketBrowserLabels; formatPrice?: FormatPrice; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onQueryChange?: (query: string) => void; sort?: MarketSort | null; onSortChange?: (sort: MarketSort | null) => void; onSelect?: (row: MarketRow) => void; onToggleFavorite?: (row: MarketRow, favorite: boolean) => void; className?: string; }
type MarketCategory = { id: string; label: string; rows: readonly MarketRow[]; }
type MarketRow = QuoteRow & { favorite?: boolean; logoSrc?: string; venue?: string; assetClass?: AssetClass; keywords?: readonly string[]; }
type MarketSort = WatchlistSort & { key: 'last' | 'chgPct'; }
function MetricCard(MetricCardProps) => import("react").JSX.Element
function MetricCardGrid(MetricCardGridProps) => import("react").JSX.Element
type MetricCardGridProps = { children: ReactNode; minWidth?: number; label: string; ranges?: readonly { id?: string; key?: string; label: string; }[]; range?: string; defaultRange?: string; onRangeChange?: (key: string) => void; rangeLabel?: string; className?: string; }
type MetricCardProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & { variant?: 'card' | 'tile'; label?: string; title?: string; value: string | null; unit?: string; rollValue?: number; changePct?: number; changes?: readonly MetricChange[]; series?: readonly (number | null)[]; ranges?: readonly MetricRange[]; range?: string; defaultRange?: string; onRangeChange?: (id: string) => void; trendTone?: MetricTrendTone | 'series'; labels?: MetricCardLabels; rangeLabel?: string; sparkLabel?: string; stages?: readonly MetricStage[]; current?: number; source?: ReactNode; updatedAt?: ReactNode; threshold?: number; status?: SparkTileState; note?: ReactNode; onSelect?: () => void; loading?: ChartStatusProps['loading']; loadingText?: ChartStatusProps['loadingText']; emptyText?: ChartStatusProps['emptyText']; emptyDescription?: ChartStatusProps['emptyDescription']; error?: ChartStatusProps['error']; className?: string; }
type MetricChange = { id?: string; key?: string; label: string; value: number | null; }
type MetricRange = { id?: string; key?: string; label: string; values: readonly (number | null)[]; }
type MetricStage = { label: string; from: number; to: number; }
type MetricTrendTone = 'direction' | 'neutral' | 'inverse'
function MiniChart(MiniChartProps) => import("react").JSX.Element
type MiniChartProps = ChartStatusProps & { gaps?: SparklineProps['gaps']; symbol: string; name?: string; logoSrc?: string; badge?: string; price: number; unit?: string; digits?: number; formatPrice?: (price: number) => string; change: number; values: readonly (number | null | undefined)[]; times?: SparklineProps['times']; domain?: SparklineProps['domain']; sessions?: SparklineProps['sessions']; formatTime?: SparklineProps['formatTime']; baseline?: number; interactive?: boolean; look?: SparklineProps['look']; chartHeight?: number; live?: boolean; onSelect?: (event: MouseEvent<HTMLButtonElement>) => void; labels: { card: string; chart: string; }; className?: string; }
type ParsedSymbolList = { entries: SymbolListEntry[]; unknown: string[]; }
function PeerCards(PeerCardsProps) => import("react").JSX.Element
type PeerCardsLabels = { list: string; prev: string; next: string; compare: string; add: (item: PeerItem) => string; }
type PeerCardsProps = { items: readonly (PeerItem | LegacyPeerItem)[]; labels: PeerCardsLabels; formatPrice?: FormatPrice; onSelect?: (item: PeerItem) => void; onAdd?: (item: PeerItem) => void; onCompare?: () => void; className?: string; }
type PeerItem = Pick<QuoteRow, 'id' | 'symbol' | 'last' | 'changePct'> & { name: string; unit?: string; logoSrc?: string; }
type PerformanceItem = { id?: string; key?: string; label: string; change: number | null | undefined; }
function PerformanceStrip(PerformanceStripProps) => import("react").JSX.Element
type PerformanceStripProps = { items: readonly PerformanceItem[]; value?: string; defaultValue?: string; onValueChange?: (key: string) => void; label: string; digits?: number; className?: string; }
type PivotRow = { key: string; label: string; values: readonly (string | null | undefined)[]; }
type PivotTable = { title: string; columns: readonly string[]; rows: readonly PivotRow[]; }
function PnlText({ value: number | string | null | undefined; tone?: Tone; arrow?: boolean; flash?: boolean; as?: 'span' | 'strong'; children: ReactNode; } & Omit<ComponentProps<'span'>, 'children'>) => import("react").JSX.Element
function PriceTag(PriceTagProps) => import("react").JSX.Element
type PriceTagProps = { name?: string; last?: number; changePct?: number; formatPrice?: FormatPrice; price?: string; change?: string; tone?: QuoteTone; label?: string; className?: string; }
function QuoteCard(QuoteCardProps) => import("react").JSX.Element
type QuoteCardLabels = { spark: string; }
type QuoteCardProps = { name?: string; symbol?: string; last?: number; change?: number | string; changePct?: number; formatPrice?: FormatPrice; tone?: QuoteTone; price?: string; percent?: string; spark?: readonly number[]; labels?: QuoteCardLabels; sparkLabel?: string; footer?: ReactNode; size?: 'md' | 'sm'; onSelect?: () => void; className?: string; }
type QuoteGroup = { id: string; label: string; rows: readonly (QuoteTableRow | LegacyQuoteRow)[]; }
type QuoteRow = { id: string; symbol: string; name?: string; last: number; change: number; changePct: number; }
function QuoteStrip(QuoteStripProps) => import("react").JSX.Element
type QuoteStripProps = { label: string; items: readonly (QuoteCardProps & { id: string; })[]; className?: string; }
function QuoteTable(QuoteTableProps) => import("react").JSX.Element
type QuoteTableLabels = { columns: { name: string; trend: string; price: string; change: string; volume?: string; }; empty: string; list: string; }
type QuoteTableProps = { groups: readonly QuoteGroup[]; labels?: QuoteTableLabels; columns?: QuoteTableLabels['columns']; empty?: string; label?: string; formatPrice?: FormatPrice; locale?: string; volumeUnit?: string; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; onSelect?: (row: QuoteTableRow | LegacyQuoteRow) => void; onRow?: (row: QuoteTableRow | LegacyQuoteRow) => void; className?: string; }
type QuoteTableRow = Omit<WatchlistRow, 'flagged'> & { spark?: readonly number[]; sparkLabel?: string; volume?: number; }
type QuoteTone = Tone
function RangeBar(RangeBarProps) => import("react").JSX.Element
type RangeBarProps = { low: number | null; high: number | null; value: number | null; format?: (value: number) => string; label: string; lowLabel?: string; highLabel?: string; marker?: 'bar' | 'triangle'; title?: string; loading?: boolean; missing?: string; className?: string; }
function RatingGauge(RatingGaugeProps) => import("react").JSX.Element
type RatingGaugeProps = { score: number | null; zones: readonly [ string, string, string, string, string ]; label: string; children?: ReactNode; emptyText?: string; loading?: boolean; className?: string; }
type RatingGroup = { key: string; label: string; value: number; counts: Record<RatingVerdict, number>; }
type RatingLevel = 'strong-sell' | 'sell' | 'neutral' | 'buy' | 'strong-buy'
type RatingRow = { key: string; name: string; group?: string; reading?: string; verdict: RatingVerdict; }
function RatingText(RatingTextProps) => import("react").JSX.Element
type RatingTextProps = Omit<ComponentProps<'span'>, 'children'> & { level: RatingLevel; children: string; }
type RatingVerdict = 'sell' | 'neutral' | 'buy'
type RowAction = { key: string; label: string; icon?: ReactNode; shortcut?: string; disabled?: boolean; onSelect: () => void; }
function RowActionMenuItems({ items: readonly RowAction[]; }) => import("react").JSX.Element
function RowActions(RowActionsProps) => import("react").JSX.Element | null
type RowActionsProps = { items: readonly RowAction[]; label: string; max?: number; focusable?: boolean; role?: string; pointerOnly?: boolean; className?: string; }
function RowContextMenu(RowContextMenuProps) => import("react").JSX.Element
type RowContextMenuProps = { actionsFor?: (key: string) => readonly RowAction[]; label: string; keyAttribute?: string; children: ReactNode; }
type SparkAxis = { price?: boolean | number; time?: boolean | number; formatPrice?: (value: number) => string; formatTick?: (time: number) => string; }
function SparkTile(SparkTileProps) => import("react").JSX.Element
type SparkTileProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & ChartStatusProps & { label: string; value: string | null; unit?: string; rollValue?: number; series: readonly (number | null)[]; sparkLabel: string; trendTone?: 'series' | 'neutral'; threshold?: number; state?: SparkTileState; delta?: number; note?: ReactNode; onClick?: () => void; className?: string; }
type SparkTileState = 'normal' | 'near' | 'over'
function Sparkline(SparklineProps) => import("react").JSX.Element
type SparklineProps = ChartStatusProps & { gaps?: GapMode; values: readonly SparkValue[]; label: string; tone?: QuoteTone; variant?: SparklineVariant; baseline?: number; showLast?: boolean; lastLabel?: string; showExtremes?: boolean; extremeLabels?: readonly [ string, string ]; interactive?: boolean; format?: (value: number, index: number) => string; times?: readonly string[] | readonly number[]; domain?: readonly [ start: number, end: number ]; sessions?: readonly (readonly [ start: number, end: number ])[]; formatTime?: (time: number) => { date: string; time: string; }; axis?: SparkAxis; lastTag?: boolean; onHover?: (index: number | null) => void; volumes?: readonly SparkValue[]; volumeTone?: 'neutral' | 'updown'; curve?: SparkCurve; width?: number; height?: number; className?: string; emptyClassName?: string; look?: SparklineLook; signal?: string; projection?: boolean; projectionMode?: 'kde' | 'histogram'; annotation?: { index: number; text: string; }; meta?: { id?: string; source?: string; }; reticle?: boolean; glyphs?: 'blocks' | 'braille'; font?: 'mono' | 'dot'; rows?: number; }
type SparklineVariant = 'area' | 'line' | 'baseline' | 'bars' | 'winloss'
function SymbolInfo(SymbolInfoProps) => import("react").JSX.Element
type SymbolInfoProps = { symbol: string; name?: string; exchange?: string; logoSrc?: string; last: number; change: number; changePct: number; unit?: string; formatPrice?: FormatPrice; status?: SymbolInfoStatus; ranges?: readonly SymbolInfoRange[]; footer?: ReactNode; live?: boolean; label: string; className?: string; }
type SymbolInfoRange = { id: string; title: string; low: number; high: number; }
type SymbolInfoStatus = { tone: SeverityExt; label: string; }
type SymbolListEntry = { kind: 'symbol'; exchange: string; symbol: string; } | { kind: 'section'; name: string; }
function SymbolMark(SymbolMarkProps) => import("react").JSX.Element
type SymbolMarkProps = { symbol?: string; code?: string; name?: string; src?: string; venue?: string; assetClass?: AssetClass; size?: 'sm' | 'md' | number; className?: string; }
type SymbolMenuInput = { openChart?: SymbolSlot; addToWatchlist?: SymbolSlot; newAlert?: SymbolSlot; copyCode?: SymbolSlot; extra?: readonly RowAction[]; }
function SymbolOverview(SymbolOverviewProps) => import("react").JSX.Element
type SymbolOverviewItem = { id: string; symbol: string; name?: string; last: number; changePct: number; values: readonly number[]; times: readonly number[]; }
type SymbolOverviewLabels = { tabs: string; ranges: string; chart: string; empty: string; }
type SymbolOverviewProps = { items: readonly SymbolOverviewItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; ranges?: readonly SymbolOverviewRange[]; range?: string; defaultRange?: string; onRangeChange?: (id: string) => void; scale?: 'price' | 'percent'; chartType?: 'area' | 'line'; formatPrice?: FormatPrice; formatTime: (time: number) => string; chartHeight?: number; labels: SymbolOverviewLabels; className?: string; }
type SymbolOverviewRange = { id: string; label: string; }
const TREEMAP_H: 600
const TREEMAP_W: 1000
function TechnicalRating(TechnicalRatingProps) => import("react").JSX.Element
type TechnicalRatingLabels = { zones: readonly [ string, string, string, string, string ]; verdict: Record<RatingVerdict, string>; total: (n: number) => string; columns: { name: string; reading: string; verdict: string; }; timeframe: string; list: string; empty: string; }
type TechnicalRatingProps = { groups: readonly RatingGroup[]; rows?: readonly RatingRow[]; labels: TechnicalRatingLabels; primary?: string; pivots?: PivotTable; timeframes?: readonly TechnicalRatingTimeframe[]; value?: string; onValueChange?: (value: string) => void; timeframe?: string; onTimeframeChange?: (value: string) => void; disclaimer?: ReactNode; className?: string; }
type TechnicalRatingTimeframe = { value: string; label: string; }
type TickerItem = QuoteRow & { logo?: string; currency?: string; series?: readonly number[]; }
function TickerTape(TickerTapeProps) => import("react").JSX.Element
type TickerTapeLabels = { region: string; pause: string; resume: string; trend?: (item: TickerItem) => string; }
type TickerTapeProps = { items: readonly TickerItem[]; labels: TickerTapeLabels; formatPrice?: FormatPrice | ((value: number, item: TickerItem) => string); layout?: 'stacked' | 'inline'; mode?: 'scroll' | 'static'; speed?: number; paused?: boolean; onPausedChange?: (paused: boolean) => void; onSelect?: (item: TickerItem) => void; className?: string; }
function Treemap(TreemapProps<T>) => import("react").JSX.Element
type TreemapBlock<T> = { name: string; x0: number; y0: number; x1: number; y1: number; cells: TreemapCell<T>[]; }
type TreemapCell<T> = { data: T; x0: number; y0: number; x1: number; y1: number; }
type TreemapClasses = Partial<Record<'root' | 'bar' | 'plot' | 'group' | 'head' | 'cell' | 'name' | 'value' | 'legend', string>>
type TreemapItem<T> = { data: T; size: number; group: string; }
type TreemapLayoutOptions = { width?: number; height?: number; head?: number; }
type TreemapProps<T> = ChartStatusProps & { blocks: readonly TreemapBlock<T>[]; heads?: boolean; describe: (data: T) => { name: string; text: string; change: number | null; }; limit?: number; legendText: (step: number) => string; toolbar?: ReactNode; cellKey?: (data: T) => string; onGroup?: (name: string) => void; onSelect?: (data: T) => void; onItem?: (data: T) => void; classes?: TreemapClasses; }
function UnitValue({ children: ReactNode; unit?: string; className?: string; }) => string | number | bigint | boolean | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined
function Watchlist(WatchlistProps) => import("react").JSX.Element
type WatchlistLabels = { columns: Record<Exclude<WatchlistSortKey, 'vol'>, string> & { vol?: string; }; list: string; empty: string; flag: (row: WatchlistRow) => string; }
type WatchlistProps = { rows: readonly (WatchlistRow | LegacyWatchlistRow)[]; labels: WatchlistLabels; formatPrice?: FormatPrice; locale?: string; volumeUnit?: string; sort?: WatchlistSort | null; onSortChange?: (sort: WatchlistSort | null) => void; onSelect?: (row: WatchlistRow) => void; onRow?: (row: WatchlistRow) => void; onFlag?: (row: WatchlistRow, flagged: boolean) => void; className?: string; }
type WatchlistRow = QuoteRow & { flagged?: boolean; logoSrc?: string; volume?: number; }
type WatchlistSort = { key: WatchlistSortKey; dir: 'asc' | 'desc'; }
type WatchlistSortKey = 'symbol' | 'last' | 'chg' | 'chgPct' | 'vol'
function changedTail(string, string) => { head: string; tail: string; }
function colorStep(unknown, ?: number) => number | null
function filterMarketRows(readonly T[], string) => T[]
function formatPerformance(number | null | undefined, ?: number) => string
function formatSymbolList(readonly SymbolListEntry[]) => string
function heatLevel(number | null, number, ?: 'sequential' | 'diverging', ?: boolean) => number | null
function heatMax(readonly (number | null)[], ?: number) => number
function layoutTreemap(readonly TreemapItem<T>[], boolean, ?: TreemapLayoutOptions) => TreemapBlock<T>[]
function metricStageIndex(readonly MetricStage[], number | undefined | null) => number
function metricTrendTone(MetricTrendTone, readonly (number | null)[]) => QuoteTone
function nextSort(WatchlistSort | null, WatchlistSortKey) => WatchlistSort | null
function parseSymbolList(string) => ParsedSymbolList
const plainPrice: (number) => string
const quoteTone: (number | null | undefined) => QuoteTone
function rangeShare(number | null, number | null, number | null) => number | null
const ratingAngle: (number) => number
function ratingZone(number) => number
function rowTone(Pick<QuoteRow, 'change' | 'changePct'>) => Tone
function sortRows(readonly T[], WatchlistSort | null) => T[]
function sparkPoints(readonly number[], ?: number, ?: number, ?: readonly [ number, number ]) => string
const sparkTone: (readonly number[]) => QuoteTone
function symbolMarkLetters(string, ?: string) => string
function symbolMenu(SymbolMenuInput) => RowAction[]
```
