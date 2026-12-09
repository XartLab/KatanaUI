# @katana-ui/react/blocks 公开 API

由 scripts/api-report.mjs 生成，别手改。560 个导出。

```ts
function AccountEquity(props: AccountEquityProps) => import("react").JSX.Element
type AccountEquityLabels = { region: string; equity: string; available: string; usedMargin: string; unrealizedPnl: string; marginRatio: string; level: Record<MarginLevel, string>; threshold: (level: 'warn' | 'danger', value: number, direction: 'higher' | 'lower') => string; curve: string; }
type AccountEquityProps = { equity: number; available: number; usedMargin: number; unrealizedPnl: number; marginRatio?: number | null; thresholds: MarginThresholds; scaleMax?: number; curve?: readonly number[]; currency?: string; formatAmount?: (value: number) => string; formatRatio?: (value: number) => string; labels: AccountEquityLabels; className?: string; }
function activeColumnSet(layout: Layout, sets: readonly { id: string; columns: readonly string[]; }[]) => string | undefined
type AgentBarLabels = { agents: (count: number) => string; running: (count: number) => string; waiting: (count: number) => string; failed: (count: number) => string; }
function AgentCrew(props: AgentCrewProps) => import("react").JSX.Element
type AgentCrewLabels = { status: Record<CrewStatus, string>; steer: Record<CrewSteer, string>; tree: string; counts: (counts: { total: number; working: number; waiting: number; }) => string; project: string; projectCounts: (project: CrewProject) => string; context: (percent: number) => string; hint: string; details: { task: string; model: string; time: string; cost: string; tokens: string; tools: string; last: string; }; close: string; message: string; send: string; handed: (from: string, to: string, label?: string) => string; steered: (name: string, action: string) => string; more: (count: number) => string; }
type AgentCrewProps = { root: CrewAgent; handoffs?: readonly CrewHandoff[]; title: ReactNode; projects?: readonly CrewProject[]; project?: string; onProjectChange?: (id: string) => void; onSteer?: (agent: CrewAgent, action: CrewSteer, message?: string) => void; onSelect?: (agent: CrewAgent) => void; now?: number; formatCost: (cost: number) => string; formatDuration: (ms: number) => string; formatTokens: (tokens: number) => string; labels: AgentCrewLabels; className?: string; }
function agentElapsed(agent: Pick<RunAgent, 'started' | 'ended'>, now?: number) => number | undefined
function AgentFleet(props: AgentFleetProps) => import("react").JSX.Element
type AgentFleetLabels = AgentRunLabels & { bar: AgentBarLabels; fleet: string; ring: (totals: AgentTotals) => string; subAgentsOf: (name: string) => string; noSubAgents: string; }
type AgentFleetProps = { agents: readonly RunAgent[]; open?: string | null; defaultOpen?: string | null; onOpenChange?: (id: string | null) => void; onSelect?: (agent: RunAgent) => void; onResolve?: (agent: RunAgent, action: AgentResolution) => void; now?: number; title: ReactNode; formatCost: (cost: number) => string; formatDuration: (ms: number) => string; labels: AgentFleetLabels; className?: string; }
function AgentQueue(props: AgentQueueProps) => import("react").JSX.Element
type AgentQueueLabels = { status: Record<QueueJobStatus, string>; workers: string; idle: string; kind?: (kind: string) => string; high: string; place: (place: number) => string; attempt: (attempt: number, max: number | undefined) => string; limited: (left: string) => string; pause: string; resume: string; concurrency: string; fewer: string; more: string; depth: string; backpressure: string; depthSummary: (summary: { now: number; peak: number; average: number; }) => string; live: (limited: number, overBackpressure: boolean) => string; details: string; waited: string; ran: string; error: string; promote: string; cancel: string; moreItems: (count: number) => string; }
type AgentQueueProps = { jobs: readonly QueueJob[]; workers: number; now: number; title: ReactNode; name?: string; backpressure?: number; window?: number; paused?: boolean; onPausedChange?: (paused: boolean) => void; onConcurrencyChange?: (workers: number) => void; minConcurrency?: number; maxConcurrency?: number; openId?: string | null; defaultOpenId?: string | null; onOpenChange?: (id: string | null) => void; onPromote?: (job: QueueJob) => void; onCancel?: (job: QueueJob) => void; finishedLimit?: number; formatDuration: (ms: number) => string; labels: AgentQueueLabels; className?: string; }
type AgentResolution = 'approve' | 'reject' | 'retry' | 'dismiss'
type AgentRow = { agent: RunAgent; depth: number; parentId: string | null; hasChildren: boolean; expanded: boolean; }
type AgentRunLabels = { status: Record<AgentRunStatus, string>; children: (count: number) => string; branch: string; approve: string; reject: string; retry: string; dismiss: string; answerOf: (name: string) => string; stepsOf: (name: string) => string; more: (count: number) => string; hint: string; }
type AgentRunStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped'
type AgentRunStep = { title: string; status: AgentRunStatus; tool?: string; duration?: number; }
type AgentTotals = { agents: number; running: number; waiting: number; failed: number; done: number; cost: number | undefined; }
function agentTotals(roots: readonly RunAgent[]) => AgentTotals
function AgentTree(props: AgentTreeProps) => import("react").JSX.Element
type AgentTreeLabels = AgentRunLabels & { bar: AgentBarLabels; tree: string; }
type AgentTreeProps = { root: RunAgent; collapsed?: readonly string[]; defaultCollapsed?: readonly string[]; onCollapsedChange?: (collapsed: readonly string[]) => void; onSelect?: (agent: RunAgent) => void; onResolve?: (agent: RunAgent, action: AgentResolution) => void; now?: number; title: ReactNode; formatCost: (cost: number) => string; formatDuration: (ms: number) => string; labels: AgentTreeLabels; className?: string; }
function aggregateValues(aggregate: SummaryAggregate<Row>, values: readonly number[], rows?: readonly Row[]) => number | null
function alignedAxes(left: Domain, right: Domain, count?: number, lockLeft?: boolean) => [ AxisSpec, AxisSpec ]
function amendDecision(order: Pick<Order, 'price'>, text: string) => AmendDecision
function answeredLevel(attempts: readonly FallbackAttempt[]) => number | null
function applyColumnSet(layout: Layout, columns: readonly string[]) => GridColumnLayout[]
function applyRowOrder(rows: readonly Row[], rowId: (row: Row) => string, order: readonly string[]) => Row[]
function atmStrike(strikes: readonly number[], underlying: number) => number | null
function AttributionBars(props: AttributionBarsProps) => import("react").JSX.Element
type AttributionBarsLabels = { other: (folded: number) => string; share: string; }
type AttributionBarsProps = ChartStatusProps & { items: readonly AttributionItem[]; title: string; meta?: (scale: number) => string; label: string; dimensions?: AttributionSwitch; ranges?: AttributionSwitch; formatValue: (value: number) => string; labels?: AttributionBarsLabels; otherLabel?: (folded: number) => string; formatShare: (share: number) => string; shareLabel?: string; readouts?: readonly { key: string; label: string; text: string; value?: number; }[]; focusKey?: string; onSelect?: (key: string) => void; heads: { index: string; item: string; value: string; share: string; shareTitle?: string; }; footer: { count: string; source?: string; note?: string; }; actionLabels: { group: string; table: string; exportCsv: string; fullscreen: string; }; onExport?: () => void; onFullscreen?: () => void; maxItems?: number; className?: string; }
type AttributionChoice = { key: string; label: string; }
type AttributionItem = { key: string; label: string; value: number; kind?: 'item' | 'fee'; closed?: string; icon?: { src?: string; }; detail?: readonly { label: string; value: string; }[]; }
type AttributionSwitch = { label: string; options: readonly AttributionChoice[]; value: string; onValueChange?: (key: string) => void; onChange?: (key: string) => void; }
type AxisSpec = { domain: Domain; ticks: readonly number[]; }
function basisOf(point: Pick<BasisPoint, 'contract' | 'index'>) => number | null
type BasisPoint = { time: number; contract: Maybe; index: Maybe; }
type BoardStrength = { id: string; name: string; strength: number; series?: readonly number[]; prevRank?: number; limitUps?: number; change?: number; }
function BoardStrengthRank(props: BoardStrengthRankProps) => import("react").JSX.Element
type BoardStrengthRankLabels = { list: string; columns: { rank: string; name: string; strength: string; trend: string; limitUps: string; change: string; }; move: { up: (n: number) => string; down: (n: number) => string; same: string; new: string; }; trend: (board: RankedBoard) => string; empty: string; heatCell?: (value: number | null, back: number) => string; }
type BoardStrengthRankProps = { boards: readonly BoardStrength[]; labels: BoardStrengthRankLabels; formatStrength?: (value: number) => string; limit?: number; onSelect?: (board: RankedBoard) => void; selected?: string | null; trend?: 'line' | 'heat'; heatMax?: number; renderDetail?: (board: RankedBoard) => ReactNode; className?: string; }
type BookLevel = { price: number; size: number; }
type BookRow = { price: number; size: number; total: number; }
type BookSide = 'bid' | 'ask'
function branchCost(agent: RunAgent) => number | undefined
function breakevenPrice(side: OrderSide, entry: number, fees: FeeRates) => number
function buildSchedule(input: ScheduleInput) => SchedulePiece[]
const canAmend: (order: Pick<Order, 'type' | 'price' | 'status'>) => boolean
const canCancel: (order: Pick<Order, 'status'>) => boolean
const cancellable: (orders: readonly Order[]) => Order[]
function canDrop(pieces: readonly SchedulePiece[], piece: SchedulePiece, target: Slot, props: Pick<ScheduleInput, 'limit' | 'maxPerSession' | 'sessions' | 'now'>) => boolean
const CATALOG_ITEM_MIME: "application/x-katana-component"
type CatalogCategory = { id: string; name: string; }
type CatalogGroup = { id: string; name: string; items: readonly CatalogItem[]; }
type CatalogItem = { id: string; name: string; category: string; kind?: CatalogKind; keywords?: readonly string[]; inUse?: boolean; unavailable?: string; recommended?: boolean; pairsWith?: readonly string[]; }
type CatalogKind = 'chart' | 'table' | 'list' | 'form' | 'gauge' | 'text'
type Cause = { id: string; title: string; status?: CauseStatus; gate?: CauseGate; verdict?: string; evidence?: CauseEvidence; files?: readonly string[]; at?: number; children?: readonly Cause[]; }
type CauseEvidence = { kind: string; content: string; }
type CauseFailure = { id: string; title: string; detail?: string; gate?: CauseGate; children: readonly Cause[]; }
type CauseGate = 'or' | 'and'
type CauseRow = { id: string; depth: number; parentId: string | null; cause: Cause | null; hasChildren: boolean; }
type CauseStatus = 'open' | 'checking' | 'ruledOut' | 'confirmed'
type ChainDirection = 'LR' | 'TB'
type ChainEdge = { id: string; from: string; to: string; status: ChainStatus; label?: string; feedback?: boolean; failureCondition?: string; evidence?: readonly HypothesisEvidence[]; }
type ChainNode = { id: string; label: string; note?: string; }
function chainOutcome(attempts: readonly FallbackAttempt[]) => FallbackOutcome
type ChainSelection = { kind: 'edge' | 'node'; id: string; } | null
type ChainStatus = 'untested' | 'supported' | 'contradicted' | 'partial'
function clampStart(start: number, duration: number, earliest: number, span?: number) => number
function collapsedItems(items: readonly FitItem[], available: number, gap: number, moreWidth: number) => string[]
type ColumnFormat = { precision?: number | null; tick?: number; fallback?: PriceFallback; units?: QuantityUnits; size?: SizeFormat; digits?: number; suffix?: string; unit?: string; locale?: string; ratingLabels?: Readonly<Record<RatingLevel, string>>; barMax?: number; label?: string; symbolParts?: readonly SymbolPart[]; labels?: { buy: string; sell: string; }; timeStyle?: 'datetime' | 'time' | 'date'; streakForm?: 'boards' | 'promotion'; streakLabels?: StreakLabels; limitStatusLabels?: LimitStatusLabels; boardDisplay?: 'cm' | 'name' | 'both'; boardLabels?: BoardMarkLabels; cnAmount?: CnAmountSize; cnUnits?: CnAmountUnits; maxPills?: number; }
function ColumnPicker(props: ColumnPickerProps) => import("react").JSX.Element
type ColumnPickerLabels = { trigger: string; sets: string; columns: string; }
type ColumnPickerProps = { layout: readonly GridColumnLayout[]; onLayoutChange: (next: GridColumnLayout[]) => void; sets?: readonly ColumnSet[]; labels: ColumnPickerLabels; iconOnly?: boolean; className?: string; }
type ColumnSet = { id: string; label: string; columns: readonly string[]; }
function ColumnSetTabs(props: ColumnSetTabsProps) => import("react").JSX.Element
type ColumnSetTabsProps = { layout: readonly GridColumnLayout[]; onLayoutChange: (next: GridColumnLayout[]) => void; sets: readonly ColumnSet[]; label: string; children?: React.ReactNode; className?: string; }
type ColumnType = 'text' | 'number' | 'price' | 'quantity' | 'pnl' | 'change' | 'side' | 'time' | 'symbol' | 'bar' | 'pill' | 'progress' | 'streak' | 'limitStatus' | 'percent' | 'compact' | 'rating' | 'spark' | 'range' | 'date' | 'board' | 'cnAmount' | 'auctionStep' | 'custom'
function ComponentCatalog(props: { variant?: 'drawer' | 'menu'; items: readonly CatalogItem[]; categories: readonly CatalogCategory[]; thumbnails?: Readonly<Record<string, ReactNode>>; context?: string; onToggle: (id: string, add: boolean) => void; onReset?: () => void; labels: ComponentCatalogLabels; className?: string; }) => import("react").JSX.Element
type ComponentCatalogLabels = { title: string; hint?: string; reset?: string; search: string; all: string; recommended?: string; empty: string; inUse: string; }
function computeReport(input: readonly ReportTrade[], options: ReportOptions) => ReportStats
function computeSizing(input: SizingInput) => SizingResult
function ConsensusBlock(props: ConsensusBlockProps) => import("react").JSX.Element
type ConsensusBlockProps = { label: string; subject?: ReactNode; intent?: ReactNode; parties: readonly ConsensusParty[]; verdict: ConsensusVerdict; verdictText: string; summary?: ReactNode; hash?: string | null; onHashClick?: () => void; stateLabels?: Partial<Record<ConsensusState, string>>; className?: string; }
type ConsensusParty = ConsensusPartyId & { label: string; state: ConsensusState; message: string; detail?: ReactNode; }
type ConsensusState = 'pass' | 'warn' | 'blocked' | 'unknown' | 'timeout' | 'stale' | 'pending'
type ConsensusVerdict = 'ok' | 'warn' | 'blocked'
function contractsForCost(cost: number, price: number, leverage: number, fees: FeeRates, spec: InstrumentSpec, includeCloseFee?: boolean) => number
function contractsForRisk(risk: number, side: OrderSide, price: number, stop: number, fees: FeeRates, spec: InstrumentSpec) => number
function copySelection(doc: WhiteboardDoc, ids: ReadonlySet<string>) => WhiteboardClip
type CostMode = 'cost' | 'tokens'
type CostRow = { step: CostStep; depth: number; parentId: string | null; hasChildren: boolean; expanded: boolean; totals: CostTotals; from: number; to: number; }
function costRows(steps: readonly CostStep[], collapsed: ReadonlySet<string>, mode: CostMode) => CostRow[]
type CostStep = { id: string; name: string; kind: CostStepKind; status?: CostStepStatus; model?: string; cost?: number; tokensIn?: number; tokensOut?: number; duration?: number; input?: string; output?: string; error?: string; children?: readonly CostStep[]; }
type CostStepKind = 'agent' | 'llm' | 'tool'
type CostStepStatus = 'running' | 'done' | 'failed'
type CostTotals = { cost: number; tokensIn: number; tokensOut: number; duration: number; }
function CostWaterfall(props: CostWaterfallProps) => import("react").JSX.Element
type CostWaterfallLabels = { mode: string; cost: string; tokens: string; kind: Record<CostStepKind, string>; status: Record<CostStepStatus, string>; run: Record<'live' | 'done' | 'failed', string>; priciest: string; name: string; time: string; tokensIn: string; tokensOut: string; io: Record<CostStepKind, readonly [ string, string ]>; details: string; error: string; }
type CostWaterfallProps = ChartStatusProps & { steps: readonly CostStep[]; title: ReactNode; task?: string; label: string; status?: 'live' | 'done' | 'failed'; mode?: CostMode; defaultMode?: CostMode; onModeChange?: (mode: CostMode) => void; collapsed?: readonly string[]; defaultCollapsed?: readonly string[]; onCollapsedChange?: (collapsed: readonly string[]) => void; openId?: string | null; defaultOpenId?: string | null; onOpenChange?: (id: string | null) => void; maxHeight?: number; formatCost: (cost: number) => string; formatTokens: (tokens: number) => string; formatDuration: (ms: number) => string; labels: CostWaterfallLabels; thresholds?: readonly CostThreshold[]; className?: string; }
function countConsensus(parties: readonly ConsensusParty[]) => { pass: number; warn: number; blocked: number; open: number; }
function countdownTo(target: number, now: number) => Countdown
type CrewAgent = { id: string; name: string; status: CrewStatus; activity?: string; context?: number; contextLimit?: number; model?: string; tools?: readonly string[]; last?: { from: string; text: string; }; task?: string; started?: number; ended?: number; cost?: number; tokens?: number; children?: readonly CrewAgent[]; }
function crewContextLevel(ratio: number) => 'ok' | 'warn' | 'danger'
type CrewHandoff = { id: string; from: string; to: string; label?: string; }
type CrewProject = { id: string; name: string; working?: number; needsYou?: number; }
type CrewStatus = 'working' | 'idle' | 'paused' | 'waiting' | 'done' | 'failed'
type CrewSteer = 'message' | 'pause' | 'stop' | 'resume' | 'approve' | 'decline' | 'retry'
function DataGrid(props: DataGridProps<Row>) => import("react").JSX.Element
type DataGridHost = { matchKey?: (event: KeyboardEvent<HTMLElement>) => GridAction | null; keysOf?: (action: GridAction) => string | undefined; labels?: Partial<DataGridLabels>; texts?: Partial<DataGridLabels>; renderMenu?: (entries: readonly GridMenuEntry[]) => ReactNode; askAgent?: (text: string | null) => void; }
const DataGridHostProvider: import("react").Provider<DataGridHost | undefined>
type DataGridLabels = { copy: string; save: string; resetColumns: string; askAgent?: string; gridLabel: (label: string) => string; menuLabel: (label: string) => string; moreRows: (hidden: number) => string; moreColumns: (hidden: number) => string; collapseColumns: string; rowActions: string; sortTitle: (column: { id: string; label: string; }) => string; resizeLabel: (column: { id: string; label: string; }) => string; selectedRows: (selected: { size: number; }) => string; rowOrder?: { moveUp?: string; moveDown?: string; moveTop?: string; moveBottom?: string; sorted?: string; moved?: (info: { count: number; position: number; total: number; }) => string; cancelled?: string; }; sections?: { collapse?: string; expand?: string; }; columnMenu: { sortAsc: string; sortDesc: string; clearSort: string; pin: string; unpin: string; hide: string; moveLeft: string; moveRight: string; fitContent?: string; fitAll?: string; label: (column: { id: string; label: string; }) => string; }; }
type DataGridProps<Row extends object> = { columns: readonly GridColumn<Row>[]; layout: readonly GridColumnLayout[]; rows: readonly Row[]; rowId: (row: Row) => string; label: string; sort?: SortSpec | null; onSortChange?: (next: SortSpec | null) => void; sortRemovable?: boolean; onLayoutChange?: (next: GridColumnLayout[]) => void; onResize?: (id: string, width: number) => void; onResetColumns?: () => void; onOpen?: (row: Row) => void; restoreRow?: string | null; isOpened?: (row: Row) => boolean; rowClass?: (row: Row) => string | undefined; rowActions?: (row: Row) => readonly RowAction[]; rowProps?: (row: Row) => GridRowProps | undefined; renderSubRow?: (row: Row) => ReactNode; expanded?: ReadonlySet<string>; onExpandedChange?: (id: string, expanded: boolean) => void; defaultExpanded?: (row: Row) => boolean; menu?: (rows: Row[]) => readonly GridMenuEntry[]; extrasFirst?: boolean; menuTail?: () => readonly GridMenuEntry[]; panelMenu?: () => readonly GridMenuEntry[]; rowInfo?: (row: Row) => string; askText?: (rows: Row[]) => string | null; exportName?: string; onExport?: (csv: string, fileName: string) => void; foot?: ReactNode; summary?: readonly GridSummary<Row>[]; presorted?: boolean; rowTree?: (row: Row) => { level: number; expanded?: boolean; }; timeZone?: string; sortLocale?: string; collapseColumns?: boolean; containerWidth?: number; density?: GridDensity; locale?: string; hideHeader?: boolean; headExtra?: (columnId: string) => ReactNode; headEnd?: ReactNode; autoRowHeight?: boolean; ruled?: boolean; selectable?: boolean; interactive?: boolean; stretch?: boolean; fit?: boolean; maxHeight?: number; live?: boolean; rowOrder?: readonly string[]; onRowOrderChange?: (next: string[]) => void; rowSection?: (row: Row) => ReactNode; collapsedSections?: ReadonlySet<string>; defaultCollapsedSections?: readonly string[]; onSectionCollapsedChange?: (id: string, collapsed: boolean) => void; sectionSummary?: (rows: readonly Row[], section: Row) => ReactNode; sectionAggregates?: GridSummary<Row>['columns']; onCursorChange?: (id: string | null) => void; classNames?: Partial<Record<GridSlot, string>>; }
type DataGridTexts = DataGridLabels
type DecisionFilter = 'pending' | 'accepted' | 'rejected' | 'expired'
type DecisionItem = { id: string; action: string; target: string; targetTag?: string; rationale: string; confidence?: number; basis?: string; sources: readonly DecisionSource[]; createdAt: number; expiresAt?: number; status: DecisionStatus; resolvedBy?: string; resolvedAt?: number; }
function DecisionQueue(props: DecisionQueueProps) => import("react").JSX.Element
type DecisionQueueLabels = { queue: string; filters: string; filter: Record<DecisionFilter, string>; accept: string; reject: string; snooze: string; acceptHint: string; accepted: string; snoozed: string; status: Record<DecisionStatus, string>; confidence: (percent: number) => string; basis: string; sources: string; details: string; createdAgo: (seconds: number) => string; expiresIn: (seconds: number) => string; expired: string; resolvedBy: (by: string, ago: string) => string; ago: (seconds: number) => string; absolute: (time: number) => string; empty: Record<DecisionFilter, ReactNode>; loading?: string; }
type DecisionQueueProps = { items: readonly DecisionItem[]; loading?: boolean; sample?: readonly DecisionItem[]; now: number; labels: DecisionQueueLabels; onAccept?: (item: DecisionItem) => void; onReject?: (item: DecisionItem) => void; onSnooze?: (item: DecisionItem) => void; renderDetail?: (item: DecisionItem) => ReactNode; renderTarget?: (item: DecisionItem) => ReactNode; defaultFilter?: DecisionFilter; onFilterChange?: (filter: DecisionFilter) => void; holdMs?: number; className?: string; }
type DecisionSource = { label: string; href: string; }
type DecisionStatus = 'pending' | 'snoozed' | 'accepted' | 'rejected' | 'expired'
const DEFAULT_PERIODS: { openInterestVolume: readonly string[]; fundingRate: readonly string[]; takerVolume: readonly string[]; longShortRatio: readonly string[]; topTraderRatio: readonly string[]; basis: readonly string[]; }
function DepthChart(props: DepthChartProps) => import("react").JSX.Element
type DepthChartLabels = { chart: string; bid: string; ask: string; mid: string; total: string; offset: string; empty: string; }
type DepthChartProps = ChartStatusProps & { bids: readonly BookLevel[]; asks: readonly BookLevel[]; priceDecimals: number; sizeDecimals: number; labels: DepthChartLabels; rangePct?: number | null; height?: number | 'fill'; formatPrice?: (price: number) => string; formatSize?: (size: number) => string; markers?: readonly DepthMarker[]; className?: string; }
type DepthMarker = { price: number; label: string; severity?: Severity; key?: string; }
function depthSummary(depth: readonly { waiting: number; }[]) => { now: number; peak: number; average: number; }
const DERIVATIVES_KINDS: readonly ["openInterestVolume", "fundingRate", "takerVolume", "longShortRatio", "topTraderRatio", "basis"]
function DerivativesBoard(props: DerivativesBoardProps) => import("react").JSX.Element
type DerivativesBoardProps = Omit<DerivativesCardCommon, 'periods' | 'period' | 'defaultPeriod' | 'loading' | 'error' | 'thresholds' | 'linkGroup'> & { loading?: boolean | Partial<Record<DerivativesKind, boolean>>; error?: Partial<Record<DerivativesKind, ChartErrorInfo>>; thresholds?: Partial<Record<DerivativesKind, readonly ChartThresholdSpec[]>>; linkGroup?: string | null; data?: { [K in DerivativesKind]?: DerivativesData[K] | null; }; kinds?: readonly DerivativesKind[]; periods?: Partial<Record<DerivativesKind, readonly string[]>>; period?: Partial<Record<DerivativesKind, string>>; defaultPeriod?: Partial<Record<DerivativesKind, string>>; minCardWidth?: number; }
function DerivativesCard(props: DerivativesCardProps) => import("react").JSX.Element
type DerivativesCardCommon = { periods?: readonly string[]; period?: string; defaultPeriod?: string; onPeriodChange?: (kind: DerivativesKind, period: string) => void; labels: DerivativesLabels; formatAmount?: DerivativesFormats['formatAmount']; formatPrice?: DerivativesFormats['formatPrice']; formatTime?: DerivativesFormats['formatTime']; chartHeight?: number; loading?: boolean; loadingText?: string; error?: ChartErrorInfo; emptyDescription?: string; linkGroup?: string | null | ((period: string | null) => string | null); thresholds?: readonly ChartThresholdSpec[]; annotations?: Omit<AnnotationTrackProps, 'domain'>; gaps?: GapMode; className?: string; }
type DerivativesCardProps = { [K in DerivativesKind]: DerivativesCardCommon & { kind: K; data?: DerivativesData[K] | null; }; }[DerivativesKind]
type DerivativesData = { openInterestVolume: readonly OpenInterestVolumePoint[]; fundingRate: readonly FundingRatePoint[]; takerVolume: readonly TakerVolumePoint[]; longShortRatio: readonly LongShortPoint[]; topTraderRatio: readonly LongShortPoint[]; basis: readonly BasisPoint[]; }
type DerivativesKind = (typeof DERIVATIVES_KINDS)[number]
type DerivativesLabels = { region: string; cards: Record<DerivativesKind, { title: string; info: string; }>; periods: Record<string, string>; periodGroup: (title: string) => string; infoButton: (title: string) => string; series: { openInterest: string; volume: string; rate: string; buy: string; sell: string; long: string; short: string; ratio: string; contract: string; index: string; basis: string; }; separator: string; empty: string; plotAria: (title: string, latest: string) => string; noLatest: string; legend?: ChartLegendLabels; }
type DragonSeat = { name: string; amount: number; institution?: boolean; }
type DragonTigerItem = { code: string; name: string; net: number; buy?: number; sell?: number; change?: number; reason?: string; seats?: { buy: readonly DragonSeat[]; sell: readonly DragonSeat[]; }; logo?: string; }
function EmptyState(props: { tag?: string; title: string; children?: ReactNode; actions?: ReactNode; classNames?: Partial<Record<EmptyStateSlot, string>>; }) => import("react").JSX.Element
type EmptyStateSlot = 'root' | 'tag' | 'title' | 'text' | 'actions'
function EstimateBadge(props: { label: string; title?: string; className?: string; }) => import("react").JSX.Element
type EventKind = 'anomaly' | 'notice' | 'fill' | 'alert' | 'run'
type EventSeverity = 'info' | 'warn' | 'error'
function EventTimeline(props: EventTimelineProps) => import("react").JSX.Element
type EventTimelineLabels = { kinds: Record<EventKind, string>; now: string; count: (n: number) => string; cluster: (n: number) => string; buy: string; sell: string; time: string; kind: string; content: string; ref: string; showTable: string; showTimeline: string; day: (day: string, count: number) => ReactNode; empty: ReactNode; }
type EventTimelineProps = { events: readonly TimelineEvent[]; timeZone: string; session: SessionMinutes; now?: number; scope?: ReactNode; labels: EventTimelineLabels; label: string; onSelect?: (event: TimelineEvent) => void; onPick?: (event: TimelineEvent) => void; onBrush?: (range: { from: number; to: number; }) => void; className?: string; }
type EvidenceKind = 'scholar' | 'policy' | 'data' | 'filing'
type ExitEstimate = { price: number; pnl: number; }
function exitPnl(side: OrderSide, entry: number, exit: number, contracts: number, spec: InstrumentSpec, fees: FeeRates) => number
type ExitTemplate = { id: string; name: string; takeProfit?: number; stopLoss?: number; }
function expandMoving(order: readonly string[], moving: readonly string[], isSection?: IsSection) => string[]
type FallbackAttempt = { id: string; name: string; provider?: string; status: FallbackStatus; took?: number; reason?: string; note?: string; }
function FallbackChain(props: FallbackChainProps) => import("react").JSX.Element
type FallbackChainLabels = { status: Record<FallbackStatus, string>; sources: string; pending: string; answered: (attempt: FallbackAttempt, level: number) => string; exhausted: string; summary: (outcome: FallbackOutcome) => string; retry: string; }
type FallbackChainProps = { attempts: readonly FallbackAttempt[]; title: ReactNode; request: ReactNode; route?: ReactNode; formatMs: (ms: number) => string; onRetry?: () => void; labels: FallbackChainLabels; className?: string; }
type FallbackOutcome = { answeredId: string | null; failed: number; tried: number; running: boolean; exhausted: boolean; elapsed: number; }
type FallbackStatus = 'waiting' | 'trying' | 'failed' | 'answered' | 'skipped'
type FeeRates = { open: number; close: number; }
function fillRatio(order: Pick<Order, 'quantity' | 'filled'>) => number
function filterTrades(trades: readonly ReportTrade[], side: SideFilter) => ReportTrade[]
type FitItem = { id: string; width: number; priority: number; pinned: boolean; }
function flattenCauses(failure: CauseFailure) => CauseRow[]
function FloatingWindow(props: FloatingWindowProps) => import("react").JSX.Element
type FloatingWindowLabels = { close: string; move: string; }
type FloatingWindowMode = 'docked' | 'pip' | 'overlay'
type FloatingWindowProps = { open: boolean; onClose?: () => void; children: ReactNode; title: string; placeholder?: ReactNode; width?: number; height?: number; inPageOnly?: boolean; labels: FloatingWindowLabels; className?: string; }
function floorToStep(value: number, step: number) => number
function FlowBuilder(props: FlowBuilderProps) => import("react").JSX.Element
type FlowBuilderLabels = { untitled: string; canvas: string; kind: Record<FlowStepKind, string>; status: Record<FlowStepStatus, string>; addAfter: (title: string) => string; addInPath: (path: string) => string; addTrigger: string; menu: string; run: string; stop: string; undo: string; hint: string; added: (title: string) => string; removed: (title: string) => string; moved: (title: string) => string; undone: string; finished: (counts: Record<FlowStepStatus, number>) => string; defaultPaths: readonly string[]; }
type FlowBuilderProps = { name?: ReactNode; steps?: readonly FlowStep[]; defaultSteps?: readonly FlowStep[]; onStepsChange?: (steps: readonly FlowStep[]) => void; run?: Readonly<Record<string, FlowRun>>; now?: number; running?: boolean; selected?: string | null; defaultSelected?: string | null; onSelect?: (id: string | null) => void; onRun?: () => void; onStop?: () => void; templates: readonly FlowTemplate[]; triggers: readonly FlowTemplate[]; height?: number; formatDuration: (ms: number) => string; renderIcon?: (step: FlowStep) => ReactNode; labels: FlowBuilderLabels; className?: string; }
type FlowCellState = 'off' | 'on' | 'ok' | 'warn'
type FlowDivergenceGauge = { kind: 'divergence'; id: string; title: string; rows: readonly { window: string; cells: readonly FlowCellState[] | null; summary: string; }[]; note?: ReactNode; }
type FlowDomGauge = { kind: 'dom'; id: string; title: string; bids: readonly number[]; asks: readonly number[]; summary: string; note?: ReactNode; }
function flowElapsed(run: FlowRun | undefined, now?: number) => number | undefined
type FlowGaugeData = FlowSignedGauge | FlowDomGauge | FlowDivergenceGauge
function FlowGauges(props: FlowGaugesProps) => import("react").JSX.Element
type FlowGaugesLabels = { na?: string; estimate?: string; }
type FlowGaugesProps = ChartStatusProps & { gauges: readonly FlowGaugeData[]; label: string; labels?: FlowGaugesLabels; naText?: string; estimateText?: string; className?: string; }
function flowOrder(steps: readonly FlowStep[]) => string[]
type FlowPath = { id: string; label: string; steps: readonly FlowStep[]; }
type FlowRun = { status: FlowStepStatus; started?: number; ended?: number; }
type FlowSignedGauge = { kind: 'pressure' | 'priceChange'; id: string; title: string; value: number | null; valueText: string; note?: ReactNode; estimated?: boolean; }
type FlowSlot = { path: string | null; index: number; }
type FlowStep = { id: string; kind: FlowStepKind; title: string; detail?: string; note?: string; paths?: readonly FlowPath[]; }
type FlowStepKind = 'trigger' | 'action' | 'agent' | 'branch' | 'wait'
type FlowStepStatus = 'idle' | 'running' | 'done' | 'failed' | 'skipped'
type FlowTemplate = { key: string; kind: FlowStepKind; title: string; detail?: string; note?: string; paths?: readonly string[]; }
function formatCountdown(countdown: Countdown) => string
function formatRate(rate: number, digits?: number) => string
type FundingBar = { time: number; rate: number; ratio: number; tone: Tone; }
function fundingBars(history: readonly { time: number; rate: number; }[]) => FundingBar[]
type FundingPoint = { time: number; rate: number; }
function FundingRate(props: FundingRateProps) => import("react").JSX.Element
type FundingRateLabels = { region: string; current: string; predicted: string; nextSettlement: string; history: string; payer: { up: string; down: string; flat: string; }; due: string; bar: (point: FundingPoint, rate: string) => string; rate?: string; }
type FundingRatePoint = { time: number; rate: Maybe; }
type FundingRateProps = ChartStatusProps & { rate: number; predictedRate?: number | null; nextSettlement: number; now?: number; history?: readonly (FundingPoint | FundingHistoryPoint)[]; historyHeight?: number; formatTime?: (time: number) => string; thresholds?: readonly ChartThresholdSpec[]; linkGroup?: string | null; annotations?: Omit<AnnotationTrackProps, 'domain'>; formatRate?: (rate: number) => string; labels: FundingRateLabels; className?: string; }
type GalaxyGroup = { key: string; count: number; total: number; x: number; y: number; r: number; label: LabelBox; }
type GalaxyGrouping = { id: string; label: string; }
type GalaxyLayout = { groups: GalaxyGroup[]; places: Map<string, GalaxyPlace>; }
type GalaxyNode = { id: string; label: string; size: number; change: number | null; groups: Readonly<Record<string, string>>; }
type GalaxyPlace = { x: number; y: number; r: number; group: string; }
function getDownstream(edges: readonly WhiteboardEdge[], nodeId: string, options?: { includeFeedback?: boolean; }) => { nodes: Set<string>; edges: Set<string>; }
type GridAction = 'copy' | 'save' | 'resetColumns' | 'contextMenu' | 'askAgent'
type GridColumn<Row> = { id: string; type?: ColumnType; value?: (row: Row) => unknown; format?: ColumnFormat | ((row: Row) => ColumnFormat); text?: (row: Row) => string; sort?: (row: Row) => string | number | undefined; tone?: (row: Row) => GridTone | undefined; fill?: (row: Row) => 'up' | 'down' | undefined; heat?: GridHeat<Row>; title?: (row: Row) => string | undefined; cell?: (row: Row) => ReactNode; render?: (row: Row) => ReactNode; csv?: (row: Row) => string; csvHeader?: () => string; compact?: boolean; priority?: number; rowHeader?: boolean; }
type GridColumnLayout = { id: string; label: string; width: number; visible: boolean; align?: 'start' | 'end'; fixed?: boolean; sub?: string; }
type GridDensity = 'compact' | 'default' | 'relaxed' | 'comfortable'
type GridHeat<Row> = { domain: readonly [ number, number ]; rank?: (row: Row) => string | number | undefined; }
type GridMenuEntry = { type: 'item'; label: string; keys?: string; hint?: string; icon?: ReactNode; checked?: boolean; disabled?: boolean; onSelect: () => void; } | { type: 'submenu'; label: string; entries: readonly GridMenuEntry[]; keys?: string; checked?: boolean; onSelect?: () => void; } | { type: 'separator'; }
type GridPillTone = 'up' | 'down' | 'muted' | 'accent'
type GridRowProps = { className?: string; title?: string; [attribute: `data-${string}`]: string | number | boolean | undefined; [attribute: `aria-${string}`]: string | number | boolean | undefined; }
type GridSide = 'buy' | 'sell'
type GridSlot = 'root' | 'grid' | 'scroll' | 'inner' | 'head' | 'col' | 'rows' | 'row' | 'cell' | 'subrow' | 'foot'
type GridSummary<Row> = { id: string; label: string; columns: Readonly<Partial<Record<string, SummaryColumn<Row>>>>; }
function GridSummaryRow(props: GridSummaryRowProps<Row>) => import("react").JSX.Element
type GridSummaryRowProps<Row> = { summary: GridSummary<Row>; columns: readonly GridColumn<Row>[]; rows: readonly Row[]; env: CellEnv; template: string; height: number; cellRole: string; ariaRowIndex: number; alignOf: (columnId: string) => 'start' | 'end'; stickClass: (columnId: string) => string; stickStyle: (columnId: string) => CSSProperties | undefined; className?: string; }
type GridTone = 'up' | 'down' | 'muted'
function groupCatalog(items: readonly CatalogItem[], categories: readonly CatalogCategory[], options?: { category?: string | null; query?: string; recommendedName?: string; context?: string; }) => CatalogGroup[]
function hasData(kind: DerivativesKind, points: readonly object[] | null | undefined) => boolean
type HeldPosition = { side: OrderSide; size: number; entryPrice: number; }
type Histogram = { edges: number[]; counts: number[]; }
function histogram(values: readonly number[], target?: number) => Histogram
function hitNode(places: ReadonlyMap<string, GalaxyPlace>, x: number, y: number) => string | null
type Hypothesis = { id: string; claim: string; layer: HypothesisLayer; status: HypothesisStatus; failure: string; deadline: number; evidence: readonly HypothesisEvidence[]; assets?: readonly HypothesisAsset[]; }
type HypothesisAsset = { label: string; tag?: string; }
type HypothesisEvidence = { id: string; kind: EvidenceKind; source: string; href: string; publishedAt: number; summary: string; stance: 'support' | 'oppose'; }
type HypothesisLayer = 'strategy' | 'credit' | 'fiscal' | 'crossborder' | 'industry' | 'profit' | 'allocation' | 'haven'
function HypothesisLedger(props: HypothesisLedgerProps) => import("react").JSX.Element
type HypothesisLedgerLabels = { ledger: string; views: string; viewLedger: string; viewWatch: string; statusFilter: string; layerFilter: string; clearLayers: string; all: string; layer: Record<HypothesisLayer, string>; status: Record<HypothesisStatus, string>; kind: Record<EvidenceKind, string>; stance: { support: string; oppose: string; }; failure: string; evidence: string; assets: string; noEvidence: string; tally: (support: number, oppose: number) => string; deadlineIn: (days: number) => string; overdueBy: (days: number) => string; date: (time: number) => string; empty: ReactNode; watchLayer: string; watchEvidence: string; watchConfusion: string; loading?: string; }
type HypothesisLedgerProps = { items: readonly Hypothesis[]; loading?: boolean; sample?: readonly Hypothesis[]; watch?: readonly WatchRow[]; now: number; labels: HypothesisLedgerLabels; renderAsset?: (asset: { label: string; tag?: string; }) => ReactNode; defaultView?: 'ledger' | 'watch'; className?: string; }
type HypothesisStatus = 'pending' | 'supported' | 'refuted' | 'expired'
function insertStep(steps: readonly FlowStep[], slot: FlowSlot, step: FlowStep) => FlowStep[]
type InstrumentSpec = { contractValue: number; lotSize: number; minSize?: number; }
function isFloatingWindowSupported() => boolean
function isItm(side: OptionSide, strike: number, underlying: number) => boolean
const isRootCause: (cause: Cause) => boolean
type IsSection = (id: string) => boolean
function keyMove(start: number, duration: number, key: string, shift: boolean, earliest: number, span?: number) => number | undefined
type KpiDef = { key: string; label: string; series: string; reduce: 'sum' | 'last' | 'avg'; format: (value: number) => string; lowerIsBetter?: boolean; limit?: number; thresholds?: readonly ChartThresholdSpec[]; }
function layoutGalaxy(nodes: readonly GalaxyNode[], groupBy: string, frame: { width: number; height: number; pad: number; headroom: number; scale?: number; }) => GalaxyLayout
function layoutWhiteboard(doc: WhiteboardDoc, direction: WhiteboardDirection, sizeOf?: (node: WhiteboardNode) => { width: number; height: number; }) => WhiteboardDoc
type LinkState = 'ok' | 'degraded' | 'error' | 'offline'
function liquidationDistance(side: PositionSide, markPrice: number, liquidationPrice: number | null) => number | null
function liquidationFill(distance: number | null, scaleMax: number) => number
function liquidationPrice(side: OrderSide, entry: number, leverage: number, maintenanceMarginRate: number, closeFee: number) => number | undefined
type LiquidationRisk = 'none' | 'safe' | 'warn' | 'danger'
function liquidationRisk(distance: number | null, warn: number, danger?: number) => LiquidationRisk
function litPath(failure: CauseFailure) => Set<string>
function loadCurve(runs: readonly PlannedRun[], span?: number, step?: number) => number[]
function longShare(point: Pick<LongShortPoint, 'long' | 'short'>) => number | null
type LongShortPoint = { time: number; long: Maybe; short: Maybe; }
function longShortRatioOf(point: Pick<LongShortPoint, 'long' | 'short'>) => number | null
type MarginLevel = 'safe' | 'warn' | 'danger'
function marginLevel(ratio: number | null, thresholds: MarginThresholds) => MarginLevel | null
type MarginMode = 'cross' | 'isolated'
function marginRatioOf(usedMargin: number, equity: number) => number | null
type MarginThresholds = { warn: number; danger: number; direction?: 'higher' | 'lower'; }
function mergeVisibleOrder(full: readonly string[], visibleNext: readonly string[]) => string[]
function Meter(props: MeterProps) => import("react").JSX.Element
type MeterDisplay = 'bar' | 'sync' | 'gauge'
type MeterProps = { label: ReactNode; value: number; max?: number; valueText?: string; tone?: SeverityExt; display?: MeterDisplay; mark?: number; markLabel?: string; warnAt?: number; hardAt?: number; limitLabels?: { warn?: string; hard?: string; }; className?: string; }
type MeterTone = 'accent' | 'ok' | 'warn' | 'danger' | 'off' | 'neutral'
type MetricKey = 'netProfit' | 'grossProfit' | 'grossLoss' | 'profitFactor' | 'totalReturn' | 'maxDrawdown' | 'maxDrawdownPct' | 'winRate' | 'payoffRatio' | 'tradeCount' | 'wins' | 'losses' | 'breakeven' | 'expectancy' | 'avgWin' | 'avgLoss' | 'largestWin' | 'largestLoss' | 'avgDuration' | 'avgWinDuration' | 'avgLossDuration' | 'maxConsecWins' | 'maxConsecLosses' | 'sharpe' | 'sortino' | 'calmar' | 'cagr' | 'recoveryFactor' | 'maxRunup' | 'avgDrawdown' | 'longestDrawdown' | 'finalEquity' | 'buyHold'
type MonitorEvent = { id: string; at: number; severity: EventSeverity; kind: string; text: string; }
type MonitorLink = { id: string; name: string; group?: string; state: LinkState; latencyMs?: number | null; lastBeat?: number | null; detail?: string; }
type MonitorStrategy = { id: string; name: string; account: string; symbol: string; status: StrategyStatus; position?: string | null; pnl?: number | null; pnlText?: string | null; quota?: number | null; quotaText?: string | null; lastTradeAt?: number | null; error?: string; }
function moveCause(rows: readonly CauseRow[], currentId: string, key: string) => string | undefined
function moveColumn(layout: Layout, id: string, direction: -1 | 1) => GridColumnLayout[]
function moveRows(order: readonly string[], moving: readonly string[], before: string | null, isSection?: IsSection) => string[]
function moveRowsBy(order: readonly string[], moving: readonly string[], delta: -1 | 1, isSection?: IsSection) => string[]
function moveSlot(slot: Slot, key: string, days: number, sessions: number) => Slot | undefined
function moveSpan(rows: readonly SpanMoveRow[], id: string, key: string) => SpanMove | undefined
function moveStep(steps: readonly FlowStep[], id: string, delta: -1 | 1) => FlowStep[] | null
function NetBuyBar(props: NetBuyBarProps) => import("react").JSX.Element
type NetBuyBarLabels = { list: string; columns: { name: string; change: string; net: string; buy: string; sell: string; }; seats: { buy: string; sell: string; }; institution: string; scale?: (max: number) => string; empty: string; }
type NetBuyBarProps = { items: readonly DragonTigerItem[]; labels: NetBuyBarLabels; formatAmount?: (value: number) => string; expanded?: string | null; defaultExpanded?: string | null; onExpandedChange?: (code: string | null) => void; className?: string; }
type NewsEndLabels = { loadingMore?: string; endReached?: string; retry?: string; }
type NewsEndState = 'more' | 'loading' | 'end' | { error: ReactNode; retry: () => void; }
type NewsFacet = { key: string; label: string; options: readonly { value: string; label: string; }[]; single?: boolean; shown?: boolean; }
function NewsFeed(props: NewsFeedProps) => import("react").JSX.Element
type NewsFeedLabels = { all: string; feed: string; channels: string; sources: string; clearSources: string; categories?: string; clearCategories?: string; search: string; layout: string; layoutList: string; layoutCard: string; pause: string; resume: string; newItems: (n: number) => string; ago: (seconds: number) => string; absolute: (time: number) => string; important: string; empty: ReactNode; facets?: NewsFacetsLabels; read?: (minutes: number) => string; views?: { trigger: string; save?: string; }; collapse?: string; expand?: string; loading?: string; itemActions?: string; sourceCount?: (n: number) => string; alsoFrom?: (names: readonly string[]) => string; end?: NewsEndLabels; }
type NewsFeedProps = { items: readonly NewsItem[]; loading?: boolean; sample?: readonly NewsItem[]; channels: readonly { value: string; label: string; }[]; sources: readonly { value: string; label: string; }[]; facets?: readonly NewsFacet[]; categories?: readonly { value: string; label: string; }[]; onCategoriesChange?: (categories: string[]) => void; onFacetsChange?: (picked: Record<string, string[]>) => void; selected?: string | null; reader?: (item: NewsItem, ctx: { close: () => void; }) => ReactNode; views?: readonly ViewOption[]; view?: string; onViewChange?: (key: string) => void; onSaveView?: () => void; symbolStyle?: 'stack' | 'chips'; now: number; labels: NewsFeedLabels; defaultLayout?: 'list' | 'card'; onSymbolSelect?: (symbol: NewsSymbol, item: NewsItem) => void; onSymbolPick?: (symbol: NewsSymbol, item: NewsItem) => void; itemActions?: (item: NewsItem) => readonly RowAction[]; itemActionsLabel?: string; onSelect?: (item: NewsItem) => void; onOpen?: (item: NewsItem) => void; onChannelChange?: (channel: string) => void; onSourcesChange?: (sources: string[]) => void; onPausedChange?: (paused: boolean) => void; filtering?: 'internal' | 'external'; filter?: NewsFilter; onFilterChange?: (filter: NewsFilter) => void; onEndReached?: () => void; endState?: NewsEndState; groupBy?: (item: NewsItem) => NewsGroup; chrome?: 'full' | 'bare'; className?: string; }
type NewsFilter = { channel: string; sources: readonly string[]; query: string; categories?: readonly string[]; facets?: Readonly<Record<string, readonly string[]>>; }
type NewsGroup = { key: string; label: ReactNode; count?: number; }
type NewsItem = { id: string; time: number; channel: string; source: string; title: string; summary?: string; symbols?: readonly NewsSymbol[]; important?: boolean; readMinutes?: number; href?: string; category?: string; facets?: Readonly<Record<string, readonly string[]>>; tags?: readonly NewsTag[]; sourcesCount?: number; alsoFrom?: readonly string[]; }
function NewsReader(props: NewsReaderProps) => import("react").JSX.Element
type NewsReaderLabels = { reader: string; keyPoints: string; close: string; report: string; copyLink: string; loading?: string; updated?: string; }
type NewsReaderProps = { title: string; source: string; sourceLogo?: string; meta: string; symbols?: readonly NewsReaderSymbol[]; keyPoints?: readonly string[]; children: ReactNode; version?: string | number; loading?: boolean; sample?: ReactNode; labels: NewsReaderLabels; onClose?: () => void; onReport?: () => void; onCopyLink?: () => void; onSymbolSelect?: (symbol: NewsReaderSymbol) => void; onSymbolPick?: (symbol: NewsReaderSymbol) => void; className?: string; }
type NewsReaderSymbol = { code: string; name?: string; logo?: string; change?: number; }
type NewsSymbol = { code: string; name?: string; }
function NewsSymbolChip(props: { symbol: NewsReaderSymbol; onSelect?: (symbol: NewsReaderSymbol) => void; onPick?: (symbol: NewsReaderSymbol) => void; }) => import("react").JSX.Element
type NewsTag = { label: string; tone?: NewsTagTone; }
type NewsTagTone = 'neutral' | 'info' | 'warn'
function normalizeOrder(order: readonly string[] | undefined, ids: readonly string[]) => string[]
type OpenInterestVolumePoint = { time: number; openInterest: Maybe; volume: Maybe; }
type OpenOrderSide = 'buy' | 'sell'
type OpenOrderType = 'limit' | 'market' | 'conditional'
type OptionExpiry = { id: string; label: string; note?: string; }
type OptionField = 'bid' | 'ask' | 'last' | 'iv' | 'delta' | 'openInterest'
type OptionQuote = Partial<Record<OptionField, number | null>>
type OptionRow = { strike: number; call?: OptionQuote; put?: OptionQuote; }
function OptionsChain(props: OptionsChainProps) => import("react").JSX.Element
type OptionsChainLabels = { region: string; expiry: string; underlying: string; call: string; put: string; strike: string; fields: Record<OptionField, string>; atm: string; cell: (strike: number, side: OptionSide, field: OptionField, text: string) => string; empty: string; }
type OptionsChainProps = { rows: readonly OptionRow[]; underlyingPrice: number; expiries: readonly OptionExpiry[]; expiry: string; onExpiryChange?: (id: string) => void; fields?: readonly OptionField[]; onQuoteSelect?: (strike: number, side: OptionSide, field: OptionField) => void; formatValue?: (value: number | null | undefined, field: OptionField) => string; formatStrike?: (value: number) => string; labels: OptionsChainLabels; className?: string; }
type OptionSide = 'call' | 'put'
type Order = { id: string; symbol: string; side: OrderSide; type: OrderType; price: number | null; triggerPrice?: number | null; quantity: number; filled: number; status: OrderStatus; time: number; pricePrecision?: number; }
type OrderAction = 'open' | 'close'
function OrderBook(props: OrderBookProps) => import("react").JSX.Element
type OrderBookLabels = { list: string; modes: { group: string; both: string; bids: string; asks: string; }; tick: string; columns: { price: string; size: string; total: string; }; bid: string; ask: string; spread: string; share: (bid: string, ask: string) => string; empty: string; }
type OrderBookMode = 'both' | 'bids' | 'asks'
type OrderBookProps = { bids: readonly BookLevel[]; asks: readonly BookLevel[]; priceDecimals: number; sizeDecimals: number; labels: OrderBookLabels; tickOptions?: readonly number[]; tick?: number; defaultTick?: number; onTickChange?: (tick: number) => void; mode?: OrderBookMode; defaultMode?: OrderBookMode; onModeChange?: (mode: OrderBookMode) => void; depth?: number; last?: number; lastTone?: 'up' | 'down'; onPriceSelect?: (price: number, side: BookSide) => void; formatPrice?: (price: number) => string; formatSize?: (size: number) => string; className?: string; }
type OrderDraft = { side: OrderSide; type: OrderType; price?: number; contracts: number; leverage: number; marginMode?: MarginMode; reduceOnly: boolean; takeProfit?: number; stopLoss?: number; sizing: SizingResult; }
type OrderSide = 'buy' | 'sell'
function OrdersTable(props: OrdersTableProps) => import("react").JSX.Element
type OrdersTableLabels = { list: string; columns: { symbol: string; side: string; type: string; price: string; quantity: string; filled: string; status: string; time: string; actions: string; }; side: { buy: string; sell: string; }; type: { limit: string; market: string; conditional: string; }; status: Record<OrderStatus, string>; cancel: string; cancelFor: (order: Order) => string; amendFor: (order: Order) => string; amendInput: (order: Order) => string; amendInvalid: string; cancelAll: string; summary: (count: number) => string; empty: string; }
type OrdersTableProps = { orders: readonly Order[]; labels: OrdersTableLabels; onCancel?: (order: Order) => void; onCancelAll?: (orders: Order[]) => void; onAmend?: (order: Order, price: number) => void; formatPrice?: (value: number, order: Order) => string; formatQuantity?: (value: number, order: Order) => string; formatTime?: (time: number) => string; hideBar?: boolean; className?: string; }
type OrderStatus = 'open' | 'partial' | 'pending' | 'canceling'
function OrderTicket(props: { instrument: OrderTicketInstrument; account: OrderTicketAccount; market: OrderTicketMarket; maxLeverage?: number; defaultLeverage?: number; marginModes?: readonly MarginMode[]; hedged?: boolean; defaultSide?: OrderSide; defaultSizingMode?: SizingMode; defaultAmount?: string; defaultExits?: Partial<Record<OrderSide, { takeProfit?: string; stopLoss?: string; }>>; includeCloseFee?: boolean; exitTemplates?: readonly ExitTemplate[]; stopCustody?: StopCustody; price?: Partial<Record<OrderSide, string>>; defaultPrice?: Partial<Record<OrderSide, string>>; onPriceChange?: (price: string, side: OrderSide) => void; locked?: boolean; lockedReason?: string; labels: OrderTicketLabels; locale?: string; onSubmit: (order: OrderDraft) => void; onLeverageChange?: (leverage: number) => void; onMarginModeChange?: (mode: MarginMode) => void; onOpenCalculator?: () => void; className?: string; }) => import("react").JSX.Element
type OrderTicketAccount = { available: number; fees: FeeRates; maintenanceMarginRate?: number; position?: HeldPosition; }
type OrderTicketInstrument = InstrumentSpec & { symbol: string; base: string; quote: string; tickSize: number; sizeUnit: string; }
type OrderTicketLabels = { action: string; actions: Record<OrderAction, string>; side: string; buy: string; sell: string; marginMode: string; marginModes: Record<MarginMode, string>; leverage: string; orderType: string; orderTypes: Record<OrderType, string>; price: string; marketPrice: string; best: string; sizingMode: string; sizingModes: Record<SizingMode, string>; percent: string; available: string; maxOpen: Record<OrderSide, string>; exits: string; exitTemplate: string; noTemplate: string; takeProfit: string; stopLoss: string; custody: Record<StopCustody, string>; size: string; notional: string; margin: string; fees: string; cost: string; liquidation: string; estimate: string; breakeven: string; rewardRisk: string; averageAfter: string; issues: Record<Exclude<SizingIssue, 'no-price' | 'no-amount'>, string>; submit: Record<OrderSide, string>; submitClose: Record<OrderSide, string>; feeRate: string; calculator: string; }
type OrderTicketMarket = { last: number; bid?: number; ask?: number; }
type OrderType = 'limit' | 'market'
const PANEL_TAB_MIME: "application/x-katana-panel-tab"
function PanelFrame(props: PanelFrameProps) => import("react").JSX.Element
function PanelFrameBody(props: PanelFrameBodyProps) => import("react").JSX.Element
type PanelFrameBodyLabels = { loading?: string; }
type PanelFrameBodyProps = ComponentProps<'div'> & { status?: PanelFrameState; state?: PanelFrameState; labels?: PanelFrameBodyLabels; loadingLabel?: string; view?: { tag?: string; title: string; description?: ReactNode; actions?: ReactNode; }; }
function PanelFrameHeader(props: PanelFrameHeaderProps) => import("react").JSX.Element
type PanelFrameHeaderLabels = { link?: string; collapse?: string; expand?: string; }
type PanelFrameHeaderProps = ComponentProps<'header'> & { heading?: ReactNode; headingHidden?: boolean; object?: ReactNode; linkGroup?: LinkGroup | null; labels?: PanelFrameHeaderLabels; linkLabel?: string; pinned?: boolean; toolbar?: ReactNode; actions?: ReactNode; collapsible?: boolean; collapseLabel?: string; expandLabel?: string; classNames?: Partial<Record<PanelFrameSlot, string>>; }
type PanelFrameProps = Omit<ComponentProps<'section'>, 'onToggle'> & { focused?: boolean; brackets?: boolean; collapsed?: boolean; defaultCollapsed?: boolean; onCollapsedChange?: (collapsed: boolean) => void; classNames?: Partial<Record<PanelFrameSlot, string>>; }
type PanelFrameSlot = 'root' | 'header' | 'title' | 'object' | 'actions' | 'brackets' | 'body'
type PanelFrameState = 'ready' | 'loading' | 'empty' | 'disconnected'
type PanelTab = { id: string; name: string; icon?: ReactNode; badge?: string; closable?: boolean; kind?: string; tools?: ReactNode; context?: string; status?: PanelTabStatus; }
function PanelTabs(props: PanelTabsProps) => import("react").JSX.Element
type PanelTabsLabels = { close?: string; add?: string; more?: string; tools?: string; status?: Partial<Record<PanelTabStatus, string>>; }
type PanelTabsProps = { tabs: readonly PanelTab[]; activeId: string; onSelect: (id: string) => void; onClose?: (id: string) => void; onAdd?: (kind: string | undefined) => void; onReorder?: (id: string, targetId: string) => void; actions?: ReactNode; label: string; labels?: PanelTabsLabels; className?: string; }
function parseAmendPrice(text: string) => number | null
function pasteClip(doc: WhiteboardDoc, clip: WhiteboardClip, offset: WhiteboardPoint, makeId: (old: string) => string) => { doc: WhiteboardDoc; ids: string[]; }
function peakOf(curve: readonly number[]) => { value: number; index: number; }
type PieceKind = 'booked' | 'pinned' | 'auto' | 'stack'
type PillValue = string | { label: string; tone?: GridPillTone; }
type PlannedRun = { id: string; name: string; start: number; duration: number; rate: number; }
type PlanStatus = 'ok' | 'near' | 'over'
function planStatus(peak: number, limit: number, buffer: number) => PlanStatus
type PortfolioRunFormat = { amount: (value: number) => string; quantity: (value: number) => string; percent: (value: number) => string; }
function PortfolioRunGrid(props: PortfolioRunGridProps) => import("react").JSX.Element
type PortfolioRunGridProps = { rows: readonly PortfolioRunRow[]; summary: PortfolioRunSummary; format: PortfolioRunFormat; labels: PortfolioRunLabels; onPause?: (row: PortfolioRunRow) => void; onResume?: (row: PortfolioRunRow) => void; onClose?: (row: PortfolioRunRow) => void; className?: string; }
type PortfolioRunLabels = { grid: string; summary: string; equity: string; availableFunds: string; buyingPower: string; drawdown: string; columns: { symbol: string; position: string; unrealizedPnl: string; realizedPnl: string; riskAmount: string; equityContribution: string; status: string; actions: string; }; status: Readonly<Record<RunStatus, string>>; pause: string; resume: string; closePosition: string; actionLabel?: (action: 'pause' | 'resume' | 'close', symbol: string) => string; empty?: string; }
type PortfolioRunRow = { id: string; symbol: string; position: number; unrealizedPnl: number; realizedPnl: number; riskAmount: number; equityContribution: number; status: RunStatus; }
type PortfolioRunSummary = { equity: number | null; availableFunds: number | null; buyingPower: number | null; drawdown: number | null; }
type Position = { id: string; symbol: string; side: PositionSide; quantity: number; entryPrice: number; markPrice: number; liquidationPrice: number | null; unrealizedPnl: number; margin: number | null; leverage: number | null; pricePrecision?: number; }
function PositionCalculator(props: PositionCalculatorProps & { open: boolean; onOpenChange: (open: boolean) => void; title: string; closeLabel: string; }) => import("react").JSX.Element
type PositionCalculatorLabels = { side: string; buy: string; sell: string; entry: string; exit: string; size: string; leverage: string; pnl: string; roe: string; liquidation: string; estimate: string; breakeven: string; }
function PositionCalculatorPanel(props: PositionCalculatorProps) => import("react").JSX.Element
type PositionCalculatorProps = { instrument: InstrumentSpec & { tickSize: number; quote: string; sizeUnit: string; }; fees: FeeRates; maintenanceMarginRate?: number; defaultSide?: OrderSide; defaultEntry: number; defaultExit?: number; defaultContracts?: number; defaultLeverage?: number; labels: PositionCalculatorLabels; locale?: string; className?: string; }
type PositionSide = 'long' | 'short'
type PositionsOrdersTab = 'positions' | 'orders'
function PositionsOrdersTabs(props: PositionsOrdersTabsProps) => import("react").JSX.Element
type PositionsOrdersTabsLabels = { tabs: string; positions: (count: number) => string; orders: (count: number) => string; }
type PositionsOrdersTabsProps = { positions: PositionsTableProps; orders: OrdersTableProps; labels: PositionsOrdersTabsLabels; tab?: PositionsOrdersTab; defaultTab?: PositionsOrdersTab; onTabChange?: (tab: PositionsOrdersTab) => void; className?: string; }
function PositionsTable(props: PositionsTableProps) => import("react").JSX.Element
type PositionsTableLabels = { list: string; columns: { symbol: string; side: string; quantity: string; entry: string; mark: string; liquidation: string; distance: string; pnl: string; margin: string; actions: string; }; side: { long: string; short: string; }; close: string; tpsl: string; closeFor: (position: Position) => string; tpslFor: (position: Position) => string; risk: { warn: string; danger: string; }; totals: { label: string; count: (count: number) => string; pnl: string; margin: string; atRisk: (count: number) => string; }; empty: string; }
type PositionsTableProps = { positions: readonly Position[]; labels: PositionsTableLabels; liquidationWarnPct?: number; liquidationDangerPct?: number; liquidationScalePct?: number; onClose?: (position: Position) => void; onSetTpsl?: (position: Position) => void; formatPrice?: (value: number, position: Position) => string; formatQuantity?: (value: number, position: Position) => string; formatAmount?: (value: number) => string; hideTotals?: boolean; className?: string; }
type PositionTotals = { count: number; unrealizedPnl: number; margin: number; percent: number | null; atRisk: number; }
function positionTotals(positions: readonly Position[], warn: number, danger?: number) => PositionTotals
function priciestStep(steps: readonly CostStep[], mode: CostMode) => { id: string; ancestors: string[]; } | null
type ProgressValue = { done: number; total: number; } | readonly [ done: number, total: number ]
function queueDepth(jobs: readonly QueueJob[], from: number, to: number, points?: number) => { time: number; waiting: number; }[]
type QueueJob = { id: string; name: string; kind: string; status: QueueJobStatus; priority?: 'high' | 'normal'; enqueued: number; started?: number; ended?: number; progress?: number; attempt?: number; maxAttempts?: number; limitedUntil?: number; detail?: string; error?: string; }
type QueueJobStatus = 'queued' | 'running' | 'done' | 'failed'
function queueOrder(jobs: readonly QueueJob[]) => QueueJob[]
type RangeDef = { key: string; label: string; months: number | null; }
type RangeValue = { low: number; high: number; value: number; }
type RankedBoard = BoardStrength & { rank: number; move: number | null; }
function RateLimitPlanner(props: RateLimitPlannerProps) => import("react").JSX.Element
type RateLimitPlannerLabels = { status: Record<PlanStatus, string>; peak: (peak: string, at: string) => string; limit: string; buffer: string; runs: string; run: (run: PlannedRun, start: string, end: string, rate: string) => string; locked: string; remove: string; spread: string; moved: (run: PlannedRun, start: string, peak: string) => string; empty: string; }
type RateLimitPlannerProps = { runs?: readonly PlannedRun[]; defaultRuns?: readonly PlannedRun[]; onRunsChange?: (runs: readonly PlannedRun[]) => void; limit: number; buffer: number; span?: number; now?: number; formatTime: (minutes: number) => string; formatRate: (rate: number) => string; title: ReactNode; labels: RateLimitPlannerLabels; className?: string; }
const rateTone: (rate: number) => Tone
type ReasonGroup = { id: string; reason: string; items: readonly ReasonStock[]; }
function ReasonGroupList(props: ReasonGroupListProps) => import("react").JSX.Element
type ReasonGroupListLabels = { list: string; filter: string; clear?: string; count: (n: number) => string; highest: (board: number) => string; board: (board: number) => string; columns: { name: string; board: string; change: string; firstSeal: string; sealAmount: string; turnover: string; tags: string; }; empty: string; }
type ReasonGroupListProps = { groups: readonly ReasonGroup[]; labels: ReasonGroupListLabels; formatAmount?: (value: number) => string; filter?: readonly string[]; onFilterChange?: (filter: string[]) => void; defaultCollapsed?: readonly string[]; onSelect?: (stock: ReasonStock, group: ReasonGroup) => void; className?: string; }
type ReasonStock = { code: string; name: string; board: number; change: number; firstSeal?: string; sealAmount?: number; turnover?: number; tags?: readonly string[]; logo?: string; }
function RegimeBand(props: RegimeBandProps) => import("react").JSX.Element
type RegimeBandProps = { segments: readonly RegimeSegment[]; states: readonly RegimeState[]; scale?: (time: number) => number; activeState?: string | null; label: string; describe?: (segment: RegimeSegment, state: RegimeState) => string; crossAt?: number | null; className?: string; }
type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7
type RegimeSegment = { from: number; to: number; state: string; estimated?: boolean; }
type RegimeState = { id: string; name: string; color: RegimeColor; tone?: Severity; detail?: string; }
function RegimeStrip(props: RegimeStripProps) => import("react").JSX.Element
type RegimeStripLabels = { current?: string; estimate?: string; }
type RegimeStripProps = RegimeBandProps & ChartStatusProps & { linkGroup?: string | null; current?: string; labels?: RegimeStripLabels; currentText?: string; estimateText?: string; onSelect?: (state: RegimeState | null) => void; onPickState?: (state: string | null) => void; title?: ReactNode; }
function removeItems(doc: WhiteboardDoc, nodeIds: ReadonlySet<string>, edgeIds: ReadonlySet<string>) => WhiteboardDoc
function removeStep(steps: readonly FlowStep[], id: string) => { steps: FlowStep[]; focus: string | null; } | null
function reorderColumn(layout: Layout, from: string, to: string) => GridColumnLayout[]
function ReplayTransport(props: ReplayTransportProps) => import("react").JSX.Element
type ReplayTransportLabels = { group: string; play: string; pause: string; step: string; speed: string; progress: string; time: string; jumpTo: string; jump: string; invalidTime: string; skipTicks: string; skip: string; synced: (panels: number) => string; }
type ReplayTransportProps = { time: number; start: number; end: number; playing: boolean; speed: number; speeds: readonly number[]; onPlay: () => void; onPause: () => void; onStep: () => void; onSpeedChange: (speed: number) => void; onSeek: (time: number) => void; onSkipTicks: (ticks: number) => void; defaultSkipTicks?: number; syncedPanels?: number; formatTime?: (time: number) => string | null; parseTime?: (text: string) => number | null; formatSpeed?: (speed: number) => string; labels: ReplayTransportLabels; disabled?: boolean; className?: string; }
type ReportOptions = { initialCapital: number; periodsPerYear?: number; riskFree?: number; }
type ReportSide = 'long' | 'short'
type ReportStats = { count: number; wins: number; losses: number; breakeven: number; netProfit: number; grossProfit: number; grossLoss: number; profitFactor: number | null; totalReturn: number; winRate: number; avgWin: number; avgLoss: number; payoffRatio: number | null; expectancy: number; largestWin: number; largestLoss: number; avgDuration: number; avgWinDuration: number; avgLossDuration: number; maxConsecWins: number; maxConsecLosses: number; currentStreak: { kind: 'win' | 'loss'; count: number; } | null; finalEquity: number; maxDrawdown: number; maxDrawdownPct: number; maxRunup: number; avgDrawdown: number; longestDrawdown: number; sharpe: number | null; sortino: number | null; calmar: number | null; cagr: number | null; recoveryFactor: number | null; curve: CurvePoint[]; }
type ReportTrade = { id: string; side: ReportSide; entryTime: number; exitTime: number; entryPrice: number; exitPrice: number; quantity: number; pnl: number; maxRunup: number; maxDrawdown: number; entrySignal?: string; exitSignal?: string; }
function riskBands(thresholds: MarginThresholds, scaleMax: number) => RiskBand[]
function riskPosition(ratio: number | null, scaleMax: number) => number | null
type RootCauseAction = 'fix' | 'retry'
function RootCauseTree(props: RootCauseTreeProps) => import("react").JSX.Element
type RootCauseTreeLabels = { status: Record<CauseStatus, string>; gate: Record<CauseGate, string>; rootCause: string; counts: (counts: Record<CauseStatus, number>) => string; evidence: string; pick: string; noEvidence: string; fix: string; retry: string; }
type RootCauseTreeProps = { failure: CauseFailure; title: ReactNode; label: string; openId?: string | null; defaultOpenId?: string | null; onOpenChange?: (id: string | null) => void; onAction?: (cause: Cause, action: RootCauseAction) => void; formatTime?: (at: number) => string; labels: RootCauseTreeLabels; className?: string; }
type RowMoveTo = 'up' | 'down' | 'top' | 'bottom'
type RowOrder = { order: string[]; move: (ids: readonly string[], before: string | null) => void; moveBy: (ids: readonly string[], delta: -1 | 1) => void; reset: () => void; gridProps: { rowOrder: string[]; onRowOrderChange: (next: string[]) => void; }; }
type RunAgent = { id: string; name: string; task: string; status: AgentRunStatus; model?: string; tools?: readonly string[]; ask?: string; error?: string; cost?: number; started?: number; ended?: number; steps?: readonly AgentRunStep[]; children?: readonly RunAgent[]; }
type RunMode = 'paper' | 'replay' | 'forward' | 'live'
function RunModeBadge(props: RunModeBadgeProps) => import("react").JSX.Element
type RunModeBadgeProps = { mode: RunMode; labels: Readonly<Record<RunMode, string>>; detail?: string; className?: string; }
type RunStatus = 'running' | 'paused' | 'noNewEntries' | 'disconnected'
function ScheduledRuns(props: ScheduledRunsProps) => import("react").JSX.Element
type ScheduledRunsLabels = { mode: string; auto: string; manual: string; stack: string; stackEmpty: string; week: string; hint: string; locked: string; piece: (index: number, count: number) => string; aimed: (task: string, cell: string, room: boolean) => string; dropped: (task: string, cell: string) => string; noRoom: (task: string, cell: string) => string; cancelled: (task: string) => string; }
type ScheduledRunsProps = { tasks: readonly ScheduledTask[]; days: readonly string[]; sessions: readonly string[]; now?: Slot; limit?: number; minPiece?: number; maxPerSession?: number; mode?: 'auto' | 'manual'; defaultMode?: 'auto' | 'manual'; onModeChange?: (mode: 'auto' | 'manual') => void; onMove?: (move: ScheduleMove) => void; title: string; note?: string; formatUsage: (usage: number) => string; labels: ScheduledRunsLabels; className?: string; }
type ScheduledTask = { id: string; title: string; usage: number; owner?: string; detail?: string; at?: Slot; }
type ScheduleMove = { taskId: string; usage: number; from: Slot | null; to: Slot; }
type SchedulePiece = { id: string; taskId: string; usage: number; slot: Slot | null; kind: PieceKind; }
type SchedulePin = { id: string; taskId: string; usage: number; slot: Slot; }
type ScheduleSlot = { day: number; session: number; }
function SentimentCycle(props: SentimentCycleProps) => import("react").JSX.Element
type SentimentCycleLabels = { title: string; score: string; gauge: string; trend: string; band: string; metrics: string; current: string; empty: string; }
type SentimentCycleProps = ChartStatusProps & { days: readonly SentimentDay[]; stages: readonly SentimentStage[]; metrics?: readonly SentimentMetric[]; labels: SentimentCycleLabels; formatScore?: (score: number) => string; activeStage?: string | null; onStageSelect?: (stage: SentimentStage | null) => void; thresholds?: readonly ChartThresholdSpec[]; linkGroup?: string | null; times?: readonly number[]; className?: string; }
type SentimentDay = { date: string; score: number; stage: string; }
type SentimentMetric = { key: string; label: string; values: readonly number[]; format: (value: number) => string; }
type SentimentStage = { id: string; name: string; tone: Severity; }
type SeriesDef = { key: string; label: string; kind: 'bar' | 'line'; color?: string; cost?: boolean; }
function SeriesExplorer(props: SeriesExplorerProps) => import("react").JSX.Element
type SeriesExplorerColumn = { key: string; label: string; text: (point: SeriesPoint) => string; tone?: (point: SeriesPoint) => number | null; }
type SeriesExplorerLabels = { chart: string; ranges: string; metrics: string; compare: string; previous: string; table: string; time: string; empty: string; spark: (metric: string) => string; limit: string; source?: string; actions: ChartActionsLabels; brush: BrushLabels; reconcile?: { open: string; close: string; diff: string; ok: string; warn: string; unit?: string; }; }
type SeriesExplorerProps = ChartStatusProps & { points: readonly SeriesPoint[]; series: readonly SeriesDef[]; ranges: readonly RangeDef[]; defaultRange?: string; kpis: readonly KpiDef[]; columns: readonly SeriesExplorerColumn[]; labels: SeriesExplorerLabels; formatAt: (at: number) => string; formatValue: (value: number) => string; formatChange: (ratio: number) => string; reconcile?: { net: string; equity: string; cashflow?: string; openingEquity: number; format: (value: number) => string; }; meta?: string; events?: readonly { at: number; label: string; }[]; regimes?: Omit<RegimeStripProps, 'scale'>; onExport?: () => void; onFullscreen?: () => void; defaultMetric?: string | null; chartHeight?: number; gaps?: GapMode; linkGroup?: string | null; annotations?: Omit<AnnotationTrackProps, 'domain'>; className?: string; }
type SeriesPoint = { at: number; values: Readonly<Record<string, number>>; closed?: boolean; }
type SessionMinutes = readonly (readonly [ number, number ])[]
function setColumnFixed(layout: Layout, id: string, fixed: boolean) => GridColumnLayout[]
function setColumnVisible(layout: Layout, id: string, visible: boolean) => GridColumnLayout[]
type SideFilter = 'all' | ReportSide
function signedBars(values: readonly Maybe[]) => { index: number; value: number; tone: Tone; }[]
type SizingInput = { side: OrderSide; price: number; leverage: number; fees: FeeRates; includeCloseFee?: boolean; spec: InstrumentSpec; mode: SizingMode; amount: number; takeProfit?: number; stopLoss?: number; maintenanceMarginRate?: number; available?: number; position?: HeldPosition; }
type SizingIssue = 'no-price' | 'no-amount' | 'no-stop' | 'stop-wrong-side' | 'below-min' | 'exceeds-available'
type SizingMode = 'cost' | 'quantity' | 'risk'
type SizingResult = { contracts: number; baseQuantity: number; notional: number; margin: number; openFee: number; closeFee: number; cost: number; breakeven: number; liquidationPrice?: number; takeProfit?: ExitEstimate; stopLoss?: ExitEstimate; rewardRisk?: number; after?: HeldPosition; issue?: SizingIssue; }
function slowestSpan(root: TraceSpan) => string | null
type SmallMultiple = { key: string; label: string; values: readonly (number | null)[]; thresholds?: readonly ChartThresholdSpec[]; format?: (value: number) => string; }
function SmallMultiples(props: SmallMultiplesProps) => import("react").JSX.Element
type SmallMultiplesProps = Partial<SeriesTableViewProps> & ChartStatusProps & { items: readonly SmallMultiple[]; label: string; formatValue: (value: number) => string; formatX?: (index: number) => string; yScale?: 'each' | 'shared'; minWidth?: number; height?: number; onSelect?: (key: string) => void; gaps?: GapMode; linkGroup?: string | null; times?: readonly number[]; className?: string; }
function snapToGuides(moving: GuideRect, others: readonly GuideRect[], threshold?: number) => SnapResult
const sortedRows: (rows: readonly OptionRow[]) => OptionRow[]
type SortSpec = { id: string; desc: boolean; }
function spanEnd(span: TraceSpan, now?: number) => number
type SpanMove = { focus: string; } | { toggle: string; }
type SpanRow = { span: TraceSpan; depth: number; parentId: string | null; hasChildren: boolean; expanded: boolean; }
type SpanStatus = 'running' | 'done' | 'failed'
function spreadRuns(runs: readonly PlannedRun[], earliest?: number, span?: number, step?: number) => PlannedRun[]
function StatusBar(props: StatusBarProps) => import("react").JSX.Element
type StatusBarLabels = { more: string; }
type StatusBarProps = { left?: readonly StatusItem[]; center?: readonly StatusItem[]; right?: readonly StatusItem[]; label: string; labels?: StatusBarLabels; moreLabel?: string; className?: string; }
type StatusItem = { id: string; label?: string; value?: ReactNode; tone?: SeverityExt; led?: LedState; ledLabel?: string; onClick?: () => void; title?: string; priority?: number; pinned?: boolean; live?: boolean; hidden?: boolean; }
function steerActions(status: CrewStatus) => CrewSteer[]
function stepNode(places: ReadonlyMap<string, GalaxyPlace>, ids: readonly string[], from: string, key: string) => string | null
function stepTotals(step: CostStep) => CostTotals
type StopCustody = 'venue' | 'local'
type StrategyAction = 'start' | 'pause' | 'stop'
type StrategyEntry = { id: string; name: string; icon?: ReactNode; isNew?: boolean; tags?: readonly string[]; }
function StrategyLauncher(props: StrategyLauncherProps) => import("react").JSX.Element
type StrategyLauncherLabels = { region: string; dismiss: string; new: string; }
type StrategyLauncherProps = { entries: readonly StrategyEntry[]; onOpen: (id: string) => void; notice?: ReactNode; onNoticeDismiss?: () => void; tagStyle?: 'text' | 'chips'; labels: StrategyLauncherLabels; className?: string; }
function StrategyReport(props: StrategyReportProps) => import("react").JSX.Element
type StrategyReportFormat = { money: (value: number) => string; percent: (value: number) => string; price: (value: number) => string; quantity: (value: number) => string; time: (value: number) => string; duration: (value: number) => string; ratio?: (value: number) => string; axisTime?: (value: number) => string; }
type StrategyReportLabels = { report: string; loading?: string; tabs: { group: string; overview: string; performance: string; analysis: string; ratios: string; trades: string; properties: string; }; side: { group: string; all: string; long: string; short: string; }; metrics: Record<MetricKey, string>; equity: EquityCurveLabels & { title: string; hint?: string; name: string; label: string; axisName: string; }; analysis: { pnlDistribution: string; durationDistribution: string; streaks: string; win: string; loss: string; flat: string; bar: (from: string, to: string, count: number) => string; streakItem: (index: number, result: 'win' | 'loss' | 'flat') => string; facts: string; }; list: { label: string; columns: { index: string; side: string; entryTime: string; exitTime: string; entryPrice: string; exitPrice: string; quantity: string; pnl: string; cumulative: string; runup: string; drawdown: string; }; sides: { long: string; short: string; }; detail: { entrySignal: string; exitSignal: string; duration: string; return: string; }; resetColumns?: string; }; empty: ReactNode; }
type StrategyReportProperty = { label: string; value: string; }
type StrategyReportPropertyGroup = { id: string; title: string; rows: readonly StrategyReportProperty[]; }
type StrategyReportProps = { trades: readonly ReportTrade[]; loading?: boolean; initialCapital: number; periodsPerYear?: number; riskFree?: number; benchmark?: { name: string; at: (time: number) => number; }; properties: readonly StrategyReportPropertyGroup[]; format: StrategyReportFormat; labels: StrategyReportLabels; badge?: string; defaultTab?: StrategyReportTab; defaultSide?: SideFilter; onTabChange?: (tab: StrategyReportTab) => void; onSideChange?: (side: SideFilter) => void; onExport?: (csv: string, fileName: string) => void; className?: string; }
type StrategyReportTab = 'overview' | 'performance' | 'analysis' | 'ratios' | 'trades' | 'properties'
type StrategyStatus = 'running' | 'paused' | 'stopped' | 'error'
type SummaryAggregate<Row> = 'sum' | 'avg' | 'min' | 'max' | 'median' | 'count' | ((values: readonly number[], rows: readonly Row[]) => number | null)
function summaryCells(columns: readonly GridColumn<Row>[], rows: readonly Row[], summary: GridSummary<Row>, env?: CellEnv) => Map<string, { value: number | null; cell: ResolvedCell; }>
type SummaryColumn<Row> = SummaryAggregate<Row> | { aggregate: SummaryAggregate<Row>; text?: (value: number) => string; }
type SwapAsset = { symbol: string; name?: string; icon?: ReactNode; balance?: number; }
function SwapPanel(props: { amount: string; onAmountChange: (value: string) => void; from: SwapAsset; to: SwapAsset; quote?: SwapQuote; slippage?: number; status: SwapStatus; error?: string; labels: SwapPanelLabels; locale?: string; onFlip: () => void; onSelectAsset?: (side: 'pay' | 'receive') => void; onSubmit: () => void; className?: string; }) => import("react").JSX.Element
type SwapPanelLabels = { pay: string; receive: string; balance: string; max: string; flip: string; chooseAsset: string; rate: string; fee: string; impact: string; slippage: string; submit: string; submitting: string; retry: string; expires: string; }
type SwapQuote = { output: number; rate: number; fee?: number; priceImpact?: number; expiresAt?: number; }
type SwapStatus = 'idle' | 'quoting' | 'ready' | 'submitting' | 'error'
function SymbolGalaxy(props: SymbolGalaxyProps) => import("react").JSX.Element
type SymbolGalaxyProps = ChartViewProps & { nodes: readonly GalaxyNode[]; groupings: readonly GalaxyGrouping[]; groupBy?: string; defaultGroupBy?: string; onGroupByChange?: (id: string) => void; label: string; groupingLabel: string; describe: (node: GalaxyNode) => string; groupText: (group: string, count: number) => string; legendText: (step: number) => string; tooltip?: (node: GalaxyNode) => { title: ReactNode; rows: readonly LcdTooltipRow[]; }; onSelect?: (node: GalaxyNode) => void; selectedId?: string | null; canvasFrom?: number; idle?: ReactNode; className?: string; }
type SymbolPart = 'logo' | 'code' | 'chip' | 'name' | 'venue'
function SymbolSearch(props: SymbolSearchProps) => import("react").JSX.Element
function SymbolSearchDialog(props: SymbolSearchDialogProps) => import("react").JSX.Element
type SymbolSearchDialogProps = SymbolSearchProps & { open: boolean; onOpenChange: (open: boolean) => void; keepOpen?: boolean; }
type SymbolSearchItem = { id: string; symbol: string; name?: string; exchange?: string; market?: string; type?: string; logo?: string; }
type SymbolSearchLabels = { title: string; placeholder?: string; segments?: string; recent?: string; results?: string; empty?: string; loading?: string; error?: string; clear?: string; resultCount?: (count: number) => string; }
type SymbolSearchProps = { onQuery: SymbolSearchQuery; onSelect: (item: SymbolSearchItem) => void; segments?: readonly SymbolSearchSegment[]; segment?: string; defaultSegment?: string; onSegmentChange?: (segment: string) => void; defaultQuery?: string; recent?: readonly SymbolSearchItem[]; onRecentChange?: (recent: SymbolSearchItem[]) => void; recentKey?: string; recentStorage?: StorageLike; recentLimit?: number; allSegment?: string; debounceMs?: number; labels: SymbolSearchLabels; className?: string; }
type SymbolSearchQuery = (query: string, segment: string, signal: AbortSignal) => readonly SymbolSearchItem[] | Promise<readonly SymbolSearchItem[]>
type SymbolSearchSegment = { id: string; label: string; }
type SymbolValue = string | { code: string; venue?: string; name?: string; icon?: { src?: string; }; }
function symmetricAxis(values: readonly Maybe[], count?: number) => AxisSpec
function SystemMonitor(props: SystemMonitorProps) => import("react").JSX.Element
type SystemMonitorLabels = { monitor: string; heading: string; notConnected: string; links: string; strategies: string; metrics: string; events: string; linkState: Record<LinkState, string>; strategyStatus: Record<StrategyStatus, string>; severity: Record<EventSeverity, string>; ago: (seconds: number) => string; latency: (ms: number) => string; heartbeat: string; noBeat: string; columns: { name: string; account: string; symbol: string; status: string; position: string; pnl: string; quota: string; lastTrade: string; actions: string; }; actions: Record<StrategyAction, string>; emergencyStop: string; emergencyHint: string; emergencyDone: string; eventKinds: string; eventSeverity: string; all: string; clearKinds: string; noEvents: string; quotaUsed: (percent: number) => string; }
type SystemMonitorMetric = Pick<SparkTileProps, 'label' | 'value' | 'unit' | 'series' | 'sparkLabel' | 'threshold' | 'state' | 'note' | 'trendTone'> & { key: string; }
type SystemMonitorProps = { links: readonly MonitorLink[]; strategies: readonly MonitorStrategy[]; metrics: readonly SystemMonitorMetric[]; events: readonly MonitorEvent[]; eventKinds: readonly { value: string; label: string; }[]; now: number; labels: SystemMonitorLabels; onStrategyAction?: (strategy: MonitorStrategy, action: StrategyAction) => void; onEmergencyStop?: () => void; quotaWarnAt?: number; onSelect?: (link: MonitorLink) => void; onLinkPick?: (link: MonitorLink) => void; className?: string; }
function tableCsv(header: readonly string[], rows: readonly (readonly string[])[]) => string
type TakerVolumePoint = { time: number; buy: Maybe; sell: Maybe; }
type TimelineEvent = { id: string; at: number; kind: EventKind; label: string; side?: 'buy' | 'sell'; ref?: string; symbol?: string; account?: string; }
function Toolbar(props: ToolbarProps) => import("react").JSX.Element
function ToolbarGroup(props: ComponentProps<'div'> & { side: 'left' | 'right'; }) => import("react").JSX.Element
function ToolButton(props: { label: string; title?: string; keys?: ReactNode; pressed?: boolean; disabled?: boolean; onClick: () => void; className?: string; renderTooltip?: (button: ReactElement) => ReactElement; children: ReactNode; }) => import("react").JSX.Element
function ToolSlot(props: ComponentProps<'span'> & { tool: string; folded?: boolean; separator?: boolean; }) => import("react").JSX.Element
function traceAxis(extent: number, minRange?: number) => { range: number; ticks: readonly number[]; }
function traceExtent(root: TraceSpan, now?: number) => number
type TraceSpan = { id: string; name: string; kind: string; status?: SpanStatus; start: number; end?: number; detail?: string; metric?: string; error?: string; children?: readonly TraceSpan[]; }
function traceStatus(root: TraceSpan) => SpanStatus
function TraceWaterfall(props: TraceWaterfallProps) => import("react").JSX.Element
type TraceWaterfallLabels = { status: Record<SpanStatus, string>; slowest: string; kind?: (kind: string) => string; name: string; duration: string; metric: string; start: string; detail: string; error: string; details: string; }
type TraceWaterfallProps = ChartStatusProps & { root: TraceSpan | null; title: ReactNode; label: string; now?: number; minRange?: number; formatMs: (ms: number) => string; markSlowest?: boolean; collapsed?: readonly string[]; defaultCollapsed?: readonly string[]; onCollapsedChange?: (collapsed: readonly string[]) => void; openId?: string | null; defaultOpenId?: string | null; onOpenChange?: (id: string | null) => void; labels: TraceWaterfallLabels; thresholds?: readonly AxisThreshold[]; className?: string; }
type Trade = { id: string | number; time: number; price: number; size: number; side: TradeSide; }
type TradeSide = 'buy' | 'sell'
function TradeTape(props: TradeTapeProps) => import("react").JSX.Element
type TradeTapeLabels = { list: string; columns: { time: string; price: string; size: string; }; sides: Record<TradeSide, string>; count: (n: number) => string; large: string; empty: string; }
type TradeTapeProps = { trades: readonly Trade[]; priceDecimals: number; sizeDecimals: number; labels: TradeTapeLabels; largeSize?: number; aggregate?: boolean; maxRows?: number; formatTime?: (time: number) => string; formatPrice?: (price: number) => string; formatSize?: (size: number) => string; className?: string; }
function TransmissionChain(props: TransmissionChainProps) => import("react").JSX.Element
type TransmissionChainLabels = { chain: string; notConnected: string; status: Record<ChainStatus, string>; stance: Record<HypothesisEvidence['stance'], string>; kind: Record<EvidenceKind, string>; legend: string; evidence: string; noEvidence: string; failureCondition: string; noFailureCondition: string; feedback: string; upstream: string; downstream: string; none: string; pickHint: string; counts: (support: number, oppose: number) => string; date: (at: number) => string; edgeName: (from: string, to: string) => string; zoomIn: string; zoomOut: string; fit: string; }
type TransmissionChainProps = { nodes: readonly ChainNode[]; edges: readonly ChainEdge[]; labels: TransmissionChainLabels; direction?: ChainDirection; defaultSelected?: ChainSelection; onSelect?: (selection: ChainSelection) => void; className?: string; }
function unrealizedPercent(position: Pick<Position, 'unrealizedPnl' | 'margin' | 'quantity' | 'entryPrice'>) => number | null
function UptimeBars(props: UptimeBarsProps) => import("react").JSX.Element
type UptimeBarsProps = ChartViewProps & ChartStatusProps & { cells: readonly UptimeCell[]; label: string; idle?: ReactNode; statusLabels?: Readonly<Record<UptimeStatus, string>>; availability?: ChartValueText; range?: readonly [ string, string ]; onSelect?: (cell: UptimeCell) => void; className?: string; }
type UptimeCell = { id: string; status: UptimeStatus; label: string; }
function uptimeShare(cells: readonly UptimeCell[]) => number | null
type UptimeStatus = 'up' | 'degraded' | 'down' | 'none'
function useFloatingWindow(initialOpen?: boolean) => { open: boolean; supported: boolean; show: () => void; hide: () => void; toggle: () => void; props: { open: boolean; onClose: () => void; }; }
function useRovingToolbar(ref: RefObject<HTMLElement | null>) => { onKeyDown: (event: KeyboardEvent) => void; }
function useRowOrder(props: UseRowOrderOptions) => RowOrder
type UseRowOrderOptions = { ids: readonly string[]; value?: readonly string[]; defaultValue?: readonly string[]; onValueChange?: (next: string[]) => void; isSection?: IsSection; }
function visibleAgents(roots: readonly RunAgent[], collapsed: ReadonlySet<string>) => AgentRow[]
function visibleSpans(root: TraceSpan, collapsed: ReadonlySet<string>) => SpanRow[]
type WatchRow = { layer: HypothesisLayer; evidence: string; confusion: string; }
function Whiteboard(props: WhiteboardProps) => import("react").JSX.Element
type WhiteboardCardNode = NodeBase & { type: 'card'; data: { title: string; slot?: string; }; }
type WhiteboardDirection = 'TB' | 'LR'
type WhiteboardDoc = { nodes: WhiteboardNode[]; edges: WhiteboardEdge[]; layout?: WhiteboardDirection; }
type WhiteboardEdge = { id: string; source: string; target: string; status?: ChainStatus; feedback?: boolean; label?: string; }
type WhiteboardGroupNode = NodeBase & { type: 'group'; data: { title: string; }; }
type WhiteboardHypothesisNode = NodeBase & { type: 'hypothesis'; data: { title: string; status: ChainStatus; support?: number; oppose?: number; }; }
type WhiteboardLabels = { board: string; toolbar: string; undo: string; redo: string; layoutTB: string; layoutLR: string; fit: string; minimap: string; copy: string; paste: string; duplicate: string; delete: string; addNote: string; menu: string; selectDownstream: string; newNote: string; feedback: string; status: Record<ChainStatus, string>; counts: (support: number, oppose: number) => string; series: (title: string) => string; }
type WhiteboardMetricNode = NodeBase & { type: 'metric'; data: { title: string; value: string; series?: number[]; unit?: string; }; }
type WhiteboardNode = WhiteboardNoteNode | WhiteboardGroupNode | WhiteboardMetricNode | WhiteboardCardNode | WhiteboardHypothesisNode
type WhiteboardNodeType = WhiteboardNode['type']
type WhiteboardNoteNode = NodeBase & { type: 'note'; data: { text: string; }; }
type WhiteboardProps = { nodes: readonly WhiteboardNode[]; edges: readonly WhiteboardEdge[]; onChange: (doc: WhiteboardDoc) => void; labels: WhiteboardLabels; renderCard?: (node: WhiteboardCardNode) => ReactNode; onSelectionChange?: (nodeIds: string[]) => void; layout?: WhiteboardDirection; defaultMinimap?: boolean; className?: string; }
function wingFields(side: OptionSide, fields: readonly OptionField[]) => OptionField[]
function workerSlots(jobs: readonly QueueJob[], workers: number) => (QueueJob | null)[]
type WorkspaceTab = { id: string; name: string; hotkey?: string; }
function WorkspaceTabs(props: WorkspaceTabsProps) => import("react").JSX.Element
type WorkspaceTabsLabels = { create?: string; more?: string; }
type WorkspaceTabsProps = { workspaces: readonly WorkspaceTab[]; activeId: string; onSelect: (id: string) => void; onReorder?: (id: string, targetId: string) => void; onRename?: (id: string) => void; onCreate?: () => void; label: string; labels?: WorkspaceTabsLabels; createLabel?: string; moreLabel?: string; className?: string; }
```
