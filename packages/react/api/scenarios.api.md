# @katana-ui/react/scenarios 公开 API

由 scripts/api-report.mjs 生成，别手改。20 个导出。

```ts
type Rng = () => number
type Scenario = { id: ScenarioId; title: string; note: string; seed: number; interval: ScenarioInterval; instrument: ScenarioInstrument; bars: ScenarioBar[]; events: ScenarioEvent[]; }
type ScenarioBar = { time: number; tradingDay: string; open: number | null; high: number | null; low: number | null; close: number | null; volume: number; phase: ScenarioPhase; band: readonly [ down: number, up: number ] | null; limit: 'up' | 'down' | null; }
type ScenarioEvent = { index: number; kind: ScenarioEventKind; }
type ScenarioEventKind = 'limit-up' | 'limit-break' | 'limit-reseal' | 'limit-down' | 'limit-open' | 'gap-up' | 'gap-down' | 'halt' | 'resume' | 'auction-match' | 'session-break' | 'volume-burst' | 'zero-cross'
type ScenarioId = 'cn-limit-up-seal' | 'cn-limit-down-open' | 'cn-gap' | 'cn-halt-resume' | 'cn-st-long-name' | 'cn-call-auction' | 'index-circuit-breaker' | 'futures-night-session' | 'crypto-no-trades' | 'crypto-volume-burst' | 'crypto-micro-price' | 'futures-negative-price' | 'empty' | 'ten-thousand-bars'
type ScenarioInstrument = { id: string; name: string; market: ScenarioMarket; decimals: number; limitPct: number | null; allowNegative: boolean; }
type ScenarioInterval = '1m' | '5m' | '1d'
type ScenarioMarket = 'cn-a' | 'cn-futures' | 'crypto' | 'index'
type ScenarioOptions = { seed?: number; }
type ScenarioPhase = 'continuous' | 'auction' | 'halted'
function checkScenario(Scenario) => string[]
const fromTicks: (number, number) => number
function limitBand(number, number) => readonly [ down: number, up: number ]
function makeRng(number) => Rng
function scenario(ScenarioId, ?: { seed?: number; }) => Scenario
const scenarioCatalog: { id: ScenarioId; title: string; note: string; }[]
const scenarioIds: ScenarioId[]
function toCandles({ bars: readonly ScenarioBar[]; }) => { open: number; high: number; low: number; close: number; time: string; }[]
const toTicks: (number, number) => number
```
