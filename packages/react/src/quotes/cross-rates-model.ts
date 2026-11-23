// SPDX-License-Identifier: MIT
/**
 * Data types and pure helpers of CrossRates.
 * 交叉汇率矩阵（#147）的数据形状与纯函数：按货币对查格子、热力七档（与 Treemap 同一条 colorStep）、方向键走格（跳过对角线）。
 */
import { colorStep } from './treemap-model.ts'

/** One currency pair: how many quote units one base buys, and its change. 一个货币对：1 单位基准货币值多少计价货币，以及涨跌幅。 */
export type CrossRate = {
  /** Base currency code, the row ("EUR"). 基准货币（行）。 */
  base: string
  /** Quote currency code, the column ("USD"). 计价货币（列）。 */
  quote: string
  /** Price of one base in quote units. 汇率。 */
  rate: number
  /** Change as a percentage already (0.25 means 0.25%). 涨跌幅，已经是百分数。 */
  changePct: number
}

/** Position of a cell: row index (base) and column index (quote). 格子的位置。 */
export type CrossPos = { row: number; col: number }

const pairKey = (base: string, quote: string) => `${base}\u0000${quote}`

/** Index the pairs by base and quote; a later duplicate wins. 按「基准 + 计价」建索引，重复的取后一条。 */
export function crossTable(rates: readonly CrossRate[]): ReadonlyMap<string, CrossRate> {
  return new Map(rates.map((item) => [pairKey(item.base, item.quote), item]))
}

/** The pair at a base and quote; undefined when the caller gave none. 取一格的数据，调用方没给就是 undefined。 */
export const crossAt = (table: ReadonlyMap<string, CrossRate>, base: string, quote: string): CrossRate | undefined =>
  table.get(pairKey(base, quote))

/** Heat step −3…+3 of a change (percent) against the limit (percent); null for no number. 涨跌幅落在七档的哪一档（−0 归成 0）。 */
export function crossStep(changePct: number | null | undefined, limit: number): number | null {
  const step = colorStep(changePct, limit)
  return step === null ? null : step || 0
}

/** Centre value of a heat step (percent), written under each legend swatch. 一档的中心值（图例上写的数）。 */
export const crossStepCenter = (step: number, limit: number): number => Number(((step * limit) / 3).toPrecision(8))

const fiveDigits = new Intl.NumberFormat(undefined, { minimumSignificantDigits: 5, maximumSignificantDigits: 5 })

/** Default rate text: five significant digits (1.0845, 151.23, 0.0065932). 汇率默认写五位有效数字。 */
export const formatCrossRate = (rate: number): string => (Number.isFinite(rate) ? fiveDigits.format(rate) : '—')

/** A cell on the diagonal (the same currency on both sides) stays blank and never takes focus. 对角线上的格子留空，不拿焦点。 */
export const isDiagonal = (rows: readonly string[], cols: readonly string[], at: CrossPos): boolean =>
  rows[at.row] === cols[at.col]

/** First cell that can take focus, row by row; null when there is none. 第一个能拿焦点的格子。 */
export function firstCell(rows: readonly string[], cols: readonly string[]): CrossPos | null {
  for (let row = 0; row < rows.length; row += 1)
    for (let col = 0; col < cols.length; col += 1) if (!isDiagonal(rows, cols, { row, col })) return { row, col }
  return null
}

function lastCell(rows: readonly string[], cols: readonly string[]): CrossPos | null {
  for (let row = rows.length - 1; row >= 0; row -= 1)
    for (let col = cols.length - 1; col >= 0; col -= 1) if (!isDiagonal(rows, cols, { row, col })) return { row, col }
  return null
}

const inside = (rows: readonly string[], cols: readonly string[], at: CrossPos) =>
  at.row >= 0 && at.row < rows.length && at.col >= 0 && at.col < cols.length

/** 沿一个方向走一格，落在对角线上就再走一格；走出边界是 null。 */
function walk(rows: readonly string[], cols: readonly string[], at: CrossPos, dr: number, dc: number): CrossPos | null {
  let next = { row: at.row + dr, col: at.col + dc }
  while (inside(rows, cols, next) && isDiagonal(rows, cols, next)) next = { row: next.row + dr, col: next.col + dc }
  return inside(rows, cols, next) ? next : null
}

/** 一行里的第一格或最后一格（跳过对角线）。 */
function rowEnd(rows: readonly string[], cols: readonly string[], row: number, end: boolean): CrossPos | null {
  const order = cols.map((_, i) => (end ? cols.length - 1 - i : i))
  const col = order.find((c) => !isDiagonal(rows, cols, { row, col: c }))
  return col === undefined ? null : { row, col }
}

/**
 * One key press in the grid (APG Grid): arrows move one cell and hop over the diagonal; Home / End go to the row ends, Ctrl+Home / End to the first / last cell.
 * Returns null when nothing moves (an arrow at the edge), so the caller leaves the key to the browser and the page still scrolls.
 * 键盘走一步：方向键走一格（跳过对角线），Home / End 到行首行尾，Ctrl+Home / End 到第一格 / 最后一格；边上的方向键走不动返回 null，调用方不拦这个键。
 */
export function crossKey(
  at: CrossPos,
  key: string,
  rows: readonly string[],
  cols: readonly string[],
  ctrl = false,
): CrossPos | null {
  switch (key) {
    case 'ArrowLeft':
      return walk(rows, cols, at, 0, -1)
    case 'ArrowRight':
      return walk(rows, cols, at, 0, 1)
    case 'ArrowUp':
      return walk(rows, cols, at, -1, 0)
    case 'ArrowDown':
      return walk(rows, cols, at, 1, 0)
    case 'Home':
      return ctrl ? firstCell(rows, cols) : rowEnd(rows, cols, at.row, false)
    case 'End':
      return ctrl ? lastCell(rows, cols) : rowEnd(rows, cols, at.row, true)
    default:
      return null
  }
}
