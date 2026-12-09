# @katana-ui/react/scenarios 公开 API

由 scripts/api-report.mjs 生成，别手改。20 个导出。

```ts
function checkScenario(s: Scenario) => string[]
const fromTicks: (ticks: number, decimals: number) => number
function limitBand(prevClose: number, pct: number) => readonly [ down: number, up: number ]
function makeRng(seed: number) => Rng
type Rng = () => number
type Scenario = { id: ScenarioId; title: string; note: string; seed: number; interval: ScenarioInterval; instrument: ScenarioInstrument; bars: ScenarioBar[]; events: ScenarioEvent[]; }
function scenario(id: ScenarioId, options?: { seed?: number; }) => Scenario
type ScenarioBar = { time: number; tradingDay: string; open: number | null; high: number | null; low: number | null; close: number | null; volume: number; phase: ScenarioPhase; band: readonly [ down: number, up: number ] | null; limit: 'up' | 'down' | null; }
const scenarioCatalog: { id: ScenarioId; title: string; note: string; }[]
type ScenarioEvent = { index: number; kind: ScenarioEventKind; }
type ScenarioEventKind = 'limit-up' | 'limit-break' | 'limit-reseal' | 'limit-down' | 'limit-open' | 'gap-up' | 'gap-down' | 'halt' | 'resume' | 'auction-match' | 'session-break' | 'volume-burst' | 'zero-cross'
type ScenarioId = 'cn-limit-up-seal' | 'cn-limit-down-open' | 'cn-gap' | 'cn-halt-resume' | 'cn-st-long-name' | 'cn-call-auction' | 'index-circuit-breaker' | 'futures-night-session' | 'crypto-no-trades' | 'crypto-volume-burst' | 'crypto-micro-price' | 'futures-negative-price' | 'empty' | 'ten-thousand-bars'
const scenarioIds: ScenarioId[]
type ScenarioInstrument = { id: string; name: string; market: ScenarioMarket; decimals: number; limitPct: number | null; allowNegative: boolean; }
type ScenarioInterval = '1m' | '5m' | '1d'
type ScenarioMarket = 'cn-a' | 'cn-futures' | 'crypto' | 'index'
type ScenarioOptions = { seed?: number; }
type ScenarioPhase = 'continuous' | 'auction' | 'halted'
function toCandles(s: { bars: readonly ScenarioBar[]; }) => { open: number; high: number; low: number; close: number; time: string; }[]
const toTicks: (price: number, decimals: number) => number
```
