# @katana-ui/react/cn 公开 API

由 scripts/api-report.mjs 生成，别手改。184 个导出。

```ts
function amountBarPercent(amount: number | null | undefined, share: number | undefined) => number
const amountTone: (value: number | null) => 'up' | 'down' | 'flat'
const AUCTION_CANCEL_CUTOFF: number
const AUCTION_FROM: number
const AUCTION_TO: number
function AuctionBarCell(props: AuctionBarCellProps) => import("react").JSX.Element
type AuctionBarCellProps = { amount: number | null; previous?: number | null; limitBid?: number | null; max?: number; time?: string; labels?: AuctionBarLabels; className?: string; }
type AuctionBarLabels = { pending: string; aria: (parts: { amount: string; previous: string; ratio: string; limitBid: string | null; pending: boolean; }) => string; }
type AuctionBarShares = { amount: number | null; previous: number | null; limitBid: number | null; }
function auctionBarShares(amount: number | null | undefined, previous: number | null | undefined, limitBid: number | null | undefined, max?: number) => AuctionBarShares
function auctionPending(time: string | null | undefined) => boolean
type AuctionPoint = { time: string; price: number | null; volume?: number | null; }
function auctionRatio(amount: number | null | undefined, previous: number | null | undefined) => number | null
function AuctionStep(props: AuctionStepProps) => import("react").JSX.Element
type AuctionStepLabels = { region: string; axis: { from: string; cancelCutoff: string; to: string; }; price: string; volume: string; prevClose: string; empty: string; unavailable: string; aria: (last: string) => string; }
type AuctionStepPoint = { minutes: number; x: number; price: number; volume: number | null; }
type AuctionStepProps = { points: readonly AuctionPoint[]; prevClose?: number | null; digits?: number; height?: number; labels?: AuctionStepLabels; className?: string; }
function auctionSteps(points: readonly AuctionPoint[] | null | undefined) => AuctionStepPoint[]
function AuctionStepSpark(props: AuctionStepSparkProps) => import("react").JSX.Element
type AuctionStepSparkProps = { points: readonly AuctionPoint[] | null | undefined; prevClose?: number | null; width?: number; height?: number; className?: string; }
type AuctionSummary = { last: number | null; change: number | null; volume: number | null; tone: 'up' | 'down' | 'flat'; }
function auctionSummary(steps: readonly AuctionStepPoint[], prevClose?: number | null) => AuctionSummary
const auctionX: (minutes: number) => number
const BOARD_LIMIT_PERCENT: Readonly<Record<BoardKind, number>>
type BoardKind = 'main' | 'gem' | 'star' | 'bj' | 'st'
function boardKindOf(code: string | null | undefined, name?: string | null) => BoardKind | null
function BoardMark(props: BoardMarkProps) => import("react").JSX.Element | null
type BoardMarkLabels = { kind: Record<BoardKind, string>; limit: (percent: number) => string; unavailable: string; }
type BoardMarkProps = { kind: BoardKind | null | undefined; display?: 'cm' | 'name' | 'both'; labels?: BoardMarkLabels; className?: string; }
type Candle = { open: number; high: number; low: number; close: number; time?: string; }
function candleDomain(candles: readonly Candle[]) => [ number, number ] | null
type CandleShape = { tone: 'up' | 'down' | 'flat'; wickX: number; wickTop: number; wickBottom: number; bodyX: number; bodyWidth: number; bodyTop: number; bodyHeight: number; }
function candleShapes(candles: readonly Candle[], width: number, height: number, gap?: number) => { domain: [ number, number ]; shapes: CandleShape[]; } | null
const candleTone: (candle: Pick<Candle, 'open' | 'close'>) => 'up' | 'down' | 'flat'
function changeText(change: number | null | undefined) => string
function clockText(time: string) => string
const CN_AXIS_MINUTES: number
const CN_LATE_FROM: number
const CN_SESSIONS: readonly { key: CnSessionKey; from: number; to: number; }[]
type CnAmountSize = { abbreviate?: boolean; digits?: number; signed?: boolean; }
type CnAmountUnits = { wan: string; yi: string; }
function cnAxisPosition(minutes: number | null) => number | null
type CnLabels = { streak: StreakLabels; limitStatus: LimitStatusLabels; board: BoardMarkLabels; pulse: PulseLabels; themeCard: ThemeCardLabels; timeline: TimelineLabels; sentiment: SentimentLabels; seatTable: SeatTableLabels; auctionStep: AuctionStepLabels; tradingDate: TradingDatePickerLabels; flowRace: FlowRaceLabels; miniK: MiniKCardLabels; moveFeed: MoveFeedLabels; rangeScrubber: RangeScrubberLabels; auctionBar: AuctionBarLabels; thresholdGap: ThresholdGapLabels; }
const cnLabelsZh: CnLabels
type CnPhase = 'auction' | 'morning' | 'afternoon' | 'late'
function cnPhaseOf(minutes: number | null) => CnPhase | null
type CnSessionKey = 'auction' | 'morning' | 'afternoon'
function cnTradingMinutesBetween(from: number | null, to: number | null) => number | null
type CnValue = number | null | undefined | { value: number | null | undefined; reason?: string; }
function dialArc(share: number) => string
function filterBySymbol(items: readonly MoveItem[], symbol: string | null | undefined) => MoveItem[]
const filterByTheme: (items: readonly TimelineItem[], theme: string | null) => TimelineItem[]
function filterMoves(items: readonly MoveItem[], selected: readonly string[]) => MoveItem[]
const FLOW_MINUTES: 240
const FLOW_START: number
function flowDomain(lines: readonly FlowLine[]) => [ number, number ] | null
type FlowLine = { key: string; name: string; points: { x: number; value: number | null; }[]; last: number | null; }
function flowLines(series: readonly FlowSeries[]) => FlowLine[]
function flowPath(line: FlowLine, domain: readonly [ number, number ], width: number, height: number) => string
type FlowPoint = { time: string; value: number | null; }
function FlowRace(props: FlowRaceProps) => import("react").JSX.Element
type FlowRaceLabels = { region: string; ranking: string; axis: { from: string; mid: string; to: string; }; empty: string; unavailable: string; rankAria: (rank: number, name: string, value: string) => string; }
type FlowRaceProps = { series: readonly FlowSeries[]; limit?: number; height?: number; labels?: FlowRaceLabels; className?: string; }
type FlowSeries = { key: string; name: string; points: readonly FlowPoint[]; }
function flowX(minutes: number | null) => number | null
const flowY: (value: number, domain: readonly [ number, number ], height: number) => number
function formatClock(minutes: number) => string
function formatCnAmount(value: number | null | undefined, props?: CnAmountSize, units?: CnAmountUnits) => string
function freshIds(previous: ReadonlySet<string> | null, items: readonly MoveItem[]) => Set<string>
function gridColumns(columns: number | undefined) => 2 | 3 | 4
function groupStations(items: readonly TimelineItem[], order: TimelineOrder) => { stations: TimelineStation[]; untimed: TimelineItem[]; }
function lastChange(candles: readonly Candle[]) => number | null
function latestTradingDayOnOrBefore(date: string, calendar: TradingCalendar, range?: TradingRange, maxScan?: number) => string | null
const LIMIT_STATUS_ORDER: readonly LimitStatusKey[]
function LimitStatus(props: LimitStatusProps) => import("react").JSX.Element
type LimitStatusKey = 'sealed' | 'broken' | 'resealed' | 'limitDown' | 'oneWord' | 'auctionLimit'
type LimitStatusLabels = { status: Record<LimitStatusKey, string>; sealAmount: (amount: string) => string; unavailable: string; }
type LimitStatusProps = { status: LimitStatusValue | null | undefined; labels?: LimitStatusLabels; className?: string; }
function limitStatusText(input: LimitStatusValue | null | undefined, labels: LimitStatusLabels) => string
const limitStatusTone: (status: LimitStatusKey) => 'up' | 'warn' | 'down'
type LimitStatusValue = LimitStatusKey | { status: LimitStatusKey | null; sealAmount?: number | null; reason?: string; }
function LimitUpTimeline(props: LimitUpTimelineProps) => import("react").JSX.Element
type LimitUpTimelineProps = { items: readonly TimelineItem[]; order?: TimelineOrder; defaultOrder?: TimelineOrder; onOrderChange?: (order: TimelineOrder) => void; theme?: string | null; defaultTheme?: string | null; onThemeChange?: (theme: string | null) => void; perRow?: number; onSelect?: (item: TimelineItem) => void; labels?: TimelineLabels; className?: string; }
function MarketPulse(props: MarketPulseProps) => import("react").JSX.Element
type MarketPulseCounts = { rising: CnValue; falling: CnValue; limitUp: CnValue; limitDown: CnValue; flat: CnValue; }
type MarketPulseProps = { counts: MarketPulseCounts; readings?: MarketPulseReadings; share?: number | null; basis?: ReactNode; distribution?: Pick<DistributionBarsProps, 'bins' | 'totals' | 'formatCount' | 'empty'>; labels?: PulseLabels; className?: string; }
type MarketPulseReadings = { nonStLimitUp?: CnValue; broken?: CnValue; highestBoard?: CnValue; limitUpAmount?: CnValue; sealEstimate?: CnValue; yesterdayLimitUp?: CnValue; yesterdayLimitDown?: CnValue; yesterdayBroken?: CnValue; turnover?: CnValue; turnoverForecast?: CnValue; mainNetInflow?: CnValue; }
function MiniKCardGrid(props: MiniKCardGridProps) => import("react").JSX.Element
type MiniKCardGridProps = { items: readonly MiniKItem[]; columns?: 2 | 3 | 4; onSelect?: (item: MiniKItem) => void; digits?: number; labels?: MiniKCardLabels; className?: string; }
type MiniKCardLabels = { region: string; card: (name: string, code: string, change: string) => string; chart: (count: number) => string; noCandles: string; empty: string; unavailable: string; }
type MiniKItem = { code: string; name: string; candles: readonly Candle[]; price?: number | null; change?: number | null; }
const MOVE_TYPE_TONES: Readonly<Record<string, MoveTone>>
function MoveFeed(props: MoveFeedProps) => import("react").JSX.Element
type MoveFeedLabels = { region: string; filter: string; all: string; onlyCurrent?: string; types: Record<string, string>; typeChip: (name: string, count: number) => string; summary: (count: number) => string; empty: string; row: (time: string, name: string, type: string, value: string) => string; unavailable: string; }
type MoveFeedProps = { items: readonly MoveItem[]; types?: readonly MoveTypeDef[]; selectedTypes?: readonly string[]; defaultSelectedTypes?: readonly string[]; onSelectedTypesChange?: (types: string[]) => void; currentSymbol?: string | null; onlyCurrent?: boolean; defaultOnlyCurrent?: boolean; onOnlyCurrentChange?: (onlyCurrent: boolean) => void; onSelect?: (item: MoveItem) => void; selectedId?: string | null; limit?: number; height?: number; framed?: boolean; labels?: MoveFeedLabels; className?: string; }
type MoveItem = { id: string; time: string; name: string; code?: string; symbol?: string; type: string; value?: number | null; unit?: 'percent' | 'amount' | 'price'; }
type MoveTone = 'up' | 'down' | 'volume' | 'board'
function moveTone(type: string, defs?: readonly MoveTypeDef[]) => MoveTone
type MoveTypeDef = { key: string; label: string; tone: MoveTone; }
function moveValue(item: Pick<MoveItem, 'value' | 'unit'>) => { text: string; direction: 'up' | 'down' | 'flat'; }
function normalizeLimitStatus(input: LimitStatusValue | null | undefined) => { status: LimitStatusKey | null; sealAmount: number | null; reason: string | undefined; }
function normalizeStreak(input: number | StreakValue | null | undefined) => StreakValue
function parseClock(text: string | null | undefined) => number | null
function phaseSummary(stations: readonly TimelineStation[]) => Record<CnPhase, { stations: number; stocks: number; }>
function presetRange(minutes: number, now: number) => [ number, number ]
function priceDomain(steps: readonly AuctionStepPoint[], prevClose?: number | null) => [ number, number ] | null
type PulseLabels = { region: string; shareCaption: string; shareAria: (percent: string) => string; unit: string; counts: { rising: string; falling: string; limitUp: string; limitDown: string; flat: string; }; readings: { nonStLimitUp: string; broken: string; highestBoard: string; limitUpAmount: string; sealEstimate: string; yesterday: string; yesterdayLimitUp: string; yesterdayLimitDown: string; yesterdayBroken: string; turnover: string; turnoverForecast: string; mainNetInflow: string; }; suffix: { count: string; boards: string; }; unavailable: string; distribution: string; distributionTotals: { up: string; muted: string; down: string; }; }
function pulseShare(counts: MarketPulseCounts) => number | null
function RangeScrubber(props: RangeScrubberProps) => import("react").JSX.Element
type RangeScrubberLabels = { region: string; low: string; high: string; span: (from: string, to: string, minutes: number) => string; presetGroup: string; preset: (minutes: number) => string; metricGroup: string; metrics: Record<string, string>; future: string; }
type RangeScrubberProps = { value?: readonly [ string, string ]; defaultValue?: readonly [ string, string ]; onValueChange?: (value: [ string, string ]) => void; now?: string; bars?: readonly ScrubPoint[]; presets?: readonly number[]; metrics?: readonly string[]; metric?: string; defaultMetric?: string; onMetricChange?: (metric: string) => void; labels?: RangeScrubberLabels; className?: string; }
function rankLines(lines: readonly FlowLine[]) => FlowLine[]
function rankSeats(seats: readonly Seat[], side: SeatSide, limit?: number) => Seat[]
function readCnValue(input: CnValue) => { value: number | null; reason: string | undefined; }
const SCRUB_LUNCH: 120
const SCRUB_TICKS: readonly { at: number; major: boolean; }[]
type ScrubBar = { x0: number; x1: number; share: number; index: number; }
function scrubBars(points: readonly ScrubPoint[]) => ScrubBar[]
function scrubClock(index: number, side?: 'low' | 'high') => string
function scrubIndex(clock: string | null | undefined) => number | null
function scrubNow(now: string | null | undefined) => number
type ScrubPoint = { time: string; value: number | null; }
function scrubRange(range: readonly [ number, number ], now: number) => [ number, number ]
function scrubRangeOf(value: readonly [ string, string ], now: number) => [ number, number ]
type Seat = { name: string; tag?: string; buy?: number | null; sell?: number | null; }
function seatNet(seat: Seat) => number | null
type SeatSide = 'buy' | 'sell'
function SeatTable(props: SeatTableProps) => import("react").JSX.Element
type SeatTableLabels = { region: string; buyTitle: string; sellTitle: string; columns: { seat: string; buy: string; sell: string; net: string; }; total: string; netTotal: string; empty: string; unavailable: string; tableAria: (title: string) => string; }
type SeatTableProps = { buy: readonly Seat[]; sell: readonly Seat[]; limit?: number; labels?: SeatTableLabels; className?: string; }
function seatTotal(seats: readonly Seat[], field: SeatSide | 'net') => number | null
function SentimentGauge(props: SentimentGaugeProps) => import("react").JSX.Element
type SentimentGaugeProps = { score: number | null | undefined; reason?: string; basis?: ReactNode; today?: SentimentStats; yesterday?: SentimentStats; history?: readonly SentimentPastDay[]; historyLabel?: string; readouts?: readonly SentimentReadout[]; framed?: boolean; labels?: SentimentLabels; className?: string; }
type SentimentLabels = { region: string; levels: readonly [ string, string, string, string, string ]; rows: { limitUp: string; limitDown: string; sealRate: string; broken: string; }; today: string; yesterday: string; scoreCaption: string; unavailable: string; scoreAria: (score: string, level: string) => string; }
function sentimentLevel(score: number | null | undefined) => 0 | 1 | 2 | 3 | 4 | null
type SentimentPastDay = { label: string; score: number | null; }
type SentimentReadout = { id: string; label: string; value: ReactNode; unit?: string; tone?: 'up' | 'down'; }
type SentimentStats = { limitUp?: CnValue; limitDown?: CnValue; sealRate?: CnValue; broken?: CnValue; }
type SessionLabels = Record<CnPhase, string>
function shiftRange(range: readonly [ number, number ], delta: number, now: number) => [ number, number ]
function shiftTradingDay(date: string, calendar: TradingCalendar, step: 1 | -1, range?: TradingRange, maxScan?: number) => string | null
type SnakeRow<T> = { index: number; flow: 'ltr' | 'rtl'; sequence: T[]; display: T[]; }
function snakeRows(stations: readonly T[], perRow: number) => SnakeRow<T>[]
function sortFeed(items: readonly MoveItem[]) => MoveItem[]
function spreadFlowLabels(targets: readonly number[], gap: number, min: number, max: number) => number[]
function stepPath(steps: readonly AuctionStepPoint[], domain: readonly [ number, number ], width: number, height: number) => string
function StreakBadge(props: StreakBadgeProps) => import("react").JSX.Element
type StreakBadgeProps = { streak: number | StreakValue | null | undefined; form?: 'boards' | 'promotion'; labels?: StreakLabels; className?: string; }
type StreakLabels = { first: string; boards: (boards: number) => string; daysBoards: (days: number, boards: number) => string; promotion: (from: number, to: number) => string; unavailable: string; }
function streakLevel(boards: number | null) => 0 | 1 | 2 | 3 | 4
function streakSortKey(input: number | StreakValue | null | undefined) => number | undefined
function streakText(input: number | StreakValue | null | undefined, labels: StreakLabels, form?: 'boards' | 'promotion') => string
type StreakValue = { boards: number | null; days?: number; promotedFrom?: number; reason?: string; }
function ThemeCard(props: ThemeCardProps) => import("react").JSX.Element
type ThemeCardData = { key: string; name: string; limitUpCount?: number | null; highestBoard?: number | null; catalyst?: ThemeCatalyst | null; catalystReason?: string; amount?: number | null; members: readonly ThemeMember[]; }
function themeCardFigures(theme: ThemeCardData) => { count: number | null; highest: number | null; }
type ThemeCardLabels = { limitUpCount: (count: number) => string; highestBoard: (boards: number) => string; viewAll: (count: number) => string; catalystSource: (source: string) => string; noCatalyst: string; noMembers: string; unavailable: string; card: (name: string) => string; row: string; amount: (text: string) => string; pick: (name: string) => string; memberSpark: (name: string) => string; }
type ThemeCardProps = { theme: ThemeCardData; index?: number; selected?: boolean; onSelect?: (key: string) => void; amountShare?: number; onOpen?: (key: string) => void; onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void; labels?: ThemeCardLabels; className?: string; }
function ThemeCards(props: ThemeCardsProps) => import("react").JSX.Element
type ThemeCardsProps = { themes: readonly ThemeCardData[]; selectedKey?: string | null; onSelect?: (key: string) => void; onOpen?: (key: string) => void; onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void; labels?: ThemeCardLabels; className?: string; }
type ThemeCatalyst = { text: string; source?: string; }
function themeCounts(items: readonly TimelineItem[]) => { name: string; count: number; }[]
type ThemeMember = { code: string; name: string; time?: string | null; streak?: number | StreakValue | null; spark?: readonly number[] | null; }
function ThresholdGap(props: ThresholdGapProps) => import("react").JSX.Element
function thresholdGap(value: number | null | undefined, threshold: number) => number | null
type ThresholdGapLabels = { state: Record<ThresholdGapState, string>; gap: (percent: string) => string; over: (percent: string) => string; threshold: (percent: string) => string; warn: (percent: string) => string; unavailable: string; }
type ThresholdGapProps = { label: ReactNode; value: number | null; threshold: number; warnAt?: number; ended?: boolean; period?: ReactNode; note?: ReactNode; labels?: ThresholdGapLabels; className?: string; }
type ThresholdGapState = 'watch' | 'near' | 'triggered' | 'ended'
function thresholdState(value: number | null | undefined, threshold: number, warnAt?: number, ended?: boolean) => ThresholdGapState | null
type TimelineItem = { code: string; name: string; time?: string | null; streak?: number | StreakValue | null; themes?: readonly string[]; amount?: number | null; board?: BoardKind | null; }
type TimelineLabels = { region: string; title: string; summary: (stocks: number, stations: number) => string; sort: { label: string; latestFirst: string; earliestFirst: string; }; phaseCount: (stations: number, stocks: number) => string; phases: SessionLabels; themeFilter: string; allThemes: string; themeChip: (name: string, count: number) => string; rowRange: (index: number, from: string, to: string) => string; towardsEarlier: string; towardsLater: string; station: (time: string, count: number) => string; noTime: (count: number) => string; empty: string; unavailable: string; }
type TimelineOrder = 'latest' | 'earliest'
type TimelineStation = { key: string; minutes: number; phase: CnPhase; items: TimelineItem[]; }
function toggleType(selected: readonly string[], type: string) => string[]
type TradingCalendar = ReadonlySet<string> | readonly string[] | ((date: string) => boolean)
function TradingDatePicker(props: TradingDatePickerProps) => import("react").JSX.Element
type TradingDatePickerLabels = { pick: string; calendar: string; previousMonth: string; nextMonth: string; previousDay: string; nextDay: string; placeholder: string; closed: string; }
type TradingDatePickerProps = { value: string | null; onValueChange: (date: string) => void; calendar: TradingCalendar; min?: string; max?: string; labels?: TradingDatePickerLabels; locale?: string; className?: string; }
function tradingDayTest(calendar: TradingCalendar) => (date: string) => boolean
type TradingRange = { min?: string; max?: string; }
function typeCounts(items: readonly MoveItem[], defs?: readonly MoveTypeDef[]) => { type: string; count: number; }[]
function validCandles(candles: readonly Candle[] | null | undefined) => Candle[]
type VolumeBar = { x: number; width: number; ratio: number; }
function volumeBars(steps: readonly AuctionStepPoint[]) => VolumeBar[]
```
