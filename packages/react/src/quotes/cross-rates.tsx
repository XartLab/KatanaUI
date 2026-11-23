// SPDX-License-Identifier: MIT
/**
 * Cross rates: a currency matrix, bases down the side and quote currencies across the top, in rate or heat mode.
 * 交叉汇率矩阵（#147）：功能参照 TradingView 小组件 Forex Cross Rates 与 Forex Heatmap，只学给用户看什么、怎么交互，不嵌、不抄。
 * 行是基准货币，列是计价货币，一格是「1 单位行货币值多少列货币」。rate 模式写汇率与涨跌幅（涨跌幅上涨跌色）；heat 模式按涨跌幅七档上底色、格内只写涨跌幅，
 * 七档与混色跟 Treemap 同一条（colorStep，±limit 封顶）。对角线（同一种货币）留空、不拿焦点；悬停或键盘所在的格子把整行、整列与两个表头一起提亮。
 * 键盘照 APG Grid：Tab 只停一格（roving tabindex），方向键走格（跳过对角线），Home / End、Ctrl+Home / End，Enter / Space 选中；走到边上不拦方向键，页面照常滚。
 * 数与文字都由调用方给：件不换算、不取数，缺的货币对写「—」。
 */
import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { formatPercentChange } from '../lib/chart/format/index.ts'
import { ChangeText } from './change-text.tsx'
import {
  crossAt,
  crossKey,
  crossStep,
  crossStepCenter,
  crossTable,
  firstCell,
  formatCrossRate,
  isDiagonal,
  type CrossPos,
  type CrossRate,
} from './cross-rates-model.ts'

export type { CrossPos, CrossRate } from './cross-rates-model.ts'

/** Rate writes the rate and change; heat colors each cell by its change. */
export type CrossRatesMode = 'rate' | 'heat'

/** Texts of CrossRates (the package ships no text). */
export type CrossRatesLabels = {
  /** Accessible name of the grid ("Cross rates"). 整张表的读屏名。 */
  grid: string
  /** Text in the top-left corner cell; blank when omitted. 左上角的字，不给就空着。 */
  corner?: string
  /** Accessible text of one cell; rate and change come formatted, a dash for a missing pair. 一格的读屏句子。 */
  cell: (base: string, quote: string, rate: string, change: string) => string
  /** Text when there are no currencies. 没有货币时的字。 */
  empty: string
}

export type CrossRatesProps = {
  /**
   * Base currencies, top to bottom; also the columns unless quoteCurrencies is given.
   * 基准货币（行），从上到下；不给 quoteCurrencies 时也是列。
   */
  currencies: readonly string[]
  /**
   * Quote currencies, left to right; the same list as currencies when omitted.
   * 计价货币（列），从左到右。
   */
  quoteCurrencies?: readonly string[]
  /**
   * The pairs to show; a pair that is not given shows a dash.
   * 货币对的数据；没给的格子写「—」。
   */
  rates: readonly CrossRate[]
  /**
   * Rate mode writes the rate and change; heat mode colors each cell in seven steps by its change and writes the change.
   * rate 写汇率与涨跌幅；heat 按涨跌幅七档上底色，格内写涨跌幅。
   */
  mode?: CrossRatesMode
  /**
   * Change in percent where the heat scale ends; steps are cut at one sixth, one half and five sixths of it on each side.
   * 热力色阶的端点（百分数）：默认 0.6，即 ±0.1%、±0.3%、±0.5% 三条分界。
   */
  limit?: number
  /**
   * How to write a rate; five significant digits when omitted.
   * 汇率怎么写；不给就五位有效数字。
   */
  formatRate?: (rate: number, base: string, quote: string) => string
  /** Decimal places of the change. 涨跌幅的小数位。 */
  changeDigits?: number
  /** Texts. */
  labels: CrossRatesLabels
  /**
   * Pick a pair with a click, Enter or Space.
   * 点格子或按 Enter / Space。
   */
  onSelect?: (pair: CrossRate) => void
  /** Extra class name on the root. */
  className?: string
}

const STEPS = [-3, -2, -1, 0, 1, 2, 3] as const

/** 图例上的写法：去掉多余的零（+0.2%、-0.4%），0 不带符号。 */
const legendText = (value: number) => `${value > 0 ? '+' : ''}${Number(value.toFixed(4))}%`

