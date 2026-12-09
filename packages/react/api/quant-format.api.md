# @katana-ui/react/quant/format 公开 API

由 scripts/api-report.mjs 生成，别手改。20 个导出。

```ts
const AUTO_SIZE: SizeFormat
type CompactFormat = { locale?: string; digits?: number; }
type CompactNumber = { number: string; suffix: string; }
function compactNumber(value: number, props?: CompactFormat) => CompactNumber
function compactParts(value: number, units?: QuantityUnits) => { number: string; suffix: string; }
function decimalsOfTick(tick: number) => number
function formatCompact(value: number, units?: QuantityUnits) => string
function formatCompactNumber(value: number, format?: CompactFormat) => string
function formatCount(value: number, abbreviate: boolean) => string
function formatPercentChange(value: number, digits?: number) => string
function formatPrice(value: number, props?: PriceFormat) => string
function formatQuantity(value: number, units: QuantityUnits, props?: SizeFormat) => string
function formatVolume(value: number) => string
type PriceFallback = { maxFraction: number; } | { significant: number; }
interface PriceFormat { precision?: number | null; tick?: number; fallback?: PriceFallback; }
type QuantityUnits = 'base' | 'usd'
type SizeFormat = { abbreviate: boolean; digits: number | null; }
function stepDecimal(value: string, base: string | null, step: string, direction: 1 | -1, multiplier?: number) => string | null
type Tone = 'up' | 'down' | 'flat'
function toneOf(value: number | string | null | undefined, digits?: number) => Tone
```
