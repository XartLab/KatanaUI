// SPDX-License-Identifier: MIT
// A 股市场宽度条（#376 HUD 组件族 B）：一行三组读数——涨 / 跌家数、涨停 / 跌停、停牌 · 成交额，可选一道 2px 的涨平跌比例条。
// 语法取自方向样张 direction-previews/dir-1（「行情」底下那一行）；要表盘、分布柱、两行小字读数的全景条用 cn/MarketPulse，这件只是 HUD 上的一行。
// 涨红跌绿跟根上的 data-updown 走（件里只写 data-tone）；涨跌色只上数字，标签是次要色；停牌数与成交额是主前景色（不是涨跌）。
// 取不到的数写「—」，不写 0。成交额默认按万 / 亿 / 万亿写（不到万亿走 lib/chart/format/cn-amount）。文字全由 labels 给，包里没有语言。
import { cn } from '../lib/cn.ts'
import { formatCount } from '../lib/chart/format/index.ts'
import { formatCnAmount } from '../lib/chart/format/cn-amount.ts'

export type BreadthStripLabels = {
  /** Heading of the advance / decline group, e.g. 涨 / 跌. 涨跌家数一组的标签。 */
  advanceDecline: string
  /** Heading of the limit-up / limit-down group, e.g. 涨停 / 跌停. 涨跌停一组的标签。 */
  limits: string
  /** Heading of the halted / turnover group, e.g. 停牌 · 成交. 停牌与成交额一组的标签。 */
  haltedTurnover: string
  /**
   * Accessible sentence for the whole strip, built from the numbers (the visible slashes are not read well).
   * 整条的读屏句子（由调用方拿数拼，斜杠分隔的数读屏念不顺）。
   */
  summary: string
}

export type BreadthStripProps = {
  /** Number of rising stocks. 上涨家数。 */
  up: number | null
  /** Number of falling stocks. 下跌家数。 */
  down: number | null
  /** Number of flat stocks (only in the ratio bar). 平盘家数（只进比例条）。 */
  flat?: number | null
  /** Limit-up count. 涨停数。 */
  limitUp: number | null
  /** Limit-down count. 跌停数。 */
  limitDown: number | null
  /** Halted count. 停牌数。 */
  halted: number | null
  /** Turnover in yuan. 成交额（元）。 */
  turnover: number | null
  /** Group headings and the accessible summary. 各组标签与读屏句子。 */
  labels: BreadthStripLabels
  /** Turnover text; defaults to Chinese myriad units (wan / yi, wanyi from 1e12). 成交额写法，默认万 / 亿。 */
  formatTurnover?: (value: number) => string
  /** Draw a 2px up / flat / down ratio bar under the numbers. 数字下面画涨平跌比例条。 */
  bar?: boolean
  /** Extra class on the root. 根上加的类。 */
  className?: string
}

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** 万亿（1e12）：两市成交额常到万亿，formatCnAmount 只到亿（会写成 11,200.00亿）；万、亿是计数单位，不算文案。 */
const WANYI = 1e12
const turnoverText = (value: number) =>
  Math.abs(value) >= WANYI ? `${(value / WANYI).toFixed(2)}万亿` : formatCnAmount(value)

const count = (value: number | null | undefined) => (finite(value) ? formatCount(value, false) : '—')

export function BreadthStrip({
  up,
  down,
  flat,
  limitUp,
  limitDown,
  halted,
  turnover,
  labels,
  formatTurnover = turnoverText,
  bar = false,
  className,
}: BreadthStripProps) {
  const parts = [up, flat, down].map((v) => (finite(v) && v > 0 ? v : 0))
  const total = parts[0]! + parts[1]! + parts[2]!
  return (
    <div className={cn('k-bs', className)} data-slot="breadth-strip" role="img" aria-label={labels.summary}>
      <div className="k-bs-groups">
        <div className="k-bs-group">
          <span className="k-bs-label">{labels.advanceDecline}</span>
          <span className="k-bs-nums">
            <span data-tone={finite(up) ? 'up' : 'flat'} data-slot="breadth-up">
              {count(up)}
            </span>
            <span className="k-bs-sep">/</span>
            <span data-tone={finite(down) ? 'down' : 'flat'} data-slot="breadth-down">
              {count(down)}
            </span>
          </span>
        </div>
        <div className="k-bs-group">
          <span className="k-bs-label">{labels.limits}</span>
          <span className="k-bs-nums">
            <span data-tone={finite(limitUp) ? 'up' : 'flat'}>{count(limitUp)}</span>
            <span className="k-bs-sep">/</span>
            <span data-tone={finite(limitDown) ? 'down' : 'flat'}>{count(limitDown)}</span>
          </span>
        </div>
        <div className="k-bs-group">
          <span className="k-bs-label">{labels.haltedTurnover}</span>
          <span className="k-bs-nums">
            <span data-tone="plain">{count(halted)}</span>
            <span className="k-bs-amount" data-slot="breadth-turnover">
              {finite(turnover) ? formatTurnover(turnover) : '—'}
            </span>
          </span>
        </div>
      </div>
      {bar && (
        <div className="k-bs-bar" aria-hidden="true" data-slot="breadth-bar">
          {total > 0 && (
            <>
              <span data-tone="up" style={{ flexGrow: parts[0] }} />
              <span data-tone="flat" style={{ flexGrow: parts[1] }} />
              <span data-tone="down" style={{ flexGrow: parts[2] }} />
            </>
          )}
        </div>
      )}
    </div>
  )
}