export function CrossRates({
  currencies,
  quoteCurrencies,
  rates,
  mode = 'rate',
  limit = 0.6,
  formatRate,
  changeDigits = 2,
  labels,
  onSelect,
  className,
}: CrossRatesProps) {
  const rows = currencies
  const cols = quoteCurrencies ?? currencies
  const table = crossTable(rates)
  const root = useRef<HTMLDivElement>(null)
  // 键盘所在的格子（roving tabindex）；换了货币表、落到表外或对角线上时退回第一格。
  const [cursor, setCursor] = useState<CrossPos | null>(null)
  // 提亮的行列：悬停的格子优先，没有悬停时是有焦点的格子。
  const [hover, setHover] = useState<CrossPos | null>(null)
  const [focused, setFocused] = useState<CrossPos | null>(null)
  const valid = (pos: CrossPos | null): pos is CrossPos =>
    pos !== null && pos.row < rows.length && pos.col < cols.length && !isDiagonal(rows, cols, pos)
  const at = valid(cursor) ? cursor : firstCell(rows, cols)
  const active = valid(hover) ? hover : valid(focused) ? focused : null

  if (rows.length === 0 || cols.length === 0) {
    return (
      <div className={cn('k-xrate', className)} data-slot="cross-rates" data-mode={mode}>
        <p className="k-xrate-empty" role="status">
          {labels.empty}
        </p>
      </div>
    )
  }

  const rateText = (pair: CrossRate) =>
    formatRate ? formatRate(pair.rate, pair.base, pair.quote) : formatCrossRate(pair.rate)

  const focusCell = (pos: CrossPos) => {
    const cell = root.current?.querySelector<HTMLElement>(`[data-row-index="${pos.row}"][data-col-index="${pos.col}"]`)
    cell?.focus()
    cell?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const pick = (pos: CrossPos) => {
    const pair = crossAt(table, rows[pos.row]!, cols[pos.col]!)
    if (pair) onSelect?.(pair)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!at || event.defaultPrevented || event.altKey || event.metaKey) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(at)
      return
    }
    if (event.ctrlKey && event.key !== 'Home' && event.key !== 'End') return
    const next = crossKey(at, event.key, rows, cols, event.ctrlKey)
    if (!next) return // 走到边上：不拦，页面照常滚
    event.preventDefault()
    setCursor(next)
    focusCell(next)
  }

  return (
    <div ref={root} className={cn('k-xrate', className)} data-slot="cross-rates" data-mode={mode}>
      <div className="k-xrate-scroll">
        <div
          className="k-xrate-grid"
          role="grid"
          aria-label={labels.grid}
          aria-rowcount={rows.length + 1}
          aria-colcount={cols.length + 1}
          style={{ '--xrate-cols': cols.length } as CSSProperties}
          onKeyDown={onKeyDown}
          onPointerLeave={() => setHover(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null)
          }}
        >
          <div role="row" className="k-xrate-row is-head" aria-rowindex={1}>
            <span role="columnheader" className="k-xrate-corner" aria-colindex={1}>
              {labels.corner ?? ''}
            </span>
            {cols.map((code, c) => (
              <span
                key={code}
                role="columnheader"
                className="k-xrate-head"
                aria-colindex={c + 2}
                data-slot="cross-rates-col"
                data-active={active?.col === c || undefined}
              >
                {code}
              </span>
            ))}
          </div>
          {rows.map((base, r) => (
            <div key={base} role="row" className="k-xrate-row" aria-rowindex={r + 2}>
              <span
                role="rowheader"
                className="k-xrate-head is-row"
                aria-colindex={1}
                data-slot="cross-rates-row"
                data-active={active?.row === r || undefined}
              >
                {base}
              </span>
              {cols.map((quote, c) => {
                const pos = { row: r, col: c }
                const band = active !== null && (active.row === r || active.col === c)
                if (isDiagonal(rows, cols, pos))
                  return (
                    <span
                      key={quote}
                      role="gridcell"
                      aria-colindex={c + 2}
                      className="k-xrate-cell"
                      data-slot="cross-rates-cell"
                      data-diagonal
                      data-band={band || undefined}
                      onPointerEnter={() => setHover(null)}
                    />
                  )
                const pair = crossAt(table, base, quote)
                const rate = pair ? rateText(pair) : '—'
                const change = pair ? formatPercentChange(pair.changePct, changeDigits) : '—'
                return (
                  <span
                    key={quote}
                    role="gridcell"
                    aria-colindex={c + 2}
                    tabIndex={at?.row === r && at.col === c ? 0 : -1}
                    aria-label={labels.cell(base, quote, rate, change)}
                    className="k-xrate-cell"
                    data-slot="cross-rates-cell"
                    data-row-index={r}
                    data-col-index={c}
                    data-pair={`${base}/${quote}`}
                    data-step={mode === 'heat' ? ((pair ? crossStep(pair.changePct, limit) : null) ?? 'na') : undefined}
                    data-band={band || undefined}
                    data-hot={(active?.row === r && active.col === c) || undefined}
                    data-pickable={(pair && onSelect && true) || undefined}
                    onPointerEnter={() => setHover(pos)}
                    onFocus={() => {
                      setCursor(pos)
                      setFocused(pos)
                    }}
                    onClick={() => {
                      setCursor(pos)
                      pick(pos)
                    }}
                  >
                    {pair === undefined ? (
                      <span className="k-xrate-dash" aria-hidden="true">
                        —
                      </span>
                    ) : mode === 'heat' ? (
                      <span className="k-xrate-change" aria-hidden="true">
                        {change}
                      </span>
                    ) : (
                      <>
                        <span className="k-xrate-rate" aria-hidden="true">
                          {rate}
                        </span>
                        <ChangeText
                          className="k-xrate-change"
                          value={pair.changePct}
                          digits={changeDigits}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {mode === 'heat' && (
        <ol className="k-xrate-legend" data-slot="cross-rates-legend" aria-hidden="true">
          {STEPS.map((step) => (
            <li key={step} data-step={step}>
              {legendText(crossStepCenter(step, limit))}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
