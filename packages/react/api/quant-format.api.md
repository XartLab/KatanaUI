# @katana-ui/react/quant/format 公开 API

由 scripts/api-report.mjs 生成，别手改。20 个导出。

```ts
const AUTO_SIZE: SizeFormat
type CompactFormat = { locale?: string; digits?: number; }
type CompactNumber = { number: string; suffix: string; }
type PriceFallback = { maxFraction: number; } | { significant: number; }
interface PriceFormat { precision?: number | null; tick?: number; fallback?: PriceFallback; }
type QuantityUnits = 'base' | 'usd'
type SizeFormat = { abbreviate: boolean; digits: number | null; }
type Tone = 'up' | 'down' | 'flat'
function compactNumber(number, ?: CompactFormat) => CompactNumber
function compactParts(number, ?: QuantityUnits) => { number: string; suffix: string; }
function decimalsOfTick(number) => number
function formatCompact(number, ?: QuantityUnits) => string
function formatCompactNumber(number, ?: CompactFormat) => string
function formatCount(number, boolean) => string
function formatPercentChange(number, ?: number) => string
function formatPrice(number, ?: PriceFormat) => string
function formatQuantity(number, QuantityUnits, ?: SizeFormat) => string
function formatVolume(number) => string
function stepDecimal(string, string | null, string, 1 | -1, ?: number) => string | null
function toneOf(number | string | null | undefined, ?: number) => Tone
```
