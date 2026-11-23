// SPDX-License-Identifier: MIT
// 品种报价头（#147）：上面一行徽标、名称、代码 · 交易所、右边市场状态（灯加字）；中间大号最新价加单位、涨跌额与涨跌幅；下面一排区间条（日内、52 周……由调用方给）。
// 功能参照 TradingView 小组件 Symbol Info（tradingview.com/widget-docs，2026-11-23 读：徽标、名称、代码与交易所、价与涨跌、市场状态、Day's range 与 52wk range），
// 画法我们自己定：价格用 display 档（28px）、变了闪涨跌色（ReadoutFlash）；区间条复用 RangeBar 的三角画法（marker="triangle"），值不给就用最新价；
// 市场状态用 Led：开市铬绿、盘前盘后土黄、休市熄灭，旁边一定写字（灯对读屏隐藏，状态读那行字）。不嵌、不抄其代码与样式，不用 TradingView 蓝。
// 值是数（统一行情行的 last / change / changePct），文字由 formatPrice 写；名称、交易所、状态与区间标题都由调用方传，包里不带语言。
import { Led } from '../katana/led.tsx'
import { cn } from '../lib/cn.ts'
import { ReadoutFlash } from '../lib/live-readout.tsx'
import type { Severity } from '../lib/severity.ts'
import { quoteCardText } from './quote-card.tsx'
import { plainPrice, type FormatPrice } from './quote-row.ts'
import { TONE_GLYPH, type QuoteTone } from './quote-tone.ts'
import { RangeBar } from './range-bar.tsx'
import { SymbolMark } from './symbol-mark.tsx'

/** Trading session state: open, pre-market, post-market or closed. */
export type MarketState = 'open' | 'pre' | 'post' | 'closed'

export type SymbolInfoMarket = {
  /** Session state; sets the light: open is green, pre and post are amber, closed is unlit. */
  state: MarketState
  /** Text next to the light, such as "Market open" or "Closed · 16:00"; it names the state, the light is decoration. */
  label: string
}

export type SymbolInfoRange = {
  /** Stable id (React key). */
  id: string
  /** Visible title above the track, such as "Day's range". */
  title: string
  /** Accessible name of the meter; the title when omitted. */
  label?: string
  /** Lowest value of the range. */
  low: number
  /** Highest value of the range. */
  high: number
  /** Where the marker points; the last price when omitted. */
  value?: number
}

export type SymbolInfoProps = {
  /** Symbol code (AAPL, 600519). */
  symbol: string
  /**
   * Display name; the symbol code takes its place when omitted.
   * 名称；不给就写代码。
   */
  name?: string
  /** Exchange or venue shown after the code (NASDAQ, SSE). */
  exchange?: string
  /** Logo image URL for SymbolMark; letters (or a surrounding LogoProvider) when omitted. */
  logoSrc?: string
  /** Last price. */
  last?: number
  /**
   * Unit after the price, small and muted (USD, CNY).
   * 价格后面的小字单位。
   */
  unit?: string
  /** Change amount, signed. */
  change?: number
  /** Change as a percentage (1.5 means 1.5%). */
  changePct?: number
  /** Writes the last price, the change and the range ends; two decimals when omitted. */
  formatPrice?: FormatPrice
  /** Up, down or flat; derived from change (then changePct) when omitted. */
  tone?: QuoteTone
  /**
   * Trading session state and its text; nothing is drawn when omitted.
   * 市场状态与那行字；不给就不画。
   */
  market?: SymbolInfoMarket
  /**
   * Range bars under the price, in order (day, 52 weeks…); none when omitted.
   * 价格下面一排区间条（日内、52 周……）。
   */
  ranges?: readonly SymbolInfoRange[]
  /** Extra class name on the root. */
  className?: string
}

const LIGHT: Record<MarketState, Severity> = { open: 'ok', pre: 'warn', post: 'warn', closed: 'neutral' }

export function SymbolInfo({
  symbol,
  name,
  exchange,
  logoSrc,
  last,
  unit,
  change: changeValue,
  changePct,
  formatPrice,
  tone: givenTone,
  market,
  ranges = [],
  className,
}: SymbolInfoProps) {
  const { price, change, percent, tone } = quoteCardText({
    last,
    change: changeValue,
    changePct,
    tone: givenTone,
    formatPrice,
  })
  const title = name ?? symbol
  return (
    <div
      className={cn('k-symbol-info k-mat-card', className)}
      data-slot="symbol-info"
      data-tone={tone}
      role="group"
      aria-label={title}
    >
      <div className="k-symbol-info-head">
        <SymbolMark symbol={symbol} name={title} size={40} {...(logoSrc ? { src: logoSrc } : {})} />
        <span className="k-symbol-info-id">
          <span className="k-symbol-info-name">{title}</span>
          {(name || exchange) && (
            <span className="k-symbol-info-meta">
              {name && <span>{symbol}</span>}
              {exchange && <span>{exchange}</span>}
            </span>
          )}
        </span>
        {market && (
          <span className="k-symbol-info-market" data-state={market.state}>
            <span aria-hidden="true">
              <Led tone={LIGHT[market.state]} label={market.label} />
            </span>
            {market.label}
          </span>
        )}
      </div>
      <div className="k-symbol-info-quote">
        <span className="k-symbol-info-last">
          <span className="k-symbol-info-price">
            <ReadoutFlash text={price} />
          </span>
          {unit && <small className="k-symbol-info-unit">{unit}</small>}
        </span>
        {(change || percent) && (
          <span className="k-symbol-info-change">
            <span className="k-price-tag-glyph" aria-hidden="true">
              {TONE_GLYPH[tone]}
            </span>
            {change && <span>{change}</span>}
            {percent && <span>{percent}</span>}
          </span>
        )}
      </div>
      {ranges.length > 0 && (
        <div className="k-symbol-info-ranges">
          {ranges.map((range) => (
            <RangeBar
              key={range.id}
              low={range.low}
              high={range.high}
              value={range.value ?? last ?? Number.NaN}
              title={range.title}
              label={range.label ?? range.title}
              marker="triangle"
              format={formatPrice ?? plainPrice}
            />
          ))}
        </div>
      )}
    </div>
  )
}
