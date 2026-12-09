# @katana-ui/react/quant 公开 API

由 scripts/api-report.mjs 生成，别手改。350 个导出。

```ts
function aggregateReturns(samples: readonly ReturnSample[], unit: PeriodUnit, utcOffsetMinutes?: number) => PeriodRow[]
function annualize(totalReturn: number, spanMs: number) => number | null
type Attempt = { id: string; name: string; approach?: string; status?: AttemptStatus; progress?: number; step?: string; score?: number | null; note?: string; took?: number; }
function attemptFill(attempt: Pick<Attempt, 'status' | 'progress'>) => number
type AttemptStatus = 'queued' | 'running' | 'done' | 'failed'
const AUTO_SIZE: SizeFormat
function axisIndexes(count: number) => number[]
function baselineOf(variants: readonly ExperimentVariant[]) => ExperimentVariant | null
function bestAttempt(attempts: readonly Attempt[], lowerIsBetter?: boolean) => Attempt | null
function bestCell(grid: SurfaceGrid, metric: string, goal: SurfaceGoal) => Cell | null
function bestIndex(points: readonly ParamPoint[], goal: 'max' | 'min') => number
function BrushChart(props: BrushChartProps) => import("react").JSX.Element
type BrushChartProps = ChartViewProps & ChartStatusProps & { values: readonly SeriesValue[]; label: string; formatX: (index: number) => string; formatValue: (value: number) => string; labels: BrushLabels; value?: BrushWindow; defaultValue?: BrushWindow; onValueChange?: (window: BrushWindow) => void; window?: BrushWindow; defaultWindow?: BrushWindow; onWindowChange?: (window: BrushWindow) => void; minSpan?: number; height?: number | 'fill'; brushHeight?: number; gaps?: GapMode; linkGroup?: string | null; times?: readonly number[]; className?: string; }
type BrushLabels = { start: string; end: string; window: string; }
function BrushStrip(props: BrushStripProps) => import("react").JSX.Element
type BrushStripProps = { values: readonly SeriesValue[]; value?: BrushWindow; onValueChange?: (window: BrushWindow) => void; window?: BrushWindow; onWindowChange?: (window: BrushWindow) => void; formatX: (index: number) => string; labels: BrushLabels; minSpan?: number; height?: number; gaps?: GapMode; className?: string; }
type BrushWindow = readonly [ start: number, end: number ]
type CalendarCategory = 'economic' | 'earnings' | 'dividends' | 'ipo'
type CalendarDay = { date: string; value: number | null; open?: boolean; events?: readonly CalendarEvent[]; }
type CalendarEvent = { label: string; tone?: 'normal' | 'holding' | 'high'; kind?: string; }
function CalendarHeatmap(props: CalendarHeatmapProps) => import("react").JSX.Element
type CalendarHeatmapProps = ChartStatusProps & { days: readonly CalendarDay[]; mode?: 'month' | 'year'; month?: string; from?: string; to?: string; view?: 'pnl' | 'turnover' | 'events'; today?: string; weekStart?: 0 | 1; weekdayLabels: readonly string[]; monthLabels: readonly string[]; weekLabel: (week: number) => string; closedLabel: string; formatValue: (value: number) => string; describe: (date: string, value: number | null) => string; label: string; legend?: { down: string; up: string; }; total?: { text: string; value: number; }; toolbar?: ReactNode; actionLabels: ChartActionsLabels; tableHeads: { date: string; value: string; }; onExport?: () => void; onFullscreen?: () => void; onSelect?: (date: string) => void; reveal?: boolean; emptyText?: string; className?: string; }
type CalendarItem = EconomicEvent | EarningsEvent | DividendEvent | IpoEvent
function changedTail(prev: string, next: string) => { head: string; tail: string; }
type ChangeItem = { id: string; label: string; change: string; tone: 'good' | 'bad' | 'neutral'; direction?: 'up' | 'down'; }
function ChangeSummary(props: ChangeSummaryProps) => import("react").JSX.Element
type ChangeSummaryProps = { changes: readonly ChangeItem[]; title: ReactNode; period?: ReactNode; icon?: ReactNode; empty?: string; className?: string; }
function ChangeText(props: { value: number; digits?: number; arrow?: boolean; flash?: boolean; } & Omit<ComponentProps<'span'>, 'children'>) => import("react").JSX.Element
type ChangeVerdict = 'better' | 'worse' | 'same'
function changeVerdict(change: number | null, lowerIsBetter?: boolean) => ChangeVerdict
type CompactFormat = { locale?: string; digits?: number; }
type CompactNumber = { number: string; suffix: string; }
function compactNumber(value: number, props?: CompactFormat) => CompactNumber
function compactParts(value: number, units?: QuantityUnits) => { number: string; suffix: string; }
function CompanyProfile(props: CompanyProfileProps) => import("react").JSX.Element
type CompanyProfileFact = { id: string; label: string; value?: ReactNode; }
type CompanyProfileLabels = { more: string; less: string; empty: string; }
type CompanyProfileProps = { name: string; facts?: readonly CompanyProfileFact[]; description?: string; collapsedLines?: number; defaultExpanded?: boolean; source?: ReactNode; labels: CompanyProfileLabels; className?: string; }
const compound: (values: readonly number[]) => number
function ConnectedScatter(props: ConnectedScatterProps) => import("react").JSX.Element
type ConnectedScatterProps = ChartViewProps & ChartStatusProps & { series: readonly ScatterSeries[]; label: string; axes: { x: string; y: string; }; formatX?: (value: number) => string; formatY?: (value: number) => string; xDomain?: readonly [ number, number ]; yDomain?: readonly [ number, number ]; idle?: ReactNode; emptyText?: string; legend?: ChartLegendLabels; legendPosition?: ChartLegendPosition; defaultHidden?: readonly string[]; height?: 'fill'; className?: string; }
function ConsensusBlock(props: ConsensusBlockProps) => import("react").JSX.Element
type ConsensusBlockProps = { label: string; subject?: ReactNode; intent?: ReactNode; parties: readonly ConsensusParty[]; verdict: ConsensusVerdict; verdictText: string; summary?: ReactNode; hash?: string | null; onHashClick?: () => void; stateLabels?: Partial<Record<ConsensusState, string>>; className?: string; }
type ConsensusParty = ConsensusPartyId & { label: string; state: ConsensusState; message: string; detail?: ReactNode; }
type ConsensusState = 'pass' | 'warn' | 'blocked' | 'unknown' | 'timeout' | 'stale' | 'pending'
type ConsensusVerdict = 'ok' | 'warn' | 'blocked'
function countAttempts(attempts: readonly Attempt[]) => Record<AttemptStatus, number>
function countConsensus(parties: readonly ConsensusParty[]) => { pass: number; warn: number; blocked: number; open: number; }
type CrossRateQuote = { base: string; quote: string; rate: number; changePct: number; }
function CrossRates(props: CrossRatesProps) => import("react").JSX.Element
type CrossRatesLabels = { table: string; empty: string; pair?: (base: string, quote: string) => string; }
type CrossRatesProps = { currencies: readonly string[]; quotes: readonly CrossRateQuote[]; mode?: 'rates' | 'heatmap'; formatRate?: (rate: number, base: string, quote: string) => string; limit?: number; names?: Readonly<Record<string, string>>; onSelect?: (quote: CrossRateQuote) => void; labels: CrossRatesLabels; className?: string; }
function DecimalField(props: DecimalFieldProps) => import("react").JSX.Element
type DecimalFieldLabels = { decrease: string; increase: string; }
type DecimalFieldProps = { value: string; onValueChange?: (value: string) => void; onValue?: (value: string) => void; step: string; base?: string | null; label: string; unit?: string; placeholder?: string; disabled?: boolean; readOnly?: boolean; status?: 'error' | 'warning'; labels?: DecimalFieldLabels; buttons?: DecimalFieldLabels; className?: string; } & Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'size' | 'step' | 'children' | 'className' | 'aria-label' | 'aria-invalid' | 'disabled' | 'readOnly' | 'placeholder'>
function decimalsOfTick(tick: number) => number
function distributionBarHeight(count: number | null, max: number, height: number) => number
function DistributionBars(props: DistributionBarsProps) => import("react").JSX.Element
type DistributionBarsProps = Omit<ChartStatusProps, 'emptyText'> & { bins: readonly DistributionBin[]; label: string; totals?: DistributionTotals; formatCount?: (count: number) => string; empty?: ReactNode; height?: number | 'fill'; className?: string; }
type DistributionBin = { key: string; label: ReactNode; count: number | null; tone: DistributionTone; }
type DistributionTone = GaugeTone
type DistributionTotals = Partial<Record<'up' | 'muted' | 'down', ReactNode>>
function distributionTotals(bins: readonly DistributionBin[]) => Record<'up' | 'muted' | 'down', number>
type DividendEvent = Located & { code: string; name: string; logo?: string; amount: number; currency?: string; yield?: number; payAt?: number; }
type DrawdownSegment = { peakIndex: number; troughIndex: number; recoveryIndex: number | null; depth: number; fallMs: number; recoveryMs: number | null; endIndex: number; }
type EarningsEvent = Located & { code: string; name: string; logo?: string; session?: EarningsSession; epsActual?: number; epsForecast?: number; revenueActual?: number; revenueForecast?: number; marketCap?: number; currency?: string; epsSurprise?: number; revenueSurprise?: number; }
type EarningsLink = { key: string; label: string; href?: string; onSelect?: () => void; }
type EarningsSession = 'before' | 'during' | 'after'
type EconomicCategory = 'bonds' | 'business' | 'consumer' | 'gdp' | 'government' | 'health' | 'housing' | 'labor' | 'money' | 'prices' | 'trade' | 'taxes'
type EconomicEvent = { id: string; at: number; region: string; regionName: string; flag?: string; name: string; importance: EconomicImportance; actual?: string; forecast?: string; previous?: string; category?: EconomicCategory; regionGroup?: string; description?: string; source?: string; history?: readonly number[]; nextAt?: number; }
type EconomicImportance = 1 | 2 | 3
function EquityCurve(props: EquityCurveProps) => import("react").JSX.Element | null
type EquityCurveInputPoint = Omit<EquityCurvePoint, 'equity' | 'drawdown'> & { equity: number | null; drawdown: number | null; }
type EquityCurveLabels = { drawdown: string; time: string; scale: { group: string; linear: string; log: string; }; brush: BrushLabels; actions: ChartActionsLabels; }
type EquityCurvePoint = { time: number; equity: number; drawdown: number; title: string; equityText: string; drawdownText: string; }
type EquityCurveProps = ChartStatusProps & { points: readonly EquityCurveInputPoint[]; title: string; hint?: string; name: string; benchmark?: { name: string; values: readonly (number | null)[]; }; label: string; axis: (value: number) => string; xTicks?: (start: number, end: number) => readonly { time: number; label: string; }[]; formatTime: (time: number) => string; labels: EquityCurveLabels; onValueChange?: (window: BrushWindow) => void; onWindowChange?: (window: BrushWindow) => void; onExport?: () => void; onFullscreen?: () => void; onCopyImage?: (chart: HTMLElement) => void; source?: string; gaps?: GapMode; thresholds?: readonly ChartThresholdSpec[]; linkGroup?: string | null; legend?: ChartLegendLabels; legendPosition?: ChartLegendPosition; tooltipMode?: TooltipMode; height?: number | 'fill'; annotations?: EquityCurveAnnotations; className?: string; }
function evaluateCheck(check: Pick<GateCheck, 'value' | 'threshold' | 'op'>) => GateState
function EventCalendar(props: EventCalendarProps) => import("react").JSX.Element
type EventCalendarLabels = { list: string; empty: string; nav: { today: string; prevWeek: string; nextWeek: string; pickDate: string; week: string; }; categoryGroup: string; category: Record<CalendarCategory, string>; highOnly: string; economicCategory: { label: string; all: string; items: Record<EconomicCategory, string>; }; countries: { all: string; count: (n: number) => string; title: string; search: string; entireWorld: string; top: string; empty: string; otherGroup: string; cancel: string; apply: string; }; today: string; now: string; importance: (level: EconomicImportance) => string; columns: { actual: string; forecast: string; previous: string; }; earningsColumns: { epsEstimate: string; epsActual: string; epsSurprise: string; revenueEstimate: string; revenueActual: string; revenueSurprise: string; marketCap: string; }; dividendColumns: { amount: string; yield: string; payDate: string; }; ipoColumns: { exchange: string; priceRange: string; shares: string; dealSize: string; status: string; }; session: Record<EarningsSession, string>; countdown: (minutes: number) => string; dayTitle: (day: string) => string; count: (n: number) => string; detail: { description: string; source: string; history: string; historyLabel: (n: number) => string; nextRelease: string; }; rowActions: string; rowMenu: string; }
type EventCalendarProps = { events: readonly EconomicEvent[]; earnings?: readonly EarningsEvent[]; dividends?: readonly DividendEvent[]; ipos?: readonly IpoEvent[]; labels: EventCalendarLabels; now: number; timeZone: string; locale: string; defaultDay?: string; defaultCategory?: CalendarCategory; topRegions?: readonly string[]; rowActions?: (event: CalendarItem, category: CalendarCategory) => readonly RowAction[]; earningsLinks?: (event: EarningsEvent) => readonly EarningsLink[]; className?: string; }
type ExcursionAxis = 'mae' | 'mfe'
type ExcursionKind = 'win' | 'loss' | 'flat'
type ExcursionPoint = { id: string; index: number; x: number; y: number; kind: ExcursionKind; }
function excursionPoints(trades: readonly ExcursionTrade[], axis: ExcursionAxis, unit: ExcursionUnit) => ExcursionPoint[]
type ExcursionSummary = { count: number; wins: number; losses: number; flats: number; meanWinX: number | null; meanLossX: number | null; }
type ExcursionTrade = { id: string; pnl: number; pnlPct: number; mae: number; maePct: number; mfe: number; mfePct: number; }
type ExcursionUnit = 'amount' | 'percent'
function ExperimentCard(props: ExperimentCardProps) => import("react").JSX.Element
type ExperimentCardLabels = { metric: string; variants: string; baseline: string; leader: string; hint: string; preview: (variant: ExperimentVariant, value: string) => string; picked: (variant: ExperimentVariant) => string; action: (variant: ExperimentVariant) => string; samples: (count: number) => string; confidence: (confidence: number) => string; missing: string; empty: string; }
type ExperimentCardProps = { title: ReactNode; label: string; variants: readonly ExperimentVariant[]; metrics: readonly ExperimentMetric[]; metric?: string; defaultMetric?: string; onMetricChange?: (metricId: string) => void; winner?: string | null; defaultWinner?: string | null; onWinnerChange?: (winnerId: string | null) => void; onAction?: (variant: ExperimentVariant) => void; status?: { label: string; tone: Severity; }; note?: ReactNode; formatChange?: (change: number) => string; labels: ExperimentCardLabels; source?: string; className?: string; }
type ExperimentMetric = { id: string; label: string; format?: (value: number) => string; lowerIsBetter?: boolean; }
type ExperimentVariant = { id: string; badge: string; name: string; values: Readonly<Record<string, number | null>>; control?: boolean; samples?: number; confidence?: number; }
type FlowCellState = 'off' | 'on' | 'ok' | 'warn'
type FlowDivergenceGauge = { kind: 'divergence'; id: string; title: string; rows: readonly { window: string; cells: readonly FlowCellState[] | null; summary: string; }[]; note?: ReactNode; }
type FlowDomGauge = { kind: 'dom'; id: string; title: string; bids: readonly number[]; asks: readonly number[]; summary: string; note?: ReactNode; }
type FlowGaugeData = FlowSignedGauge | FlowDomGauge | FlowDivergenceGauge
function FlowGauges(props: FlowGaugesProps) => import("react").JSX.Element
type FlowGaugesProps = ChartStatusProps & { gauges: readonly FlowGaugeData[]; label: string; labels?: FlowGaugesLabels; naText?: string; estimateText?: string; className?: string; }
type FlowKind = 'flow' | 'revaluation'
type FlowLayout = { ok: true; nodes: LaidNode[]; links: LaidLink[]; total: number; dropped: number; columns: number; }
type FlowLayoutFailure = { ok: false; reason: 'empty' | 'cycle'; }
type FlowLayoutOptions = { width: number; height: number; top?: number; bottom?: number; nodeWidth?: number; nodePadding?: number; showRevaluation?: boolean; }
type FlowLink = { id?: string; source: string; target: string; value: number; kind?: FlowKind; note?: string; }
type FlowNode = { id: string; label: string; column?: number; color?: string; }
function FlowSankey(props: FlowSankeyProps) => import("react").JSX.Element
type FlowSankeyLabels = { chart: string; flow: string; revaluation: string; showRevaluation: string; amount: string; shareOfSource: string; shareOfTotal: string; inflow: string; outflow: string; revalIn: string; revalOut: string; empty: string; cycle: string; }
type FlowSankeyProps = ChartViewProps & ChartStatusProps & { nodes: readonly FlowNode[]; links: readonly FlowLink[]; labels: FlowSankeyLabels; columnLabels?: readonly string[]; formatValue?: (value: number) => string; formatShare?: (ratio: number) => string; height?: number; className?: string; badge?: ReactNode; }
type FlowSignedGauge = { kind: 'pressure' | 'priceChange'; id: string; title: string; value: number | null; valueText: string; note?: ReactNode; estimated?: boolean; }
function formatCompact(value: number, units?: QuantityUnits) => string
function formatCompactNumber(value: number, format?: CompactFormat) => string
function formatCount(value: number, abbreviate: boolean) => string
function formatPercentChange(value: number, digits?: number) => string
function formatPerformance(value: number | null | undefined, digits?: number) => string
function formatPrice(value: number, props?: PriceFormat) => string
function formatQuantity(value: number, units: QuantityUnits, props?: SizeFormat) => string
function formatVolume(value: number) => string
type GateCheck = { id: string; name: string; value: number | null; threshold: number; op: GateOp; }
type GateOp = 'gte' | 'gt' | 'lte' | 'lt'
type GateState = 'pass' | 'fail' | 'unknown'
type GateSummary = { total: number; passed: number; failed: number; unknown: number; open: boolean; }
function gaussianKde(values: readonly number[], xs: readonly number[], bandwidth: number) => number[]
type HeatmapColorBy = { key: string; label: string; unit?: string; digits?: number; format?: (value: number) => string; step?: number; }
type HeatmapDisplayLabels = { logo: string; title: { label: string; none: string; code: string; name: string; }; value: { label: string; none: string; price: string; size: string; change: string; }; }
type HeatmapItem = HeatmapItemFields & ({ symbol: string; code?: string; } | { symbol?: undefined; code: string; })
type HeatmapScheme = 'classic' | 'mono'
type HeatmapSizeBy = { key: string; label: string; equal?: boolean; format?: (value: number) => string; }
type HeatmapTitleMode = 'none' | 'code' | 'name'
type HeatmapValueMode = 'none' | 'price' | 'size' | 'change'
function HorizonChart(props: HorizonChartProps) => import("react").JSX.Element
type HorizonChartProps = SeriesTableViewProps & ChartStatusProps & { rows: readonly HorizonRow[]; label: string; formatValue: (value: number) => string; formatX?: (index: number) => string; bands?: number; scale?: 'shared' | 'row'; max?: number; rowHeight?: number; tooltipMode?: TooltipMode; gaps?: GapMode; linkGroup?: string | null; times?: readonly number[]; className?: string; }
type HorizonRow = { key: string; label: string; values: readonly (number | null)[]; }
type IpoEvent = Located & { code?: string; name: string; logo?: string; exchange?: string; priceLow?: number; priceHigh?: number; shares?: number; dealSize?: number; status?: string; }
function isMonotonic(layers: readonly QuantileLayer[]) => boolean
function isoWeek(time: number, utcOffsetMinutes?: number) => { year: number; week: number; }
const isSpike: (stable: SurfaceNeighborhood, threshold: number) => boolean
type KeyStatItem = { id?: string; key?: string; label: string; value?: ReactNode; unit?: string; badge?: string; }
function KeyStats(props: KeyStatsProps) => import("react").JSX.Element
type KeyStatsProps = { title: string; items: readonly KeyStatItem[]; onTitle?: () => void; onSelect?: (item: KeyStatItem) => void; onItem?: (item: KeyStatItem) => void; columns?: number; className?: string; }
function knownAt(row: VintageRow, asOf: number) => VintageStep | null
function knownValue(row: VintageRow, asOf?: number) => VintageStep | null
function KpiChart(props: KpiChartProps) => import("react").JSX.Element
type KpiChartProps = { title: string; label: string; value?: string; delta?: number | null; formatDelta?: (delta: number) => string; labels: readonly string[]; tooltipLabels?: readonly string[]; series: readonly KpiSeries[]; scale?: KpiScale; format?: (value: number) => string; index?: number | null; onIndexChange?: (index: number | null) => void; defaultIndex?: number; emptyText: string; emptyDescription?: string; loading?: boolean; loadingText?: string; error?: { title: string; description?: string; detail?: string; retryLabel?: string; onRetry?: () => void; }; legend?: ChartLegendLabels; legendPosition?: ChartLegendPosition; tooltipMode?: TooltipMode; gaps?: GapMode; linkGroup?: string | null; times?: readonly number[]; footer?: string; height?: number | 'fill'; className?: string; }
function kpiRange(series: readonly KpiSeries[], scale: KpiScale) => Domain
type KpiScale = 'shared' | 'normalized'
type KpiSeries = { key: string; label: string; values: readonly (number | null)[]; color?: string; format?: (value: number) => string; unit?: string; }
type LadderItem = { code: string; name: string; change: number; firstSeal?: string; sealAmount?: number; opens?: number; industry?: string; logo?: string; status: LadderStatus; }
type LadderLevel = { board: number; promoted?: [ number, number ]; items: readonly LadderItem[]; }
type LadderStatus = 'sealed' | 'broken' | 'down' | 'none'
type LaidLink = { id: string; source: string; target: string; kind: FlowKind; value: number; note?: string; width: number; d: string; shareOfSource: number | null; shareOfTotal: number | null; }
type LaidNode = FlowNode & { x0: number; x1: number; y0: number; y1: number; layer: number; flowIn: number; flowOut: number; revalIn: number; revalOut: number; share: number | null; }
function lastFinite(values: readonly (number | null)[]) => number
function layerLevel(index: number, count: number) => number
function layoutFlow(nodes: readonly FlowNode[], links: readonly FlowLink[], props: FlowLayoutOptions) => FlowLayout | FlowLayoutFailure
function leaderOf(variants: readonly ExperimentVariant[], metric: Pick<ExperimentMetric, 'id' | 'lowerIsBetter'>) => ExperimentVariant | null
type LegacyPeerItem = Omit<PeerItem, 'id' | 'symbol' | 'last' | 'changePct'> & { key: string; code: string; price: string; change: number; }
type LegacyWatchlistRow = Omit<WatchlistRow, 'id' | 'symbol'> & { key: string; code: string; }
function LimitLadder(props: LimitLadderProps) => import("react").JSX.Element
type LimitLadderLabels = { board: string; promoted: (done: number, total: number) => string; count: (n: number) => string; status: Record<LadderStatus, string>; columns: { name: string; change: string; firstSeal: string; sealAmount: string; opens: string; industry: string; }; sealUnit?: string; summary: { sealed: string; highest: string; promoteRate: string; }; list: string; empty: string; rowActions?: string; rowMenu?: string; }
type LimitLadderProps = { levels: readonly LadderLevel[]; labels: LimitLadderLabels; selected?: string | null; onSelect?: (item: LadderItem) => void; locale?: string; rowActions?: (item: LadderItem) => readonly RowAction[]; loading?: boolean; loadingText?: string; error?: ChartErrorInfo; className?: string; }
function linkEnds(link: Pick<LaidLink, 'id' | 'source' | 'target'>) => { nodes: Set<string>; links: Set<string>; }
function MaeMfeScatter(props: MaeMfeScatterProps) => import("react").JSX.Element
type MaeMfeScatterLabels = { axisGroup: string; mae: string; mfe: string; unitGroup: string; amount: string; percent: string; pnl: string; win: string; loss: string; meanWin: string; meanLoss: string; idle: string; empty?: string; }
type MaeMfeScatterProps = ChartViewProps & Omit<ChartStatusProps, 'emptyText'> & { trades: readonly ExcursionTrade[]; label: string; axis?: ExcursionAxis; onAxisChange?: (axis: ExcursionAxis) => void; unit?: ExcursionUnit; onUnitChange?: (unit: ExcursionUnit) => void; formatAmount: (value: number) => string; formatPercent: (value: number) => string; labels: MaeMfeScatterLabels; legend?: ChartLegendLabels; legendPosition?: ChartLegendPosition; height?: 'fill'; className?: string; }
function MarketHeatmap(props: MarketHeatmapProps) => import("react").JSX.Element
type MarketHeatmapLabels = { sizeBy: string; colorBy: string; view: string; grouped: string; flat: string; all: string; other: string; price: string; group: string; summary: { count: string; up: string; down: string; }; segment: (range: string) => string; list: string; empty: string; cellMenu?: string; display?: HeatmapDisplayLabels; fullscreen?: string; copyImage?: string; dataset?: string; openInScreener?: string; }
type MarketHeatmapProps = Omit<ChartStatusProps, 'emptyText'> & { items: readonly HeatmapItem[]; sizeBy: readonly HeatmapSizeBy[]; colorBy: readonly HeatmapColorBy[]; labels: MarketHeatmapLabels; defaultSizeBy?: string; defaultColorBy?: string; defaultGrouped?: boolean; scheme?: HeatmapScheme; formatPrice?: (value: number) => string; selected?: string | null; onSelect?: (code: string) => void; cellActions?: (item: HeatmapEntry) => readonly RowAction[]; toolbar?: 'dropdowns' | 'segments'; datasets?: readonly { key: string; label: string; }[]; dataset?: string; onDatasetChange?: (key: string) => void; onOpenInScreener?: () => void; onCopyImage?: (chart: HTMLElement) => void; className?: string; }
function maxDrawdownSegment(points: readonly UnderwaterPoint[]) => DrawdownSegment | null
function Meter(props: MeterProps) => import("react").JSX.Element
type MeterDisplay = 'bar' | 'sync' | 'gauge'
type MeterProps = { label: ReactNode; value: number; max?: number; valueText?: string; tone?: SeverityExt; display?: MeterDisplay; mark?: number; markLabel?: string; warnAt?: number; hardAt?: number; limitLabels?: { warn?: string; hard?: string; }; className?: string; }
type MeterTone = 'accent' | 'ok' | 'warn' | 'danger' | 'off' | 'neutral'
function MetricCard(props: MetricCardProps) => import("react").JSX.Element
function MetricCardGrid(props: MetricCardGridProps) => import("react").JSX.Element
type MetricCardGridProps = { children: ReactNode; minWidth?: number; label: string; ranges?: readonly { id?: string; key?: string; label: string; }[]; range?: string; defaultRange?: string; onRangeChange?: (key: string) => void; rangeLabel?: string; className?: string; }
type MetricCardProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & { variant?: 'card' | 'tile'; label?: string; title?: string; value: string | null; unit?: string; rollValue?: number; changePct?: number; changes?: readonly MetricChange[]; series?: readonly (number | null)[]; ranges?: readonly MetricRange[]; range?: string; defaultRange?: string; onRangeChange?: (id: string) => void; trendTone?: MetricTrendTone | 'series'; labels?: MetricCardLabels; rangeLabel?: string; sparkLabel?: string; stages?: readonly MetricStage[]; current?: number; source?: ReactNode; updatedAt?: ReactNode; threshold?: number; status?: SparkTileState; note?: ReactNode; onSelect?: () => void; loading?: ChartStatusProps['loading']; loadingText?: ChartStatusProps['loadingText']; emptyText?: ChartStatusProps['emptyText']; emptyDescription?: ChartStatusProps['emptyDescription']; error?: ChartStatusProps['error']; className?: string; }
type MetricChange = { id?: string; key?: string; label: string; value: number | null; }
type MetricRange = { id?: string; key?: string; label: string; values: readonly (number | null)[]; }
type MetricStage = { label: string; from: number; to: number; }
function metricStageIndex(stages: readonly MetricStage[], value: number | undefined | null) => number
type MetricTrendTone = 'direction' | 'neutral' | 'inverse'
function metricTrendTone(trend: MetricTrendTone, values: readonly (number | null)[]) => QuoteTone
function moveNode(nodes: readonly Pick<LaidNode, 'id' | 'layer' | 'y0' | 'y1'>[], links: readonly Pick<LaidLink, 'source' | 'target'>[], from: string, key: string) => string | null
function moveParam(xy: readonly { x: number; y: number; }[], from: number, key: string) => number | null
function neighborhood(links: readonly Pick<LaidLink, 'id' | 'source' | 'target'>[], nodeId: string) => { nodes: Set<string>; links: Set<string>; }
function nextSort(current: WatchlistSort | null, key: WatchlistSortKey) => WatchlistSort | null
function normalizeValues(values: readonly (number | null)[]) => number[]
function normalizeVintages(observations: readonly VintageObservation[]) => VintageRow[]
function outwardDomain(lo: number, hi: number, count?: number, pad?: number) => { domain: [ number, number ]; ticks: number[]; }
function ParallelAttempts(props: ParallelAttemptsProps) => import("react").JSX.Element
type ParallelAttemptsLabels = { status: Record<AttemptStatus, string>; best: string; use: string; picked: string; counts: (counts: Record<AttemptStatus, number>) => string; empty: string; }
type ParallelAttemptsProps = Omit<ChartStatusProps, 'emptyText'> & { attempts: readonly Attempt[]; title: ReactNode; task?: ReactNode; label: string; picked?: string | null; onPick?: (attempt: Attempt) => void; lowerIsBetter?: boolean; formatScore?: (score: number) => string; formatTook?: (ms: number) => string; labels: ParallelAttemptsLabels; source?: string; className?: string; }
type ParamPoint = { id: string; x: number; y: number; value: number | null; }
type ParamRamp = 'auto' | 'sequential' | 'diverging'
function ParamScatter(props: ParamScatterProps) => import("react").JSX.Element
type ParamScatterProps = ChartViewProps & ChartStatusProps & { points: readonly ParamPoint[]; label: string; axes: { x: string; y: string; }; valueName: string; formatX?: (value: number) => string; formatY?: (value: number) => string; formatValue?: (value: number) => string; goal?: 'max' | 'min'; ramp?: ParamRamp; bestLabel: string; jumpLabel: string; noValue: string; idle: ReactNode; selected?: string | null; onSelect?: (id: string | null) => void; extra?: (point: ParamPoint) => ReactNode; emptyText?: string; height?: 'fill'; className?: string; }
function ParamSurfaceHeatmap(props: ParamSurfaceHeatmapProps) => import("react").JSX.Element
type ParamSurfaceHeatmapProps = Omit<ChartStatusProps, 'emptyText'> & { points: readonly SurfacePoint[]; params: readonly SurfaceParam[]; metrics: readonly SurfaceMetric[]; label: string; axes?: readonly [ string, string ]; onAxesChange?: (axes: [ string, string ]) => void; metric?: string; onMetricChange?: (metric: string) => void; slice?: Readonly<Record<string, number>>; onSliceChange?: (slice: Record<string, number>) => void; radius?: number; spikeBelow?: number; formatRatio: (value: number) => string; labels: ParamSurfaceLabels; source?: ReactNode; className?: string; }
type ParamSurfaceLabels = { xAxis: string; yAxis: string; metric: string; slice: string; best: string; spike: string; cell: string; neighborhood: string; neighbors: string; mean: string; variance: string; retention: string; noValue: string; missing: string; idle: string; empty: string; }
function PeerCards(props: PeerCardsProps) => import("react").JSX.Element
type PeerCardsLabels = { list: string; prev: string; next: string; compare: string; add: (item: PeerItem) => string; }
type PeerCardsProps = { items: readonly (PeerItem | LegacyPeerItem)[]; labels: PeerCardsLabels; formatPrice?: FormatPrice; onSelect?: (item: PeerItem) => void; onAdd?: (item: PeerItem) => void; onCompare?: () => void; className?: string; }
type PeerItem = Pick<QuoteRow, 'id' | 'symbol' | 'last' | 'changePct'> & { name: string; unit?: string; logoSrc?: string; }
type PerformanceItem = { id?: string; key?: string; label: string; change: number | null | undefined; }
function PerformanceStrip(props: PerformanceStripProps) => import("react").JSX.Element
type PerformanceStripProps = { items: readonly PerformanceItem[]; value?: string; defaultValue?: string; onValueChange?: (key: string) => void; label: string; digits?: number; className?: string; }
type PeriodCell = { value: number; count: number; }
type PeriodReturnsLabels = { unitGroup: string; month: string; quarter: string; week: string; year: string; total: string; monthNames: readonly string[]; quarterNames: readonly string[]; weekName: (week: number) => string; idle: string; empty: string; }
function PeriodReturnsTable(props: PeriodReturnsTableProps) => import("react").JSX.Element
type PeriodReturnsTableProps = Omit<ChartStatusProps, 'emptyText'> & { samples: readonly ReturnSample[]; label: string; unit?: PeriodUnit; onUnitChange?: (unit: PeriodUnit) => void; utcOffsetMinutes?: number; formatPercent: (value: number) => string; formatPeriod: (year: number, unit: PeriodUnit, column: number) => string; scaleLimit?: number; labels: PeriodReturnsLabels; source?: string; className?: string; }
type PeriodRow = { year: number; cells: (PeriodCell | null)[]; total: number; }
type PeriodUnit = 'month' | 'quarter' | 'week'
type PivotRow = { key: string; label: string; values: readonly (string | null | undefined)[]; }
type PivotTable = { title: string; columns: readonly string[]; rows: readonly PivotRow[]; }
function PnlText(props: { value: number | string | null | undefined; tone?: Tone; arrow?: boolean; flash?: boolean; as?: 'span' | 'strong'; children: ReactNode; } & Omit<ComponentProps<'span'>, 'children'>) => import("react").JSX.Element
type PriceFallback = { maxFraction: number; } | { significant: number; }
interface PriceFormat { precision?: number | null; tick?: number; fallback?: PriceFallback; }
type QuantileLayer = { rank: number; label: string; points: readonly (number | null)[]; }
function QuantileLayers(props: QuantileLayersProps) => import("react").JSX.Element
type QuantileLayersLabels = { chart: string; actions: ChartActionsLabels; x: string; layers: string; table: string; monotonicPass: string; monotonicFail: string; monotonic: string; tooMany: string; }
type QuantileLayersProps = ChartStatusProps & { layers: readonly QuantileLayer[]; longShort: readonly (number | null)[]; longShortLabel: string; labels: QuantileLayersLabels; formatValue: (value: number) => ChartValueText; formatX: (index: number) => string; monotonic?: boolean; stats: readonly QuantileStat[]; source?: ReactNode; title?: ReactNode; height?: number | 'fill'; tooltipMode?: TooltipMode; gaps?: GapMode; linkGroup?: string | null; times?: readonly number[]; onExport?: () => void; onFullscreen?: () => void; onCopyImage?: (chart: HTMLElement) => void; className?: string; }
function quantileRange(layers: readonly QuantileLayer[], longShort: readonly (number | null)[]) => [ number, number ]
type QuantileStat = { key: string; label: string; value: string; }
type QuantityUnits = 'base' | 'usd'
const radarAngle: (index: number, count: number) => number
type RadarAxis = { key: string; label: string; value: number | null; }
function RadarChart(props: RadarChartProps) => import("react").JSX.Element
type RadarChartProps = ChartStatusProps & Partial<ChartViewProps> & { axes: readonly RadarAxis[]; label: string; max?: number; rings?: readonly number[]; seriesLabel?: string; compare?: { label: string; values: Readonly<Record<string, number | null | undefined>>; }; formatValue?: (value: number) => string; missingText?: string; describe?: (axis: RadarAxis, compare: number | null) => string; center?: ReactNode; tone?: RadarTone; idle?: ReactNode; note?: ReactNode; className?: string; }
const radarHasValue: (value: number | null | undefined) => value is number
function radarLabelAnchor(index: number, count: number) => 'start' | 'middle' | 'end'
type RadarPoint = { x: number; y: number; }
function radarPoint(index: number, count: number, ratio: number, cx: number, cy: number, r: number) => RadarPoint
const radarRatio: (value: number, max: number) => number
type RadarShape = { closed: boolean; runs: { indexes: number[]; points: RadarPoint[]; }[]; }
function radarShape(values: readonly (number | null | undefined)[], max: number, cx: number, cy: number, r: number) => RadarShape
type RadarTone = 'accent' | 'up' | 'down' | 'flat' | 'warn'
function rampColor(position: number, ramp: 'sequential' | 'diverging') => string
function rampPosition(value: number, range: { min: number; max: number; }, ramp: 'sequential' | 'diverging') => number
function ranks(values: readonly number[]) => number[]
type RatingGroup = { key: string; label: string; value: number; counts: Record<RatingVerdict, number>; }
type RatingLevel = 'strong-sell' | 'sell' | 'neutral' | 'buy' | 'strong-buy'
type RatingRow = { key: string; name: string; group?: string; reading?: string; verdict: RatingVerdict; }
function RatingText(props: RatingTextProps) => import("react").JSX.Element
type RatingTextProps = Omit<ComponentProps<'span'>, 'children'> & { level: RatingLevel; children: string; }
type RatingVerdict = 'sell' | 'neutral' | 'buy'
function RegimeBand(props: RegimeBandProps) => import("react").JSX.Element
type RegimeBandProps = { segments: readonly RegimeSegment[]; states: readonly RegimeState[]; scale?: (time: number) => number; activeState?: string | null; label: string; describe?: (segment: RegimeSegment, state: RegimeState) => string; crossAt?: number | null; className?: string; }
type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7
type RegimeSegment = { from: number; to: number; state: string; estimated?: boolean; }
type RegimeState = { id: string; name: string; color: RegimeColor; tone?: Severity; detail?: string; }
function RegimeStrip(props: RegimeStripProps) => import("react").JSX.Element
type RegimeStripProps = RegimeBandProps & ChartStatusProps & { linkGroup?: string | null; current?: string; labels?: RegimeStripLabels; currentText?: string; estimateText?: string; onSelect?: (state: RegimeState | null) => void; onPickState?: (state: string | null) => void; title?: ReactNode; }
function relativeChange(value: number | null | undefined, base: number | null | undefined) => number | null
function resolveRamp(ramp: ParamRamp, range: { min: number; max: number; } | null) => 'sequential' | 'diverging'
function resolveSlice(points: readonly SurfacePoint[], paramKeys: readonly string[], axes: readonly [ string, string ], fixed: Readonly<Record<string, number>>) => Record<string, number>
type ReturnSample = { time: number; value: number; }
type RevisionStats = { revised: number; meanAbs: number | null; bias: number | null; largest: { period: number; revision: number; } | null; }
function revisionStats(rows: readonly VintageRow[]) => RevisionStats
type RidgeGroup = { id: string; label: string; values: readonly number[]; }
function Ridgeline(props: RidgelineProps) => import("react").JSX.Element
type RidgelineProps = ChartViewProps & ChartStatusProps & { groups: readonly RidgeGroup[]; label: string; describe: (group: RidgeGroup, stats: RidgeStats) => string; formatValue?: (value: number) => string; baseline?: number; domain?: readonly [ number, number ]; bandwidth?: number; rowHeight?: number; overlap?: number; idle?: ReactNode; className?: string; }
function ridgelines(groups: readonly RidgeGroup[], options?: { domain?: readonly [ number, number ]; bandwidth?: number; points?: number; }) => { domain: [ number, number ]; ridges: Ridge[]; peak: number; }
type RidgeStats = { n: number; mean: number; median: number; min: number; max: number; }
function ridgeStats(values: readonly number[]) => RidgeStats
type RobustnessCheck = GateCheck & { format?: (value: number) => string; hint?: string; }
function RobustnessGate(props: RobustnessGateProps) => import("react").JSX.Element
type RobustnessGateLabels = { measured: string; threshold: string; result: string; pass: string; fail: string; unknown: string; open: string; closed: string; summary: (passed: number, total: number) => string; empty: string; }
type RobustnessGateProps = Omit<ChartStatusProps, 'emptyText'> & { checks: readonly RobustnessCheck[]; label: string; labels: RobustnessGateLabels; title?: ReactNode; source?: string; className?: string; }
function scatterLayout(series: readonly ScatterSeries[], frame: ScatterFrame, options?: { xDomain?: readonly [ number, number ]; yDomain?: readonly [ number, number ]; arrowSize?: number; ticks?: { x?: number; y?: number; }; }) => ScatterLayout
type ScatterPoint = { x: number; y: number; label: string; }
type ScatterSeries = { id: string; label: string; points: readonly ScatterPoint[]; }
function SeasonalChart(props: SeasonalChartProps) => import("react").JSX.Element
type SeasonalChartLabels = { chart: string; legend: string; months: readonly string[]; empty: string; other?: (count: number) => string; hint?: string; }
type SeasonalChartProps = Omit<ChartStatusProps, 'emptyText'> & { years: readonly SeasonalInputYear[]; highlight?: number; defaultHidden?: readonly number[]; height?: number | 'fill'; legendPosition?: ChartLegendPosition; digits?: number; labels: SeasonalChartLabels; source?: string; tooltipMode?: TooltipMode; gaps?: GapMode; className?: string; }
type SeasonalPoint = { day: number; pct: number; }
function seasonalSeries(points: readonly { time: number; value: number; }[], offsetMs?: number) => SeasonalYear[]
type SeasonalYear = { year: number; points: readonly SeasonalPoint[]; }
function silvermanBandwidth(values: readonly number[]) => number | null
type SizeFormat = { abbreviate: boolean; digits: number | null; }
function sliceGrid(points: readonly SurfacePoint[], axes: readonly [ string, string ], slice: Readonly<Record<string, number>>) => SurfaceGrid
function SlopeChart(props: SlopeChartProps) => import("react").JSX.Element
type SlopeChartProps = ChartViewProps & ChartStatusProps & { items: readonly SlopeItem[]; label: string; columns: { before: string; after: string; }; describe: (item: SlopeItem, change: number) => string; mode?: SlopeMode; formatValue?: (value: number) => string; height?: number; onSelect?: (item: SlopeItem) => void; idle?: ReactNode; className?: string; }
type SlopeItem = { id: string; label: string; before: number; after: number; }
function slopeLayout(items: readonly SlopeItem[], options: { mode: SlopeMode; top: number; bottom: number; labelGap: number; }) => SlopeRow[]
type SlopeMode = 'value' | 'rank'
type SlopeRow = { id: string; y0: number; y1: number; label0: number; label1: number; tone: 'up' | 'down' | 'flat'; change: number; }
const sortLayers: (layers: readonly QuantileLayer[]) => QuantileLayer[]
function sortRows(rows: readonly T[], sort: WatchlistSort | null) => T[]
function SparkTile(props: SparkTileProps) => import("react").JSX.Element
type SparkTileProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & ChartStatusProps & { label: string; value: string | null; unit?: string; rollValue?: number; series: readonly (number | null)[]; sparkLabel: string; trendTone?: 'series' | 'neutral'; threshold?: number; state?: SparkTileState; delta?: number; note?: ReactNode; onClick?: () => void; className?: string; }
type SparkTileState = 'normal' | 'near' | 'over'
function spreadLabels(ys: readonly number[], gap: number, lo: number, hi: number) => number[]
function stepDecimal(value: string, base: string | null, step: string, direction: 1 | -1, multiplier?: number) => string | null
function summarizeExcursions(points: readonly ExcursionPoint[]) => ExcursionSummary
function summarizeGate(checks: readonly GateCheck[]) => GateSummary
function summarizeWindows(windows: readonly WalkForwardWindow[]) => WalkForwardSummary
type SurfaceGoal = 'max' | 'min'
type SurfaceGrid = { xs: number[]; ys: number[]; cells: (SurfacePoint | null)[][]; }
type SurfaceMetric = { key: string; name: string; format: (value: number) => string; goal: SurfaceGoal; formatSpread?: (value: number) => string; }
type SurfaceNeighborhood = { count: number; mean: number | null; variance: number | null; center: number | null; retention: number | null; }
function surfaceNeighborhood(grid: SurfaceGrid, cell: Cell, metric: string, goal: SurfaceGoal, radius?: number) => SurfaceNeighborhood
type SurfaceParam = { key: string; name: string; format?: (value: number) => string; }
type SurfacePoint = { id: string; params: Readonly<Record<string, number>>; metrics: Readonly<Record<string, number | null>>; }
function SymbolInfo(props: SymbolInfoProps) => import("react").JSX.Element
type SymbolInfoProps = { symbol: string; name?: string; exchange?: string; logoSrc?: string; last: number; change: number; changePct: number; unit?: string; formatPrice?: FormatPrice; status?: SymbolInfoStatus; ranges?: readonly SymbolInfoRange[]; footer?: ReactNode; live?: boolean; label: string; className?: string; }
type SymbolInfoRange = { id: string; title: string; low: number; high: number; }
type SymbolInfoStatus = { tone: SeverityExt; label: string; }
function SymbolOverview(props: SymbolOverviewProps) => import("react").JSX.Element
type SymbolOverviewItem = { id: string; symbol: string; name?: string; last: number; changePct: number; values: readonly number[]; times: readonly number[]; }
type SymbolOverviewLabels = { tabs: string; ranges: string; chart: string; empty: string; }
type SymbolOverviewProps = { items: readonly SymbolOverviewItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; ranges?: readonly SymbolOverviewRange[]; range?: string; defaultRange?: string; onRangeChange?: (id: string) => void; scale?: 'price' | 'percent'; chartType?: 'area' | 'line'; formatPrice?: FormatPrice; formatTime: (time: number) => string; chartHeight?: number; labels: SymbolOverviewLabels; className?: string; }
type SymbolOverviewRange = { id: string; label: string; }
function TechnicalRating(props: TechnicalRatingProps) => import("react").JSX.Element
type TechnicalRatingLabels = { zones: readonly [ string, string, string, string, string ]; verdict: Record<RatingVerdict, string>; total: (n: number) => string; columns: { name: string; reading: string; verdict: string; }; timeframe: string; list: string; empty: string; }
type TechnicalRatingProps = { groups: readonly RatingGroup[]; rows?: readonly RatingRow[]; labels: TechnicalRatingLabels; primary?: string; pivots?: PivotTable; timeframes?: readonly TechnicalRatingTimeframe[]; value?: string; onValueChange?: (value: string) => void; timeframe?: string; onTimeframeChange?: (value: string) => void; disclaimer?: ReactNode; className?: string; }
type TechnicalRatingTimeframe = { value: string; label: string; }
type ThemeHeatCell = { count: number; rank?: number; }
function ThemeHeatMatrix(props: ThemeHeatMatrixProps) => import("react").JSX.Element
type ThemeHeatMatrixLabels = { grid: string; theme: string; rank: (rank: number) => string; cell: (row: ThemeHeatRow, date: string, count: number | null, rank: number | null) => string; legend: { low: string; high: string; }; empty: string; }
type ThemeHeatMatrixProps = Omit<ChartStatusProps, 'emptyText'> & { dates: readonly string[]; rows: readonly ThemeHeatRow[]; labels: ThemeHeatMatrixLabels; selected?: ThemeHeatPos | null; onSelect?: (row: ThemeHeatRow, col: number) => void; className?: string; }
type ThemeHeatPos = { row: number; col: number; }
type ThemeHeatRow = { id: string; name: string; cells: readonly (ThemeHeatCell | null)[]; }
type Tone = 'up' | 'down' | 'flat'
function toneOf(value: number | string | null | undefined, digits?: number) => Tone
function UnderwaterChart(props: UnderwaterChartProps) => import("react").JSX.Element | null
type UnderwaterChartLabels = { drawdown: string; maxDrawdown: string; fall: string; recovery: string; notRecovered: string; noDrawdown: string; }
type UnderwaterChartProps = ChartViewProps & ChartStatusProps & { points: readonly UnderwaterInputPoint[]; title: string; label: string; xDomain?: readonly [ number, number ]; xTicks?: (start: number, end: number) => readonly { time: number; label: string; }[]; formatTime: (time: number) => string; formatPercent: (value: number) => string; formatDuration: (ms: number) => string; labels: UnderwaterChartLabels; linkGroup?: string | null; gaps?: GapMode; height?: number | 'fill'; className?: string; }
type UnderwaterPoint = { time: number; drawdown: number; }
const underwaterShare: (points: readonly UnderwaterPoint[]) => number
function valueRange(points: readonly ParamPoint[]) => { min: number; max: number; } | null
function vintageExtent(rows: readonly VintageRow[]) => readonly [ number, number ]
type VintageMode = 'known' | 'latest' | 'both'
type VintageObservation = { period: number; releases: readonly VintageRelease[]; }
type VintageRelease = { at: number; value: number; note?: string; }
type VintageRow = { period: number; steps: VintageStep[]; first: VintageRelease; latest: VintageRelease; revision: number | null; }
function VintageSeries(props: VintageSeriesProps) => import("react").JSX.Element
type VintageSeriesLabels = { chart: string; mode: string; known: string; latest: string; both: string; revisions: string; revision: string; notYet: string; stats: { revised: string; meanAbs: string; bias: string; largest: string; }; empty: string; }
type VintageSeriesProps = ChartViewProps & Omit<ChartStatusProps, 'emptyText'> & { observations: readonly VintageObservation[]; labels: VintageSeriesLabels; formatPeriod: (period: number) => string; formatAt: (at: number) => string; formatValue: (value: number) => string; formatDelta: (delta: number) => string; asOf?: number; defaultMode?: VintageMode; chartHeight?: number | 'fill'; linkGroup?: string | null; badge?: string; className?: string; }
type VintageStep = VintageRelease & { delta: number | null; }
function WalkForwardMatrix(props: WalkForwardMatrixProps) => import("react").JSX.Element
type WalkForwardMatrixLabels = { modeGroup: string; rolling: string; anchored: string; window: string; timeline: string; inSample: string; outSample: string; params: string; outPerformance: string; result: string; pass: string; fail: string; windows: string; passed: string; profitable: string; inAnnualized: string; outAnnualized: string; efficiency: string; noValue: string; empty: string; }
type WalkForwardMatrixProps = { modes: Partial<Record<WalkForwardMode, readonly WalkForwardWindow[]>>; mode?: WalkForwardMode; onModeChange?: (mode: WalkForwardMode) => void; label: string; formatDate: (time: number) => string; formatPercent: (value: number) => string; formatRatio: (value: number) => string; labels: WalkForwardMatrixLabels; source?: string; loading?: boolean; loadingText?: string; error?: ChartErrorInfo; className?: string; }
type WalkForwardMode = 'rolling' | 'anchored'
type WalkForwardSummary = { windows: number; passed: number; profitableShare: number | null; inAnnualized: number | null; outAnnualized: number | null; efficiency: number | null; }
type WalkForwardWindow = { id: string; inStart: number; inEnd: number; outStart: number; outEnd: number; params: Readonly<Record<string, string>>; inReturn: number; outReturn: number; passed: boolean; }
function Watchlist(props: WatchlistProps) => import("react").JSX.Element
type WatchlistLabels = { columns: Record<Exclude<WatchlistSortKey, 'vol'>, string> & { vol?: string; }; list: string; empty: string; flag: (row: WatchlistRow) => string; }
type WatchlistProps = { rows: readonly (WatchlistRow | LegacyWatchlistRow)[]; labels: WatchlistLabels; formatPrice?: FormatPrice; locale?: string; volumeUnit?: string; sort?: WatchlistSort | null; onSortChange?: (sort: WatchlistSort | null) => void; onSelect?: (row: WatchlistRow) => void; onRow?: (row: WatchlistRow) => void; onFlag?: (row: WatchlistRow, flagged: boolean) => void; className?: string; }
type WatchlistRow = QuoteRow & { flagged?: boolean; logoSrc?: string; volume?: number; }
type WatchlistSort = { key: WatchlistSortKey; dir: 'asc' | 'desc'; }
type WatchlistSortKey = 'symbol' | 'last' | 'chg' | 'chgPct' | 'vol'
```
